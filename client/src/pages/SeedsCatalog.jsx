import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Info, Minus, Plus, Search, ShoppingBasket, Star, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { parseList, rupees } from '../utils/format';
import { EmptyState, ErrorState, Modal, PageHeader, PageSkeleton, Stagger, StaggerItem, useToast } from '../components/ui';
import CropArt from '../components/CropArt';
import './pages.css';

const CART = 'agriqueue_cart';
const Packet = ({ seed }) => <span className="packet"><CropArt crop={seed.name} size={72} /><span>{seed.name}</span></span>;

function Stepper({ value, onChange, name }) {
  const { t } = useTranslation();
  return <span className="stepper"><button type="button" onClick={() => onChange(Math.max(1, value - 1))} aria-label={`${t('flow.less')}, ${name}`}><Minus size={18} aria-hidden /></button><b className="num">{value}</b><button type="button" onClick={() => onChange(value + 1)} aria-label={`${t('flow.more')}, ${name}`}><Plus size={18} aria-hidden /></button></span>;
}

export default function SeedsCatalog() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [seeds, setSeeds] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState(() => { try { return JSON.parse(sessionStorage.getItem(CART)) || {}; } catch { return {}; } }); // { seedId: quantity }
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { setFailed(false); api.get('/seeds').then((r) => setSeeds(r.data)).catch(() => setFailed(true)); }, []);
  useEffect(load, [load]);
  useEffect(() => { sessionStorage.setItem(CART, JSON.stringify(cart)); }, [cart]);

  if (failed) return <div className="page"><div className="container"><ErrorState onRetry={load} /></div></div>;
  if (!seeds) return <PageSkeleton />;

  const items = seeds.filter((s) => cart[s.id]).map((s) => ({ ...s, qty: cart[s.id] }));
  const count = items.reduce((n, s) => n + s.qty, 0);
  const total = items.reduce((n, s) => n + s.qty * s.price, 0);
  const q = search.toLowerCase().trim();
  const list = seeds.filter((s) => `${s.name} ${s.supplier} ${s.description}`.toLowerCase().includes(q));
  const add = (s) => { setCart((c) => ({ ...c, [s.id]: (c[s.id] || 0) + 1 })); toast(t('seeds.added', { name: s.name })); };
  const needLogin = () => { if (isAuthenticated) return false; navigate('/login', { state: { from: '/seeds' } }); return true; };

  const buyNow = async (s, quantity) => {
    if (needLogin()) return;
    setBusy(true);
    try { const r = await api.post('/seeds/buy-now', { seed_id: s.id, quantity }); navigate(`/bill/${r.data.order_id}`); } catch { toast(t('common.error'), true); }
    setBusy(false);
  };
  const checkout = async () => {
    if (needLogin()) return;
    if (items.length === 1) { const [only] = items; setCart({}); buyNow(only, only.qty); return; }
    setBusy(true);
    try {
      const r = await api.post('/seeds/order', { items: items.map((s) => ({ seed_id: s.id, quantity: s.qty })) });
      setCart({});
      setOpen(false);
      toast(t('seeds.ordered', { total: rupees(r.data.total_amount) }));
    } catch { toast(t('common.error'), true); }
    setBusy(false);
  };

  return (
    <div className="page">
      <div className="container">
        <PageHeader title={t('navx.seeds')} subtitle={t('seeds.sub')}>
          <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}><ShoppingBasket aria-hidden /> {t('seeds.basket')} ({count})</button>
        </PageHeader>
        <div className="toolbar"><label className="search-field"><span className="sr-only">{t('seeds.search')}</span><Search size={22} aria-hidden /><input type="search" className="form-input" placeholder={t('seeds.search')} value={search} onChange={(e) => setSearch(e.target.value)} /></label></div>
        {list.length === 0 && <EmptyState icon={Search} title={t('common.no_data')} />}
        <Stagger className="grid-3">
          {list.map((s) => (
            <StaggerItem key={s.id} className="card seed">
              <button type="button" className="seed-art" onClick={() => setInfo(s)} aria-label={`${s.name}: ${t('seeds.details')}`}>
                {s.badge && <span className="badge badge-plain">{s.badge}</span>}
                {/placehold\.co/.test(s.image || '') || !s.image ? <Packet seed={s} /> : <img src={s.image} alt="" loading="lazy" style={{ height: '100%', width: '100%', objectFit: 'cover' }} />}
              </button>
              <div className="card-body">
                <div><h2>{s.name}</h2><p className="muted small">{s.supplier}</p></div>
                <p className="seed-price num">{rupees(s.price)} {s.mrp > s.price && <s>{rupees(s.mrp)}</s>}</p>
                <div className="seed-buy"><button type="button" className="btn btn-secondary btn-sm" onClick={() => add(s)}><Plus size={20} aria-hidden /> {t('seeds.add')}</button><button type="button" className="btn btn-accent btn-sm" disabled={busy} onClick={() => buyNow(s, 1)}>{t('seeds.buy_now')}</button></div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <p className="note" style={{ marginTop: 22 }}><Info size={22} aria-hidden /> {t('pay.demo_note')}</p>
      </div>

      <Modal open={!!info} onClose={() => setInfo(null)} title={info?.name || ''}>
        {info && (
          <div className="stack">
            <p className="muted">{info.supplier}{info.rating ? <span className="badge badge-warning" style={{ marginLeft: 12 }}><Star size={15} fill="currentColor" aria-hidden /> {info.rating}</span> : null}</p>
            <p>{info.description}</p>
            <p className="chips">{parseList(info.tags).map((x) => <span key={x} className="badge badge-primary">{x}</span>)}</p>
            <p className="seed-price num">{rupees(info.price)}</p>
            <button type="button" className="btn btn-primary btn-block" onClick={() => { add(info); setInfo(null); }}><ShoppingBasket aria-hidden /> {t('seeds.add')}</button>
          </div>
        )}
      </Modal>

      <Modal open={open} onClose={() => setOpen(false)} title={t('seeds.basket')}>
        {items.length === 0 ? <EmptyState icon={ShoppingBasket} title={t('seeds.empty')} /> : (
          <>
            <ul className="cart-list">{items.map((s) => (
              <li key={s.id}><CropArt crop={s.name} size={40} /><span><strong>{s.name}</strong><small className="num">{rupees(s.price * s.qty)}</small></span><Stepper name={s.name} value={s.qty} onChange={(n) => setCart((c) => ({ ...c, [s.id]: n }))} /><button type="button" className="icon-btn" aria-label={`${t('seeds.remove')}, ${s.name}`} onClick={() => setCart(({ [s.id]: _, ...rest }) => rest)}><Trash2 size={20} aria-hidden /></button></li>
            ))}</ul>
            <p className="total">{t('pay.total')} <b className="num">{rupees(total)}</b></p>
            <button type="button" className="btn btn-accent btn-lg btn-block" disabled={busy} onClick={checkout}>{t('seeds.place')}</button>
          </>
        )}
      </Modal>
    </div>
  );
}
