const { prepareGet, prepareAll, prepareRun } = require('../db');
const { indiaDay } = require('../utils/indiaDate');
const { farmerText, day, clock } = require('../utils/messages');
const { whatsappReady, publicUrl } = require('../services/whatsappService');
const { prefsOf } = require('../services/notify');
const { isDemoMobile } = require('../utils/security');
const { callToken, finishToken, lineToday } = require('../services/queueService');

const RANK = ['sending', 'accepted', 'queued', 'sent', 'delivered', 'read'];

/** Only Twilio can sign with our auth token, so nobody else can move the queue through these addresses. */
function fromTwilio(req, res, next) {
  if (!whatsappReady()) return res.status(503).json({ error: 'WhatsApp is not set up on this server.' });
  const url = `${publicUrl() || `${req.protocol}://${req.get('host')}`}${req.originalUrl}`;
  const valid = require('twilio').validateRequest(process.env.TWILIO_AUTH_TOKEN, req.get('x-twilio-signature') || '', url, req.body || {});
  if (!valid) return res.status(403).json({ error: 'Invalid signature.' });
  next();
}

const xml = (v) => String(v).replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
const reply = (res, body) => res.type('text/xml').send(`<?xml version="1.0" encoding="UTF-8"?><Response>${body ? `<Message>${xml(body)}</Message>` : ''}</Response>`);

async function setOptIn(farmerId, on) {
  const row = await prepareGet('SELECT notification_prefs FROM farmers WHERE id = ?', [farmerId]);
  const prefs = { ...prefsOf(row.notification_prefs), whatsapp_opt_in: on, whatsapp_changed_at: new Date().toISOString() };
  await prepareRun('UPDATE farmers SET notification_prefs = ? WHERE id = ?', [JSON.stringify(prefs), farmerId]);
}

/** CALL, DONE and QUEUE from a mandi's registered number. */
async function mandiCommand(centers, text) {
  const centerIds = centers.map((c) => c.id);
  const [word, code] = text.toUpperCase().split(/\s+/);
  if (word === 'CALL' || word === 'DONE') {
    if (!code) return `Write ${word} and the token, for example: ${word} AQ-ABCD2345-EFGH6789`;
    const { status, body } = await (word === 'CALL' ? callToken : finishToken)(code, { centerIds, by: 'whatsapp' });
    return status === 200 ? `${code}: ${word === 'CALL' ? 'called to the counter' : 'completed'}.` : `${code}: ${body.error}`;
  }
  if (word === 'QUEUE') {
    const parts = await Promise.all(centers.map(async (c) => {
      const line = await lineToday(c.id);
      const rows = line.slice(0, 10).map((b, i) => `${i + 1}. ${clock(b.slot_time)} ${b.token_code}${b.status === 'in_progress' ? ' (at the counter)' : ''}`);
      return `${c.name}, ${day(indiaDay())}: ${line.length} waiting\n${rows.join('\n')}`.trim();
    }));
    return parts.join('\n\n');
  }
  return 'AgriQueue commands:\nQUEUE: today\'s line\nCALL <token>: farmer is at the counter\nDONE <token>: farmer is finished\nSTOP: no more messages';
}

async function farmerCommand(farmer, text) {
  const word = text.toUpperCase().split(/\s+/)[0];
  if (word === 'STOP') { await setOptIn(farmer.id, false); return 'WhatsApp updates are off. Reply START to switch them on again.'; }
  if (word === 'START') { await setOptIn(farmer.id, true); return 'WhatsApp updates are on. Reply STOP to switch them off.'; }
  const b = await prepareGet(`
    SELECT b.*, pc.name as mandi, t.token_code FROM bookings b JOIN procurement_centers pc ON b.center_id = pc.id LEFT JOIN tokens t ON t.booking_id = b.id
    WHERE b.farmer_id = ? AND b.slot_date >= ? AND b.status IN ('booked','queued','in_progress') ORDER BY b.slot_date, b.slot_time LIMIT 1`, [farmer.id, indiaDay()]);
  if (!b) return 'You have no mandi visit booked. Reply STOP to switch off updates.';
  return farmerText(b.status === 'in_progress' ? 'your_turn' : 'booking_confirmed', farmer.preferred_language, { ...b, farmer_name: farmer.name }).body;
}

const whatsappController = {
  fromTwilio,

  async getMine(req, res) {
    const farmer = await prepareGet('SELECT notification_prefs FROM farmers WHERE id = ?', [req.farmer.id]);
    res.json({ available: whatsappReady() && !isDemoMobile(req.farmer.mobile), on: prefsOf(farmer.notification_prefs).whatsapp_opt_in === true });
  },

  async setMine(req, res) {
    if (typeof req.body?.on !== 'boolean') return res.status(400).json({ error: '"on" must be true or false.' });
    if (isDemoMobile(req.farmer.mobile)) return res.status(403).json({ error: 'Not available in the demo account.' });
    await setOptIn(req.farmer.id, req.body.on);
    res.json({ available: whatsappReady(), on: req.body.on });
  },

  /** Delivery reports. They can arrive out of order, so a message never goes back a step. */
  async status(req, res) {
    const { MessageSid, MessageStatus, ErrorCode } = req.body;
    const row = MessageSid && await prepareGet('SELECT id, status FROM message_log WHERE provider_sid = ?', [MessageSid]);
    const bad = MessageStatus === 'failed' || MessageStatus === 'undelivered';
    if (row && (bad || RANK.indexOf(MessageStatus) > RANK.indexOf(row.status))) {
      await prepareRun('UPDATE message_log SET status = ?, error_code = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [MessageStatus, ErrorCode || null, row.id]);
      if (bad) console.warn(`[WhatsApp] Message ${row.id} ${MessageStatus}: error ${ErrorCode || 'unknown'}`);
    }
    res.sendStatus(204);
  },

  async incoming(req, res) {
    const number = String(req.body.From || '').replace(/\D/g, '');
    const text = String(req.body.Body || '').trim().slice(0, 200);
    if (!number || !text) return reply(res);

    const centers = await prepareAll('SELECT id, name FROM procurement_centers WHERE whatsapp_number = ?', [number]);
    if (centers.length) {
      if (/^stop\b/i.test(text)) {
        await prepareRun('UPDATE procurement_centers SET whatsapp_number = NULL WHERE whatsapp_number = ?', [number]);
        return reply(res, 'This number gets no more mandi messages.');
      }
      return reply(res, await mandiCommand(centers, text));
    }
    const farmer = number.startsWith('91') && await prepareGet('SELECT id, name, preferred_language FROM farmers WHERE mobile = ?', [number.slice(2)]);
    reply(res, farmer ? await farmerCommand(farmer, text) : 'This number is not registered with AgriQueue. Log in to the app with this number first.');
  }
};

module.exports = whatsappController;
