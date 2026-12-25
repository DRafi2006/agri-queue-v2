import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, m } from 'motion/react';
import { Banknote, Bot, Check, Copy, ExternalLink, FileText, HandCoins, Info, MessageCircle, Mic, Search, SendHorizontal, ShieldCheck, Square, Tractor, Volume2, X } from 'lucide-react';
import api from '../utils/api';
import schemesData from '../data/schemesData';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES } from '../components/navConfig';
import { EmptyState, Modal, PageHeader, Reveal, useToast } from '../components/ui';
import './Schemes.css';

const CATEGORY = { cash: Banknote, insurance: ShieldCheck, loans: HandCoins, equipment: Tractor };
const mergeLive = (live) => live.map((item) => {
  const base = schemesData.find((f) => f.id === item.id || (item.title && f.title.toLowerCase().includes(item.title.toLowerCase())));
  return { ...base, ...item, category: base?.category || item.category || 'cash', benefit_badge: base?.benefit_badge || item.benefit_badge, required_documents: Array.isArray(item.required_documents) ? item.required_documents : base?.required_documents || [] };
});

const LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

/** Replies use markdown links: show them as links the farmer can tap. */
const withLinks = (text) => text.split(LINK).map((part, i, all) => {
  if (i % 3 === 0) return part;
  return i % 3 === 1 ? <a key={i} href={all[i + 1]} target="_blank" rel="noopener noreferrer">{part}</a> : null;
});

