import i18n from '../i18n';

const locale = () => {
  const lng = i18n.resolvedLanguage || 'en';
  return `${lng}-IN-u-nu-latn`;
};

const INDIA = 'Asia/Kolkata';
const pad = (n) => String(n).padStart(2, '0');

/** Date and time in India as YYYY-MM-DDTHH:MM, even on a phone set to another time zone. */
export const indiaClock = (offsetDays = 0) => {
  const d = new Date(Date.now() + 5.5 * 3600000 + offsetDays * 86400000); // no daylight saving in India
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
};

/** Calendar date in India as YYYY-MM-DD. */
export const isoDay = (offset = 0) => indiaClock(offset).slice(0, 10);

export const dayOf = (value) => String(value || '').slice(0, 10);

export const formatDate = (value, opts = { weekday: 'short', day: 'numeric', month: 'short' }) => {
  if (!value) return '';
  const day = dayOf(value);
  const d = /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T00:00:00Z`) : new Date(NaN);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString(locale(), { ...opts, timeZone: 'UTC' });
};

const DATE_TIME = { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' };

/** A date and time somebody picked, like a vehicle pickup. Shown exactly as picked. */
export const formatDateTime = (value) => {
  const d = new Date(`${String(value).replace(' ', 'T').slice(0, 16)}Z`);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString(locale(), { ...DATE_TIME, timeZone: 'UTC' });
};

/** A moment saved by the server. The database keeps those in UTC without saying so. */
export const formatMoment = (value, opts = DATE_TIME) => {
  const text = String(value).replace(' ', 'T');
  const d = value instanceof Date ? value : new Date(/(Z|[+-]\d{2}:\d{2})$/.test(text) ? text : `${text}Z`);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString(locale(), { ...opts, timeZone: INDIA });
};

export const formatTime = (time) => {
  if (!time) return '';
  const [h, m] = String(time).split(':');
  const hour = parseInt(h, 10);
  return `${hour % 12 || 12}:${m || '00'} ${hour >= 12 ? 'PM' : 'AM'}`;
};

export const rupees = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

/** Mandi names come from the API in English; translate the common parts. */
export const mandiName = (name, t) =>
  (name || '')
    .replace('Mandi Center', t('dynamic.Mandi Center'))
    .replace('Main Market Yard', t('dynamic.Main Market Yard'));

export const cropName = (crop, t) => (crop ? t(`dynamic.${crop}`, crop) : '');

export const parseList = (value) => {
  if (Array.isArray(value)) return value;
  try { return JSON.parse(value || '[]'); } catch { return []; }
};

const ACTIVE = ['booked', 'queued', 'in_progress'];

/** Visits still ahead of the farmer, soonest first. */
export const upcomingVisits = (bookings) => {
  const today = isoDay();
  return (bookings || [])
    .filter((b) => ACTIVE.includes(b.status) && dayOf(b.slot_date) >= today)
    .sort((a, b) =>
      (b.status === 'in_progress') - (a.status === 'in_progress')
      || `${dayOf(a.slot_date)} ${a.slot_time}`.localeCompare(`${dayOf(b.slot_date)} ${b.slot_time}`));
};
