import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { m } from 'motion/react';
import { Check, CircleAlert, CreditCard, Info, Landmark, Smartphone } from 'lucide-react';
import api from '../utils/api';
import { rupees } from '../utils/format';
import { EmptyState, ErrorState, Modal, PageHeader, PageSkeleton, StatusBadge } from '../components/ui';
import './pages.css';

const METHODS = {
  upi: { method: 'upi', icon: Smartphone, label: 'pay.upi', options: ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'] },
  bank: { method: 'online_banking', icon: Landmark, label: 'pay.bank', options: ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Punjab National Bank', 'Bank of Baroda', 'Canara Bank', 'Axis Bank', 'Union Bank of India'] },
};

export default function PaymentPage() {
  const { t } = useTranslation();
  const { paymentId } = useParams();
  const [payment, setPayment] = useState(null);
  const [state, setState] = useState('loading');
  const [kind, setKind] = useState('upi');
  const [choice, setChoice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [asking, setAsking] = useState(false);
  const load = useCallback(() => {
    setState('loading');
    api.get(`/payments/${paymentId}`).then((r) => { setPayment(r.data); setState('ok'); }).catch((e) => setState(e.response?.status === 404 ? 'missing' : 'failed'));
  }, [paymentId]);
  useEffect(load, [load]);

  const send = async (path, body, status) => {
    setBusy(true);
    setError('');
    try { await api.post(`/payments/${paymentId}/${path}`, body); setPayment((p) => ({ ...p, status })); setAsking(false); } catch { setError(t('common.error')); setAsking(false); }
    setBusy(false);
  };

  if (state === 'loading') return <PageSkeleton />;
  if (state === 'failed') return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (state === 'missing') return <div className="page"><div className="container"><EmptyState as="h1" icon={CreditCard} title={t('pay.not_found')}><Link to="/transactions" className="btn btn-primary">{t('navx.payments')}</Link></EmptyState></div></div>;

  if (payment.status !== 'pending') {
    return (
      <div className="page"><div className="container narrow">
        <m.div className="card done-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          {payment.status === 'completed' && <span className="done-mark"><Check size={48} strokeWidth={3} aria-hidden /></span>}
          <h1>{rupees(payment.amount)}</h1><StatusBadge status={payment.status} /><p className="muted">{t('pay.demo_note')}</p>
          <Link to="/transactions" className="btn btn-primary">{t('navx.payments')}</Link>
        </m.div>
      </div></div>
    );
  }

  return (
    <div className="page">
      <div className="container narrow">
        <PageHeader title={t('pay.title')} back={`/bill/${payment.order_id}`} />
        <div className="card">
          <div className="pay-head"><p>{t('pay.order')} #{payment.order_id}</p><b className="num">{rupees(payment.amount)}</b></div>
          <div className="card-body">
            <p className="note note-warn"><Info size={22} aria-hidden /> {t('pay.demo_note')}</p>
            <div className="chips" style={{ marginTop: 20 }}>{Object.entries(METHODS).map(([k, x]) => <button key={k} type="button" className="chip row" aria-pressed={kind === k} onClick={() => { setKind(k); setChoice(null); }}><x.icon size={20} aria-hidden /> {t(x.label)}</button>)}</div>
            <div className="pay-options">{METHODS[kind].options.map((o) => { const Icon = METHODS[kind].icon; return <button key={o} type="button" aria-pressed={choice === o} onClick={() => setChoice(o)}><Icon size={22} aria-hidden /> {o}</button>; })}</div>
            {error && <p className="note note-error" role="alert"><CircleAlert size={22} aria-hidden /> {error}</p>}
            <button type="button" className="btn btn-accent btn-lg btn-block" disabled={busy || !choice} onClick={() => send('pay', { bank_name: choice, payment_method: METHODS[kind].method }, 'completed')}>{busy ? <span className="spinner-sm" /> : <CreditCard aria-hidden />} {t('pay.demo_pay', { amount: rupees(payment.amount) })}</button>
            <button type="button" className="btn btn-ghost btn-block" disabled={busy} style={{ marginTop: 8 }} onClick={() => setAsking(true)}>{t('pay.cancel')}</button>
          </div>
        </div>
      </div>
      <Modal open={asking} onClose={() => setAsking(false)} title={t('pay.cancel_q')}>
        <div className="row wrap"><button type="button" className="btn btn-primary" onClick={() => setAsking(false)}>{t('x.no')}</button><button type="button" className="btn btn-danger" disabled={busy} onClick={() => send('cancel', undefined, 'cancelled')}>{t('pay.cancel')}</button></div>
      </Modal>
    </div>
  );
}
