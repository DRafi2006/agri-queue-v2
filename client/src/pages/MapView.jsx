import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Circle, CircleMarker, MapContainer, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { CalendarPlus, ListOrdered, MapPin, Navigation, Search } from 'lucide-react';
import api from '../utils/api';
import { cropName, mandiName } from '../utils/format';
import useMyPlace, { kmText, useNearest } from '../hooks/useMyPlace';
import PlaceBar from '../components/PlaceBar';
import { EmptyState, ErrorState, PageHeader, PageSkeleton } from '../components/ui';
import './pages.css';

const INDIA = [22.9, 79.74];
const load3 = (c) => {
  const ratio = c.current_queue / (c.capacity_per_slot || 100);
  if (ratio > 0.8) return { color: '#B3261E', label: 'map.busy' };
  if (ratio > 0.5) return { color: '#D98200', label: 'map.medium' };
  return { color: '#1F7A4D', label: 'map.quiet' };
};

function FlyTo({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo([center.location_lat, center.location_lng], 8, { duration: 0.8 }); }, [center, map]);
  return null;
}

/** Moves to the farmer once, when their place becomes known. After that the map is theirs to move. */
function ShowMe({ place }) {
  const map = useMap();
  const known = place && (place.gps ? 'gps' : place.name);
  useEffect(() => { if (known) map.flyTo([place.lat, place.lng], 9, { duration: 0.8 }); }, [known, map]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function MapView() {
  const { t } = useTranslation();
  const [centers, setCenters] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState('');
  const [crop, setCrop] = useState('');
  const [picked, setPicked] = useState(null);
  const [limit, setLimit] = useState(12);
  const { place } = useMyPlace({ follow: true });
  const nearest = useNearest(centers, place);
  const load = useCallback(() => {
    setFailed(false);
    api.get('/centers').then((r) => setCenters(r.data)).catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);

  const crops = useMemo(() => [...new Set((centers || []).flatMap((c) => c.crops_accepted || []))].sort(), [centers]);
  const list = useMemo(() => {
    const q = search.toLowerCase().trim();
    return (nearest || []).filter((c) => (!crop || c.crops_accepted?.includes(crop)) && (!q || `${c.name} ${c.address} ${c.district} ${c.state}`.toLowerCase().includes(q)));
  }, [nearest, search, crop]);

  if (failed) return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (!centers) return <PageSkeleton />;

  return (
    <div className="page">
      <div className="container">
        <PageHeader title={t('map.title')} subtitle={t('map.sub')} />
        <PlaceBar follow />
        <div className="toolbar">
          <label className="search-field"><span className="sr-only">{t('map.search')}</span><Search size={22} aria-hidden /><input type="search" className="form-input" placeholder={t('flow.search_mandi')} value={search} onChange={(e) => { setSearch(e.target.value); setLimit(12); }} /></label>
          <select className="form-select" aria-label={t('map.filter_crop')} value={crop} onChange={(e) => setCrop(e.target.value)}>
            <option value="">{t('map.all_crops')}</option>{crops.map((c) => <option key={c} value={c}>{cropName(c, t)}</option>)}
          </select>
        </div>
        <div className="map-layout">
          <div className="map-list">
            {list.length === 0 && <EmptyState icon={MapPin} title={t('common.no_data')} />}
            {list.slice(0, limit).map((c) => {
              const l = load3(c);
              return (
                <button key={c.id} type="button" className="map-item" aria-pressed={picked?.id === c.id} onClick={() => setPicked(c)}>
                  <strong>{mandiName(c.name, t)}</strong><small>{c.km !== undefined && <b className="km">{kmText(c.km, t)}</b>} {c.district}, {c.state}</small>
                  <span className="row" style={{ gap: 8 }}><i style={{ width: 12, height: 12, borderRadius: '50%', background: l.color }} /> {t(l.label)}, ~{c.estimated_wait_minutes} {t('queue.min')}</span>
                </button>
              );
            })}
            {list.length > limit && <button type="button" className="btn btn-secondary" onClick={() => setLimit(limit + 20)}>{t('x.show_more')}</button>}
          </div>
          <div className="card map-box">
            <MapContainer center={INDIA} zoom={5} preferCanvas>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
              <FlyTo center={picked} />
              <ShowMe place={place} />
              {place?.gps && place.accuracy > 100 && <Circle center={[place.lat, place.lng]} radius={place.accuracy} interactive={false} pathOptions={{ color: '#1E63B5', weight: 1, fillOpacity: 0.1 }} />}
              {place && <CircleMarker center={[place.lat, place.lng]} radius={9} pathOptions={{ color: '#fff', weight: 3, fillColor: '#1E63B5', fillOpacity: 1 }}><Tooltip permanent direction="top" offset={[0, -10]}>{place.gps ? t('near.you') : place.name}</Tooltip></CircleMarker>}
              {list.map((c) => {
                const l = load3(c);
                return (
                  <CircleMarker key={c.id} center={[c.location_lat, c.location_lng]} radius={picked?.id === c.id ? 14 : 9} pathOptions={{ color: '#FFFDF7', weight: 2, fillColor: l.color, fillOpacity: 0.95 }} eventHandlers={{ click: () => setPicked(c) }}>
                    <Popup>
                      <div className="map-pop">
                        <h3>{mandiName(c.name, t)}</h3><p>{c.address}{c.km !== undefined && `, ${kmText(c.km, t)}`}</p>
                        <p><strong>{t(l.label)}</strong>, {c.current_queue} {t('queue.in_queue')}, ~{c.estimated_wait_minutes} {t('queue.min')}</p>
                        <p>{(c.crops_accepted || []).map((x) => cropName(x, t)).join(', ')}</p>
                        <Link to="/book" state={{ centerId: c.id }} className="btn btn-primary btn-sm"><CalendarPlus size={18} aria-hidden /> {t('navx.book')}</Link>
                        <Link to={`/queue/${c.id}`} className="btn btn-secondary btn-sm"><ListOrdered size={18} aria-hidden /> {t('nav.queue')}</Link>
                        <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${c.address}, ${c.state}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><Navigation size={18} aria-hidden /> {t('map.directions')}</a>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>
        <div className="map-legend">{[['#1F7A4D', 'map.quiet'], ['#D98200', 'map.medium'], ['#B3261E', 'map.busy']].map(([c, k]) => <span key={k}><i style={{ background: c }} />{t(k)}</span>)}</div>
        <p className="muted small">{t('x.estimate_note')} {t('map.approx')}</p>
      </div>
    </div>
  );
}
