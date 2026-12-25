import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Info, ReceiptText, Sprout } from 'lucide-react';
import api from '../utils/api';
import { formatMoment, rupees } from '../utils/format';
import { EmptyState, ErrorState, Modal, PageHeader, PageSkeleton, Stagger, StaggerItem, StatusBadge, useToast } from '../components/ui';
import './pages.css';

export default function TransactionsPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [list, setList] = useState(null);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(null);
  const load = useCallback(() => { setFailed(false); return api.get('/payments/transactions').then((r) => setList(r.data)).catch(() => setFailed(true)); }, []);
  useEffect(() => { load(); }, [load]);
  const cancel = async () => {
    try { await api.post(`/payments/${asking}/cancel`); await load(); } catch { toast(t('common.error'), true); }
    setAsking(null);
  };

  if (failed) return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (!list) return <PageSkeleton />;
  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 860 }}>
        <PageHeader title={t('navx.payments')} back="/dashboard" />
        {list.length === 0 ? <div className="card"><EmptyState icon={ReceiptText} title={t('pay.none')} text={t('pay.none_sub')}><Link to="/seeds" className="btn btn-accent"><Sprout aria-hidden /> {t('navx.seeds')}</Link></EmptyState></div> : (
          <Stagger className="stack">
            {list.map((x) => (
              <StaggerItem key={x.id} className="card txn">
                <div className="stack" style={{ gap: 6 }}><span><StatusBadge status={x.status} /></span><strong>{x.items_summary || `${t('pay.order')} #${x.order_id}`}</strong><span className="muted small">{formatMoment(x.created_at)}{x.bank_name && `, ${x.bank_name}`}</span></div>
                <div className="stack" style={{ gap: 10 }}><b className="num">{rupees(x.amount)}</b>{x.status === 'pending' && <span className="row"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setAsking(x.id)}>{t('common.cancel')}</button><Link to={`/payment/${x.id}`} className="btn btn-primary btn-sm">{t('pay.pay_now')}</Link></span>}</div>
              </StaggerItem>
            ))}
          </Stagger>
        )}
        <p className="note" style={{ marginTop: 22 }}><Info size={22} aria-hidden /> {t('pay.demo_note')}</p>
      </div>
      <Modal open={!!asking} onClose={() => setAsking(null)} title={t('pay.cancel_q')}>
        <div className="row wrap"><button type="button" className="btn btn-primary" onClick={() => setAsking(null)}>{t('x.no')}</button><button type="button" className="btn btn-danger" onClick={cancel}>{t('pay.cancel')}</button></div>
      </Modal>
    </div>
  );
}
