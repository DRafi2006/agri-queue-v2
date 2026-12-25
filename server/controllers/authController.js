const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { prepareGet, prepareAll, prepareRun } = require('../db');
const { JWT_SECRET, loginEnabled, isDemoMobile, demoLogin, safeEqual, createLimiter } = require('../utils/security');
const { generateOtp, smsReady, verifyReady, sendSms, startVerify, checkVerify } = require('../utils/smsService');

const OTP_TTL = 5 * 60 * 1000;
const RESEND_WAIT = 30 * 1000;
const MAX_ATTEMPTS = 5;

const mobileLimit = createLimiter(5, 60 * 60 * 1000);
const ipLimit = createLimiter(30, 15 * 60 * 1000);
const checkLimit = createLimiter(60, 15 * 60 * 1000);

// Codes are kept in the database, as a keyed hash, so a restart or a second server does not lose them.
const hashOtp = (mobile, otp) => crypto.createHmac('sha256', JWT_SECRET).update(`${mobile}:${otp}`).digest('hex');
const forget = (mobile) => prepareRun('DELETE FROM login_codes WHERE mobile = ?', [mobile]);

const fail = (res, status, code, error) => res.status(status).json({ error, code });
const isText = (v) => typeof v === 'string' && v.length > 0 && v.length <= 64;

/** One code every 30 seconds and five an hour for each number. */
async function canSend(mobile) {
  const last = await prepareGet('SELECT sent_at FROM login_codes WHERE mobile = ?', [mobile]);
  if (last && Date.now() - Number(last.sent_at) < RESEND_WAIT) return false;
  return mobileLimit(mobile);
}

/** Sends a new code. With `show` nothing is texted: the caller displays the code instead. */
async function issueOtp(mobile, show) {
  const now = Date.now();
  await prepareRun('DELETE FROM login_codes WHERE expires_at < ?', [now]);
  const byVerify = !show && verifyReady();
  const otp = byVerify ? null : generateOtp();
  await prepareRun(
    'REPLACE INTO login_codes (mobile, code_hash, attempts, sent_at, expires_at) VALUES (?, ?, 0, ?, ?)',
    [mobile, otp && hashOtp(mobile, otp), now, now + OTP_TTL]
  );
  const result = show ? 'sent' : byVerify ? await startVerify(mobile) : await sendSms(mobile, otp);
  if (result !== 'sent' && result !== 'wait') await forget(mobile);
  return { otp, result };
}

/** right, wrong, expired or failed */
async function checkOtp(mobile, otp) {
  const stored = await prepareGet('SELECT * FROM login_codes WHERE mobile = ?', [mobile]);
  if (!stored?.code_hash) {
    if (!verifyReady()) return 'expired';
    const result = await checkVerify(mobile, otp);
    if (result === 'right') await forget(mobile);
    return result;
  }
  // The attempt is counted before the code is compared, so guesses sent at the same moment all count.
  const counted = await prepareRun('UPDATE login_codes SET attempts = attempts + 1 WHERE mobile = ? AND attempts < ?', [mobile, MAX_ATTEMPTS]);
  if (Number(stored.expires_at) < Date.now() || counted.changes !== 1) {
    await forget(mobile);
    return 'expired';
  }
  if (!safeEqual(hashOtp(mobile, otp), stored.code_hash)) {
    if (stored.attempts + 1 < MAX_ATTEMPTS) return 'wrong';
    await forget(mobile);
    return 'expired';
  }
  // Only one request can delete the row, so one code can only log in once.
  const used = await prepareRun('DELETE FROM login_codes WHERE mobile = ? AND code_hash = ?', [mobile, stored.code_hash]);
  return used.changes === 1 ? 'right' : 'expired';
}

async function findById(farmerId, aadhaar) {
  if (isText(farmerId)) return prepareGet('SELECT mobile FROM farmers WHERE farmer_id = ?', [farmerId]);
  const all = await prepareAll('SELECT mobile, aadhaar_hash FROM farmers WHERE aadhaar_hash IS NOT NULL');
  for (const f of all) {
    if (await bcrypt.compare(aadhaar, f.aadhaar_hash)) return f;
  }
  return null;
}

