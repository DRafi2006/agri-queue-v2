import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, m } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, CircleAlert, Clock, ListOrdered, MapPin, Minus, Pencil, Plus, Search, Ticket, Users, WifiOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { cropName, formatDate, formatTime, indiaClock, isoDay, mandiName, rupees } from '../utils/format';
import { EmptyState, ErrorState, PageSkeleton, Skeleton } from '../components/ui';
import useNow from '../hooks/useNow';
import useMyPlace, { kmText, useNearest } from '../hooks/useMyPlace';
import PlaceBar from '../components/PlaceBar';
import CropArt from '../components/CropArt';
import WhatsAppToggle from '../components/WhatsAppToggle';
import TokenTicket from '../components/TokenTicket';
import './SlotBooking.css';

const STEPS = ['crop', 'quantity', 'mandi', 'slot', 'confirm'];
const DRAFT = 'agriqueue_booking_draft';
const SMS_NUMBER = import.meta.env.VITE_SMS_BOOKING_NUMBER;
const readDraft = () => {
  try {
    const { date, time, ...rest } = JSON.parse(sessionStorage.getItem(DRAFT)) || {};
    return date >= isoDay() ? { ...rest, date, time } : rest; // a day that has passed is no use
  } catch { return {}; }
};
const REFUSED = ['already', 'slot_full', 'slot_over', 'mandi_closed'];

/** The last slot starts at 3 PM, so later in the day begin with tomorrow. */
const firstDay = () => isoDay(Number(indiaClock().slice(11, 13)) >= 15 ? 1 : 0);

