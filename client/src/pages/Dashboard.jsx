import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Bell, CalendarPlus, CloudRain, ListOrdered, MapPinned, Mic, Stethoscope, Ticket, Truck, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useNow from '../hooks/useNow';
import useWeather, { weatherKind } from '../hooks/useWeather';
import useMyPlace, { kmText, useNearest } from '../hooks/useMyPlace';
import PlaceBar from '../components/PlaceBar';
import api from '../utils/api';
import { cropName, dayOf, formatDate, formatDateTime, formatMoment, formatTime, isoDay, mandiName, parseList, rupees, upcomingVisits } from '../utils/format';
import { openVoice } from '../components/navConfig';
import { Counter, EmptyState, ErrorState, PageSkeleton, Skeleton, Stagger, StaggerItem, StatusBadge } from '../components/ui';
import WhatsAppToggle from '../components/WhatsAppToggle';
import CropArt from '../components/CropArt';
import './Dashboard.css';

function NextVisitCard({ visit, position }) {
  const { t } = useTranslation();
  if (!visit) {
    return (
      <div className="next empty">
        <div><h2>{t('dash.no_visit')}</h2><p>{t('dash.no_visit_sub')}</p></div>
        <Link to="/book" className="btn btn-accent btn-lg"><CalendarPlus aria-hidden /> {t('home.cta_book')}</Link>
      </div>
    );
  }
  const today = dayOf(visit.slot_date) === isoDay();
  const turn = visit.status === 'in_progress';
  return (
    <div className={`next ${turn ? 'turn' : ''}`}>
      <div className="next-main">
        <p className="next-label">{turn ? t('dash.your_turn') : t('dash.next_visit')}</p>
        <h2>{today ? t('queue.today') : formatDate(visit.slot_date)}, {formatTime(visit.slot_time)}</h2>
        <p className="next-place">{mandiName(visit.center_name, t)}</p>
        <p className="next-meta">
          {visit.crop_type && <span><CropArt crop={visit.crop_type} size={26} /> {cropName(visit.crop_type, t)}{visit.estimated_quantity ? `, ${visit.estimated_quantity} ${t('x.quintal')}` : ''}</span>}
          <StatusBadge status={visit.status} />
        </p>
        <div className="next-actions">
          <Link to={`/token/${visit.id}`} className="btn btn-accent"><Ticket aria-hidden /> {t('dash.open_token')}</Link>
          {today && <Link to={`/queue/${visit.center_id}`} className="btn on-forest"><ListOrdered aria-hidden /> {t('dashboard.track_queue')}</Link>}
        </div>
      </div>
      <dl className="next-stats">
        {today && position ? (
          <>
            <div><dt>{t('queue.people_ahead')}</dt><dd><Counter value={position.people_ahead} /></dd></div>
            <div><dt>{t('queue.estimated_wait')}</dt><dd><Counter value={position.wait_estimate.estimatedMinutes} /> <small>{t('queue.min')}</small></dd></div>
          </>
        ) : (
          <div><dt>{t('queue.your_position')}</dt><dd><Counter value={visit.queue_position} /></dd><p>{t('dash.queue_opens')}</p></div>
        )}
      </dl>
    </div>
  );
}

function WeatherCard() {
  const { t } = useTranslation();
  const { place, data, failed } = useWeather();
  if (failed) return <Link to="/weather" className="card dash-weather"><p>{t('weather.unavailable')}</p></Link>;
  if (!data) return <Skeleton height={210} />;
  const kind = weatherKind(data.code);
  return (
    <Link to="/weather" className={`card dash-weather mood-${kind.mood}`}>
      <span className="between"><strong>{place.name}</strong><ArrowRight className="go" aria-hidden /></span>
      <span className="temp"><kind.icon size={56} strokeWidth={1.5} className="weather-icon" aria-hidden /><b className="num">{data.temp}°</b><span>{t(kind.key)}</span></span>
      <span className="mini-days">{data.days.slice(1, 4).map((d) => { const K = weatherKind(d.code); return <span key={d.date}><small>{formatDate(d.date, { weekday: 'short' })}</small><K.icon size={22} aria-hidden /><span className="num">{d.max}°</span></span>; })}</span>
    </Link>
  );
}

