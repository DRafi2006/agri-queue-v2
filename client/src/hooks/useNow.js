import { useEffect, useState } from 'react';
import { indiaClock } from '../utils/format';

/** The date and time in India (YYYY-MM-DDTHH:MM). The screen updates itself when the minute changes. */
export default function useNow() {
  const [now, setNow] = useState(indiaClock);
  useEffect(() => {
    const tick = () => setNow(indiaClock());
    const timer = setInterval(tick, 5000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, []);
  return now;
}
