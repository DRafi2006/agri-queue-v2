const crypto = require('crypto');
const { twilioClient, hasTwilio } = require('../services/twilioClient');

const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

/**
 * Twilio Verify makes, texts and checks the code itself. It is the better choice for India, where every
 * text needs a registered template, and it works when several copies of this server run side by side.
 */
const verifyReady = () => hasTwilio() && !!process.env.TWILIO_VERIFY_SERVICE_SID;
/** Plain texts from a number of your own, with codes made and checked by this server. */
const plainReady = () => hasTwilio() && !!process.env.TWILIO_PHONE_NUMBER;
const smsReady = () => verifyReady() || plainReady();

const reason = (err) => `${err.code || err.status || ''} ${err.message}`.trim();
const service = () => twilioClient().verify.v2.services(process.env.TWILIO_VERIFY_SERVICE_SID);

/** Texts a code made by this server. The code itself is never logged. */
async function sendSms(mobile, otp) {
  try {
    await twilioClient().messages.create({
      body: `Your AgriQueue OTP is: ${otp}. Valid for 5 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: `+91${mobile}`
    });
    return 'sent';
  } catch (err) {
    console.error('[Login] Twilio SMS failed:', reason(err));
    return 'failed';
  }
}

/** Asks Verify to text a code: sent, wait, bad_mobile or failed. */
async function startVerify(mobile) {
  try {
    await service().verifications.create({ to: `+91${mobile}`, channel: 'sms' });
    return 'sent';
  } catch (err) {
    console.error('[Login] Twilio Verify could not send:', reason(err));
    if (err.code === 60203 || err.status === 429) return 'wait';
    return [60200, 60205, 21211, 21614].includes(err.code) ? 'bad_mobile' : 'failed';
  }
}

/** Asks Verify about a code: right, wrong, expired or failed. */
async function checkVerify(mobile, code) {
  try {
    const check = await service().verificationChecks.create({ to: `+91${mobile}`, code });
    if (check.status === 'approved') return 'right';
    return check.status === 'pending' ? 'wrong' : 'expired';
  } catch (err) {
    // Twilio forgets a code once it is used, too old or guessed too often, and then answers "not found".
    if (err.status === 404 || err.code === 60202) return 'expired';
    if (err.code === 60200) return 'wrong';
    console.error('[Login] Twilio Verify could not check:', reason(err));
    return 'failed';
  }
}

module.exports = { generateOtp, smsReady, verifyReady, sendSms, startVerify, checkVerify };
