const { prepareGet, prepareAll, prepareRun } = require('../db');
const { predictWaitTime } = require('../utils/waitTimePredictor');
const { indiaDay, isDay } = require('../utils/indiaDate');
const { slotsFor } = require('../utils/slots');
const { notDemo } = require('../utils/security');

/** Decoded for the app, and without the staff's WhatsApp number: these answers are public. */
function publicCenter({ whatsapp_number, ...c }) {
  return { ...c, crops_accepted: typeof c.crops_accepted === 'string' ? JSON.parse(c.crops_accepted || '[]') : (c.crops_accepted || []) };
}

const centerController = {
  async getAll(req, res) {
    const { crop, district, lat, lng } = req.query;
    const waiting = await prepareAll(
      `SELECT center_id, COUNT(*) as count FROM bookings WHERE slot_date = ? AND status IN ('booked','queued','in_progress') AND ${notDemo('farmer_id')} GROUP BY center_id`,
      [indiaDay()]
    );
    const queue = Object.fromEntries(waiting.map((r) => [r.center_id, Number(r.count)]));

    let centers = (await prepareAll('SELECT * FROM procurement_centers')).map((row) => {
      const c = publicCenter(row);
      c.current_queue = queue[c.id] || 0;
      c.estimated_wait_minutes = predictWaitTime(c.current_queue, c.avg_processing_minutes, c.active_counters).estimatedMinutes;
      if (lat && lng) c.distance_km = getDistanceKm(parseFloat(lat), parseFloat(lng), c.location_lat, c.location_lng);
      return c;
    });

    if (crop) centers = centers.filter(c => c.crops_accepted.some(cr => cr.toLowerCase().includes(String(crop).toLowerCase())));
    if (district) centers = centers.filter(c => c.district && c.district.toLowerCase().includes(String(district).toLowerCase()));
    if (lat && lng) centers.sort((a, b) => a.distance_km - b.distance_km);

    res.json(centers);
  },

  /** `?date=YYYY-MM-DD` gives the slots of another day. The queue is always today's. */
  async getStatus(req, res) {
    const today = indiaDay();
    const date = req.query.date || today;
    if (!isDay(date)) return res.status(400).json({ error: 'date must look like 2026-12-31.' });

    const row = await prepareGet('SELECT * FROM procurement_centers WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Center not found.' });
    const center = publicCenter(row);

    const [bookings, completed, slots] = await Promise.all([
      prepareAll(
        // Public answer: no names, farmer ids or token ids.
        `SELECT slot_time, crop_type, status FROM bookings WHERE center_id = ? AND slot_date = ? AND status IN ('booked','queued','in_progress') AND ${notDemo('farmer_id')} ORDER BY CASE WHEN status = 'in_progress' THEN 0 ELSE 1 END, slot_time, id`,
        [center.id, today]
      ),
      prepareGet(`SELECT COUNT(*) as count FROM bookings WHERE center_id = ? AND slot_date = ? AND status = 'completed' AND ${notDemo('farmer_id')}`, [center.id, today]),
      slotsFor(center, date)
    ]);

    res.json({
      center,
      queue: {
        length: bookings.length,
        bookings: bookings.map((b, i) => ({ queue_position: i + 1, ...b })),
        completed_today: completed ? completed.count : 0,
        wait_estimate: predictWaitTime(bookings.length, center.avg_processing_minutes, center.active_counters)
      },
      date,
      slots
    });
  },

  /** Staff only: the number that gets this mandi's bookings. `null` removes it. */
  async setWhatsApp(req, res) {
    const { number } = req.body || {};
    const digits = number === null ? null : String(number ?? '').replace(/[\s()+-]/g, '');
    if (digits !== null && !/^91[6-9]\d{9}$/.test(digits)) return res.status(400).json({ error: 'Send an Indian mobile number with 91 in front, or null.' });
    const row = await prepareGet('SELECT id, name FROM procurement_centers WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Center not found.' });
    await prepareRun('UPDATE procurement_centers SET whatsapp_number = ? WHERE id = ?', [digits, row.id]);
    await prepareRun(
      'INSERT INTO audit_logs (action, entity_type, entity_id, actor_id, actor_type, details) VALUES (?, ?, ?, ?, ?, ?)',
      ['mandi_whatsapp_set', 'center', row.id, null, 'staff', JSON.stringify({ ends_with: digits && digits.slice(-4) })]
    );
    res.json({ success: true, center: row.name, whatsapp: digits ? `••••${digits.slice(-4)}` : null });
  }
};

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

module.exports = centerController;
