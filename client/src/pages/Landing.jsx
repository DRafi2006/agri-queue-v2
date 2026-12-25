import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { animate, m, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, CalendarCheck, CalendarPlus, CloudRain, CloudSun, HelpCircle, ListOrdered, MapPin, MoveHorizontal, Route, Smartphone, Ticket, TrendingDown, Truck, Clock } from 'lucide-react';
import api from '../utils/api';
import { isoDay } from '../utils/format';
import { Counter, Reveal } from '../components/ui';
import { LANGUAGES, NAV_GROUPS } from '../components/navConfig';
import { FarmerGroup, Fields, Foreground, Hills, MandiRoad, Sky } from '../components/Scenes';
import TokenTicket from '../components/TokenTicket';
import Logo from '../components/Logo';
import './Landing.css';

const DEMO_TOKEN = {
  code: 'AQ-DEMO-1024', status: 'booked', date: isoDay(1), time: '10:00', mandi: 'Guntur Mandi Center', crop: 'Wheat', quantity: 20,
  position: 4, wait: { confidenceLow: 60, confidenceHigh: 90 },
};

function Hero() {
  const { t } = useTranslation();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const hills = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const fields = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const front = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const sky = useTransform(scrollYProgress, [0, 1], [0, 190]);
  const rise = (delay) => ({ initial: { opacity: 0, y: 34 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] } });

  return (
    <section className="hero" ref={ref}>
      <div className="hero-scene" aria-hidden="true">
        <m.div style={{ y: sky }}><Sky /></m.div>
        <m.div style={{ y: hills }}><Hills /></m.div>
        <m.div style={{ y: fields }}><Fields /></m.div>
      </div>
      <div className="container hero-grid">
        <div className="hero-copy">
          <m.h1 {...rise(0.1)}>{t('home.hero_title')} <span>{t('home.hero_title2')}</span></m.h1>
          <m.p {...rise(0.25)}>{t('home.hero_sub')}</m.p>
          <m.div className="hero-cta" {...rise(0.4)}>
            <Link to="/book" className="btn btn-primary btn-lg"><CalendarPlus aria-hidden /> {t('home.cta_book')}</Link>
            <a href="#story" className="btn btn-secondary btn-lg">{t('home.cta_explore')} <ArrowDown className="go" aria-hidden /></a>
          </m.div>
        </div>
        <div className="hero-stage" role="img" aria-label={t('home.demo_note')}>
          <m.div className="hero-farmer" {...rise(0.3)}><FarmerGroup /></m.div>
          <m.div className="hero-token" initial={{ opacity: 0, y: 80, rotate: 10 }} animate={{ opacity: 1, y: 0, rotate: 4 }} transition={{ duration: 1, delay: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="bob"><TokenTicket token={DEMO_TOKEN} demo /></div>
          </m.div>
          <m.div className="float-card f-weather" {...rise(1.1)}><CloudRain aria-hidden /> <span>{t('home.float_weather')}</span></m.div>
          <m.div className="float-card f-queue" {...rise(1.3)}>
            <span className="f-row"><ListOrdered aria-hidden /> {t('home.float_queue')}</span>
            <span className="mini-queue">{[0, 1, 2, 3].map((i) => <i key={i} />)}</span>
          </m.div>
        </div>
      </div>
      <m.div className="hero-front" style={{ y: front }} aria-hidden="true"><Foreground /></m.div>
    </section>
  );
}

function Facts() {
  const { t } = useTranslation();
  const [centers, setCenters] = useState(null);
  useEffect(() => { api.get('/centers').then((r) => Array.isArray(r.data) && setCenters(r.data)).catch(() => {}); }, []);
  const facts = [
    centers && [centers.length, 'home.stat_mandis'],
    centers && [new Set(centers.map((c) => c.state)).size, 'home.stat_states'],
    centers && [new Set(centers.flatMap((c) => c.crops_accepted || [])).size, 'home.stat_crops'],
    [LANGUAGES.length, 'home.stat_langs'],
  ].filter(Boolean);
  return (
    <section className="facts">
      <dl className="container">
        {facts.map(([n, label]) => <div key={label}><dd><Counter countUp value={n} /></dd><dt>{t(label)}</dt></div>)}
      </dl>
    </section>
  );
}

function Compare() {
  const { t } = useTranslation();
  const box = useRef(null);
  const touched = useRef(false);
  const [cut, setCut] = useState(82);
  const inView = useInView(box, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || touched.current) return undefined;
    if (reduce) { setCut(50); return undefined; }
    const c = animate(88, 34, { duration: 2.6, ease: [0.5, 0, 0.2, 1], onUpdate: (v) => !touched.current && setCut(v) });
    return () => c.stop();
  }, [inView, reduce]);

  const before = [[Clock, 'home.old_1'], [HelpCircle, 'home.old_2'], [CloudRain, 'home.old_3'], [TrendingDown, 'home.old_4']];
  const after = [[Smartphone, 'home.new_1'], [CalendarCheck, 'home.new_2'], [ListOrdered, 'home.new_3'], [CloudSun, 'home.new_4'], [Route, 'home.new_5']];
  return (
    <section className="story" id="story">
      <div className="container">
        <Reveal className="section-intro">
          <h2>{t('home.story_title')}</h2>
          <p>{t('home.story_sub')}</p>
        </Reveal>
        <Reveal>
          <div className="compare" ref={box} style={{ '--cut': `${cut}%` }}>
            <MandiRoad after />
            <div className="compare-before"><MandiRoad /></div>
            <p className="compare-tag old" style={{ opacity: cut > 24 ? 1 : 0 }}><small>{t('home.old_label')}</small><strong>{t('home.old_time')}</strong></p>
            <p className="compare-tag new" style={{ opacity: cut < 76 ? 1 : 0 }}><small>{t('home.new_label')}</small><strong>{t('home.new_time')}</strong></p>
            <span className="compare-line" aria-hidden><i><MoveHorizontal size={26} /></i></span>
            <input
              type="range" min="4" max="96" value={Math.round(cut)} aria-label={t('home.drag')}
              onPointerDown={() => { touched.current = true; }} onKeyDown={() => { touched.current = true; }}
              onChange={(e) => { touched.current = true; setCut(Number(e.target.value)); }}
            />
          </div>
        </Reveal>
        <div className="compare-lists">
          <Reveal className="list-old">
            <h3>{t('home.old_label')}</h3>
            <ul>{before.map(([Icon, k]) => <li key={k}><Icon aria-hidden /> {t(k)}</li>)}</ul>
          </Reveal>
          <Reveal className="list-new" delay={0.12}>
            <h3>{t('home.new_label')}</h3>
            <ul>{after.map(([Icon, k]) => <li key={k}><Icon aria-hidden /> {t(k)}</li>)}</ul>
          </Reveal>
        </div>
        <p className="target-note">{t('home.target_note')}</p>
      </div>
    </section>
  );
}