export default function Schemes() {
  const { t, i18n } = useTranslation();
  const { farmer } = useAuth();
  const toast = useToast();
  const lang = i18n.resolvedLanguage;
  const speech = LANGUAGES.find((l) => l.code === lang)?.speech || 'en-IN';

  const [schemes, setSchemes] = useState(schemesData);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(null);
  const [copied, setCopied] = useState(null);
  const end = useRef(null);
  const recognition = useRef(null);
  const nextId = useRef(0);

  useEffect(() => {
    api.get('/schemes').then((r) => { if (Array.isArray(r.data) && r.data.length) setSchemes(mergeLive(r.data)); }).catch(() => {}); // the built-in list stays when offline
    return () => { recognition.current?.abort(); window.speechSynthesis?.cancel(); };
  }, []);
  useEffect(() => { if (open) end.current?.scrollIntoView({ block: 'nearest' }); }, [messages, busy, open]);

  const text = useCallback((s, field) => s?.[`${field}_${lang}`] || s?.[field] || '', [lang]);
  const q = query.trim().toLowerCase();
  const list = schemes.filter((s) => (category === 'all' || s.category === category)
    && (!q || ['title', 'description', 'benefit_badge'].some((f) => ['', '_hi', '_te'].some((x) => (s[f + x] || '').toLowerCase().includes(q)))));

  const say = (sender, body) => { nextId.current += 1; const id = nextId.current; setMessages((prev) => [...prev, { id, sender, text: body }]); };
  const ask = (scheme) => { setFocus(scheme); setOpen(true); };
  const close = () => { setOpen(false); recognition.current?.abort(); window.speechSynthesis?.cancel(); setSpeaking(null); };

  const send = async (words) => {
    const body = (words ?? input).trim();
    if (!body || busy) return;
    const history = messages.slice(-6).map((x) => ({ sender: x.sender, text: x.text }));
    say('user', body);
    setInput('');
    setBusy(true);
    try {
      const r = await api.post('/schemes/chat', {
        message: body, history, schemeContext: focus, language: lang,
        userProfile: farmer ? { state: farmer.state, land_size: farmer.land_size, crops: farmer.crop_types } : null,
      });
      if (!r.data.reply) throw new Error('empty reply');
      say('assistant', r.data.reply);
    } catch {
      say('assistant', focus ? `${t('schemes.advisor_down')}\n\n${text(focus, 'title')}\n${text(focus, 'description')}\n${focus.link}` : t('schemes.advisor_down'));
    }
    setBusy(false);
  };

  const listen = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) { toast(t('schemes.speech_not_supported'), true); return; }
    if (listening) { recognition.current?.stop(); return; }
    const r = new Speech();
    r.lang = speech;
    r.onresult = (e) => send(e.results[0][0].transcript);
    r.onerror = (e) => { if (e.error === 'not-allowed') toast(t('voice.mic_blocked'), true); };
    r.onend = () => setListening(false);
    recognition.current = r;
    r.start();
    setListening(true);
  };
  const speak = (msg) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    if (speaking === msg.id) { setSpeaking(null); return; }
    const u = new SpeechSynthesisUtterance(msg.text.replace(LINK, '$1').replace(/[*#_`[\]]/g, ''));
    u.lang = speech;
    u.rate = 0.95;
    u.onend = () => setSpeaking(null);
    u.onerror = () => setSpeaking(null);
    setSpeaking(msg.id);
    window.speechSynthesis.speak(u);
  };
  const copy = async (msg) => {
    try { await navigator.clipboard.writeText(msg.text); setCopied(msg.id); setTimeout(() => setCopied(null), 2000); } catch { toast(t('common.error'), true); }
  };

  const shown = [{ id: 'hello', sender: 'assistant', text: focus ? t('schemes.hello_focus', { name: text(focus, 'title') }) : t('schemes.hello') }, ...messages];

  return (
    <div className="page">
      <div className="container">
        <PageHeader title={t('schemes.title')} subtitle={t('schemes.subtitle')}>
          <button type="button" className="btn btn-accent" onClick={() => ask(null)}><MessageCircle aria-hidden /> {t('schemes.ask_advisor')}</button>
        </PageHeader>
        <label className="search-field"><span className="sr-only">{t('schemes.search_placeholder')}</span><Search size={22} aria-hidden /><input type="search" className="form-input" placeholder={t('schemes.search_placeholder')} value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <div className="chips scheme-chips">
          <button type="button" className="chip" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>{t('schemes.filter_all')} ({schemes.length})</button>
          {Object.entries(CATEGORY).map(([k, Icon]) => <button key={k} type="button" className="chip row" aria-pressed={category === k} onClick={() => setCategory(k)}><Icon size={20} aria-hidden /> {t(`schemes.filter_${k}`)}</button>)}
        </div>
        {list.length === 0 ? (
          <div className="card"><EmptyState icon={Search} title={t('schemes.no_schemes_found')}><button type="button" className="btn btn-primary" onClick={() => { setQuery(''); setCategory('all'); }}>{t('schemes.clear_filter')}</button></EmptyState></div>
        ) : (
          <div className="grid-2">
            {list.map((s) => {
              const Icon = CATEGORY[s.category] || Banknote;
              return (
                <Reveal as="article" key={s.id} className="card scheme">
                  <header><span className={`scheme-icon cat-${s.category}`}><Icon size={30} aria-hidden /></span><div><p className="scheme-benefit">{text(s, 'benefit_badge')}</p><h2>{text(s, 'title')}</h2></div></header>
                  <p>{text(s, 'description')}</p>
                  <div><h3>{t('schemes.eligibility')}</h3><p>{text(s, 'eligibility')}</p></div>
                  {s.required_documents?.length > 0 && <details><summary><FileText size={20} aria-hidden /> {t('schemes.documents')} ({s.required_documents.length})</summary><ul>{s.required_documents.map((d) => <li key={d}>{d}</li>)}</ul></details>}
                  <footer><button type="button" className="btn btn-secondary" onClick={() => ask(s)}><MessageCircle size={20} aria-hidden /> {t('schemes.ask_ai')}</button><a href={s.link} target="_blank" rel="noopener noreferrer" className="btn btn-primary">{t('schemes.apply')} <ExternalLink size={20} aria-hidden /></a></footer>
                </Reveal>
              );
            })}
          </div>
        )}
        <p className="note" style={{ marginTop: 22 }}><Info size={22} aria-hidden /> {t('schemes.check_note')}</p>
      </div>

      <Modal open={open} onClose={close} title={t('schemes.chat_title')}>
        <p className="muted row"><Bot size={22} aria-hidden /> {t('schemes.chat_subtitle')}</p>
        {focus && <p className="chat-focus"><span>{t('schemes.chat_focused_on')}: <strong>{text(focus, 'title')}</strong></span><button type="button" className="icon-btn" onClick={() => setFocus(null)} aria-label={t('schemes.clear_context')}><X size={20} aria-hidden /></button></p>}
        <div className="chat" role="log" aria-live="polite">
          <AnimatePresence initial={false}>
            {shown.map((msg) => (
              <m.div key={msg.id} className={`bubble ${msg.sender}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
                <p>{withLinks(msg.text.replace(/\*\*/g, ''))}</p>
                {msg.sender === 'assistant' && <div><button type="button" onClick={() => speak(msg)}>{speaking === msg.id ? <Square size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />} {t(speaking === msg.id ? 'voice.stop' : 'schemes.listen_voice')}</button><button type="button" onClick={() => copy(msg)}>{copied === msg.id ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />} {t(copied === msg.id ? 'schemes.copied' : 'schemes.copy')}</button></div>}
              </m.div>
            ))}
          </AnimatePresence>
          {busy && <div className="bubble assistant typing" aria-label={t('common.loading')}><i /><i /><i /></div>}
          <span ref={end} />
        </div>
        {messages.length === 0 && <div className="chips chat-ideas">{['s1', 's2', 's3', 's4'].map((k) => <button key={k} type="button" className="chip" onClick={() => send(t(`schemes.${k}`))}>{t(`schemes.${k}`)}</button>)}</div>}
        {listening && <p className="row" role="status"><span className="live-dot" /> {t('schemes.listening')}</p>}
        <form className="chat-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input className="form-input" aria-label={t('schemes.chat_placeholder')} placeholder={t('schemes.chat_placeholder')} value={input} onChange={(e) => setInput(e.target.value)} />
          <button type="button" className="icon-btn" aria-pressed={listening} onClick={listen} aria-label={t('voice.speak')}>{listening ? <Square aria-hidden /> : <Mic aria-hidden />}</button>
          <button type="submit" className="icon-btn send" disabled={!input.trim() || busy} aria-label={t('schemes.chat_send')}><SendHorizontal aria-hidden /></button>
        </form>
      </Modal>
    </div>
  );
}
