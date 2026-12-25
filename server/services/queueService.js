const { prepareGet, prepareAll, prepareRun } = require('../db');
const { predictWaitTime } = require('../utils/waitTimePredictor');
const { indiaDay } = require('../utils/indiaDate');
const { notifyBooking, notifySoon } = require('./notify');
const { notDemo } = require('../utils/security');

const ACTIVE = "('booked','queued','in_progress')";

/** Farmers still to be served before this visit: earlier slots first, then whoever booked first. */
async function aheadOf(b, { sameSlot = false } = {}) {
  const row = await prepareGet(
    `SELECT COUNT(*) as count FROM bookings WHERE center_id = ? AND slot_date = ? AND status IN ${ACTIVE} AND id != ? AND ${notDemo('farmer_id')}
     AND (status = 'in_progress' OR (slot_time = ? AND id < ?)${sameSlot ? '' : ' OR slot_time < ?'})`,
    [b.center_id, b.slot_date, b.id, b.slot_time, b.id, ...(sameSlot ? [] : [b.slot_time])]
  );
  return Number(row.count);
}

/** Place in the day's line, and the wait. For a later day the wait starts when the farmer's own slot does. */
async function placeOf(b, center) {
  const today = b.slot_date === indiaDay();
  const ahead = await aheadOf(b);
  const waiting = today ? ahead : await aheadOf(b, { sameSlot: true });
  return {
    ahead,
    position: ahead + 1,
    wait: predictWaitTime(waiting, center.avg_processing_minutes, center.active_counters, today ? undefined : parseInt(b.slot_time, 10))
  };
}

const no = (status, code, error, extra) => ({ status, body: { error, code, ...extra } });

async function findToken(code, centerIds) {
  const token = await prepareGet(
    `SELECT t.*, b.farmer_id, b.center_id, b.slot_date, b.status as booking_status
     FROM tokens t JOIN bookings b ON t.booking_id = b.id WHERE t.token_code = ?`,
    [String(code)]
  );
  // A mandi that writes on WhatsApp may only touch its own tokens.
  return token && (!centerIds || centerIds.includes(token.center_id)) ? token : null;
}

const audit = (action, token, details) => prepareRun(
  'INSERT INTO audit_logs (action, entity_type, entity_id, actor_id, actor_type, details) VALUES (?, ?, ?, ?, ?, ?)',
  [action, 'token', token.id, token.farmer_id, 'staff', JSON.stringify({ token_code: token.token_code, booking_id: token.booking_id, center_id: token.center_id, at: new Date().toISOString(), ...details })]
);

/** The farmer is at the counter: the token is used up and the visit starts. */
async function callToken(code, { centerIds, by = 'scan' } = {}) {
  const token = await findToken(code, centerIds);
  if (!token) return no(404, 'missing', 'Token not found.');
  if (token.status === 'used') return no(400, 'used', 'Token has already been used.', { scanned_at: token.scanned_at });
  if (token.status !== 'active') return no(400, 'cancelled', `Token has been ${token.status}.`);
  if (token.slot_date !== indiaDay()) return no(409, 'wrong_day', `This token is for ${token.slot_date}, not today.`, { slot_date: token.slot_date });

  const used = await prepareRun("UPDATE tokens SET status = 'used', scanned_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'active'", [token.id]);
  if (used.changes !== 1) return no(400, 'used', 'Token has already been used.');
  await prepareRun("UPDATE bookings SET status = 'in_progress', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [token.booking_id]);
  await audit('token_scanned', token, { by });
  await notifyBooking(token.booking_id, 'your_turn');
  return { status: 200, body: { success: true, message: 'Token verified successfully.', token_code: token.token_code, scanned_at: new Date().toISOString() } };
}

/** The farmer is finished, so everyone behind moves up. */
async function finishToken(code, { centerIds, by = 'scan' } = {}) {
  const token = await findToken(code, centerIds);
  if (!token) return no(404, 'missing', 'Token not found.');
  const done = await prepareRun("UPDATE bookings SET status = 'completed', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'in_progress'", [token.booking_id]);
  if (done.changes !== 1) return no(409, 'not_started', `This visit is ${token.booking_status}. Call the token first.`);
  await audit('visit_completed', token, { by });
  await notifyBooking(token.booking_id, 'completed');
  await tellNext(token.center_id);
  return { status: 200, body: { success: true, message: 'Visit completed.', token_code: token.token_code } };
}

/** Today's line, in the order farmers are served. A demo visit is seen only by the demo account itself (`viewerId`). */
const lineToday = (centerId, viewerId = 0) => prepareAll(`
  SELECT b.id, b.farmer_id, b.status, b.slot_time, b.crop_type, b.estimated_quantity, f.name as farmer_name, t.token_code
  FROM bookings b JOIN farmers f ON b.farmer_id = f.id LEFT JOIN tokens t ON t.booking_id = b.id
  WHERE b.center_id = ? AND b.slot_date = ? AND b.status IN ${ACTIVE} AND (${notDemo('b.farmer_id')} OR b.farmer_id = ?)
  ORDER BY CASE WHEN b.status = 'in_progress' THEN 0 ELSE 1 END, b.slot_time, b.id
`, [centerId, indiaDay(), viewerId]);

/** After the line moves, tells the farmers who are nearly at the front to come. */
async function tellNext(centerId) {
  const line = await lineToday(centerId);
  await notifySoon(line.slice(0, 3).map((b, ahead) => ({ ...b, ahead })).filter((b) => b.status !== 'in_progress'));
}

module.exports = { ACTIVE, placeOf, callToken, finishToken, lineToday, tellNext };