const authController = {
  async login(req, res) {
    try {
      if (!loginEnabled) return fail(res, 503, 'login_unavailable', 'Login is not set up on this server yet.');

      const { mobile, farmer_id, aadhaar } = req.body || {};
      const byMobile = typeof mobile === 'string' && /^[6-9]\d{9}$/.test(mobile);
      if (!byMobile && (mobile || (!isText(farmer_id) && !isText(aadhaar)))) {
        return fail(res, 400, 'bad_mobile', 'Enter a 10-digit mobile number.');
      }

      const isDemo = byMobile && isDemoMobile(mobile);
      const devCodes = demoLogin && !smsReady();
      if (!isDemo && !devCodes) {
        if (!smsReady()) {
          console.warn('[Login] No SMS service. Set TWILIO_VERIFY_SERVICE_SID (or TWILIO_PHONE_NUMBER) to send codes, DEMO_MOBILES for a shared demo account, or DEMO_LOGIN=true for local development.');
          return fail(res, 503, 'login_unavailable', 'We cannot send login codes right now.');
        }
        if (!ipLimit(req.ip)) return fail(res, 429, 'otp_wait', 'Too many requests. Please try again later.');
      }

      if (!byMobile) {
        // Same answer whether or not the ID exists, so IDs cannot be looked up here.
        const answer = { success: true, message: 'If this ID is registered, a code was sent to its mobile number.' };
        const farmer = await findById(farmer_id, aadhaar);
        if (farmer && devCodes) answer.demo_otp = (await issueOtp(farmer.mobile, true)).otp;
        else if (farmer && await canSend(farmer.mobile)) await issueOtp(farmer.mobile, false);
        return res.json(answer);
      }

      const show = isDemo || devCodes;
      if (!show && !await canSend(mobile)) return fail(res, 429, 'otp_wait', 'Please wait before asking for another code.');

      const { otp, result } = await issueOtp(mobile, show);
      if (result === 'wait') return fail(res, 429, 'otp_wait', 'Please wait before asking for another code.');
      if (result === 'bad_mobile') return fail(res, 400, 'bad_mobile', 'This number cannot receive a code.');
      if (result !== 'sent') return fail(res, 502, 'login_unavailable', 'We cannot send login codes right now.');

      return res.json({
        success: true,
        message: `OTP sent to ${mobile.replace(/(\d{2})\d{6}(\d{2})/, '$1******$2')}`,
        resend_after: RESEND_WAIT / 1000,
        ...(show && { demo_otp: otp })
      });
    } catch (err) {
      console.error('Login error:', err.message);
      return res.status(500).json({ error: 'Login failed.' });
    }
  },

  async verifyOtp(req, res) {
    try {
      if (!loginEnabled) return fail(res, 503, 'login_unavailable', 'Login is not set up on this server yet.');

      const { mobile, otp } = req.body || {};
      if (!isText(mobile) || !isText(otp)) {
        return res.status(400).json({ error: 'Mobile and OTP are required.' });
      }

      if (!/^[6-9]\d{9}$/.test(mobile) || !/^\d{4,10}$/.test(otp)) return fail(res, 401, 'otp_wrong', 'Invalid OTP. Please try again.');
      if (!checkLimit(req.ip)) return fail(res, 429, 'otp_wait', 'Too many requests. Please try again later.');

      const result = await checkOtp(mobile, otp);
      if (result === 'failed') return fail(res, 502, 'login_unavailable', 'We cannot check login codes right now.');
      if (result === 'expired') return fail(res, 401, 'otp_expired', 'This code no longer works. Please request a new OTP.');
      if (result !== 'right') return fail(res, 401, 'otp_wrong', 'Invalid OTP. Please try again.');

      let farmer = await prepareGet('SELECT * FROM farmers WHERE mobile = ?', [mobile]);
      if (!farmer) {
        // The account is created only once the number is proven.
        await prepareRun(
          'INSERT INTO farmers (name, mobile, farmer_id) VALUES (?, ?, ?)',
          ['New Farmer', mobile, `FRM${Date.now().toString(36).toUpperCase()}`]
        );
        farmer = await prepareGet('SELECT * FROM farmers WHERE mobile = ?', [mobile]);
      }

      const token = jwt.sign(
        { id: farmer.id, mobile: farmer.mobile, name: farmer.name, farmer_id: farmer.farmer_id },
        JWT_SECRET,
        { expiresIn: '7d', algorithm: 'HS256' }
      );

      await prepareRun(
        'INSERT INTO audit_logs (action, entity_type, entity_id, actor_id, details) VALUES (?, ?, ?, ?, ?)',
        ['login', 'farmer', farmer.id, farmer.id, JSON.stringify({ method: 'otp' })]
      );

      return res.json({
        success: true,
        token,
        farmer: {
          id: farmer.id,
          name: farmer.name,
          mobile: farmer.mobile,
          farmer_id: farmer.farmer_id,
          village: farmer.village,
          district: farmer.district,
          land_size: farmer.land_size,
          crop_types: typeof farmer.crop_types === 'string' ? JSON.parse(farmer.crop_types || '[]') : (farmer.crop_types || []),
          preferred_language: farmer.preferred_language
        }
      });
    } catch (err) {
      console.error('OTP verification error:', err.message);
      return res.status(500).json({ error: 'Login failed.' });
    }
  }
};

module.exports = authController;
