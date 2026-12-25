const jwt = require('jsonwebtoken');
const { prepareGet } = require('../db');
const { JWT_SECRET, safeEqual } = require('../utils/security');

/** The signed-in farmer, or null. */
async function readFarmer(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;

  let decoded;
  try {
    decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
  // Ids start again when a temporary database is reset, so an old login must not open a new farmer's account.
  const farmer = await prepareGet('SELECT id, mobile FROM farmers WHERE id = ?', [decoded.id ?? null]);
  return farmer && String(farmer.mobile) === String(decoded.mobile) ? { ...decoded, id: farmer.id } : null;
}

async function authMiddleware(req, res, next) {
  try {
    if (!req.headers.authorization) return res.status(401).json({ error: 'Access denied. No token provided.' });
    req.farmer = await readFarmer(req);
    if (!req.farmer) return res.status(401).json({ error: 'Invalid or expired token.' });
    next();
  } catch (err) {
    next(err);
  }
}

async function optionalAuth(req, res, next) {
  try {
    const farmer = await readFarmer(req);
    if (farmer) req.farmer = farmer;
    next();
  } catch (err) {
    next(err);
  }
}

/** Mandi staff send the key from STAFF_SCAN_KEY. Without that setting nobody can scan. */
function staffOnly(req, res, next) {
  const key = process.env.STAFF_SCAN_KEY || '';
  if (key.length < 16) return res.status(503).json({ error: 'Token scanning is not set up on this server.' });
  if (!safeEqual(req.headers['x-staff-key'] || '', key)) return res.status(401).json({ error: 'Staff key required.' });
  next();
}

module.exports = { authMiddleware, optionalAuth, staffOnly };
