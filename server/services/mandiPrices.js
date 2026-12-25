const { prepareGet, prepareAll, prepareRun } = require('../db');
const { indiaDay } = require('../utils/indiaDate');
const { mspOn } = require('../data/msp');

/** The government's daily mandi prices (Agmarknet), published on data.gov.in. */
const FEED = 'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';
const HOUR = 60 * 60 * 1000;
const KEEP_DAYS = 14;

/** The app's crops, and how the feed spells them. Oils, flours, split pulses and green pods are other goods. */
const CROPS = [
  ['Rice', /^paddy/i], ['Wheat', /^wheat$/i], ['Maize', /^maize$/i], ['Cotton', /^(cotton|kapas)$/i], ['Soybean', /^soy(a?)bean$/i],
  ['Groundnut', /^ground ?nut$/i], ['Turmeric', /^turmeric$/i], ['Chilli', /^(dry chillies|chilli red|red chilli)$/i], ['Jowar', /^jowar/i],
  ['Mustard', /^mustard$/i], ['Bajra', /^bajra/i], ['Ragi', /^ragi/i], ['Sugarcane', /^sugarcane$/i], ['Onion', /^onion$/i], ['Tomato', /^tomato$/i],
  ['Tur', /^(arhar|red gram)/i], ['Moong', /^green gram/i], ['Urad', /^black gram/i], ['Gram', /^bengal gram/i]
];
const OTHER_GOODS = /\bdal\b(?!.*whole)|\boil\b|flour|cake/i;
const STATES = { Chattisgarh: 'Chhattisgarh', Uttrakhand: 'Uttarakhand', Orissa: 'Odisha', Pondicherry: 'Puducherry' };

const pricesReady = () => !!process.env.DATA_GOV_API_KEY;

/** One feed record as [crop, variety, mandi, district, state, lowest, highest, usual price, day], or null when it is no use to us. */
function readRecord(record) {
  const r = Object.fromEntries(Object.entries(record).map(([k, v]) => [k.toLowerCase(), String(v ?? '').trim()]));
  const crop = !OTHER_GOODS.test(r.commodity) && CROPS.find(([, name]) => name.test(r.commodity));
  const price = Number(r.modal_price);
  const [d, m, y] = (r.arrival_date || '').split(/[/-]/);
  if (!crop || !r.market || !(price > 0) || !/^\d{4}$/.test(y || '')) return null;
  const day = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  const variety = /^(other|local|)$/i.test(r.variety) || r.variety.toLowerCase() === r.commodity.toLowerCase() ? '' : r.variety;
  return [crop[0], variety, r.market, r.district, STATES[r.state] || r.state, Number(r.min_price) || price, Number(r.max_price) || price, price, day];
}

async function page(offset, signal) {
  const query = new URLSearchParams({ 'api-key': process.env.DATA_GOV_API_KEY, format: 'json', limit: '5000', offset: String(offset) });
  const res = await fetch(`${process.env.DATA_GOV_URL || FEED}?${query}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  if (!Array.isArray(body.records)) throw new Error('no records in the answer');
  return body;
}

async function download() {
  const signal = AbortSignal.timeout(25000);
  const first = await page(0, signal);
  const step = first.records.length;
  const records = [...first.records];
  // The service may give fewer than we ask for. Read on from there, five pages at a time.
  const offsets = [];
  for (let at = step; step && at < Number(first.total) && offsets.length < 40; at += step) offsets.push(at);
  for (let i = 0; i < offsets.length; i += 5) {
    for (const p of await Promise.all(offsets.slice(i, i + 5).map((at) => page(at, signal)))) records.push(...p.records);
  }
  const rows = new Map();
  for (const record of records) {
    const row = readRecord(record);
    if (row && !rows.has(row.slice(0, 5).join('|'))) rows.set(row.slice(0, 5).join('|'), row);
  }
  return [...rows.values()];
}

let saved = null; // { at, day, rows, before }
let running = null;
let triedAt = 0;

async function readSaved() {
  const days = await prepareAll('SELECT day, data, saved_at FROM price_days ORDER BY day DESC LIMIT 2');
  if (!days.length) return null;
  const before = days[1] ? JSON.parse(days[1].data) : [];
  return { at: Date.parse(days[0].saved_at), day: days[0].day, rows: JSON.parse(days[0].data), before: new Map(before.map((r) => [r.slice(0, 5).join('|'), r[7]])) };
}

async function refresh() {
  triedAt = Date.now();
  const rows = await download();
  if (!rows.length) return; // early in the morning no mandi has reported yet
  const day = rows.reduce((latest, r) => (r[8] > latest ? r[8] : latest), '');
  const values = [JSON.stringify(rows), new Date().toISOString(), day];
  if (await prepareGet('SELECT day FROM price_days WHERE day = ?', [day])) await prepareRun('UPDATE price_days SET data = ?, saved_at = ? WHERE day = ?', values);
  else await prepareRun('INSERT INTO price_days (data, saved_at, day) VALUES (?, ?, ?)', values);
  await prepareRun('DELETE FROM price_days WHERE day < ?', [indiaDay(-KEEP_DAYS)]);
  saved = await readSaved();
}

/** The newest prices we have. Reads the feed at most once an hour, and keeps the last good answer when the feed is down. */
async function latest() {
  if (!pricesReady()) return null;
  if (!saved) saved = await readSaved();
  const old = !saved || Date.now() - saved.at > HOUR;
  if (old && !running && Date.now() - triedAt > 2 * 60 * 1000) {
    running = refresh()
      .catch((err) => console.error('[Prices] data.gov.in did not answer:', String(err.message).slice(0, 120)))
      .finally(() => { running = null; });
  }
  // With yesterday's prices at hand nobody waits long for a slow feed.
  if (running) await (saved ? Promise.race([running, new Promise((r) => { setTimeout(r, 4000); })]) : running);
  return saved;
}

function answer(row, before) {
  const [crop, variety, mandi, district, state, min, max, price, day] = row;
  const last = before.get(row.slice(0, 5).join('|'));
  return {
    id: row.slice(0, 5).join('|'), crop_name: crop, variety, mandi_name: mandi, district, state, min_price: min, max_price: max, price_per_quintal: price,
    msp: mspOn(day).find((m) => m.crop === crop)?.price ?? null, unit: 'INR/quintal', date_recorded: day,
    // Compared with the last day this mandi reported. Unknown stays unknown.
    trend: !last ? null : price > last ? 'up' : price < last ? 'down' : 'stable', source: 'agmarknet'
  };
}

async function livePrices() {
  const now = await latest();
  return now ? now.rows.map((r) => answer(r, now.before)) : [];
}

async function priceInfo() {
  const now = await latest();
  const count = (i) => [...new Set((now?.rows || []).map((r) => r[i]))].filter(Boolean).sort();
  return { ready: pricesReady(), date: now?.day || null, checked_at: now ? new Date(now.at).toISOString() : null, states: count(4), crops: count(0), msp: mspOn(indiaDay()) };
}

module.exports = { pricesReady, livePrices, priceInfo, readRecord };