function RainAlert() {
  const { t } = useTranslation();
  const { data, place } = useWeather();
  if (!data?.rainDay) return null;
  return (
    <Link to="/weather" className="note note-warn rain-alert"><CloudRain aria-hidden /> <span><strong>{t('dash.rain_alert', { day: formatDate(data.rainDay.date, { weekday: 'long' }), place: place.name })}</strong> {t('dash.rain_do')}</span></Link>
  );
}

/** Today's mandi prices for the farmer's crops. Without live prices, the government support price, and it says so. */
function PriceCard({ farmer }) {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  useEffect(() => {
    const params = { state: farmer?.state || undefined, district: farmer?.district || undefined };
    Promise.all([api.get('/market-prices', { params }), api.get('/market-prices/info')])
      .then(([p, i]) => setData({ prices: p.data, info: i.data })).catch(() => setData({ prices: [], info: { msp: [] } }));
  }, [farmer?.state, farmer?.district]);

  const crops = parseList(farmer?.crop_types).map((c) => c.toLowerCase());
  const mine = (name) => crops.some((c) => c.split(/[^a-z]+/).includes(name.toLowerCase()));
  const live = data?.prices.length > 0;
  const rows = !data ? [] : (live
    ? [...new Map(data.prices.map((p) => [p.crop_name, p]).reverse()).values()].reverse() // the first, nearest mandi for each crop
    : data.info.msp).map((p) => ({ ...p, crop: p.crop_name || p.crop })).sort((a, b) => mine(b.crop) - mine(a.crop)).slice(0, 5);
  return (
    <section className="card card-body">
      <div className="between"><h2 className="section-heading">{t(live || !data ? 'dash.prices' : 'prices.msp_title')}</h2><Link to="/prices" className="see-all">{t('dash.see_all')} <ArrowRight size={18} aria-hidden /></Link></div>
      {!data && <Skeleton height={300} />}
      {data && rows.length === 0 && <p className="muted">{t('common.no_data')}</p>}
      <ul className="price-list">
        {rows.map((p) => (
          <li key={p.crop}><CropArt crop={p.crop} size={42} /><span><strong>{cropName(p.crop, t)}</strong><small>{live ? p.mandi_name : p.season}</small></span><b className="num">{rupees(live ? p.price_per_quintal : p.price)}</b>{live && p.trend && <span className={`trend ${p.trend}`}>{t(`prices.${p.trend}`)}</span>}</li>
        ))}
      </ul>
      {live && <p className="small muted">{t('prices.note', { date: formatDate(rows[0].date_recorded) })}</p>}
    </section>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const { farmer } = useAuth();
  const { place } = useMyPlace();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [position, setPosition] = useState(null);
  const now = useNow();

  const load = useCallback(async () => {
    setFailed(false);
    // Each block stands alone: a slow or failing service must not blank the whole page.
    const get = (url) => api.get(url).then((r) => (Array.isArray(r.data) ? r.data : [])).catch(() => null);
    const [bookings, transport, notices, centers] = await Promise.all([
      get('/bookings'), get('/transport/my-bookings'), get('/notifications'), get('/centers'),
    ]);
    if (!bookings) { setFailed(true); return; }
    setData({ bookings, transport: transport || [], notices: notices || [], centers: centers || [] });
  }, []);
  useEffect(() => { load(); }, [load]);

  const centers = useNearest(data?.centers, place);
  const visit = data && upcomingVisits(data.bookings)[0];
  const isToday = visit && dayOf(visit.slot_date) === isoDay();
  useEffect(() => {
    if (!isToday) return;
    api.get(`/queue/${visit.center_id}/position/${farmer.id}`).then((r) => setPosition(r.data)).catch(() => {});
  }, [isToday, visit?.center_id, farmer?.id]);

  if (failed) return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (!data) return <PageSkeleton />;

  const hour = Number(now.slice(11, 13));
  const greeting = t(hour < 12 ? 'dash.morning' : hour < 17 ? 'dash.afternoon' : 'dash.evening');
  const more = upcomingVisits(data.bookings).slice(1);
  const past = data.bookings.filter((b) => b.status === 'completed' || b.status === 'cancelled' || dayOf(b.slot_date) < isoDay()).slice(0, 4);
  const district = farmer?.district?.toLowerCase();
  const near = (c) => (district && c.district?.toLowerCase() === district ? 1 : 0);
  const open = centers.filter((c) => c.is_open);
  const mandis = (place ? open : open.sort((a, b) => near(b) - near(a) || a.estimated_wait_minutes - b.estimated_wait_minutes)).slice(0, 3);
  const quick = [
    { to: '/book', icon: CalendarPlus, label: 'navx.book' }, { to: '/map', icon: MapPinned, label: 'navx.nearby' },
    { to: '/ai-doctor', icon: Stethoscope, label: 'navx.doctor' }, { to: '/transport', icon: Truck, label: 'navx.transport' },
  ];
  const firstName = farmer?.name && farmer.name !== 'New Farmer' ? farmer.name.split(' ')[0] : '';

  return (
    <div className="page">
      <Stagger className="container dash">
        <StaggerItem as="header" className="dash-hello">
          <h1>{greeting}{firstName && `, ${firstName}`}</h1>
          <p className="muted">{formatDate(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, <time className="num" dateTime={now}>{formatTime(now.slice(11))}</time></p>
        </StaggerItem>

        <StaggerItem className="dash-top"><NextVisitCard visit={visit} position={position} /><WeatherCard /></StaggerItem>
        <RainAlert />

        <StaggerItem as="nav" className="quick" aria-label={t('dashboard.quick_actions')}>
          {quick.map(({ to, icon: Icon, label }) => <Link key={to} to={to}><Icon size={30} strokeWidth={1.8} aria-hidden /><span>{t(label)}</span></Link>)}
          <button type="button" onClick={openVoice}><Mic size={30} strokeWidth={1.8} aria-hidden /><span>{t('navx.voice')}</span></button>
        </StaggerItem>

        <StaggerItem className="dash-cols">
          <PriceCard farmer={farmer} />

          <section className="card card-body">
            <div className="between"><h2 className="section-heading">{t(place || district ? 'navx.nearby' : 'dash.short_wait')}</h2><Link to="/map" className="see-all">{t('dash.see_all')} <ArrowRight size={18} aria-hidden /></Link></div>
            <PlaceBar />
            {mandis.length === 0 && <p className="muted">{t('common.no_data')}</p>}
            <ul className="mandi-list">
              {mandis.map((c) => (
                <li key={c.id}><Link to="/book" state={{ centerId: c.id }}><span><strong>{mandiName(c.name, t)}</strong><small>{c.km !== undefined && <b className="km">{kmText(c.km, t)}</b>} {c.district}, {c.state}</small></span><span className="badge badge-primary"><Users size={16} aria-hidden /> ~{c.estimated_wait_minutes} {t('queue.min')}</span></Link></li>
              ))}
            </ul>
            <p className="small muted">{t('x.estimate_note')}</p>
          </section>

          <section className="card card-body">
            <h2 className="section-heading">{t('dashboard.notifications')}</h2>
            <WhatsAppToggle />
            {data.notices.length === 0 ? <EmptyState icon={Bell} title={t('dashboard.no_notifications')} /> : (
              <ul className="notice-list">{data.notices.slice(0, 5).map((n) => <li key={n.id} className={n.is_read ? '' : 'unread'}>{n.type === 'booking_confirmed' ? <BadgeCheck aria-hidden /> : <Bell aria-hidden />}<span><strong>{n.title}</strong><small>{n.message}</small><small>{formatMoment(n.sent_at)}</small></span></li>)}</ul>
            )}
          </section>

          {(more.length > 0 || past.length > 0 || data.transport.length > 0) && (
            <section className="card card-body">
              {[['dash.more_visits', more], ['dashboard.past_bookings', past]].map(([label, list]) => list.length > 0 && (
                <div key={label} className="visit-block">
                  <h2 className="section-heading">{t(label)}</h2>
                  <ul className="mandi-list">{list.map((b) => <li key={b.id}><Link to={`/token/${b.id}`}><span><strong>{mandiName(b.center_name, t)}</strong><small>{formatDate(b.slot_date)}, {formatTime(b.slot_time)}</small></span><StatusBadge status={b.status} /></Link></li>)}</ul>
                </div>
              ))}
              {data.transport.length > 0 && (
                <div className="visit-block">
                  <h2 className="section-heading">{t('dash.transport')}</h2>
                  <ul className="mandi-list">{data.transport.slice(0, 4).map((b) => <li key={b.id}><div><span><strong>{b.vehicle_name}</strong><small>{b.pickup_location} → {b.drop_location}<br />{formatDateTime(b.booking_date)}</small></span><StatusBadge status={b.status} /></div></li>)}</ul>
                </div>
              )}
            </section>
          )}
        </StaggerItem>
      </Stagger>
    </div>
  );
}
