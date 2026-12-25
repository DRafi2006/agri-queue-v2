import { useCallback, useEffect, useState } from 'react';
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun } from 'lucide-react';

const KEY = 'agriqueue_place';
const DEFAULT_PLACE = { name: 'Hyderabad', lat: 17.385, lon: 78.4867 };
const cache = new Map();

/** WMO weather codes, as used by Open-Meteo. */
export const weatherKind = (code) => {
  if (code === 0) return { icon: Sun, key: 'weather.clear', mood: 'sun' };
  if (code <= 2) return { icon: CloudSun, key: 'weather.partly', mood: 'sun' };
  if (code === 3) return { icon: Cloud, key: 'weather.cloudy', mood: 'cloud' };
  if (code === 45 || code === 48) return { icon: CloudFog, key: 'weather.fog', mood: 'cloud' };
  if (code >= 51 && code <= 57) return { icon: CloudDrizzle, key: 'weather.drizzle', mood: 'rain' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { icon: CloudRain, key: 'weather.rain', mood: 'rain' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { icon: CloudSnow, key: 'weather.snow', mood: 'cloud' };
  if (code >= 95) return { icon: CloudLightning, key: 'weather.storm', mood: 'rain' };
  return { icon: Cloud, key: 'weather.cloudy', mood: 'cloud' };
};

const savedPlace = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || DEFAULT_PLACE; } catch { return DEFAULT_PLACE; }
};

export async function findPlaces(name) {
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=6&countryCode=IN&name=${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error('Place search failed');
  const data = await res.json();
  return (data.results || []).map((r) => ({ name: r.name, area: [r.admin2, r.admin1].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude }));
}

export default function useWeather() {
  const [place, setPlaceState] = useState(savedPlace);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    const id = `${place.lat},${place.lon}`;
    setFailed(false);
    const hit = cache.get(id);
    if (hit && Date.now() - hit.at < 15 * 60 * 1000) { setData(hit.data); return; }
    setData(null);
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max&timezone=Asia/Kolkata&forecast_days=7`);
      if (!res.ok) throw new Error('Weather request failed');
      const raw = await res.json();
      const next = {
        temp: Math.round(raw.current_weather.temperature),
        wind: Math.round(raw.current_weather.windspeed),
        code: raw.current_weather.weathercode,
        days: raw.daily.time.map((date, i) => ({
          date,
          code: raw.daily.weathercode[i],
          max: Math.round(raw.daily.temperature_2m_max[i]),
          min: Math.round(raw.daily.temperature_2m_min[i]),
          rain: raw.daily.precipitation_probability_max?.[i] ?? 0,
        })),
      };
      next.rainDay = next.days.slice(0, 3).find((d) => d.rain >= 60) || null;
      cache.set(id, { at: Date.now(), data: next });
      setData(next);
    } catch { setFailed(true); }
  }, [place]);
  useEffect(() => { load(); }, [load]);

  const setPlace = (p) => { localStorage.setItem(KEY, JSON.stringify(p)); setPlaceState(p); };
  return { place, setPlace, data, failed, reload: load };
}
