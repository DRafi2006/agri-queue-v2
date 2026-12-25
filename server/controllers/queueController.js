const { prepareGet } = require('../db');
const { predictWaitTime } = require('../utils/waitTimePredictor');
const { indiaDay } = require('../utils/indiaDate');
const { notDemo } = require('../utils/security');
const { lineToday, placeOf } = require('../services/queueService');

const queueController = {
  async getStatus(req, res) {
    const centerId = req.params.centerId;
    const center = await prepareGet('SELECT * FROM procurement_centers WHERE id = ?', [centerId]);
    if (!center) return res.status(404).json({ error: 'Center not found.' });

    const today = indiaDay();

    const queue = await lineToday(centerId, req.farmer?.id);

    const completed = await prepareGet(
      `SELECT COUNT(*) as count FROM bookings WHERE center_id = ? AND slot_date = ? AND status = 'completed' AND ${notDemo('farmer_id')}`,
      [centerId, today]
    );

    const waitEstimate = predictWaitTime(queue.length, center.avg_processing_minutes, center.active_counters);
    const serving = queue.filter(b => b.status === 'in_progress');

    res.json({
      center_id: centerId, center_name: center.name, is_open: !!center.is_open,
      timestamp: new Date().toISOString(),
      queue: {
        total: queue.length, waiting: queue.filter(b => b.status !== 'in_progress').length,
        serving: serving.length, completed_today: completed ? completed.count : 0,
        positions: queue.map((b, i) => ({
          position: i + 1, token: b.farmer_id === req.farmer?.id ? b.token_code : null, status: b.status,
          farmer_name: b.farmer_name ? b.farmer_name.charAt(0) + '***' : 'Anonymous',
          slot_time: b.slot_time, crop: b.crop_type
        }))
      },
      wait_estimate: waitEstimate, active_counters: center.active_counters
    });
  },

  /** Staff only: today's line with names and token codes, which the public answer above leaves out. */
  async getStaffLine(req, res) {
    const center = await prepareGet('SELECT id, name FROM procurement_centers WHERE id = ?', [req.params.centerId]);
    if (!center) return res.status(404).json({ error: 'Center not found.' });

    const date = indiaDay();
    const line = await lineToday(center.id);
    const completed = await prepareGet(
      `SELECT COUNT(*) as count FROM bookings WHERE center_id = ? AND slot_date = ? AND status = 'completed' AND ${notDemo('farmer_id')}`,
      [center.id, date]
    );
    res.json({
      center_id: center.id, center_name: center.name, date, timestamp: new Date().toISOString(),
      completed_today: Number(completed.count),
      line: line.map((b) => ({
        booking_id: b.id, token_code: b.token_code, status: b.status, farmer_name: b.farmer_name,
        slot_time: b.slot_time, crop: b.crop_type, quantity: b.estimated_quantity
      }))
    });
  },

  async getFarmerPosition(req, res) {
    const { centerId, farmerId } = req.params;
    if (Number(farmerId) !== req.farmer.id) return res.status(403).json({ error: "Cannot see another farmer's token." });
    const today = indiaDay();

    const center = await prepareGet('SELECT * FROM procurement_centers WHERE id = ?', [centerId]);
    if (!center) return res.status(404).json({ error: 'Center not found.' });

    const booking = await prepareGet(`
      SELECT b.*, t.token_code, t.qr_data, t.status as token_status
      FROM bookings b LEFT JOIN tokens t ON t.booking_id = b.id
      WHERE b.center_id = ? AND b.farmer_id = ? AND b.slot_date = ? AND b.status != 'cancelled'
      ORDER BY b.created_at DESC LIMIT 1
    `, [centerId, farmerId, today]);

    if (!booking) return res.status(404).json({ error: 'No active booking found for this center today.' });

    const place = await placeOf(booking, center);

    res.json({
      booking_id: booking.id, queue_position: place.position,
      people_ahead: place.ahead, status: booking.status,
      token_code: booking.token_code, qr_data: booking.qr_data,
      slot_time: booking.slot_time, wait_estimate: place.wait, center_name: center.name
    });
  }
};

module.exports = queueController;
