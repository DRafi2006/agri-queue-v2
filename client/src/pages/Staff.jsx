import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BadgeCheck, LogOut, Megaphone, ScanLine, UserRound, Users } from 'lucide-react';
import { EmptyState, ErrorState, Modal, PageHeader, Skeleton, useToast } from '../components/ui';
import QrScanner from '../components/QrScanner';
import useNow from '../hooks/useNow';
import { cropName, formatDate, formatDateTime, formatTime, mandiName } from '../utils/format';
import { tokenCodeFrom } from '../utils/qr';
import './Staff.css';

const API = import.meta.env.VITE_API_URL || '/api';
const SAVED = 'agriqueue_staff'; // sessionStorage: gone when the tab is closed
const ERRORS = ['missing', 'used', 'cancelled', 'wrong_day', 'wrong_mandi', 'not_started'];

/** Apart from the farmer's `api` on purpose: a wrong staff key must not log a farmer out. */
async function staffApi(key, path, body) {
  const res = await fetch(`${API}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(key && { 'x-staff-key': key }) },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status, data });
  return data;
}

function SignIn({ onOpen, message }) {
  const { t } = useTranslation();
  const [mandis, setMandis] = useState(null);
  const [failed, setFailed] = useState(false);
  const [center, setCenter] = useState('');
  const [key, setKey] = useState('');
  const [error, setError] = useState(message);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    staffApi(null, '/centers').then(setMandis).catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);

  const submit = async (e) => {
    e.preventDefault();
    const clean = key.trim();
    if (!/^[\x21-\x7e]+$/.test(clean)) { setError('bad_key'); return; }
    setBusy(true);
    setError(null);
    try {
      onOpen({ key: clean, centerId: Number(center) }, await staffApi(clean, `/queue/${center}/staff`));
    } catch (err) {
      setError(err.status === 401 ? 'bad_key' : err.status === 503 ? 'not_set' : 'failed');
      setBusy(false);
    }
  };

  if (failed) return <ErrorState onRetry={load} />;
  return (
    <form className="card card-body staff-login" onSubmit={submit}>
      <div className="form-group">
        <label className="form-label" htmlFor="staff-mandi">{t('staff.mandi')}</label>
        <select id="staff-mandi" className="form-select" required value={center} disabled={!mandis} onChange={(e) => setCenter(e.target.value)}>
          <option value="" />
          {mandis?.map((c) => <option key={c.id} value={c.id}>{mandiName(c.name, t)}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="staff-key">{t('staff.key')}</label>
        <input id="staff-key" className="form-input" type="password" autoComplete="off" required value={key} onChange={(e) => setKey(e.target.value)} aria-describedby="staff-key-help" />
        <p id="staff-key-help" className="small muted">{t('staff.key_help')}</p>
      </div>
      {error && <p className="note note-error" role="alert">{error === 'failed' ? `${t('common.error')}. ${t('x.check_connection')}` : t(`staff.${error}`)}</p>}
      <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? t('common.loading') : t('staff.open')}</button>
    </form>
  );
}

const details = (b, t) => [
  b.crop && cropName(b.crop, t),
  b.quantity && `${b.quantity} ${t('x.quintal')}`,
  formatTime(b.slot_time),
].filter(Boolean).join(', ');

function Person({ visit }) {
  const { t } = useTranslation();
  return <span className="visit-who"><strong>{visit.farmer_name || visit.token_code}</strong><small>{details(visit, t)}</small><small className="num">{visit.token_code}</small></span>;
}

function CounterDesk({ session, first, onLeave }) {
  const { t } = useTranslation();
  const toast = useToast();
  const now = useNow();
  const [data, setData] = useState(first);
  const [stale, setStale] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [typed, setTyped] = useState('');
  const [ask, setAsk] = useState(null);
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);
  const { key, centerId } = session;

  const load = useCallback(async () => {
    const mine = ++latest.current; // a slow old answer must not replace a newer one
    try {
      const fresh = await staffApi(key, `/queue/${centerId}/staff`);
      if (mine === latest.current) { setData(fresh); setStale(false); }
      return fresh;
    } catch (err) {
      if (err.status === 401 || err.status === 503) onLeave(err.status === 401 ? 'bad_key' : 'not_set');
      else if (mine === latest.current) setStale(true);
      return null;
    }
  }, [key, centerId, onLeave]);

  useEffect(() => {
    const refresh = () => { if (!document.hidden) load(); };
    refresh();
    const timer = setInterval(refresh, 10000);
    document.addEventListener('visibilitychange', refresh);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refresh); };
  }, [load]);

  const explain = (err) => {
    const { code, slot_date: day } = err.data || {};
    setProblem(ERRORS.includes(code) ? t(`staff.e_${code}`, { date: formatDate(day) }) : `${t('common.error')}. ${t('x.check_connection')}`);
  };

  const act = async (visit, action) => {
    setBusy(true);
    setProblem(null);
    try {
      await staffApi(key, `/tokens/${encodeURIComponent(visit.token_code)}/${action}`, { center_id: centerId });
      toast(t(action === 'scan' ? 'staff.called' : 'staff.finished', { name: visit.farmer_name || visit.token_code }));
    } catch (err) {
      explain(err);
    }
    setAsk(null);
    await load();
    setBusy(false);
  };

  const check = async (code) => {
    setScanning(false);
    setProblem(null);
    if (!code) { setProblem(t('staff.bad_code')); return; }
    setBusy(true);
    const fresh = await load();
    setBusy(false);
    setTyped('');
    const visit = fresh?.line.find((b) => b.token_code === code);
    if (visit) setAsk(visit);
    else if (fresh) await act({ token_code: code }, 'scan'); // not in today's line: the server says why
    else setProblem(`${t('common.error')}. ${t('x.check_connection')}`);
  };

  if (!data) return stale ? <ErrorState onRetry={load} /> : <Skeleton height={180} count={2} />;
  const serving = data.line.filter((b) => b.status === 'in_progress');
  const waiting = data.line.filter((b) => b.status !== 'in_progress');
  const next = waiting[0];
  const finishing = ask?.status === 'in_progress';

  return (
    <>
      <PageHeader title={mandiName(data.center_name, t)} subtitle={formatDateTime(now)}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onLeave()}><LogOut size={20} aria-hidden /> {t('staff.leave')}</button>
      </PageHeader>
      {stale && <p className="note note-warn" role="status">{t('queue.stale')}</p>}
      {problem && <p className="note note-error" role="alert">{problem}</p>}

      <section className="staff-next">
        <h2>{t('staff.next_up')}</h2>
        {next ? <Person visit={next} /> : <p className="visit-who"><strong>{t('queue.no_one')}</strong></p>}
        <div className="row wrap">
          {next && <button type="button" className="btn btn-accent btn-lg" disabled={busy || !next.token_code} onClick={() => setAsk(next)}><Megaphone aria-hidden /> {t('staff.call')}</button>}
          <button type="button" className={`btn btn-lg ${next ? 'btn-secondary' : 'btn-accent'}`} disabled={busy} onClick={() => { setProblem(null); setScanning(true); }}><ScanLine aria-hidden /> {t('staff.scan')}</button>
        </div>
      </section>

      <form className="card card-body staff-type" onSubmit={(e) => { e.preventDefault(); check(tokenCodeFrom(typed)); }}>
        <label className="form-label" htmlFor="staff-code">{t('staff.type')}</label>
        <div><input id="staff-code" className="form-input num" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="AQ-XXXXXXXX-XXXXXXXX" autoCapitalize="characters" autoComplete="off" spellCheck={false} required />
          <button type="submit" className="btn btn-primary" disabled={busy}>{t('staff.check')}</button></div>
      </form>

      <section className="card">
        <h2 className="staff-head">{t('staff.at_counter')} <span className="num">{serving.length}</span></h2>
        {serving.length === 0 ? <p className="staff-none muted">{t('staff.no_counter')}</p> : (
          <ul className="visit-list">
            {serving.map((b) => <li key={b.booking_id} className="now"><UserRound size={28} aria-hidden /><Person visit={b} /><button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => setAsk(b)}><BadgeCheck size={20} aria-hidden /> {t('staff.finish')}</button></li>)}
          </ul>
        )}
      </section>

      <section className="card">
        <h2 className="staff-head">{t('queue.waiting')} <span className="num">{waiting.length}</span><small>{t('queue.status_completed')}: <span className="num">{data.completed_today}</span></small></h2>
        {waiting.length === 0 ? <EmptyState icon={Users} title={t('queue.no_one')} /> : (
          <ol className="visit-list">
            {waiting.map((b, i) => <li key={b.booking_id}><b className="num">{i + 1}</b><Person visit={b} /><button type="button" className="btn btn-secondary btn-sm" disabled={busy || !b.token_code} onClick={() => setAsk(b)}>{t('staff.call')}</button></li>)}
          </ol>
        )}
      </section>

      <Modal open={scanning} onClose={() => setScanning(false)} title={t('staff.scan')}><QrScanner onCode={check} /></Modal>
      <Modal open={!!ask} onClose={() => { if (!busy) setAsk(null); }} title={t(finishing ? 'staff.finish_q' : 'staff.call_q')}>
        {ask && (
          <div className="stack">
            <div className="ask-visit"><Person visit={ask} /></div>
            <button type="button" className="btn btn-accent btn-lg btn-block" disabled={busy} onClick={() => act(ask, finishing ? 'complete' : 'scan')}>{finishing ? <BadgeCheck aria-hidden /> : <Megaphone aria-hidden />} {t(finishing ? 'staff.finish' : 'staff.call')}</button>
            <button type="button" className="btn btn-secondary btn-block" disabled={busy} onClick={() => setAsk(null)}>{t('x.no')}</button>
          </div>
        )}
      </Modal>
    </>
  );
}

const readSaved = () => {
  try { return JSON.parse(sessionStorage.getItem(SAVED)); } catch { return null; }
};

/** For the people at the mandi gate and counter: scan, call and finish today's tokens. */
export default function Staff() {
  const { t } = useTranslation();
  const [session, setSession] = useState(readSaved);
  const [first, setFirst] = useState(null);
  const [message, setMessage] = useState(null);

  const open = (s, line) => {
    try { sessionStorage.setItem(SAVED, JSON.stringify(s)); } catch { /* private mode: works until reload */ }
    setFirst(line);
    setMessage(null);
    setSession(s);
  };
  const leave = useCallback((why = null) => {
    try { sessionStorage.removeItem(SAVED); } catch { /* nothing was saved */ }
    setMessage(why);
    setSession(null);
    setFirst(null);
  }, []);

  return (
    <div className="page">
      <div className="container staff-page">
        {session ? <CounterDesk session={session} first={first} onLeave={leave} /> : (
          <><PageHeader title={t('staff.title')} subtitle={t('staff.sub')} /><SignIn onOpen={open} message={message} /></>
        )}
      </div>
    </div>
  );
}
