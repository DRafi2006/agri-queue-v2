import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';

/**
 * Where the farmer is: from the phone's GPS, or a town they typed. One answer for all pages.
 * It stays on the phone. Distances are worked out here, and the server never gets the position.
 */
const KEY = 'agriqueue_near'; // 'gps', or a typed town as { name, lat, lng }
const FRESH = 5 * 60 * 1000;
const OFF = { status: 'off', place: null };
const listeners = new Set();
const live = new Set(); // screens that follow the farmer while they move
let state = OFF;
let watchId = null;
let started = false;

const set = (next) => { state = next; listeners.forEach((l) => l()); };
let wanted = null; // what KEY holds, also when the browser refuses to store anything
const remember = (value) => { wanted = value; try { if (value) localStorage.setItem(KEY, value); else localStorage.removeItem(KEY); } catch { /* private mode */ } };
const recall = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export const distanceKm = (a, b) => {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

function found({ coords }) {
  const place = { gps: true, lat: coords.latitude, lng: coords.longitude, accuracy: Math.round(coords.accuracy), at: Date.now() };
  if (wanted !== 'gps') return; // switched off while the phone was still looking
  // Standing still, GPS wanders a few metres. That is no reason to redraw every list.
  if (state.status === 'on' && state.place.gps && distanceKm(state.place, place) < 0.02 && Math.abs(state.place.accuracy - place.accuracy) < 20) { state.place.at = place.at; return; }
  set({ status: 'on', place });
}

function notFound(err) {
  if (err.code === 1) { stopWatch(); remember(null); set({ status: 'denied', place: null }); return; }
  if (state.status !== 'on') set({ status: 'failed', place: null }); // a watch keeps trying
}

function stopWatch() {
  if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  watchId = null;
}

/** GPS runs only while a screen follows it and the farmer can see that screen. */
function track() {
  if (wanted !== 'gps' || !navigator.geolocation) return;
  if (live.size && !document.hidden) {
    if (watchId === null) watchId = navigator.geolocation.watchPosition(found, notFound, { enableHighAccuracy: true, timeout: 30000, maximumAge: 10000 });
    return;
  }
  stopWatch();
  if (!document.hidden && !(state.place?.gps && Date.now() - state.place.at < FRESH)) {
    navigator.geolocation.getCurrentPosition(found, notFound, { timeout: 20000, maximumAge: FRESH });
  }
}

export function askGps() {
  if (!navigator.geolocation) { set({ status: 'failed', place: null }); return; }
  stopWatch();
  remember('gps');
  set({ status: 'asking', place: null });
  track();
}

export function setTown({ name, lat, lon }) {
  stopWatch();
  const place = { name, lat, lng: lon };
  remember(JSON.stringify(place));
  set({ status: 'on', place });
}

export function forgetPlace() {
  stopWatch();
  remember(null);
  set(OFF);
}

function start() {
  if (started) return;
  started = true;
  document.addEventListener('visibilitychange', track);
  const saved = recall();
  wanted = saved;
  if (!saved) return;
  if (saved === 'gps') { state = { status: 'asking', place: null }; return; }
  try {
    const place = JSON.parse(saved);
    if (Number.isFinite(place.lat) && Number.isFinite(place.lng)) state = { status: 'on', place };
  } catch { remember(null); }
}

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

/** `follow` keeps the position up to date while the farmer moves, for the map. */
export default function useMyPlace({ follow = false } = {}) {
  start();
  const now = useSyncExternalStore(subscribe, () => state);
  const [id] = useState(() => ({}));
  useEffect(() => {
    if (follow) live.add(id);
    track();
    return () => { live.delete(id); track(); };
  }, [follow, id]);
  return now;
}

/** The mandis with `km` from the farmer, nearest first. Unchanged when we do not know where that is. */
export function useNearest(centers, place) {
  return useMemo(() => {
    if (!place || !centers) return centers;
    return centers.map((c) => ({ ...c, km: distanceKm(place, { lat: c.location_lat, lng: c.location_lng }) })).sort((a, b) => a.km - b.km);
  }, [centers, place]);
}

export const kmText = (km, t) => t('near.km', { km: km < 10 ? km.toFixed(1) : Math.round(km) });
