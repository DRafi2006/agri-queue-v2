let client = null;

/** Created on first use, so the server starts without Twilio settings. */
function twilioClient() {
  client ||= require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN, { timeout: 8000 });
  return client;
}
const hasTwilio = () => !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN);

module.exports = { twilioClient, hasTwilio };
