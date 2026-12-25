import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, m } from 'motion/react';
import { CalendarPlus, Check, ChevronDown, House, Languages, ListOrdered, LogIn, LogOut, Menu, Search, Ticket, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ACCOUNT_ITEMS, LANGUAGES, NAV_GROUPS, openVoice, searchItems } from './navConfig';
import { Modal } from './ui';
import Logo from './Logo';
import './SiteHeader.css';

function NavEntry({ item, onPick, compact }) {
  const { t } = useTranslation();
  const Icon = item.icon;
  const body = (
    <>
      <span className="entry-icon"><Icon size={24} strokeWidth={1.9} aria-hidden /></span>
      <span className="entry-text">
        <strong>{t(item.label)}</strong>
        {!compact && item.desc && <small>{t(item.desc)}</small>}
      </span>
    </>
  );
  if (item.action === 'voice') {
    return <button type="button" className="entry" onClick={() => { onPick?.(); openVoice(); }}>{body}</button>;
  }
  return <NavLink to={item.to} end={item.to === '/'} className="entry" onClick={onPick}>{body}</NavLink>;
}

function QuickSearch({ onPick, autoFocus }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const results = searchItems(q, t);
  const pick = (item) => {
    onPick();
    if (item.action === 'voice') openVoice(); else navigate(item.to);
  };
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (results[0]) pick(results[0]); }}>
      <label className="search-field">
        <span className="sr-only">{t('navx.search')}</span>
        <Search size={22} aria-hidden />
        <input className="form-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('navx.search_ph')} autoFocus={autoFocus} />
      </label>
      {(q || autoFocus) && (
        <div className="search-results">
          {results.map((i) => <NavEntry key={i.id} item={i} onPick={onPick} compact />)}
          {results.length === 0 && <p className="muted">{t('common.no_data')}</p>}
        </div>
      )}
    </form>
  );
}

