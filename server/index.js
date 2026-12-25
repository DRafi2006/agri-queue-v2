require('dotenv').config({ override: true });
const express = require('express');
const cors = require('cors');
const { getDb, dbKind } = require('./db');
const { loginEnabled } = require('./utils/security');
const { smsReady } = require('./utils/smsService');
const { whatsappReady } = require('./services/whatsappService');
const { aiReady } = require('./services/aiService');
const { pricesReady } = require('./services/mandiPrices');

const app = express();
const PORT = process.env.PORT || 5000;

// Behind Vercel or Render the caller's address comes from the proxy; login limits need the real one.
if (process.env.VERCEL || process.env.RENDER) app.set('trust proxy', 1);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.url.startsWith('/api')) {
      console.log(`${req.method} ${req.url} ${res.statusCode} ${duration}ms`);
    }
  });
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/farmers', require('./routes/farmers'));
app.use('/api/centers', require('./routes/centers'));
app.use('/api/doctor', require('./routes/doctor'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/tokens', require('./routes/tokens'));
app.use('/api/queue', require('./routes/queue'));
app.use('/api/market-prices', require('./routes/marketPrices'));
app.use('/api/schemes', require('./routes/schemes'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/seeds', require('./routes/seedRoutes'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/transport', require('./routes/transportRoutes'));
app.use('/api/ai-agent', require('./routes/aiAgent'));
app.use('/api/whatsapp', require('./routes/whatsapp'));

app.get('/api/health', async (req, res) => {
  const database = await getDb().then(dbKind, () => 'down');
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0', name: 'AgriQueue API',
    // Which services have their settings. Says nothing about the settings themselves.
    services: { login: loginEnabled, sms: smsReady(), whatsapp: whatsappReady(), ai: aiReady(), prices: pricesReady(), database } });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'The request is too large.', code: 'photo_big' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request could not be read.' });
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Vercel Serverless Function Support
if (process.env.VERCEL) {
  module.exports = app;
} else {
  // Initialize database then start server locally
  async function start() {
    await getDb();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`\n  🌾 AgriQueue API Server running on http://localhost:${PORT}\n`);
    });
  }

  start().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
