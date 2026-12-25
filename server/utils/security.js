const crypto = require('crypto');

const isProduction = process.env.NODE_ENV === 'production' || !!process.env.VERCEL || !!process.env.RENDER;

// Values that have been published in this repository can never be used to sign logins.
const PUBLISHED_SECRETS = ['agriqueue-secret-key-2025', 'your_jwt_secret_here'];
const configured = process.env.JWT_SECRET || '';
const hasSecret = configured.length >= 16 && !PUBLISHED_SECRETS.includes(configured);

if (!hasSecret) {
  console.warn(isProduction
    ? '[Security] JWT_SECRET is missing, too short or a published example. Login is disabled until it is set.'
    : '[Security] JWT_SECRET is not set. Using a random one: everyone is logged out when the server restarts.');
}

const JWT_SECRET = hasSecret ? configured : crypto.randomBytes(32).toString('hex');
// Several production instances would each make up their own random secret, so refuse to log anyone in.
const loginEnabled = hasSecret || !isProduction;

const demoMobiles = (process.env.DEMO_MOBILES || '').split(',').map((m) => m.trim()).filter((m) => /^[6-9]\d{9}$/.test(m));
/** Shared accounts whose code is shown to everyone on purpose. */
const isDemoMobile = (mobile) => demoMobiles.includes(mobile);
/**
 * SQL condition that leaves out demo visits, which are practice: they take no place and are in nobody's line.
 * The numbers are checked above to be digits only.
 */
const notDemo = (column) => (demoMobiles.length
  ? `${column} NOT IN (SELECT id FROM farmers WHERE mobile IN (${demoMobiles.map((m) => `'${m}'`).join(',')}))`
  : '1 = 1');
/** Local development only: show the code for any number. */
const demoLogin = process.env.DEMO_LOGIN === 'true' && !isProduction;

/** Compares two secrets without revealing through timing how much of them matches. */
function safeEqual(a, b) {
  const hash = (v) => crypto.createHash('sha256').update(String(v)).digest();
  return crypto.timingSafeEqual(hash(a), hash(b));
}

/** Allows `max` calls per key in each time window. */
function createLimiter(max, windowMs) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, hit] of hits) if (hit.resetAt < now) hits.delete(key);
  }, 60000).unref();
  return (key) => {
    const now = Date.now();
    const hit = hits.get(key);
    if (!hit || hit.resetAt < now) { hits.set(key, { count: 1, resetAt: now + windowMs }); return true; }
    hit.count += 1;
    return hit.count <= max;
  };
}

module.exports = { isProduction, JWT_SECRET, loginEnabled, demoMobiles, isDemoMobile, notDemo, demoLogin, safeEqual, createLimiter };
