import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, m } from 'motion/react';
import { MessageCircle, Mic, PhoneCall, Plus } from 'lucide-react';
import { openVoice } from '../components/navConfig';
import { PageHeader } from '../components/ui';
import './pages.css';

const WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMBER; // digits only, e.g. 91XXXXXXXXXX

export default function Help() {
  const { t } = useTranslation();
  const [open, setOpen] = useState('booking');
  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 940 }}>
        <PageHeader title={t('help.title')} />
        <div className="help-cards">
          <section className="help-call"><div><h2>{t('help.kcc')}</h2><p>{t('help.kcc_sub')}</p></div><a href="tel:18001801551" className="btn btn-accent btn-lg num"><PhoneCall aria-hidden /> 1800-180-1551</a></section>
          <div className="help-side">
            <button type="button" onClick={openVoice}><Mic size={34} aria-hidden /><span><strong>{t('navx.voice')}</strong>{t('navx.d_voice')}</span></button>
            {WHATSAPP ? <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={34} aria-hidden /><strong>{t('help.whatsapp')}</strong></a>
              : <div><MessageCircle size={34} aria-hidden /><span><strong>{t('help.whatsapp')}</strong>{t('x.soon')}</span></div>}
          </div>
        </div>
        <h2 className="section-heading">{t('help.faq')}</h2>
        {['booking', 'token', 'queue', 'offline', 'otp'].map((k) => (
          <div key={k} className="faq">
            <button type="button" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>{t(`help.faq_${k}`)} <Plus aria-hidden /></button>
            <AnimatePresence initial={false}>{open === k && <m.div className="faq-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}><p>{t(`help.faq_${k}_ans`)}</p></m.div>}</AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
