const Groq = require('groq-sdk');
const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Groq first, Google Gemini second. Providers retire models a few times a year, so each list can be
 * replaced from the environment (comma-separated) without a code change.
 * Current names: https://console.groq.com/docs/models and https://ai.google.dev/gemini-api/docs/models
 */
const list = (name, fallback) => {
  const own = (process.env[name] || '').split(',').map((m) => m.trim()).filter(Boolean);
  return own.length ? own : fallback;
};
const MODELS = {
  groqText: list('GROQ_TEXT_MODELS', ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']),
  groqVision: list('GROQ_VISION_MODELS', ['qwen/qwen3.8-27b']),
  geminiText: list('GEMINI_TEXT_MODELS', ['gemini-3.8-flash', 'gemini-flash-latest']),
  geminiVision: list('GEMINI_VISION_MODELS', ['gemini-3.8-flash', 'gemini-flash-latest'])
};

const CALL_MS = 20000; // one model
const TOTAL_MS = 45000; // all of them: the app itself gives up after 60 seconds

const key = (name) => {
  const value = (process.env[name] || '').trim();
  return value.length > 20 ? value : '';
};
const aiReady = () => !!(key('GROQ_API_KEY') || key('GEMINI_API_KEY'));

function getGroqClient() {
  const apiKey = key('GROQ_API_KEY');
  return apiKey ? new Groq({ apiKey, maxRetries: 0 }) : null;
}

function getGeminiClient() {
  const apiKey = key('GEMINI_API_KEY');
  return apiKey ? new GoogleGenerativeAI(apiKey) : null;
}

const askGroq = (groq, model, body, timeout) =>
  groq.chat.completions.create({ model, ...body }, { timeout }).then((r) => r.choices[0]?.message?.content);

const askGemini = (gemini, model, { systemPrompt, contents, temperature, jsonMode }, timeout) =>
  gemini.getGenerativeModel({
    model,
    ...(systemPrompt && { systemInstruction: { parts: [{ text: systemPrompt }] } }),
    generationConfig: { temperature, ...(jsonMode && { responseMimeType: 'application/json' }) }
  }, { timeout }).generateContent({ contents }).then((r) => r.response.text());

/** How long a provider asks us to wait when its limit per minute is used up, in milliseconds. */
function waitFor(err) {
  const header = typeof err.headers?.get === 'function' ? err.headers.get('retry-after') : err.headers?.['retry-after'];
  const seconds = Number(header) || Number(/try again in ([\d.]+)s/i.exec(err.message)?.[1]) || 10;
  return seconds * 1000 + 250 + Math.random() * 1500; // those who wait together should not all come back at once
}

/**
 * Tries each model in turn. `accept` turns a reply into the result, or throws so the next model is tried.
 * Free plans allow only a few photos a minute. When every model is full we wait for a place, as long as the farmer's app does.
 */
async function firstAnswer(attempts, { accept = (text) => text, longestWait = TOTAL_MS } = {}) {
  const deadline = Date.now() + TOTAL_MS;
  const refused = new Set();
  const line = attempts.map((a) => ({ ...a, at: 0 }));
  let busy = false;
  while (line.length) {
    line.sort((a, b) => a.at - b.at); // keeps the order of models that need no wait
    const next = line.shift();
    const { provider, model, ask } = next;
    if (refused.has(provider)) continue;
    const pause = Math.max(0, next.at - Date.now());
    if (pause > longestWait || deadline - Date.now() - pause < 3000) break;
    if (pause) await new Promise((r) => { setTimeout(r, pause); });
    const left = deadline - Date.now();
    try {
      const text = await ask(Math.min(CALL_MS, left));
      if (!text) throw new Error('empty reply');
      // Some reasoning models put their thinking in front of the answer.
      return { result: accept(text.replace(/<think>[\s\S]*?<\/think>/g, '').trim()), provider, model };
    } catch (err) {
      if (err.status === 429) {
        busy = true;
        line.push({ ...next, at: Date.now() + waitFor(err) });
      }
      if (err.status === 401 || err.status === 403) refused.add(provider); // a bad key fails for every model
      console.warn(`[AI] ${provider} ${model} failed:`, String(err.message || err).slice(0, 330));
    }
  }
  throw Object.assign(new Error(aiReady() ? 'No AI model answered.' : 'No AI key is set.'), { busy });
}

/** Text chat. */
async function generateChatCompletion({ systemPrompt, messages, temperature = 0.5, jsonMode = false }) {
  const turns = messages.map((m) => ({ bot: m.role === 'model' || m.role === 'assistant', text: m.content || m.text || '' }));
  const groq = getGroqClient();
  const gemini = getGeminiClient();
  const groqBody = {
    messages: [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      ...turns.map((x) => ({ role: x.bot ? 'assistant' : 'user', content: x.text }))
    ],
    temperature,
    ...(jsonMode && { response_format: { type: 'json_object' } })
  };
  const contents = turns.map((x) => ({ role: x.bot ? 'model' : 'user', parts: [{ text: x.text }] }));
  const { result, provider, model } = await firstAnswer([
    ...(groq ? MODELS.groqText.map((m) => ({ provider: 'groq', model: m, ask: (ms) => askGroq(groq, m, groqBody, ms) })) : []),
    ...(gemini ? MODELS.geminiText.map((m) => ({ provider: 'gemini', model: m, ask: (ms) => askGemini(gemini, m, { systemPrompt, contents, temperature, jsonMode }, ms) })) : [])
  ], { longestWait: 4000 }); // nobody waits long in a chat
  return { text: result, provider, model };
}

/**
 * Reads a photo. Only models that can see are asked: one that cannot would make a diagnosis up.
 * `accept` checks the reply; when it throws, the next model is tried.
 */
async function analyzeImage({ prompt, base64, mimeType, accept }) {
  const groq = getGroqClient();
  const gemini = getGeminiClient();
  const groqBody = {
    messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } }] }],
    temperature: 0.1,
    max_tokens: 1500,
    response_format: { type: 'json_object' }
  };
  const contents = [{ role: 'user', parts: [{ text: prompt }, { inlineData: { data: base64, mimeType } }] }];
  return firstAnswer([
    // Qwen can think for a long time before it answers; a farmer on a slow phone cannot wait for that.
    ...(groq ? MODELS.groqVision.map((m) => ({ provider: 'groq', model: m, ask: (ms) => askGroq(groq, m, m.startsWith('qwen/') ? { ...groqBody, reasoning_effort: 'none' } : groqBody, ms) })) : []),
    ...(gemini ? MODELS.geminiVision.map((m) => ({ provider: 'gemini', model: m, ask: (ms) => askGemini(gemini, m, { contents, temperature: 0.1, jsonMode: true }, ms) })) : [])
  ], { accept });
}

module.exports = { generateChatCompletion, analyzeImage, aiReady, getGroqClient, getGeminiClient };
