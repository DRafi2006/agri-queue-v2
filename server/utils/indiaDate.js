const IST_OFFSET = 5.5 * 60 * 60 * 1000; // India has one time zone and no daylight saving

/** A Date whose UTC fields read as the clock in India, whatever time zone the server runs in. */
const indiaNow = (offsetDays = 0) => new Date(Date.now() + IST_OFFSET + offsetDays * 86400000);

/** The date in India as YYYY-MM-DD. */
const indiaDay = (offsetDays = 0) => indiaNow(offsetDays).toISOString().split('T')[0];

/** The hour in India, 0 to 23. */
const indiaHour = () => indiaNow().getUTCHours();

/** Date and time in India as YYYY-MM-DDTHH:MM. Values in this form sort by time. */
const indiaClock = () => indiaNow().toISOString().slice(0, 16);

/** True for a day that exists, written as YYYY-MM-DD. "2026-02-30" does not. */
const isDay = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
};

module.exports = { indiaDay, indiaHour, indiaClock, isDay };