export default function SlotBooking() {
  const { t } = useTranslation();
  const { farmer } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [centers, setCenters] = useState(null);
  const [price, setPrice] = useState(null);
  const { place } = useMyPlace();
  const nearest = useNearest(centers, place);
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [form, setForm] = useState(() => ({ crop: '', quantity: '', centerId: null, date: firstDay(), time: '', ...readDraft(), ...(state?.centerId ? { centerId: state.centerId, crop: '', time: '' } : {}) }));
  const [slots, setSlots] = useState(null);
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(8);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);
  const heading = useRef(null);
  const now = useNow();

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const load = useCallback(() => {
    setFailed(false);
    api.get('/centers').then((r) => setCenters(r.data)).catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);
  useEffect(() => {
    setPrice(null);
    if (!form.crop || !farmer?.state) return undefined;
    let current = true;
    api.get('/market-prices', { params: { crop: form.crop, state: farmer.state, district: farmer.district || undefined, limit: 1 } })
      .then((r) => current && setPrice(r.data[0] || null)).catch(() => {});
    return () => { current = false; };
  }, [form.crop, farmer?.state, farmer?.district]);
  // Keeps the answers if the phone reloads the page or the network drops half way.
  useEffect(() => { if (!done) sessionStorage.setItem(DRAFT, JSON.stringify(form)); }, [form, done]);

  const center = centers?.find((c) => c.id === form.centerId) || null;
  const loadSlots = useCallback(() => {
    if (!form.centerId) return undefined;
    let current = true; // a slow answer for one day must not replace the day picked after it
    setSlots(null);
    api.get(`/centers/${form.centerId}/status`, { params: { date: form.date } })
      .then((r) => current && setSlots(r.data.slots || [])).catch(() => current && setSlots(false));
    return () => { current = false; };
  }, [form.centerId, form.date]);
  useEffect(loadSlots, [loadSlots]);

  const crops = useMemo(() => {
    const from = state?.centerId && center ? [center] : centers || [];
    return [...new Set(from.flatMap((c) => c.crops_accepted || []))].sort();
  }, [centers, center, state?.centerId]);

  const mandis = useMemo(() => {
    const q = search.toLowerCase().trim();
    const home = farmer?.district?.toLowerCase();
    const list = (nearest || [])
      .filter((c) => c.is_open && (c.crops_accepted || []).includes(form.crop))
      .filter((c) => !q || `${c.name} ${c.address} ${c.district} ${c.state}`.toLowerCase().includes(q));
    // Nearest first when we know where the farmer is, else their own district.
    return place ? list : list.sort((a, b) => (home ? (b.district?.toLowerCase() === home) - (a.district?.toLowerCase() === home) : 0) || a.estimated_wait_minutes - b.estimated_wait_minutes);
  }, [nearest, place, form.crop, search, farmer?.district]);

  const go = (n) => {
    setDir(n > step ? 1 : -1);
    setError('');
    setStep(n);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [step]);

  const isPast = (time) => `${form.date}T${time}` <= now;
  const ready = [!!form.crop, true, !!center, !!form.time && !isPast(form.time), !saving][step];
  const offline = !navigator.onLine;

  const book = async () => {
    setError('');
    if (!navigator.onLine) { setError(t(SMS_NUMBER ? 'flow.offline_sms' : 'flow.offline')); return; }
    setSaving(true);
    try {
      const res = await api.post('/bookings', {
        center_id: center.id, slot_date: form.date, slot_time: form.time, crop_type: form.crop,
        estimated_quantity: form.quantity ? parseFloat(form.quantity) : null,
      });
      sessionStorage.removeItem(DRAFT);
      setDone(res.data);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (err) {
      const code = err.response?.data?.code;
      setError(t(REFUSED.includes(code) ? `flow.${code}` : err.response ? 'common.error' : 'x.check_connection'));
      if (code === 'slot_full' || code === 'slot_over') loadSlots();
    }
    setSaving(false);
  };

  if (failed) return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (!centers) return <PageSkeleton />;

  if (done) {
    return (
      <div className="page booked">
        <div className="container narrow">
          <m.div className="booked-head" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <h1>{t('booking.success')}</h1><p>{t('flow.done_sub')}</p>
          </m.div>
          <TokenTicket printing token={{
            code: done.token.token_code, status: done.booking.status, date: done.booking.slot_date, time: done.booking.slot_time, mandi: done.center_name,
            farmer: farmer?.name, farmerId: farmer?.farmer_id, crop: done.booking.crop_type, quantity: done.booking.estimated_quantity, qr: done.token.qr_data,
            position: done.queue_position, wait: done.wait_estimate,
          }} />
          <m.div className="booked-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.7 }}>
            <button type="button" className="btn btn-accent btn-lg" onClick={() => navigate(`/token/${done.booking.id}`)}><Ticket aria-hidden /> {t('dash.open_token')}</button>
            <Link className="btn btn-secondary btn-lg" to="/dashboard"><ListOrdered aria-hidden /> {t('nav.dashboard')}</Link>
          </m.div>
        </div>
      </div>
    );
  }

  const qty = parseFloat(form.quantity) || 0;
  const summary = [
    [0, t('booking.crop_type'), cropName(form.crop, t), <CropArt key="a" crop={form.crop} size={40} />],
    [1, t('flow.s_quantity'), qty ? `${qty} ${t('x.quintal')}` : t('flow.not_sure')],
    [2, t('token.center'), center && mandiName(center.name, t)],
    [3, t('token.time'), `${formatDate(form.date)}, ${formatTime(form.time)}`],
  ];
  const groups = [['flow.morning', (h) => h < 12], ['flow.afternoon', (h) => h >= 12]];

  return (
    <div className="page flow">
      <div className="container flow-wrap">
        <ol className="flow-steps" aria-label={t('booking.title')}>
          <span className="flow-track" aria-hidden><i style={{ transform: `scaleX(${step / (STEPS.length - 1)})` }} /></span>
          {STEPS.map((s, i) => (
            <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''} aria-current={i === step ? 'step' : undefined}>
              <button type="button" disabled={i >= step} onClick={() => go(i)}><span>{i < step ? <Check size={20} aria-hidden /> : i + 1}</span>{t(`flow.s_${s}`)}</button>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait" initial={false}>
          <m.section key={step} initial={{ opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * dir }} transition={{ duration: 0.24 }}>
            <h1 ref={heading} tabIndex={-1}>{t(`flow.q_${STEPS[step]}`)}</h1>

            {step === 0 && (
              <div className="crop-grid">
                {crops.map((c) => (
                  <button key={c} type="button" className="crop-pick" aria-pressed={form.crop === c}
                    onClick={() => {
                      const keep = center?.crops_accepted?.includes(c);
                      set({ crop: c, ...(keep ? {} : { centerId: null, time: '' }) });
                    }}>
                    <CropArt crop={c} size={72} /><span>{cropName(c, t)}</span>
                    {form.crop === c && <m.i initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={18} strokeWidth={3} aria-hidden /></m.i>}
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="qty card card-body">
                <div className="qty-row">
                  <button type="button" onClick={() => set({ quantity: String(Math.max(0, qty - 1) || '') })} aria-label={t('flow.less')}><Minus size={30} aria-hidden /></button>
                  <label><input className="num" type="number" inputMode="decimal" min="0" step="0.5" placeholder="0" value={form.quantity} onChange={(e) => set({ quantity: e.target.value.replace('-', '') })} aria-label={t('booking.quantity')} /><span>{t('x.quintal')}</span></label>
                  <button type="button" onClick={() => set({ quantity: String(qty + 1) })} aria-label={t('flow.more')}><Plus size={30} aria-hidden /></button>
                </div>
                <div className="chips">{[5, 10, 20, 50, 100].map((n) => <button key={n} type="button" className="chip" aria-pressed={qty === n} onClick={() => set({ quantity: String(n) })}>{n}</button>)}</div>
                <p className="muted">{qty ? t('flow.bags', { n: Math.ceil(qty * 2) }) : t('flow.quintal_help')}</p>
                {qty > 0 && price && <p className="note note-good">{t('flow.value', { value: rupees(Math.round(qty * price.price_per_quintal)), price: rupees(price.price_per_quintal), mandi: price.mandi_name })}</p>}
              </div>
            )}

            {step === 2 && (
              <>
                <PlaceBar />
                <label className="search-field"><span className="sr-only">{t('map.search')}</span><Search size={22} aria-hidden /><input className="form-input" type="search" placeholder={t('flow.search_mandi')} value={search} onChange={(e) => { setSearch(e.target.value); setLimit(8); }} /></label>
                <p className="muted small flow-hint">{t('flow.accepting', { crop: cropName(form.crop, t), n: mandis.length })} {t('x.estimate_note')}</p>
                {mandis.length === 0 && <EmptyState icon={MapPin} title={t('common.no_data')} text={t('flow.try_other')} />}
                <div className="mandi-grid">
                  {mandis.slice(0, limit).map((c) => (
                    <button key={c.id} type="button" className="mandi-pick" aria-pressed={c.id === form.centerId} onClick={() => set({ centerId: c.id, time: c.id === form.centerId ? form.time : '' })}>
                      <strong>{mandiName(c.name, t)}</strong><small>{c.km !== undefined && <b className="km">{kmText(c.km, t)}</b>} {c.district}, {c.state}</small>
                      <span className="mandi-facts"><span><Clock size={18} aria-hidden /> ~{c.estimated_wait_minutes} {t('queue.min')}</span><span><Users size={18} aria-hidden /> {c.current_queue} {t('queue.in_queue')}</span></span>
                      <small>{t('mandi.timing', 'Timing')}: {c.operating_hours?.split('-').map(formatTime).join(' – ')}</small>
                      {c.id === form.centerId && <i><Check size={18} strokeWidth={3} aria-hidden /></i>}
                    </button>
                  ))}
                </div>
                {mandis.length > limit && <button type="button" className="btn btn-secondary btn-block" onClick={() => setLimit(limit + 12)}>{t('x.show_more')}</button>}
              </>
            )}

            {step === 3 && (
              <>
                <div className="day-row" role="group" aria-label={t('booking.select_date')}>
                  {Array.from({ length: 7 }, (_, i) => isoDay(i)).map((d, i) => (
                    <button key={d} type="button" className="day-pick" aria-pressed={form.date === d} onClick={() => set({ date: d, time: '' })}>
                      <small>{i === 0 ? t('queue.today') : i === 1 ? t('x.tomorrow') : formatDate(d, { weekday: 'short' })}</small><strong className="num">{formatDate(d, { day: 'numeric' })}</strong><small>{formatDate(d, { month: 'short' })}</small>
                    </button>
                  ))}
                </div>
                {slots === null && <div className="slot-grid"><Skeleton height={84} count={6} /></div>}
                {slots === false && <ErrorState onRetry={loadSlots} />}
                {slots && groups.map(([label, test]) => {
                  const list = slots.filter((s) => test(parseInt(s.time, 10)));
                  return list.length > 0 && (
                    <div key={label} className="slot-block">
                      <h2>{t(label)}</h2>
                      <div className="slot-grid">
                        {list.map((s) => {
                          const past = isPast(s.time);
                          const full = s.available <= 0;
                          return (
                            <button key={s.time} type="button" className="slot-pick" disabled={past || full} aria-pressed={form.time === s.time} onClick={() => set({ time: s.time })}>
                              <strong>{formatTime(s.time)}</strong>
                              <small>{past ? t('flow.past') : full ? t('booking.full') : `${s.available} ${t('booking.available')}`}</small>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
                <p className="muted small">{t('flow.seats_note')}</p>
              </>
            )}

            {step === 4 && (
              <>
                <ul className="confirm card">
                  {summary.map(([i, label, value, art]) => (
                    <li key={label}>{art}<span><small>{label}</small><strong>{value}</strong></span><button type="button" className="btn btn-ghost btn-sm" onClick={() => go(i)}><Pencil size={18} aria-hidden /> {t('flow.change')}</button></li>
                  ))}
                </ul>
                <WhatsAppToggle />
                {error && <p className="note note-error" role="alert"><CircleAlert size={22} aria-hidden /> {error}</p>}
                {offline && SMS_NUMBER && (
                  <a className="btn btn-secondary btn-block" href={`sms:${SMS_NUMBER}?body=${encodeURIComponent(`BOOK MANDI ${center.id} ${form.date} ${form.time} ${form.crop} ${form.quantity || 0}`)}`}><WifiOff aria-hidden /> {t('flow.send_sms')}</a>
                )}
              </>
            )}
          </m.section>
        </AnimatePresence>

        <div className="flow-bar">
          <button type="button" className="btn btn-secondary" aria-label={t('common.back')} onClick={() => (step ? go(step - 1) : navigate(-1))}><ArrowLeft aria-hidden /> <span>{t('common.back')}</span></button>
          {step < 4 ? (
            <button type="button" className="btn btn-primary btn-lg" disabled={!ready} onClick={() => go(step + 1)}>{step === 1 && !qty ? t('flow.not_sure') : t('common.next')} <ArrowRight className="go" aria-hidden /></button>
          ) : (
            <button type="button" className="btn btn-accent btn-lg" disabled={!ready} onClick={book}>{saving ? <><span className="spinner-sm" /> {t('flow.saving')}</> : <><Ticket aria-hidden /> {t('flow.get_token')}</>}</button>
          )}
        </div>
      </div>
    </div>
  );
}