function Steps() {
  const { t } = useTranslation();
  const steps = [CalendarPlus, Ticket, ListOrdered, Truck];
  return (
    <section className="steps">
      <div className="container">
        <Reveal><h2>{t('home.how_title')}</h2></Reveal>
        <ol>
          {steps.map((Icon, i) => (
            <Reveal as="li" key={i} delay={i * 0.12}>
              <span className="step-mark"><Icon size={32} aria-hidden /></span>
              <h3>{t(`home.how_${i + 1}`)}</h3>
              <p>{t(`home.how_${i + 1}_d`)}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Services() {
  const { t } = useTranslation();
  const items = [...NAV_GROUPS[1].items, NAV_GROUPS[2].items[0]];
  return (
    <section className="services">
      <div className="container">
        <Reveal><h2>{t('home.svc_title')}</h2></Reveal>
        <div className="svc-grid">
          {items.map((i, n) => (
            <Reveal key={i.id} delay={(n % 4) * 0.07} className={`svc svc-${i.id}`}>
              <Link to={i.to}>
                <i.icon size={34} strokeWidth={1.8} aria-hidden />
                <span><strong>{t(i.label)}</strong><small>{t(i.desc)}</small></span>
                <ArrowRight className="go" aria-hidden />
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function LanguagesBand() {
  const { t, i18n } = useTranslation();
  return (
    <section className="lang-band">
      <div className="container">
        <Reveal>
          <h2>{t('home.lang_title')}</h2>
          <p>{t('home.lang_sub')}</p>
        </Reveal>
        <div className="lang-words">
          {LANGUAGES.map((l) => (
            <button key={l.code} type="button" lang={l.code} aria-pressed={i18n.resolvedLanguage === l.code} onClick={() => i18n.changeLanguage(l.code)}>{l.label}</button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Landing() {
  const { t } = useTranslation();
  return (
    <div className="landing">
      <Hero />
      <Facts />
      <Compare />
      <Steps />
      <Services />
      <LanguagesBand />
      <section className="final">
        <Reveal className="container">
          <h2>{t('home.final_title')}</h2>
          <Link to="/book" className="btn btn-accent btn-lg"><CalendarPlus aria-hidden /> {t('home.cta_book')}</Link>
          <Link to="/map" className="btn btn-lg on-dark"><MapPin aria-hidden /> {t('navx.nearby')}</Link>
        </Reveal>
        <footer className="container"><Logo size={32} /> <span>AgriQueue</span><Link to="/help">{t('nav.help')}</Link><Link to="/staff">{t('staff.title')}</Link></footer>
      </section>
    </div>
  );
}
