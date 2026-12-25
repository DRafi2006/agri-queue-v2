import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LocateFixed, MapPin, Search } from 'lucide-react';
import { findPlaces } from '../hooks/useWeather';
import useMyPlace, { askGps, forgetPlace, setTown } from '../hooks/useMyPlace';
import './PlaceBar.css';

/** Asks where the farmer is, by GPS or by typing a town, and shows what we use now. */
export default function PlaceBar({ follow }) {
  const { t } = useTranslation();
  const { status, place } = useMyPlace({ follow });
  const [typing, setTyping] = useState(false);
  const [q, setQ] = useState('');
  const [found, setFound] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const search = async (e) => {
    e.preventDefault();
    if (q.trim().length < 2) return;
    setBusy(true);
    setError(false);
    try { setFound(await findPlaces(q.trim())); } catch { setError(true); }
    setBusy(false);
  };
  const pick = (p) => { setTown(p); setTyping(false); setFound(null); setQ(''); };

  const trouble = status === 'denied' || status === 'failed';
  const showSearch = typing || trouble;
  return (
    <div className="place-bar">
      <div className="place-now" role="status">
        {status === 'asking' && <p><span className="spinner-sm" /> {t('near.asking')}</p>}
        {status === 'on' && (
          <p><LocateFixed size={24} aria-hidden /> <span><strong>{t('near.on')}</strong><small>{place.gps ? t('near.accuracy', { m: place.accuracy >= 1000 ? `${Math.round(place.accuracy / 1000)} km` : `${place.accuracy} m` }) : t('near.at', { name: place.name })}</small></span></p>
        )}
        {trouble && <p><MapPin size={24} aria-hidden /> <span>{t(`near.${status}`)}</span></p>}
      </div>
      <div className={`place-actions ${status === 'on' ? 'small' : ''}`}>
        {(status === 'off' || status === 'failed' || (status === 'on' && !place.gps)) && <button type="button" className={`btn ${status === 'on' ? 'btn-secondary' : 'btn-primary'}`} onClick={askGps}><LocateFixed size={20} aria-hidden /> {t('weather.use_location')}</button>}
        {!showSearch && <button type="button" className="btn btn-secondary" onClick={() => setTyping(true)}><Search size={20} aria-hidden /> {t('near.type')}</button>}
        {(status === 'on' || status === 'asking') && <button type="button" className="btn btn-ghost" onClick={forgetPlace}>{t('near.off')}</button>}
      </div>
      {showSearch && (
        <form onSubmit={search} className="place-search">
          <label className="search-field"><span className="sr-only">{t('weather.search_place')}</span><Search size={22} aria-hidden /><input className="form-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('weather.search_place')} /></label>
          <button type="submit" className="btn btn-secondary" disabled={busy}>{t('common.search')}</button>
        </form>
      )}
      {error && <p className="note note-error" role="alert">{t('x.check_connection')}</p>}
      {showSearch && found && (
        <div className="place-found">
          {found.length === 0 && <p className="muted">{t('near.none')}</p>}
          {found.map((p) => <button key={`${p.lat}${p.lon}`} type="button" onClick={() => pick(p)}><strong>{p.name}</strong><small>{p.area}</small></button>)}
        </div>
      )}
      <small className="muted">{status === 'on' ? t('near.straight') : t('near.private')}</small>
    </div>
  );
}
