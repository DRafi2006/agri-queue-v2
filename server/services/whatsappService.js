const { twilioClient, hasTwilio } = require('./twilioClient');

const whatsappReady = () => hasTwilio() && !!process.env.TWILIO_WHATSAPP_NUMBER;
const address = (number) => `whatsapp:${String(number).startsWith('+') ? number : `+${number}`}`;

/** The public https address of this API, needed for delivery reports. */
function publicUrl() {
  const { API_PUBLIC_URL, RENDER_EXTERNAL_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  return (API_PUBLIC_URL || RENDER_EXTERNAL_URL || (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`) || '').replace(/\/+$/, '');
}

/**
 * WhatsApp only delivers approved templates to people who have not written to us in the last 24 hours.
 * TWILIO_WA_<EVENT> holds a template's id, and TWILIO_WA_<EVENT>_<LANGUAGE> a translated one.
 */
const templateFor = (event, language) =>
  process.env[`TWILIO_WA_${event}_${language}`.toUpperCase()] || process.env[`TWILIO_WA_${event}`.toUpperCase()] || '';

/** Sends one message. Never throws: a visit must not fail because WhatsApp did. */
async function sendWhatsApp({ to, event, language = 'en', values, body }) {
  const template = templateFor(event, language);
  const base = publicUrl();
  try {
    const message = await twilioClient().messages.create({
      from: address(process.env.TWILIO_WHATSAPP_NUMBER),
      to: address(to),
      ...(template
        ? { contentSid: template, contentVariables: JSON.stringify(Object.fromEntries(values.map((v, i) => [i + 1, String(v)]))) }
        : { body }),
      ...(base.startsWith('https://') && { statusCallback: `${base}/api/whatsapp/status` })
    });
    return { status: message.status || 'queued', sid: message.sid };
  } catch (err) {
    console.error(`[WhatsApp] ${event} not sent:`, err.code || err.status || '', err.message);
    return { status: 'failed', error: String(err.code || err.status || 'error').slice(0, 20) };
  }
}

module.exports = { whatsappReady, publicUrl, sendWhatsApp };
