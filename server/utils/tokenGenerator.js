const crypto = require('crypto');
const QRCode = require('qrcode');
const { networkInterfaces } = require('os');

function getLocalIp() {
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

// No 0/O or 1/I, so a code can be read out at the gate. 32 letters, so each random byte maps evenly.
const LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const randomPart = () => Array.from(crypto.randomBytes(8), (b) => LETTERS[b % 32]).join('');

/** QR image that opens the receipt. It carries the secret token code, never a booking number that can be counted up. */
function qrFor(tokenCode) {
  // Without CLIENT_URL, use this computer's network address so a phone can open it
  const baseUrl = process.env.CLIENT_URL || `http://${getLocalIp()}:5173`;
  return QRCode.toDataURL(`${baseUrl}/receipt/${encodeURIComponent(tokenCode)}`, {
    width: 300,
    margin: 2,
    color: { dark: '#2D6A4F', light: '#FFFFFF' },
    errorCorrectionLevel: 'H'
  });
}

/** A new token code that cannot be guessed (80 random bits) and its QR image. */
async function generateToken() {
  const tokenCode = `AQ-${randomPart()}-${randomPart()}`;
  return { tokenCode, qrData: await qrFor(tokenCode) };
}

module.exports = { generateToken, qrFor };