function Dropdown({ group, open, setOpen }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const active = group.items.some((i) => i.to && i.to !== '/' && pathname.startsWith(i.to));
  const items = group.items.filter((i) => !i.menuOnly);
  const timer = useRef();
  const hover = (on) => (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(on ? group.id : null), on ? 60 : 180);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="nav-group" onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <button
        type="button" className={`nav-trigger ${active ? 'active' : ''}`} aria-expanded={open}
        onClick={(e) => { clearTimeout(timer.current); setOpen(open && e.detail === 0 ? null : group.id); }}
      >
        {t(group.label)} <ChevronDown size={18} className="chev" aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            className={`nav-panel ${items.length > 4 ? 'wide' : ''}`}
            initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}
          >
            {items.map((i) => <NavEntry key={i.id} item={i} onPick={() => setOpen(null)} />)}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SiteHeader() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, farmer, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(null); // dropdown id, 'menu', 'lang', 'search', 'account'
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef(null);
  const lang = LANGUAGES.find((l) => l.code === i18n.resolvedLanguage) || LANGUAGES[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(null); }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    const onDown = (e) => {
      if (!['menu', 'lang', 'search'].includes(open) && !headerRef.current?.contains(e.target)) setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open === 'menu' ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleLogout = () => { setOpen(null); logout(); navigate('/'); };

  const TABS = [
    { to: '/', icon: House, label: 'nav.home', match: (p) => p === '/' },
    { to: '/token', icon: Ticket, label: 'x.tab_token', match: (p) => p.startsWith('/token') },
    { to: '/book', icon: CalendarPlus, label: 'x.tab_book', match: (p) => p === '/book', main: true },
    { to: '/queue', icon: ListOrdered, label: 'nav.queue', match: (p) => p.startsWith('/queue') },
  ];
  const tabIndex = open === 'menu' ? 4 : TABS.findIndex((tab) => tab.match(pathname));

  return (
    <>
      <header ref={headerRef} className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-bar">
          <Link to="/" className="brand" aria-label={`${t('app_name')}, ${t('nav.home')}`}>
            <Logo /> <span>AgriQueue</span>
          </Link>

          <nav className="desktop-nav" aria-label={t('navx.menu')}>
            <NavLink to="/" end className="nav-trigger">{t('nav.home')}</NavLink>
            {NAV_GROUPS.map((g) => (
              <Dropdown key={g.id} group={g} open={open === g.id} setOpen={setOpen} />
            ))}
          </nav>

          <div className="header-actions">
            <button type="button" className="icon-btn desktop-only" onClick={() => setOpen('search')} aria-label={t('navx.search')}><Search size={22} aria-hidden /></button>
            <button type="button" className="lang-btn" onClick={() => setOpen('lang')} aria-label={`${t('navx.language')}: ${lang.label}`}>
              <Languages size={20} aria-hidden /> <span>{lang.label}</span>
            </button>
            {isAuthenticated ? (
              <div className="nav-group">
                <button type="button" className="icon-btn account-btn" aria-expanded={open === 'account'} aria-label={farmer?.name || t('nav.profile')} onClick={() => setOpen(open === 'account' ? null : 'account')}>
                  <UserRound size={22} aria-hidden />
                </button>
                <AnimatePresence>
                  {open === 'account' && (
                    <m.div className="nav-panel right" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                      <p className="account-name"><strong>{farmer?.name}</strong><small>{farmer?.farmer_id}</small></p>
                      {[NAV_GROUPS[0].items[1], ...ACCOUNT_ITEMS].map((i) => <NavEntry key={i.id} item={i} compact onPick={() => setOpen(null)} />)}
                      <button type="button" className="entry" onClick={handleLogout}>
                        <span className="entry-icon"><LogOut size={24} aria-hidden /></span><span className="entry-text"><strong>{t('nav.logout')}</strong></span>
                      </button>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn btn-ghost btn-sm login-link"><LogIn size={20} aria-hidden /> {t('nav.login')}</Link>
            )}
            <Link to="/book" className="btn btn-accent btn-sm desktop-only"><CalendarPlus size={20} aria-hidden /> {t('navx.book')}</Link>
          </div>
        </div>
      </header>

      <nav className="tabbar" aria-label={t('navx.menu')}>
        {tabIndex >= 0 && tabIndex !== 2 && <span className="tab-indicator" style={{ transform: `translateX(${tabIndex * 100}%)` }} />}
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link key={tab.to} to={tab.to} className={`tab ${tab.main ? 'tab-main' : ''}`} aria-current={tab.match(pathname) ? 'page' : undefined} onClick={() => setOpen(null)}>
              <span className="tab-icon"><Icon size={tab.main ? 28 : 24} aria-hidden /></span>{t(tab.label)}
            </Link>
          );
        })}
        <button type="button" className="tab" aria-expanded={open === 'menu'} onClick={() => setOpen(open === 'menu' ? null : 'menu')}>
          <span className="tab-icon">{open === 'menu' ? <X size={24} aria-hidden /> : <Menu size={24} aria-hidden />}</span>{t('navx.menu')}
        </button>
      </nav>

      <AnimatePresence>
        {open === 'menu' && (
          <m.div className="mobile-menu" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ duration: 0.25 }}>
            <QuickSearch onPick={() => setOpen(null)} />
            {NAV_GROUPS.map((g) => (
              <section key={g.id}>
                <h2>{t(g.label)}</h2>
                <div className="menu-grid">{g.items.map((i) => <NavEntry key={i.id} item={i} compact onPick={() => setOpen(null)} />)}</div>
              </section>
            ))}
            {isAuthenticated ? (
              <section>
                <h2>{farmer?.name}</h2>
                <div className="menu-grid">
                  {ACCOUNT_ITEMS.map((i) => <NavEntry key={i.id} item={i} compact onPick={() => setOpen(null)} />)}
                  <button type="button" className="entry" onClick={handleLogout}>
                    <span className="entry-icon"><LogOut size={24} aria-hidden /></span><span className="entry-text"><strong>{t('nav.logout')}</strong></span>
                  </button>
                </div>
              </section>
            ) : (
              <Link to="/login" className="btn btn-primary btn-lg btn-block"><LogIn aria-hidden /> {t('nav.login')}</Link>
            )}
          </m.div>
        )}
      </AnimatePresence>

      <Modal open={open === 'search'} onClose={() => setOpen(null)} title={t('navx.search')}>
        <QuickSearch autoFocus onPick={() => setOpen(null)} />
      </Modal>

      <Modal open={open === 'lang'} onClose={() => setOpen(null)} title={t('navx.language')}>
        <div className="lang-grid">
          {LANGUAGES.map((l) => (
            <button key={l.code} type="button" lang={l.code} className="lang-option" aria-pressed={l.code === lang.code} onClick={() => { i18n.changeLanguage(l.code); setOpen(null); }}>
              {l.label} {l.code === lang.code && <Check size={22} aria-hidden />}
            </button>
          ))}
        </div>
      </Modal>
    </>
  );
}
