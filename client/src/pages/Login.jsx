import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { m } from 'motion/react';
import { ArrowRight, CircleAlert, ClipboardPaste, IdCard, Phone, Play, RotateCw, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Fields, Foreground, Hills, Sky } from '../components/Scenes';
import './Login.css';

export default function Login() {
  const { t } = useTranslation();
  const { login, verifyOtp, farmer, updateFarmer } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [step, setStep] = useState('mobile'); // mobile | otp | name
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [profile, setProfile] = useState({ name: '', village: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoMobile, setDemoMobile] = useState(''); // set when this server has a shared demo account
  useEffect(() => { api.get('/auth/demo').then((r) => setDemoMobile(r.data.mobile || '')).catch(() => {}); }, []);
  const [wait, setWait] = useState(0); // seconds until another code may be asked for
  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  const next = state?.from || '/dashboard';

  const run = async (work) => {
    setError('');
    setLoading(true);
    try { await work(); } catch (err) {
      const { code, error: text } = err.response?.data || {};
      setError(code ? t(`login.${code}`) : text || t('common.error'));
    }
    setLoading(false);
  };

  const sendOtp = (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(mobile)) { setError(t('login.bad_mobile')); return; }
    run(async () => {
      const res = await login(mobile);
      setDemoOtp(res.demo_otp || '');
      setSentTo(`${mobile.slice(0, 2)}••••••${mobile.slice(-2)}`);
      setWait(res.demo_otp ? 0 : res.resend_after || 30);
      setOtp('');
      setStep('otp');
    });
  };

  const checkOtp = (e) => {
    e.preventDefault();
    run(async () => {
      const res = await verifyOtp(mobile, otp);
      if (!res.success) return;
      if (res.farmer.name === 'New Farmer') setStep('name');
      else navigate(next, { replace: true });
    });
  };

  const tryDemo = () => run(async () => {
    const { demo_otp } = await login(demoMobile);
    await verifyOtp(demoMobile, demo_otp);
    navigate(next, { replace: true });
  });

  const saveName = (e) => {
    e.preventDefault();
    run(async () => {
      const res = await api.put(`/farmers/${farmer.id}/profile`, { name: profile.name.trim(), village: profile.village.trim() || undefined });
      updateFarmer({ ...farmer, ...res.data.farmer });
      navigate(next, { replace: true });
    });
  };

  const alert = error && <p className="note note-error" role="alert"><CircleAlert size={20} aria-hidden /> {error}</p>;

  return (
    <div className="login-page">
      <div className="login-scene" aria-hidden="true"><div><Sky /></div><div><Hills /></div><div><Fields /></div><div><Foreground /></div></div>
      <m.div key={step} className="login-card" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
        {step === 'mobile' && (
          <form onSubmit={sendOtp} className="stack">
            <div><h1>{t('login.title')}</h1><p className="muted">{t('login.subtitle')}</p></div>
            <label>
              <span className="form-label">{t('login.mobile')}</span>
              <span className="phone-field"><span>+91</span>
                <input type="tel" inputMode="numeric" autoComplete="tel-national" autoFocus value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="98765 43210" aria-label={t('login.mobile_placeholder')} />
              </span>
            </label>
            {alert}
            <button type="submit" className="btn btn-accent btn-lg btn-block" disabled={loading}>
              {loading ? <span className="spinner-sm" /> : <Phone size={22} aria-hidden />} {t('login.send_otp')}
            </button>
            {demoMobile && (
              <div className="demo-try">
                <button type="button" className="btn btn-secondary btn-block" disabled={loading} onClick={tryDemo}><Play size={20} aria-hidden /> {t('login.demo_try')}</button>
                <p className="muted">{t('login.demo_try_note')}</p>
              </div>
            )}
            <p className="note"><IdCard size={22} aria-hidden /> {t('login.other_soon')}</p>
          </form>
        )}
        {step === 'otp' && (
          <form onSubmit={checkOtp} className="stack">
            <div><h1>{t('login.enter_otp')}</h1><p className="muted">{!demoOtp && t('login.otp_sent')} <span className="num">{sentTo}</span></p></div>
            <input className="form-input otp-input num" type="tel" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} aria-label={t('login.otp_placeholder')} placeholder="••••••" required />
            {demoOtp && (
              <button type="button" className="demo-otp" onClick={() => setOtp(demoOtp)}>
                <span><small>{t('login.demo_mode')}</small><strong className="num">{demoOtp}</strong></span> <span className="row"><ClipboardPaste size={20} aria-hidden /> {t('login.fill')}</span>
              </button>
            )}
            {alert}
            <button type="submit" className="btn btn-accent btn-lg btn-block" disabled={loading || otp.length < 6}>
              {loading ? <span className="spinner-sm" /> : null} {t('login.verify_otp')} <ArrowRight className="go" aria-hidden />
            </button>
            <button type="button" className="btn btn-secondary btn-block" disabled={loading || wait > 0} onClick={sendOtp}><RotateCw size={20} aria-hidden /> {wait > 0 ? t('login.resend_in', { s: wait }) : t('login.resend')}</button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => { setStep('mobile'); setError(''); }}>{t('login.change_number')}</button>
          </form>
        )}
        {step === 'name' && (
          <form onSubmit={saveName} className="stack">
            <div><h1>{t('login.name_title')}</h1><p className="muted">{t('login.name_sub')}</p></div>
            <label><span className="form-label">{t('login.your_name')}</span><input className="form-input" autoComplete="name" autoFocus value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required /></label>
            <label><span className="form-label">{t('login.your_village')}</span><input className="form-input" value={profile.village} onChange={(e) => setProfile({ ...profile, village: e.target.value })} /></label>
            {alert}
            <button type="submit" className="btn btn-accent btn-lg btn-block" disabled={loading || !profile.name.trim()}><UserRound size={22} aria-hidden /> {t('common.save')}</button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => navigate(next, { replace: true })}>{t('x.later')}</button>
          </form>
        )}
      </m.div>
    </div>
  );
}
