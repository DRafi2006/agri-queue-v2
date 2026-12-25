import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Info, Search, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { cropName, formatDate, rupees } from '../utils/format';
import { EmptyState, ErrorState, PageHeader, PageSkeleton, Reveal, Skeleton } from '../components/ui';
import CropArt from '../components/CropArt';
import './pages.css';

const PriceChart = lazy(() => import('../components/PriceChart'));
const TREND = { up: [TrendingUp, 'badge-success'], down: [TrendingDown, 'badge-error'], stable: [Minus, 'badge-info'] };
const DATE = { day: 'numeric', month: 'short', year: 'numeric' };

export default function MarketPrices() {
  const { t } = useTranslation();
  const { farmer } = useAuth();
  const [info, setInfo] = useState(null);
  const [prices, setPrices] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState('');
  const [state, setState] = useState(null); // null until we know which states have prices
  const [crop, setCrop] = useState('');
  const [limit, setLimit] = useState(20);

  const loadInfo = useCallback(() => {
    setFailed(false);
    api.get('/market-prices/info').then(({ data }) => {
      setInfo(data);
      setState((now) => now ?? (data.states.includes(farmer?.state) ? farmer.state : ''));
    }).catch(() => setFailed(true));
  }, [farmer?.state]);
  useEffect(loadInfo, [loadInfo]);

  useEffect(() => {
    if (!info || state === null) return undefined;
    if (!info.date) { setPrices([]); return undefined; }
    let current = true;
    setPrices(null);
    setLimit(20);
    api.get('/market-prices', { params: { state: state || undefined, crop: crop || undefined, district: farmer?.district || undefined, limit: 1000 } })
      .then((r) => current && setPrices(r.data)).catch(() => current && setFailed(true));
    return () => { current = false; };
  }, [info, state, crop, farmer?.district]);

  if (failed) return <div className="page"><div className="container"><ErrorState onRetry={loadInfo} /></div></div>;
  if (!info) return <PageSkeleton />;

  const q = search.toLowerCase().trim();
  const list = (prices || []).filter((p) => `${cropName(p.crop_name, t)} ${p.crop_name} ${p.mandi_name} ${p.district} ${p.state}`.toLowerCase().includes(q));
  const anyTrend = list.some((p) => p.trend);

  return (
    <div className="page">
      <div className="container">
        <PageHeader title={t('prices.title')} subtitle={t('prices.sub')} />

        {!info.date && (
          <div className="card" style={{ marginBottom: 22 }}>
            <EmptyState icon={Info} title={t('prices.off')} text={t('prices.off_sub')}><a className="btn btn-primary" href="https://agmarknet.gov.in" target="_blank" rel="noopener noreferrer"><ExternalLink size={20} aria-hidden /> {t('prices.official')}</a></EmptyState>
          </div>
        )}

        {info.date && (
          <>
            <div className="toolbar">
              <label className="search-field"><span className="sr-only">{t('prices.search')}</span><Search size={22} aria-hidden /><input type="search" className="form-input" placeholder={t('flow.search_mandi')} value={search} onChange={(e) => { setSearch(e.target.value); setLimit(20); }} /></label>
              <select className="form-select" aria-label={t('prices.state')} value={state || ''} onChange={(e) => setState(e.target.value)}><option value="">{t('prices.all_states')}</option>{info.states.map((s) => <option key={s}>{s}</option>)}</select>
              <select className="form-select" aria-label={t('map.filter_crop')} value={crop} onChange={(e) => setCrop(e.target.value)}><option value="">{t('map.all_crops')}</option>{info.crops.map((c) => <option key={c} value={c}>{cropName(c, t)}</option>)}</select>
            </div>
            {!prices && <Skeleton height={420} />}
            {prices && list.length === 0 && <div className="card"><EmptyState icon={Search} title={t('common.no_data')} /></div>}
            {list.length > 0 && (
              <>
                <Reveal className="card table-wrapper" style={{ marginBottom: 22 }}>
                  <table className="table price-table">
                    <thead><tr>{['crop', 'mandi', 'price', 'msp', ...(anyTrend ? ['trend'] : [])].map((k) => <th key={k} scope="col">{t(`prices.${k}`)}</th>)}</tr></thead>
                    <tbody>
                      {list.slice(0, limit).map((p) => {
                        const [Icon, cls] = TREND[p.trend] || [];
                        return (
                          <tr key={p.id}>
                            <td><CropArt crop={p.crop_name} size={42} /> <span>{cropName(p.crop_name, t)}{p.variety && <small className="muted variety">{p.variety}</small>}</span></td>
                            <td>{p.mandi_name}, {p.state}{p.date_recorded !== info.date && <small className="muted variety">{formatDate(p.date_recorded)}</small>}</td>
                            <td className="big num">{rupees(p.price_per_quintal)}</td>
                            <td className="num" data-label={p.msp ? t('prices.msp') : undefined}>{p.msp ? rupees(p.msp) : t('prices.no_msp')}</td>
                            {anyTrend && <td>{Icon && <span className={`badge ${cls}`}><Icon size={16} aria-hidden /> {t(`prices.${p.trend}`).replace(/[↑↓→]\s*/, '')}</span>}</td>}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </Reveal>
                {list.length > limit && <button type="button" className="btn btn-secondary btn-block" style={{ marginBottom: 22 }} onClick={() => setLimit(limit + 40)}>{t('x.show_more')}</button>}
                {crop && list.length > 1 && (
                  <Reveal className="card card-body chart-card">
                    <h2>{t('prices.compare')}</h2>
                    {list[0].msp && <p className="muted small"><i className="chart-key" aria-hidden />{t('prices.msp_mark')}</p>}
                    <Suspense fallback={<Skeleton height={360} />}><PriceChart data={list.slice(0, 12).map((p) => ({ ...p, label: p.mandi_name }))} /></Suspense>
                  </Reveal>
                )}
              </>
            )}
            <p className="note" style={{ marginBottom: 22 }}><Info size={22} aria-hidden /> {t('prices.note', { date: formatDate(info.date, DATE) })}</p>
          </>
        )}

        {info.msp.length > 0 && (
          <section className="card card-body">
            <h2>{t('prices.msp_title')}</h2>
            <p className="muted">{t('prices.msp_note')}</p>
            <ul className="msp-grid">{info.msp.map((m) => <li key={m.crop}><CropArt crop={m.crop} size={42} /><span><strong>{cropName(m.crop, t)}</strong><small>{m.season}</small></span><b className="num">{rupees(m.price)}</b></li>)}</ul>
          </section>
        )}
      </div>
    </div>
  );
}
