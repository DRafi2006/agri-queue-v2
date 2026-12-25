const { prepareGet, prepareAll, prepareRun, oneAtATime } = require('../db');
const { generateToken, qrFor } = require('../utils/tokenGenerator');
const { indiaDay, isDay } = require('../utils/indiaDate');
const { slotTimes, slotOver } = require('../utils/slots');
const { placeOf, tellNext } = require('../services/queueService');
const { notifyBooking } = require('../services/notify');
const { isDemoMobile, notDemo, createLimiter } = require('../utils/security');

const DAYS_AHEAD = 30;
const DEMO_KEEPS = 5;
const demoLimit = createLimiter(60, 60 * 60 * 1000);
const fail = (res, status, code, error) => res.status(status).json({ error, code });
const isActive = (b) => ['booked', 'queued', 'in_progress'].includes(b.status);

/** Everyone shares the demo account, so only its newest visits stay. */
async function tidyDemo(farmerId) {
  const old = (await prepareAll('SELECT id FROM bookings WHERE farmer_id = ? ORDER BY id DESC', [farmerId])).slice(DEMO_KEEPS).map((b) => b.id);
  for (const id of old) {
    await prepareRun('DELETE FROM tokens WHERE booking_id = ?', [id]);
    await prepareRun('DELETE FROM message_log WHERE booking_id = ?', [id]);
    await prepareRun('DELETE FROM bookings WHERE id = ? AND farmer_id = ?', [id, farmerId]);
  }
  const notes = await prepareAll('SELECT id FROM notifications WHERE farmer_id = ? ORDER BY id DESC', [farmerId]);
  if (notes.length > 10) await prepareRun('DELETE FROM notifications WHERE farmer_id = ? AND id < ?', [farmerId, notes[9].id]);
}

