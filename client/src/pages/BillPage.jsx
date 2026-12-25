import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { CreditCard, Info, ReceiptText } from 'lucide-react';
import api from '../utils/api';
import { rupees } from '../utils/format';
import { EmptyState, ErrorState, PageHeader, PageSkeleton, StatusBadge } from '../components/ui';
import './pages.css';

export default function BillPage() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [state, setState] = useState('loading');
  const load = useCallback(async () => {
    setState('loading');
    try {
      const { data } = await api.get('/payments/transactions');
      const match = data.find((x) => String(x.order_id) === String(orderId));
      if (!match) { setState('missing'); return; }
      setOrder((await api.get(`/payments/${match.id}`)).data);
      setState('ok');
    } catch { setState('failed'); }
  }, [orderId]);
  useEffect(() => { load(); }, [load]);

  if (state === 'loading') return <PageSkeleton />;
  if (state === 'failed') return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (state === 'missing') return <div className="page"><div className="container"><EmptyState as="h1" icon={ReceiptText} title={t('pay.not_found')}><Link to="/seeds" className="btn btn-primary">{t('navx.seeds')}</Link></EmptyState></div></div>;
  return (
    <div className="page">
      <div className="container narrow">
        <PageHeader title={t('pay.bill')} subtitle={`${t('pay.order')} #${order.order_id}`} back="/seeds"><StatusBadge status={order.status} /></PageHeader>
        <div className="card card-body">
          {(order.items || []).map((i) => <div key={i.id} className="line-item"><span><strong>{i.seed_name}</strong><br /><span className="muted num">{i.quantity} × {rupees(i.price)}</span></span><strong className="num">{rupees(i.quantity * i.price)}</strong></div>)}
          <p className="total">{t('pay.total')} <b className="num">{rupees(order.amount)}</b></p>
          {order.status === 'pending' && <><p className="note"><Info size={22} aria-hidden /> {t('pay.draft')}</p><Link to={`/payment/${order.id}`} className="btn btn-accent btn-lg btn-block" style={{ marginTop: 18 }}><CreditCard aria-hidden /> {t('pay.continue')}</Link></>}
        </div>
      </div>
    </div>
  );
}
