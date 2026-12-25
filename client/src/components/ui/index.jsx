import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, m, animate, useInView, useReducedMotion } from 'motion/react';
import { ArrowLeft, CalendarCheck, Check, CircleAlert, CircleCheck, CircleX, Clock, RefreshCw, X } from 'lucide-react';

const ease = [0.2, 0.8, 0.2, 1];

/** Fades content up the first time it scrolls into view. */
export function Reveal({ as = 'div', delay = 0, y = 26, children, ...rest }) {
  const Tag = m[as];
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.55, delay, ease }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

const listVariants = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const itemVariants = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } };

export function Stagger({ as = 'div', children, ...rest }) {
  const Tag = m[as];
  return <Tag variants={listVariants} initial="hidden" animate="show" {...rest}>{children}</Tag>;
}
export function StaggerItem({ as = 'div', children, ...rest }) {
  const Tag = m[as];
  return <Tag variants={itemVariants} {...rest}>{children}</Tag>;
}

/** Shows the real value at once and glides when it changes. `countUp` starts from 0: decorative figures only. */
export function Counter({ value, className = '', countUp = false }) {
  const ref = useRef(null);
  const shown = useRef(countUp ? 0 : Number(value) || 0);
  const first = useRef(shown.current);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const target = Number(value) || 0;

  useEffect(() => {
    if (!inView || !ref.current) return undefined;
    const paint = (v) => {
      shown.current = v;
      if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('en-IN');
    };
    if (reduce) { paint(target); return undefined; }
    const controls = animate(shown.current, target, { duration: 1.1, ease, onUpdate: paint });
    return () => controls.stop();
  }, [inView, target, reduce]);

  return <span ref={ref} className={`num ${className}`}>{first.current.toLocaleString('en-IN')}</span>;
}

export function PageHeader({ title, subtitle, back, children }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <div>
      {back && (
        <button type="button" className="back-link no-print" onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}>
          <ArrowLeft size={20} aria-hidden /> {t('common.back')}
        </button>
      )}
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {children}
      </header>
    </div>
  );
}

export function Skeleton({ height = 120, count = 1, className = '', style }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} className={`skeleton ${className}`} style={{ height, ...style }} aria-hidden />
  ));
}

export function PageSkeleton() {
  const { t } = useTranslation();
  return (
    <div className="page" role="status">
      <span className="sr-only">{t('common.loading')}</span>
      <div className="container stack">
        <Skeleton height={48} style={{ maxWidth: 360 }} />
        <Skeleton height={220} />
        <div className="grid-3"><Skeleton height={150} count={3} /></div>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon = CircleAlert, title, text, as: Heading = 'h3', children }) {
  return (
    <div className="empty-state">
      <div className="art"><Icon size={40} strokeWidth={1.75} aria-hidden /></div>
      <Heading>{title}</Heading>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}

export function ErrorState({ onRetry }) {
  const { t } = useTranslation();
  return (
    <EmptyState title={t('common.error')} text={t('x.check_connection')}>
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <RefreshCw size={20} aria-hidden /> {t('common.retry')}
        </button>
      )}
    </EmptyState>
  );
}

const STATUS = {
  booked: ['badge-info', CalendarCheck, 'queue.status_booked'],
  queued: ['badge-warning', Clock, 'queue.status_queued'],
  in_progress: ['badge-accent', CircleAlert, 'queue.status_your_turn'],
  completed: ['badge-success', CircleCheck, 'queue.status_completed'],
  cancelled: ['badge-error', CircleX, 'x.cancelled'],
  failed: ['badge-error', CircleX, 'x.failed'],
  pending: ['badge-warning', Clock, 'x.pending'],
  confirmed: ['badge-info', Check, 'x.confirmed'],
};
export function StatusBadge({ status }) {
  const { t } = useTranslation();
  const [cls, Icon, label] = STATUS[status] || STATUS.booked;
  return <span className={`badge ${cls}`}><Icon size={16} aria-hidden /> {t(label)}</span>;
}

export function Modal({ open, onClose, title, children }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const id = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    ref.current?.focus();
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key !== 'Tab' || !ref.current) return;
      const items = [...ref.current.querySelectorAll('a[href],button:not(:disabled),input,select,textarea')];
      if (!items.length) return;
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge || document.activeElement === ref.current) {
        if (document.activeElement === ref.current && !e.shiftKey) return;
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      before?.focus?.();
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose}>
          <m.div
            ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} className="modal" style={{ outline: 'none' }}
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.32, ease }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="icon-btn close" onClick={onClose} aria-label={t('common.close')}><X aria-hidden /></button>
            <h2 id={id}>{title}</h2>
            {children}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((text, bad = false) => {
    const id = Date.now() + Math.random();
    setItems((list) => [...list.slice(-1), { id, text, bad }]);
    setTimeout(() => setItems((list) => list.filter((i) => i.id !== id)), 3800);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        <AnimatePresence>
          {items.map((i) => (
            <m.div key={i.id} className={`toast ${i.bad ? 'bad' : ''}`} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
              {i.bad ? <CircleAlert size={22} aria-hidden /> : <CircleCheck size={22} aria-hidden />} {i.text}
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
