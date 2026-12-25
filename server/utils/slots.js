const { prepareAll } = require('../db');
const { indiaClock } = require('./indiaDate');
const { notDemo } = require('./security');

/** One slot an hour while the mandi is open. */
function slotTimes(center) {
  const [open, close] = String(center.operating_hours || '08:00-17:00').split('-').map((t) => parseInt(t, 10));
  const last = close || 17;
  return Array.from({ length: Math.max(0, last - open) }, (_, i) => `${String(open + i).padStart(2, '0')}:00`);
}

/** A slot closes when it starts, by the clock in India. */
const slotOver = (day, time) => `${day}T${time}` <= indiaClock();

/** Every slot of one day with the places really taken. */
async function slotsFor(center, day) {
  const rows = await prepareAll(
    `SELECT slot_time, COUNT(*) as count FROM bookings WHERE center_id = ? AND slot_date = ? AND status != 'cancelled' AND ${notDemo('farmer_id')} GROUP BY slot_time`,
    [center.id, day]
  );
  const taken = Object.fromEntries(rows.map((r) => [r.slot_time, Number(r.count)]));
  const capacity = center.capacity_per_slot;
  return slotTimes(center).map((time) => {
    const booked = taken[time] || 0;
    return { time, capacity, booked, available: Math.max(0, capacity - booked), over: slotOver(day, time) };
  });
}

module.exports = { slotTimes, slotOver, slotsFor };
