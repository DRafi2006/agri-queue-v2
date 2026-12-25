const { prepareGet } = require('../db');
const { callToken, finishToken } = require('../services/queueService');

/** The staff page says which mandi it is open for, so a token of another mandi is not used up by mistake. */
async function ofOtherMandi(req, res) {
  const here = req.body?.center_id;
  if (here === undefined || here === null) return false;
  const token = await prepareGet('SELECT b.center_id FROM tokens t JOIN bookings b ON t.booking_id = b.id WHERE t.token_code = ?', [String(req.params.id)]);
  if (!token || String(token.center_id) === String(here)) return false;
  res.status(409).json({ error: 'This token is for another mandi.', code: 'wrong_mandi' });
  return true;
}

const tokenController = {
  async getById(req, res) {
    const id = String(req.params.id);
    const byNumber = /^\d+$/.test(id); // token numbers can be counted up, codes cannot
    const token = await prepareGet(`
      SELECT t.*, b.farmer_id, b.center_id, b.slot_date, b.slot_time, b.status as booking_status,
             b.queue_position, b.crop_type, b.estimated_quantity,
             pc.name as center_name, pc.address as center_address,
             f.name as farmer_name, f.mobile as farmer_mobile
      FROM tokens t
      JOIN bookings b ON t.booking_id = b.id
      JOIN procurement_centers pc ON b.center_id = pc.id
      JOIN farmers f ON b.farmer_id = f.id
      WHERE ${byNumber ? 't.id' : 't.token_code'} = ?
    `, [id]);

    const isOwner = !!token && req.farmer?.id === token.farmer_id;
    if (!token || (byNumber && !isOwner)) return res.status(404).json({ error: 'Token not found.' });
    if (isOwner) return res.json(token);

    // Whoever scans the QR code sees what the gate needs, and nothing about the farmer.
    const { token_code, status, issued_at, scanned_at, slot_date, slot_time, booking_status, queue_position, crop_type, estimated_quantity, center_name, center_address } = token;
    res.json({ token_code, status, issued_at, scanned_at, slot_date, slot_time, booking_status, queue_position, crop_type, estimated_quantity, center_name, center_address });
  },

  async scan(req, res) {
    if (await ofOtherMandi(req, res)) return;
    const { status, body } = await callToken(req.params.id);
    res.status(status).json(body);
  },

  async complete(req, res) {
    if (await ofOtherMandi(req, res)) return;
    const { status, body } = await finishToken(req.params.id);
    res.status(status).json(body);
  }
};

module.exports = tokenController;
