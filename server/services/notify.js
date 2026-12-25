const { prepareGet, prepareRun } = require('../db');
const { indiaClock } = require('../utils/indiaDate');
const { farmerText, mandiText } = require('../utils/messages');
const { whatsappReady, sendWhatsApp } = require('./whatsappService');
const { isDemoMobile } = require('../utils/security');

const prefsOf = (value) => { try { return (typeof value === 'string' ? JSON.parse(value) : value) || {}; } catch { return {}; } };
/** Farmers get WhatsApp messages only after they switched them on themselves. The demo account never does. */
const wantsWhatsApp = (farmer) => !isDemoMobile(farmer.mobile) && prefsOf(farmer.notification_prefs).whatsapp_opt_in === true;

const load = (id) => prepareGet(`
  SELECT b.*, f.name as farmer_name, f.mobile, f.preferred_language, f.notification_prefs,
         pc.name as mandi, pc.whatsapp_number, t.token_code
  FROM bookings b JOIN farmers f ON b.farmer_id = f.id JOIN procurement_centers pc ON b.center_id = pc.id
  LEFT JOIN tokens t ON t.booking_id = b.id WHERE b.id = ?`, [id]);

/** Claims an event for a booking. False when it was already announced, so nobody hears the same thing twice. */
async function claim(bookingId, audience, event, status) {
  try {
    const row = await prepareRun('INSERT INTO message_log (booking_id, audience, event, status) VALUES (?, ?, ?, ?)', [bookingId, audience, event, status]);
    return row.lastInsertRowid;
  } catch (err) {
    if (!/unique|duplicate/i.test(err.message)) console.error('[Notify] Could not log a message:', err.message);
    return null;
  }
}

async function deliver(logId, message) {
  const sent = await sendWhatsApp(message);
  await prepareRun(
    "UPDATE message_log SET provider_sid = ?, error_code = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'sending'",
    [sent.sid || null, sent.error || null, sent.status, logId]
  );
}

async function tellFarmer(b, event, extra = {}) {
  const status = !whatsappReady() ? 'not_set_up' : !wantsWhatsApp(b) ? 'not_wanted' : 'sending';
  const logId = await claim(b.id, 'farmer', event, status);
  if (!logId) return;
  const { title, body, values } = farmerText(event, b.preferred_language, { ...b, ...extra });
  await prepareRun('INSERT INTO notifications (farmer_id, type, title, message) VALUES (?, ?, ?, ?)', [b.farmer_id, event === 'your_turn' ? 'turn_arrived' : event, title, body]);
  if (status === 'sending') await deliver(logId, { to: `91${b.mobile}`, event, language: b.preferred_language || 'en', values, body });
}

async function tellMandi(b, event) {
  if (isDemoMobile(b.mobile)) return;
  const status = !whatsappReady() ? 'not_set_up' : !b.whatsapp_number ? 'no_number' : 'sending';
  const logId = await claim(b.id, 'mandi', event, status);
  if (!logId || status !== 'sending') return;
  await deliver(logId, { to: b.whatsapp_number, event, ...mandiText(event, b) });
}

/** Waits for the sends, because a serverless host stops the moment the answer is out. Never throws. */
async function notifyBooking(bookingId, event) {
  try {
    const b = await load(bookingId);
    if (!b) return;
    await Promise.all([
      tellFarmer(b, event),
      event === 'booking_confirmed' && tellMandi(b, 'mandi_new_booking'),
      event === 'booking_cancelled' && tellMandi(b, 'mandi_cancelled')
    ]);
  } catch (err) {
    console.error('[Notify] Failed:', err.message);
  }
}

/** Not before the last hour ahead of the slot: at 8 AM nobody should be called in for 2 PM. */
async function notifySoon(visits) {
  try {
    const now = indiaClock().slice(11);
    const inAnHour = `${String(Number(now.slice(0, 2)) + 1).padStart(2, '0')}${now.slice(2)}`;
    await Promise.all(visits.filter((v) => v.slot_time <= inAnHour).map(async (v) => tellFarmer(await load(v.id), 'turn_soon', { ahead: v.ahead })));
  } catch (err) {
    console.error('[Notify] Failed:', err.message);
  }
}

module.exports = { notifyBooking, notifySoon, prefsOf };
