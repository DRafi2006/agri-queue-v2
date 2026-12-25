import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageCircle } from 'lucide-react';
import api from '../utils/api';
import { useToast } from './ui';
import './WhatsAppToggle.css';

/** The farmer's own yes or no to WhatsApp messages. Hidden while the server cannot send any. */
export default function WhatsAppToggle() {
  const { t } = useTranslation();
  const toast = useToast();
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/whatsapp/me').then((r) => setState(r.data)).catch(() => {}); }, []);
  if (!state?.available) return null;

  const change = async (e) => {
    const on = e.target.checked;
    setBusy(true);
    try { setState((await api.put('/whatsapp/me', { on })).data); } catch { toast(t('common.error'), true); }
    setBusy(false);
  };
  return (
    <label className="wa-toggle">
      <MessageCircle size={28} aria-hidden />
      <span><strong>{t('x.wa_title')}</strong><small>{t('x.wa_sub')}</small></span>
      <input type="checkbox" role="switch" checked={state.on} disabled={busy} onChange={change} />
    </label>
  );
}
