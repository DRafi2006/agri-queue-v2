import { useTranslation } from 'react-i18next';
import { m } from 'motion/react';
import { StatusBadge } from './ui';
import CropArt from './CropArt';
import Logo from './Logo';
import { cropName, formatDate, formatTime, mandiName } from '../utils/format';
import './TokenTicket.css';

/** The mandi slip, made digital. `printing` plays the slide-out animation once. */
export default function TokenTicket({ token, printing, demo }) {
  const { t } = useTranslation();
  const wait = token.wait;
  return (
    <div className={`ticket-slot ${printing ? 'printing' : ''}`}>
      <m.article
        className="ticket" aria-label={t('token.title')}
        initial={printing ? { y: '-102%' } : false} animate={{ y: 0 }} transition={{ duration: 1.7, ease: [0.3, 0.1, 0.2, 1] }}
      >
        <header className="ticket-top">
          <div className="ticket-brand"><Logo size={34} /><span>{t('token.title')}</span>{demo && <em className="demo-tag">{t('home.demo')}</em>}</div>
          <p className="ticket-code">{token.code}</p>
          <StatusBadge status={token.status} />
        </header>
        <div className="ticket-when">
          <div><small>{t('token.date')}</small><strong>{formatDate(token.date)}</strong></div>
          <div><small>{t('token.time')}</small><strong>{formatTime(token.time)}</strong></div>
        </div>
        <div className="ticket-tear" aria-hidden />
        <div className="ticket-body">
          <dl>
            <div><dt>{t('token.center')}</dt><dd>{mandiName(token.mandi, t)}</dd></div>
            {token.farmer && <div><dt>{t('ticket.farmer')}</dt><dd>{token.farmer}{token.farmerId && <small>{token.farmerId}</small>}</dd></div>}
            {token.crop && <div><dt>{t('booking.crop_type')}</dt><dd className="ticket-crop"><CropArt crop={token.crop} size={30} />{cropName(token.crop, t)}{token.quantity ? `, ${token.quantity} ${t('x.quintal')}` : ''}</dd></div>}
          </dl>
          {token.qr && token.status !== 'cancelled' && <figure><img src={token.qr} alt={t('ticket.qr_alt')} width="150" height="150" /><figcaption>{t('ticket.show')}</figcaption></figure>}
        </div>
        {token.status !== 'cancelled' && (token.position || wait) && (
          <footer className="ticket-foot">
            {token.position ? <div><small>{t('queue.your_position')}</small><strong className="num">{token.position}</strong></div> : null}
            {wait && <div><small>{t('queue.estimated_wait')}</small><strong className="num">{wait.confidenceLow === wait.confidenceHigh ? wait.confidenceLow : `${wait.confidenceLow}–${wait.confidenceHigh}`} <em>{t('queue.min')}</em></strong></div>}
          </footer>
        )}
      </m.article>
    </div>
  );
}
