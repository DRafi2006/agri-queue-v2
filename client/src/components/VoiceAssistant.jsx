import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mic, PhoneCall, PhoneOff, Square } from 'lucide-react';
import { ALL_ITEMS, LANGUAGES, matchDestination } from './navConfig';
import { Modal } from './ui';
import './VoiceAssistant.css';

const VAPI_KEY = import.meta.env.VITE_VAPI_PUBLIC_KEY;
const hasAgent = Boolean(VAPI_KEY) && VAPI_KEY !== 'your_vapi_public_key_here';

const PAGES = {
  home: '/', dashboard: '/dashboard', book_slot: '/book', prices: '/prices', map: '/map', schemes: '/schemes', help: '/help',
  seeds: '/seeds', ai_doctor: '/ai-doctor', weather: '/weather', transport: '/transport', book_transport: '/book-transport',
  transactions: '/transactions', reels: '/reels',
};

const assistantConfig = {
  name: 'AgriBot',
  firstMessage: 'Hello! I am AgriBot. How can I help you today? You can speak to me in English, Hindi, or Telugu.',
  model: {
    provider: 'openai',
    model: 'gpt-3.5-turbo',
    messages: [
      {
        role: 'system',
        content: 'You are AgriBot, an empathetic, friendly, and highly capable assistant for Indian farmers. You have full access to navigate the entire application. The website has the following pages: Home, Dashboard, Slot Booking, Market Prices, Farm Map, Gov Schemes, Help, Seeds Catalog, AI Crop Doctor, Weather, Transport options, Transport Booking, Krishi Reels (Farming Videos), and Transactions. Use your navigate tool to redirect the user to any of these pages if they ask. IMPORTANT: You are completely fluent in English, Hindi, and Telugu. Automatically detect the language the user speaks and reply ONLY in that same language (e.g., if they speak Hindi, reply naturally in Hindi. If Telugu, reply in Telugu). Keep your tone smooth, calm, polite, and very helpful.',
      },
    ],
    tools: [
      {
        type: 'function',
        function: {
          name: 'navigate',
          description: 'Navigate the user to a specific page based on their request.',
          parameters: {
            type: 'object',
            properties: { page: { type: 'string', description: 'The page to navigate to.', enum: Object.keys(PAGES) } },
            required: ['page'],
          },
        },
      },
    ],
  },
  voice: { provider: 'openai', voiceId: 'nova' },
};

/**
 * Two layers of voice help:
 *  - "Say where to go" works in any browser with speech recognition, in all seven languages.
 *  - The full AgriBot call appears only when a Vapi key is configured.
 */