const bookingController = {
  async create(req, res) {
    try {
      const { center_id, slot_date, slot_time, crop_type, estimated_quantity } = req.body;
      const farmer_id = req.farmer.id;
      const isDemo = isDemoMobile(req.farmer.mobile);
      if (isDemo && !demoLimit(req.ip)) return res.status(429).json({ error: 'Too many demo bookings. Please try again later.' });

      if (!center_id || !slot_date || !slot_time) {
        return res.status(400).json({ error: 'center_id, slot_date, and slot_time are required.' });
      }

      const center = await prepareGet('SELECT * FROM procurement_centers WHERE id = ?', [center_id]);
      if (!center) return res.status(404).json({ error: 'Center not found.' });

      if (!isDay(slot_date) || slot_date > indiaDay(DAYS_AHEAD)) return fail(res, 400, 'bad_date', `Choose a day within the next ${DAYS_AHEAD} days.`);
      if (!center.is_open) return fail(res, 409, 'mandi_closed', 'This mandi is closed.');
      if (!slotTimes(center).includes(slot_time)) return fail(res, 400, 'bad_time', 'The mandi has no slot at this time.');
      if (slotOver(slot_date, slot_time)) return fail(res, 409, 'slot_over', 'This time is already over. Please choose a later one.');
      const crops = typeof center.crops_accepted === 'string' ? JSON.parse(center.crops_accepted || '[]') : (center.crops_accepted || []);
      if (crop_type && !crops.includes(crop_type)) return fail(res, 400, 'bad_crop', 'This mandi does not take this crop.');
      if (estimated_quantity != null && !(Number(estimated_quantity) > 0 && Number(estimated_quantity) <= 10000)) {
        return fail(res, 400, 'bad_quantity', 'Quantity must be between 0 and 10,000 quintals.');
      }

      const { tokenCode, qrData } = await generateToken();
      const made = await oneAtATime(center_id, async (db) => {
        const booked = await db.get(
          `SELECT COUNT(*) as count FROM bookings WHERE center_id = ? AND slot_date = ? AND slot_time = ? AND status != 'cancelled' AND ${notDemo('farmer_id')}`,
          [center_id, slot_date, slot_time]
        );
        if (booked && booked.count >= center.capacity_per_slot) {
          return { full: true };
        }

        // An earlier visitor of the demo account may have booked the same day.
        const existing = !isDemo && await db.get(
          "SELECT id FROM bookings WHERE farmer_id = ? AND center_id = ? AND slot_date = ? AND status != 'cancelled'",
          [farmer_id, center_id, slot_date]
        );
        if (existing) return { already: true };

        const queuePos = await db.get(
          // Counts on after a cancellation, so two farmers never get the same number.
          `SELECT MAX(queue_position) as last FROM bookings WHERE center_id = ? AND slot_date = ? AND ${notDemo('farmer_id')}`,
          [center_id, slot_date]
        );
        const queuePosition = Number(queuePos?.last || 0) + 1;

        const result = await db.run(
          'INSERT INTO bookings (farmer_id, center_id, slot_date, slot_time, crop_type, estimated_quantity, queue_position) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [farmer_id, center_id, slot_date, slot_time, crop_type || null, estimated_quantity || null, queuePosition]
        );
        const bookingId = result.lastInsertRowid;

        const tokenResult = await db.run(
          'INSERT INTO tokens (booking_id, token_code, qr_data) VALUES (?, ?, ?)',
          [bookingId, tokenCode, qrData]
        );

        await db.run('UPDATE bookings SET token_id = ? WHERE id = ?', [tokenResult.lastInsertRowid, bookingId]);
        return { bookingId, queuePosition };
      });
      if (made.full) return fail(res, 409, 'slot_full', 'This slot is fully booked. Please choose another time.');
      if (made.already) return fail(res, 409, 'already', 'You already have a booking at this center on this date.');
      const { bookingId, queuePosition } = made;

      await prepareRun(
        'INSERT INTO audit_logs (action, entity_type, entity_id, actor_id, details) VALUES (?, ?, ?, ?, ?)',
        ['booking_created', 'booking', bookingId, farmer_id, JSON.stringify({ center_id, slot_date, slot_time, queue_position: queuePosition })]
      );

      await notifyBooking(bookingId, 'booking_confirmed');
      if (isDemo) await tidyDemo(farmer_id);

      const booking = await prepareGet('SELECT * FROM bookings WHERE id = ?', [bookingId]);
      const place = await placeOf(booking, center);
      const token = await prepareGet('SELECT * FROM tokens WHERE booking_id = ?', [bookingId]);

      res.status(201).json({
        success: true, booking, token, queue_position: place.position, wait_estimate: place.wait, center_name: center.name
      });
    } catch (err) {
      console.error('Booking creation error:', err);
      res.status(500).json({ error: 'Failed to create booking.' });
    }
  },

  async getAll(req, res) {
    const bookings = await prepareAll(`
      SELECT b.*, pc.name as center_name, pc.address as center_address,
             pc.avg_processing_minutes, pc.active_counters,
             t.token_code, t.qr_data, t.status as token_status
      FROM bookings b
      JOIN procurement_centers pc ON b.center_id = pc.id
      LEFT JOIN tokens t ON t.booking_id = b.id
      WHERE b.farmer_id = ?
      ORDER BY b.slot_date DESC, b.slot_time DESC
    `, [req.farmer.id]);
    const today = indiaDay();
    await Promise.all(bookings.filter((b) => isActive(b) && b.slot_date >= today).map(async (b) => {
      b.queue_position = (await placeOf(b, b)).position;
    }));
    res.json(bookings);
  },

  async getById(req, res) {
    const booking = await prepareGet(`
      SELECT b.*, pc.name as center_name, pc.address as center_address,
             pc.avg_processing_minutes, pc.active_counters,
             t.token_code, t.qr_data, t.status as token_status, t.scanned_at
      FROM bookings b
      JOIN procurement_centers pc ON b.center_id = pc.id
      LEFT JOIN tokens t ON t.booking_id = b.id
      WHERE b.id = ? AND b.farmer_id = ?
    `, [req.params.id, req.farmer.id]);

    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    // Tokens issued earlier have a QR code that only their owner can open, so draw it again.
    if (booking.token_code) booking.qr_data = await qrFor(booking.token_code);
    if (booking.status === 'queued' || booking.status === 'booked') {
      const place = await placeOf(booking, booking);
      booking.queue_position = place.position;
      if (booking.slot_date >= indiaDay()) booking.wait_estimate = place.wait;
    }
    res.json(booking);
  },

  async cancel(req, res) {
    const booking = await prepareGet('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
    if (!booking || booking.farmer_id !== req.farmer.id) return res.status(404).json({ error: 'Booking not found.' });
    if (!['booked', 'queued'].includes(booking.status)) {
      return res.status(400).json({ error: `Booking is already ${booking.status}.` });
    }

    await prepareRun("UPDATE bookings SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [req.params.id]);
    await prepareRun("UPDATE tokens SET status = 'cancelled' WHERE booking_id = ?", [req.params.id]);
    await prepareRun(
      'INSERT INTO audit_logs (action, entity_type, entity_id, actor_id, details) VALUES (?, ?, ?, ?, ?)',
      ['booking_cancelled', 'booking', booking.id, req.farmer.id, JSON.stringify({ previous_status: booking.status })]
    );
    await notifyBooking(booking.id, 'booking_cancelled');
    if (booking.slot_date === indiaDay()) await tellNext(booking.center_id);
    res.json({ success: true, message: 'Booking cancelled.' });
  }
};

module.exports = bookingController;
