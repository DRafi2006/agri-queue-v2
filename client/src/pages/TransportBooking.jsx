import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { m } from 'motion/react';
import { Check, CircleAlert, LayoutDashboard, Truck } from 'lucide-react';
import api from '../utils/api';
import { indiaClock } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/ui';
import { VEHICLES, VehicleArt } from '../components/Vehicles';
import './pages.css';

export default function TransportBooking() {
  const { t } = useTranslation();
  const { farmer, isAuthenticated } = useAuth();
  const { state } = useLocation();
  const [form, setForm] = useState({ vehicle_name: state?.vehicleName || VEHICLES[0].name, pickup_location: farmer?.village || '', drop_location: '', booking_date: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!navigator.onLine) { setError(t('flow.offline')); return; }
    setBusy(true);
    try { await api.post('/transport/book', form); setDone(true); } catch (err) { setError(t(err.response?.data?.code === 'bad_date' ? 'x.pick_later' : 'common.error')); }
    setBusy(false);
  };

  const min = indiaClock();

  return (
    <div className="page">
      <div className="container narrow">
        {done ? (
          <m.div className="card done-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <m.span className="done-mark" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15, type: 'spring', stiffness: 220, damping: 14 }}><Check size={48} strokeWidth={3} aria-hidden /></m.span>
            <h1>{t('transport.sent')}</h1><p className="muted">{t('transport.sent_sub')}</p>
            <Link to={isAuthenticated ? '/dashboard' : '/transport'} className="btn btn-primary"><LayoutDashboard aria-hidden /> {t(isAuthenticated ? 'nav.dashboard' : 'common.back')}</Link>
          </m.div>
        ) : (
          <>
            <PageHeader title={t('transport.form_title')} back="/transport" />
            <form className="card card-body" onSubmit={submit}>
              <fieldset style={{ border: 0, marginBottom: 20 }}>
                <legend className="form-label">{t('transport.vehicle_type')}</legend>
                <div className="pay-options" style={{ margin: 0 }}>
                  {VEHICLES.map((v) => <button key={v.id} type="button" aria-pressed={form.vehicle_name === v.name} onClick={() => setForm({ ...form, vehicle_name: v.name })}><span style={{ width: 64, flex: 'none' }}><VehicleArt id={v.id} /></span>{t(`transport.v_${v.id}`)}</button>)}
                </div>
              </fieldset>
              <label className="form-group" style={{ display: 'block' }}><span className="form-label">{t('transport.pickup')}</span><input name="pickup_location" className="form-input" value={form.pickup_location} onChange={set} placeholder={t('transport.pickup_ph')} required /></label>
              <label className="form-group" style={{ display: 'block' }}><span className="form-label">{t('transport.destination')}</span><input name="drop_location" className="form-input" value={form.drop_location} onChange={set} placeholder={t('transport.drop_ph')} required /></label>
              <label className="form-group" style={{ display: 'block' }}><span className="form-label">{t('transport.date_time')}</span><input name="booking_date" type="datetime-local" min={min} className="form-input" value={form.booking_date} onChange={set} required /></label>
              {error && <p className="note note-error" role="alert" style={{ marginBottom: 16 }}><CircleAlert size={22} aria-hidden /> {error}</p>}
              <button type="submit" className="btn btn-accent btn-lg btn-block" disabled={busy}>{busy ? <span className="spinner-sm" /> : <Truck aria-hidden />} {t('transport.book')}</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
