import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CloudRain, LocateFixed, MapPin, Search, Wind } from 'lucide-react';
import useWeather, { findPlaces, weatherKind } from '../hooks/useWeather';
import { formatDate } from '../utils/format';
import { ErrorState, Modal, PageHeader, Skeleton, Stagger, StaggerItem, useToast } from '../components/ui';
import './pages.css';

function PlacePicker({ open, onClose, onPick }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [found, setFound] = useState(null);
  const [busy, setBusy] = useState(false);
  const search = async (e) => {
    e.preventDefault();
    if (q.trim().length < 2) return;
    setBusy(true);
    try { setFound(await findPlaces(q.trim())); } catch { toast(t('x.check_connection'), true); }
    setBusy(false);
  };
  const locate = () => (!navigator.geolocation ? toast(t('weather.no_location'), true) : navigator.geolocation.getCurrentPosition(
    // Two decimals is about 1 km: enough for weather, without sharing an exact field location.
    ({ coords }) => onPick({ name: t('weather.my_location'), lat: Number(coords.latitude.toFixed(2)), lon: Number(coords.longitude.toFixed(2)) }),
    () => toast(t('weather.no_location'), true),
    { timeout: 20000, maximumAge: 300000 },
  ));
  return (
    <Modal open={open} onClose={onClose} title={t('weather.choose')}>
      <button type="button" className="btn btn-accent btn-block" onClick={locate}><LocateFixed aria-hidden /> {t('weather.use_location')}</button>
      <form onSubmit={search} className="row" style={{ marginTop: 16 }}>
        <label className="search-field" style={{ flex: 1 }}><span className="sr-only">{t('weather.search_place')}</span><Search size={22} aria-hidden /><input className="form-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('weather.search_place')} /></label>
        <button type="submit" className="btn btn-primary" disabled={busy}>{t('common.search')}</button>
      </form>
      {found && <div className="place-list">{found.length === 0 && <p className="muted">{t('common.no_data')}</p>}{found.map((p) => <button key={`${p.lat}${p.lon}`} type="button" onClick={() => onPick({ name: p.name, lat: p.lat, lon: p.lon })}><strong>{p.name}</strong><small>{p.area}</small></button>)}</div>}
    </Modal>
  );
}

export default function Weather() {
  const { t } = useTranslation();
  const { place, setPlace, data, failed, reload } = useWeather();
  const [picking, setPicking] = useState(false);
  const kind = data && weatherKind(data.code);
  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 940 }}>
        <PageHeader title={t('weather.title')} subtitle={t('weather.sub')}>
          <button type="button" className="btn btn-secondary" onClick={() => setPicking(true)}><MapPin aria-hidden /> {place.name}</button>
        </PageHeader>
        {failed && <div className="card"><ErrorState onRetry={reload} /></div>}
        {!data && !failed && <div className="stack"><Skeleton height={280} /><Skeleton height={420} /></div>}
        {data && (
          <Stagger>
            <StaggerItem className={`sky-card mood-${kind.mood}`}>
              {kind.mood === 'rain' && <span className="drops" aria-hidden>{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `-${(i * 0.37) % 1.1}s` }} />)}</span>}
              {kind.mood === 'sun' && <span className="sun-rays" aria-hidden />}
              <div style={{ position: 'relative' }}>
                <h2>{place.name}</h2>
                <p className="now"><b className="num">{data.temp}°</b><kind.icon className="weather-icon" size={84} strokeWidth={1.4} aria-hidden /></p>
                <p className="kind">{t(kind.key)} <span className="row" style={{ display: 'inline-flex', gap: 6, marginLeft: 14 }}><Wind size={20} aria-hidden /> {data.wind} km/h</span></p>
              </div>
              <p className="advice" style={{ position: 'relative' }}>{data.rainDay ? `${t('dash.rain_alert', { day: formatDate(data.rainDay.date, { weekday: 'long' }), place: place.name })} ${t('dash.rain_do')}` : t('weather.good')}</p>
            </StaggerItem>
            <StaggerItem as="ul" className="card week" aria-label={t('weather.forecast')}>
              {data.days.map((d, i) => {
                const k = weatherKind(d.code);
                return (
                  <li key={d.date}>
                    <strong>{i === 0 ? t('queue.today') : i === 1 ? t('x.tomorrow') : formatDate(d.date, { weekday: 'long' })}</strong>
                    <k.icon size={28} aria-hidden /><span className="kind muted">{t(k.key)}</span>
                    <span className="rain-meter" aria-label={`${t('weather.rain_chance')} ${d.rain}%`}><span><i style={{ width: `${d.rain}%` }} /></span><b className="num row" style={{ gap: 4 }}><CloudRain size={16} aria-hidden />{d.rain}%</b></span>
                    <span className="deg num"><b>{d.max}°</b> <span>{d.min}°</span></span>
                  </li>
                );
              })}
            </StaggerItem>
            <p className="muted small" style={{ marginTop: 14 }}>{t('weather.source')}</p>
          </Stagger>
        )}
        <PlacePicker open={picking} onClose={() => setPicking(false)} onPick={(p) => { setPlace(p); setPicking(false); }} />
      </div>
    </div>
  );
}
