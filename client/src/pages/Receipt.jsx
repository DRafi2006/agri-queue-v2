import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { House, Printer, ReceiptText } from 'lucide-react';
import api from '../utils/api';
import { EmptyState, ErrorState, PageHeader, PageSkeleton } from '../components/ui';
import TokenTicket from '../components/TokenTicket';

/** Opened by scanning the QR code on a token, so it works without a login. Old links use the booking number and open only for their owner. */
export default function Receipt() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [state, setState] = useState('loading');
  const load = useCallback(() => {
    setState('loading');
    const byNumber = /^\d+$/.test(id);
    api.get(byNumber ? `/bookings/${id}` : `/tokens/${encodeURIComponent(id)}`)
      .then(({ data }) => { setBooking(byNumber ? data : { ...data, status: data.booking_status }); setState('ok'); })
      .catch((e) => setState(e.response?.status === 404 ? 'missing' : 'failed'));
  }, [id]);
  useEffect(load, [load]);
  if (state === 'loading') return <PageSkeleton />;
  if (state === 'failed') return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (state === 'missing') return <div className="page"><div className="container"><EmptyState as="h1" icon={ReceiptText} title={t('ticket.missing')} /></div></div>;
  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 508 }}>
        <PageHeader title={t('ticket.receipt')} />
        <TokenTicket token={{ code: booking.token_code, status: booking.status, date: booking.slot_date, time: booking.slot_time, mandi: booking.center_name, crop: booking.crop_type, quantity: booking.estimated_quantity, qr: booking.qr_data, position: booking.queue_position }} />
        <div className="row wrap no-print" style={{ marginTop: 22, justifyContent: 'center' }}><button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer aria-hidden /> {t('token.print')}</button><Link to="/" className="btn btn-secondary"><House aria-hidden /> {t('nav.home')}</Link></div>
      </div>
    </div>
  );
}
