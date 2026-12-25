import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarPlus, Ticket } from 'lucide-react';
import api from '../utils/api';
import { upcomingVisits } from '../utils/format';
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui';

/** "My token" and "Live queue" in the menu: jump straight to the farmer's next visit. */
export default function NextVisit({ to }) {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    api.get('/bookings').then((r) => setBookings(r.data)).catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);

  if (failed) return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (!bookings) return <PageSkeleton />;

  const next = upcomingVisits(bookings)[0];
  if (next) return <Navigate replace to={to === 'token' ? `/token/${next.id}` : `/queue/${next.center_id}`} />;

  return (
    <div className="page">
      <div className="container narrow">
        <div className="card">
          <EmptyState as="h1" icon={Ticket} title={t('dash.no_visit')} text={t('dash.no_visit_sub')}>
            <Link to="/book" className="btn btn-accent btn-lg"><CalendarPlus aria-hidden /> {t('home.cta_book')}</Link>
          </EmptyState>
        </div>
      </div>
    </div>
  );
}
