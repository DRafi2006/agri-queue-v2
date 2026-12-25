import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { ListOrdered, Printer, Share2, Trash2, Truck, Volume2, VolumeX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { cropName, dayOf, formatDate, formatTime, isoDay, mandiName } from '../utils/format';
import { EmptyState, ErrorState, Modal, PageHeader, PageSkeleton, useToast } from '../components/ui';
import { LANGUAGES } from '../components/navConfig';
import TokenTicket from '../components/TokenTicket';
import './TokenView.css';

/** Reads the slip aloud, but only offers it when the phone has a voice for the chosen language. */
function ReadAloud({ text }) {
  const { t, i18n } = useTranslation();
  const [voices, setVoices] = useState([]);
  const [on, setOn] = useState(false);
  const synth = window.speechSynthesis;
  useEffect(() => {
    if (!synth) return undefined;
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener?.('voiceschanged', update);
    return () => { synth.removeEventListener?.('voiceschanged', update); synth.cancel(); };
  }, [synth]);
  const voice = voices.find((v) => v.lang.toLowerCase().startsWith(i18n.resolvedLanguage || 'en'));
  if (!voice) return null;
  const toggle = () => {
    synth.cancel();
    if (on) { setOn(false); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = LANGUAGES.find((l) => l.code === i18n.resolvedLanguage)?.speech || voice.lang;
    u.rate = 0.9;
    u.onend = () => setOn(false);
    u.onerror = () => setOn(false);
    setOn(true);
    synth.speak(u);
  };
  return <button type="button" className="btn btn-secondary" onClick={toggle}>{on ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />} {t(on ? 'voice.stop' : 'ticket.listen')}</button>;
}

export default function TokenView() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { farmer } = useAuth();
  const toast = useToast();
  const [booking, setBooking] = useState(null);
  const [state, setState] = useState('loading');
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setState('loading');
    api.get(`/bookings/${id}`).then((r) => { setBooking(r.data); setState('ok'); }).catch((e) => setState(e.response?.status === 404 ? 'missing' : 'failed'));
  }, [id]);
  useEffect(load, [load]);

  if (state === 'loading') return <PageSkeleton />;
  if (state === 'failed') return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (state === 'missing') return <div className="page"><div className="container"><EmptyState as="h1" title={t('ticket.missing')}><Link to="/dashboard" className="btn btn-primary">{t('nav.dashboard')}</Link></EmptyState></div></div>;

  const active = ['booked', 'queued'].includes(booking.status) && dayOf(booking.slot_date) >= isoDay();
  const today = dayOf(booking.slot_date) === isoDay();
  const mine = booking.farmer_id === farmer?.id;
  const spoken = [t('token.title'), mandiName(booking.center_name, t), formatDate(booking.slot_date, { weekday: 'long', day: 'numeric', month: 'long' }), formatTime(booking.slot_time), cropName(booking.crop_type, t), booking.queue_position ? `${t('queue.your_position')} ${booking.queue_position}` : ''].filter(Boolean).join('. ');

  const share = async () => {
    const text = `AgriQueue ${booking.token_code}\n${mandiName(booking.center_name, t)}\n${formatDate(booking.slot_date)}, ${formatTime(booking.slot_time)}`;
    try {
      if (navigator.share) await navigator.share({ title: t('token.title'), text });
      else { await navigator.clipboard.writeText(text); toast(t('schemes.copied')); }
    } catch { /* the farmer closed the share sheet */ }
  };

  const cancel = async () => {
    setBusy(true);
    try {
      await api.delete(`/bookings/${id}/cancel`);
      setAsking(false);
      toast(t('ticket.cancelled'));
      load();
    } catch { toast(t('common.error'), true); }
    setBusy(false);
  };

  return (
    <div className="page">
      <div className="container token-layout">
        <div>
          <PageHeader title={t('token.title')} subtitle={t('ticket.sub')} back="/dashboard" />
          <div className="token-actions no-print">
            {today && booking.status !== 'cancelled' && <Link to={`/queue/${booking.center_id}`} className="btn btn-accent btn-lg"><ListOrdered aria-hidden /> {t('dashboard.track_queue')}</Link>}
            <ReadAloud text={spoken} />
            <button type="button" className="btn btn-secondary" onClick={share}><Share2 aria-hidden /> {t('ticket.share')}</button>
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}><Printer aria-hidden /> {t('token.print')}</button>
            {active && <Link to="/transport" className="btn btn-secondary"><Truck aria-hidden /> {t('ticket.need_vehicle')}</Link>}
            {active && mine && <button type="button" className="btn btn-danger" onClick={() => setAsking(true)}><Trash2 aria-hidden /> {t('ticket.cancel')}</button>}
          </div>
        </div>
        <TokenTicket token={{
          code: booking.token_code, status: booking.status, date: booking.slot_date, time: booking.slot_time, mandi: booking.center_name, crop: booking.crop_type,
          quantity: booking.estimated_quantity, farmer: mine ? farmer.name : null, farmerId: mine ? farmer.farmer_id : null, qr: booking.qr_data, position: booking.queue_position, wait: booking.wait_estimate,
        }} />
      </div>
      <Modal open={asking} onClose={() => setAsking(false)} title={t('ticket.cancel_q')}>
        <p>{t('ticket.cancel_text')}</p>
        <div className="row wrap" style={{ marginTop: 22 }}>
          <button type="button" className="btn btn-primary" onClick={() => setAsking(false)}>{t('ticket.keep')}</button>
          <button type="button" className="btn btn-danger" disabled={busy} onClick={cancel}>{t('ticket.cancel_yes')}</button>
        </div>
      </Modal>
    </div>
  );
}
