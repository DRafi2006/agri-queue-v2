/**
 * Checks your AI keys against the real providers:  node test_models.js [photo.jpg]
 * Each run makes one or two small paid or free-tier requests.
 */
require('dotenv').config({ override: true });
const fs = require('fs');
const { generateChatCompletion, aiReady } = require('./services/aiService');
const { analyze } = require('./controllers/doctorController');

async function run() {
  if (!aiReady()) throw new Error('Set GROQ_API_KEY or GEMINI_API_KEY in server/.env first.');
  const chat = await generateChatCompletion({ messages: [{ role: 'user', content: 'Reply with the word OK.' }] });
  console.log(`Chat works: ${chat.provider} ${chat.model}`);

  const photo = process.argv[2];
  if (!photo) return console.log('Add a photo to check the AI Doctor too: node test_models.js photo.jpg');
  let status = 200;
  const res = { status(code) { status = code; return this; }, json(body) { console.log(`AI Doctor answered ${status}:`, body); } };
  await analyze({ ip: 'check', body: { base64Image: fs.readFileSync(photo).toString('base64'), language: 'en' } }, res);
  if (status !== 200) process.exitCode = 1;
}
run().then(() => process.exit(), (err) => { console.error(err.message); process.exit(1); });