export default function VoiceAssistant() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [message, setMessage] = useState('');
  const [call, setCall] = useState('inactive'); // inactive | loading | active
  const recognition = useRef(null);
  const vapi = useRef(null);
  const closeTimer = useRef();

  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;

  const go = useCallback((page) => { if (PAGES[page]) navigate(PAGES[page]); }, [navigate]);

  const listen = useCallback(() => {
    if (!Speech) return;
    recognition.current?.abort();
    const rec = new Speech();
    rec.lang = LANGUAGES.find((l) => l.code === i18n.resolvedLanguage)?.speech || 'en-IN';
    rec.interimResults = true;
    let text = '';
    let failed = false;
    rec.onstart = () => { setListening(true); setHeard(''); setMessage(''); };
    rec.onresult = (e) => {
      text = Array.from(e.results).map((r) => r[0].transcript).join(' ');
      setHeard(text);
    };
    rec.onerror = (e) => {
      if (e.error === 'aborted') return;
      failed = true;
      setMessage(t(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'voice.mic_blocked' : 'voice.not_heard'));
    };
    rec.onend = () => {
      if (recognition.current !== rec) return;
      setListening(false);
      if (failed) return;
      const item = matchDestination(text, t);
      if (item?.to) {
        setMessage(t('voice.opening', { page: t(item.label) }));
        closeTimer.current = setTimeout(() => { setOpen(false); navigate(item.to); }, 700);
      } else {
        setMessage(t('voice.not_heard'));
      }
    };
    recognition.current = rec;
    try { rec.start(); } catch { setMessage(t('voice.not_heard')); }
  }, [Speech, i18n.resolvedLanguage, navigate, t]);

  const close = () => {
    clearTimeout(closeTimer.current);
    recognition.current?.abort();
    setListening(false);
    setOpen(false);
  };

  useEffect(() => {
    const show = () => { setHeard(''); setMessage(''); setOpen(true); };
    window.addEventListener('start-voice-nav', show);
    return () => window.removeEventListener('start-voice-nav', show);
  }, []);

  useEffect(() => () => { recognition.current?.abort(); vapi.current?.stop?.(); vapi.current?.removeAllListeners?.(); clearTimeout(closeTimer.current); }, []);

  const startCall = async () => {
    setCall('loading');
    setMessage('');
    try {
      if (!vapi.current) {
        const mod = await import('@vapi-ai/web'); // large SDK, loaded only when a call starts
        const VapiClass = mod.default?.default || mod.default;
        const client = new VapiClass(VAPI_KEY);
        client.on('call-start', () => setCall('active'));
        client.on('call-end', () => setCall('inactive'));
        client.on('error', () => { setCall('inactive'); setMessage(t('voice.call_failed')); });
        client.on('message', (msg) => {
          try {
            if (msg.type === 'tool-calls') {
              msg.toolCalls.filter((c) => c.function.name === 'navigate').forEach((c) => {
                const args = c.function.arguments;
                go((typeof args === 'string' ? JSON.parse(args) : args).page);
              });
            } else if (msg.type === 'function-call' && msg.functionCall.name === 'navigate') {
              go(msg.functionCall.parameters.page);
            }
          } catch (err) { console.error('Voice navigation failed', err); }
        });
        vapi.current = client;
      }
      await vapi.current.start(assistantConfig);
    } catch (err) {
      console.error(err);
      setCall('inactive');
      setMessage(t('voice.call_failed'));
    }
  };
  const endCall = () => { vapi.current?.stop(); setCall('inactive'); };

  return (
    <>
      {call === 'inactive' ? (
        <button type="button" className="voice-fab" onClick={() => { setHeard(''); setMessage(''); setOpen(true); }} aria-label={t('navx.voice')}>
          <Mic size={26} aria-hidden /> <span>{t('voice.speak')}</span>
        </button>
      ) : (
        <button type="button" className="voice-fab on-call" onClick={endCall}>
          {call === 'loading' ? <span className="spinner-sm" /> : <PhoneOff size={24} aria-hidden />} <span>{t('voice.end_call')}</span>
        </button>
      )}

      <Modal open={open} onClose={close} title={t('voice.title')}>
        {Speech ? (
          <div className="voice-body">
            <p className="muted">{t('voice.hint')}</p>
            <button type="button" className={`voice-mic ${listening ? 'on' : ''}`} onClick={listening ? () => recognition.current?.stop() : listen} aria-label={listening ? t('voice.stop') : t('voice.tap')}>
              {listening ? <Square size={34} fill="currentColor" aria-hidden /> : <Mic size={44} aria-hidden />}
            </button>
            <p className="voice-status" role="status">{message || heard || (listening ? t('schemes.listening') : t('voice.tap'))}</p>
          </div>
        ) : (
          <p className="note">{t('schemes.speech_not_supported')}</p>
        )}
        <div className="chips" style={{ marginTop: 20 }}>
          {ALL_ITEMS.filter((i) => ['book', 'token', 'prices', 'weather'].includes(i.id)).map((i) => (
            <button key={i.id} type="button" className="chip" onClick={() => { close(); navigate(i.to); }}>{t(i.label)}</button>
          ))}
        </div>
        {hasAgent && (
          <button type="button" className="btn btn-primary btn-block" style={{ marginTop: 20 }} onClick={() => { close(); startCall(); }}>
            <PhoneCall size={20} aria-hidden /> {t('voice.call')}
          </button>
        )}
      </Modal>
    </>
  );
}
