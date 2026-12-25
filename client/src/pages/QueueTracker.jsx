import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, m } from 'motion/react';
import { CalendarPlus, RefreshCw, Ticket, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { cropName, formatMoment, formatTime, mandiName } from '../utils/format';
import { Counter, EmptyState, ErrorState, PageHeader, PageSkeleton, StatusBadge } from '../components/ui';
import { Tractor } from '../components/Scenes';
import './QueueTracker.css';

const STATUSES = ['booked', 'queued', 'in_progress', 'completed'];
const LABELS = ['queue.status_booked', 'queue.status_queued', 'queue.status_your_turn', 'queue.status_completed'];

/** The line outside the mandi: everyone ahead, then you. Moves forward as people are served. */
function QueueRoad({ ahead }) {
  const { t } = useTranslation();
  const shown = Math.min(ahead, 4);
  return (
    <div className="road" role="img" aria-label={`${t('queue.people_ahead')}: ${ahead}`}>
      <div className="road-gate">{t('queue.gate')}</div>
      <AnimatePresence initial={false}>
        {Array.from({ length: shown }, (_, i) => (
          <m.svg key={`a${shown - i}`} layout={false} viewBox="0 0 250 120" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }}><g transform="matrix(-1 0 0 1 250 0)"><Tractor body="#8A9A8E" load="#C9BE9C" /></g></m.svg>
        ))}
      </AnimatePresence>
      {ahead > shown && <span className="road-more">+{ahead - shown}</span>}
      <div className="road-you"><b>{t('x.you')}</b><svg viewBox="0 0 250 120"><g transform="matrix(-1 0 0 1 250 0)"><Tractor moving /></g></svg></div>
    </div>
  );
}

export default function QueueTracker() {
  const { t } = useTranslation();
  const { centerId } = useParams();
  const { farmer } = useAuth();
  const [queue, setQueue] = useState(null);
  const [mine, setMine] = useState(null);
  const [failed, setFailed] = useState(false);
  const [stamp, setStamp] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const [q, p] = await Promise.all([
        api.get(`/queue/${centerId}/status`),
        farmer ? api.get(`/queue/${centerId}/position/${farmer.id}`).catch((e) => (e.response?.status === 404 ? { data: null } : Promise.reject(e))) : { data: null },
      ]);
      setQueue(q.data);
      setMine(p.data);
      setStamp(new Date());
      setFailed(false);
    } catch { setFailed(true); }
    setBusy(false);
  }, [centerId, farmer?.id]);

  useEffect(() => {
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, 15000);
    return () => clearInterval(timer);
  }, [load]);

  if (!queue && failed) return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (!queue) return <PageSkeleton />;

  const at = STATUSES.indexOf(mine?.status || 'booked');
  const list = queue.queue.positions;
  return (
    <div className="page">
      <div className="container queue-page">
        <PageHeader title={mandiName(queue.center_name, t)} back="/dashboard">
          <div className="row wrap">
            <span className={`badge ${queue.is_open ? 'badge-success' : 'badge-error'}`}>{t(queue.is_open ? 'map.open' : 'map.closed')}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={load} disabled={busy}><RefreshCw size={18} className={busy ? 'turning' : ''} aria-hidden /> {t('queue.refresh')}</button>
          </div>
        </PageHeader>
        {failed && <p className="note note-warn">{t('queue.stale')}</p>}

        {mine ? (
          <section className={`my-queue ${mine.status}`}>
            <div className="my-top">
              <div>
                {mine.status === 'in_progress' ? <h2 className="big-line">{t('dash.your_turn')}</h2>
                  : mine.status === 'completed' ? <h2 className="big-line">{t('queue.finished')}</h2>
                    : <><p>{t('queue.people_ahead')}</p><h2 className="big-num"><Counter value={mine.people_ahead} /></h2></>}
              </div>
              {['booked', 'queued'].includes(mine.status) && (
                <div><p>{t('queue.estimated_wait')}</p><h2 className="big-num"><Counter value={mine.wait_estimate.estimatedMinutes} /> <small>{t('queue.min')}</small></h2></div>
              )}
              <Link to={`/token/${mine.booking_id}`} className="btn btn-accent"><Ticket aria-hidden /> {mine.token_code}</Link>
            </div>
            {['booked', 'queued'].includes(mine.status) && <QueueRoad ahead={mine.people_ahead} />}
            <ol className="progress">
              <span className="progress-track" aria-hidden><i style={{ transform: `scaleX(${at / 3})` }} /></span>
              {STATUSES.map((s, i) => <li key={s} className={i < at ? 'done' : i === at ? 'now' : ''} aria-current={i === at ? 'step' : undefined}><span />{t(LABELS[i])}</li>)}
            </ol>
            <p className="small my-note">{t('queue.leave_note', { time: formatTime(mine.slot_time) })}</p>
          </section>
        ) : (
          <div className="card"><EmptyState icon={Ticket} title={t('queue.no_booking')} text={t('queue.no_booking_sub')}><Link to="/book" state={{ centerId: Number(centerId) }} className="btn btn-accent"><CalendarPlus aria-hidden /> {t('navx.book')}</Link></EmptyState></div>
        )}

        <section className="card">
          <div className="queue-head">
            <h2>{t('queue.overview')}</h2>
            <dl><div><dt>{t('queue.total')}</dt><dd><Counter value={queue.queue.total} /></dd></div><div><dt>{t('queue.done')}</dt><dd><Counter value={queue.queue.completed_today} /></dd></div><div><dt>{t('queue.counters')}</dt><dd><Counter value={queue.active_counters} /></dd></div></dl>
          </div>
          {list.length === 0 ? <EmptyState icon={Users} title={t('queue.no_one')} /> : (
            <ul className="queue-list">
              {list.map((p, i) => (
                <li key={`${p.position}-${i}`} className={p.token === mine?.token_code ? 'me' : ''}>
                  <b className="num">{p.position}</b><span><strong>{p.token === mine?.token_code ? t('x.you') : p.farmer_name}</strong><small>{cropName(p.crop, t)}{p.crop && ', '}{formatTime(p.slot_time)}</small></span><StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
          {stamp && <p className="small muted queue-stamp"><span className="live-dot" /> {t('queue.updated', { time: formatMoment(stamp, { hour: 'numeric', minute: '2-digit' }) })}</p>}
        </section>
      </div>
    </div>
  );
}
