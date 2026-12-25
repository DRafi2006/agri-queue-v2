import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, Play, Share2, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import REELS from '../data/reelsData';
import { useToast } from '../components/ui';
import './KrishiReels.css';

const SAVED = 'agriqueue_liked_reels';
const readLiked = () => { try { return JSON.parse(localStorage.getItem(SAVED)) || []; } catch { return []; } };

function Reel({ reel, active, near, muted, liked, onMute, onLike, onShare }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const youtube = Boolean(reel.youtubeId);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (active) video.play().catch(() => setPlaying(false)); // the browser may refuse to autoplay: the play button stays
    else { video.pause(); video.currentTime = 0; }
  }, [active, near]);

  const toggle = () => { const v = ref.current; if (v) { if (v.paused) v.play().catch(() => {}); else v.pause(); } };

  return (
    <section className="reel" aria-label={reel.title}>
      {/* Only the current reel and its neighbours load anything, to save mobile data. */}
      {near && (youtube ? (active
        ? <iframe src={`https://www.youtube-nocookie.com/embed/${reel.youtubeId}?autoplay=1&mute=${muted ? 1 : 0}&rel=0&playsinline=1`} title={reel.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        : <img src={`https://i.ytimg.com/vi/${reel.youtubeId}/hqdefault.jpg`} alt="" />)
        : <video ref={ref} src={reel.url} loop playsInline muted={muted} preload={active ? 'auto' : 'metadata'} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onClick={toggle} />)}
      {!youtube && !playing && active && <button type="button" className="reel-play" onClick={toggle} aria-label={t('reels.play')}><Play size={44} fill="currentColor" aria-hidden /></button>}
      <div className={`reel-ui ${youtube ? 'reel-ui-yt' : ''}`}>
        <div><h2>{reel.title}</h2><p>{reel.description}</p></div>
        <div className="reel-actions">
          <button type="button" aria-pressed={liked} onClick={onLike}><Heart size={28} fill={liked ? 'currentColor' : 'none'} aria-hidden />{t('reels.like')}</button>
          <button type="button" onClick={onShare}><Share2 size={28} aria-hidden />{t('ticket.share')}</button>
          <button type="button" onClick={onMute}>{muted ? <VolumeX size={28} aria-hidden /> : <Volume2 size={28} aria-hidden />}{t(muted ? 'reels.sound_on' : 'reels.sound_off')}</button>
        </div>
      </div>
    </section>
  );
}

export default function KrishiReels() {
  const { t } = useTranslation();
  const toast = useToast();
  const box = useRef(null);
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState(readLiked);

  const go = useCallback((i) => {
    const el = box.current;
    if (el) el.scrollTo({ top: Math.max(0, Math.min(REELS.length - 1, i)) * el.clientHeight });
  }, []);

  // A shared link opens on the shared video.
  useEffect(() => {
    const i = REELS.findIndex((r) => String(r.id) === new URLSearchParams(window.location.search).get('v'));
    if (i > 0) box.current?.scrollTo({ top: i * box.current.clientHeight, behavior: 'instant' });
  }, []);

  const onScroll = () => { const { scrollTop, clientHeight } = box.current; setIndex(Math.round(scrollTop / clientHeight)); };
  const like = (id) => setLiked((list) => {
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    localStorage.setItem(SAVED, JSON.stringify(next));
    return next;
  });
  const share = async (reel) => {
    const url = `${window.location.origin}/reels?v=${reel.id}`;
    try {
      if (navigator.share) await navigator.share({ title: reel.title, url });
      else { await navigator.clipboard.writeText(url); toast(t('reels.copied')); }
    } catch (e) { if (e.name !== 'AbortError') toast(t('common.error'), true); }
  };

  return (
    <div className="reels-page">
      <h1 className="sr-only">{t('navx.reels')}</h1>
      <div className="reels-box" ref={box} onScroll={onScroll} tabIndex={0} role="region" aria-label={t('navx.reels')}>
        {REELS.map((r, i) => <Reel key={r.id} reel={r} active={i === index} near={Math.abs(i - index) <= 1} muted={muted} liked={liked.includes(r.id)} onMute={() => setMuted(!muted)} onLike={() => like(r.id)} onShare={() => share(r)} />)}
      </div>
      <div className="reels-side">
        <button type="button" className="icon-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label={t('reels.prev')}><ChevronUp aria-hidden /></button>
        <button type="button" className="icon-btn" onClick={() => go(index + 1)} disabled={index === REELS.length - 1} aria-label={t('reels.next')}><ChevronDown aria-hidden /></button>
      </div>
    </div>
  );
}
