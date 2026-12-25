const { prepareRun, prepareAll } = require('../db');
const { indiaClock, isDay } = require('../utils/indiaDate');

const bookTransport = async (req, res) => {
  try {
    const { vehicle_name, pickup_location, drop_location, booking_date } = req.body;
    
    const farmerId = req.farmer.id;

    if (!vehicle_name || !pickup_location || !drop_location || !booking_date) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    // The time on the clock in India, as the farmer picked it.
    const [day, time] = String(booking_date).split('T');
    if (!isDay(day) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time || '') || booking_date <= indiaClock()) {
      return res.status(400).json({ error: 'Choose a day and time that is still to come.', code: 'bad_date' });
    }

    const result = await prepareRun(
      `INSERT INTO transport_bookings (farmer_id, vehicle_name, pickup_location, drop_location, booking_date, status) 
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [farmerId, vehicle_name, pickup_location, drop_location, booking_date]
    );

    res.status(201).json({
      message: 'Transport booked successfully',
      bookingId: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Transport booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const farmerId = req.farmer.id;
    const bookings = await prepareAll(
      `SELECT * FROM transport_bookings WHERE farmer_id = ? ORDER BY booking_date DESC`,
      [farmerId]
    );
    res.json(bookings);
  } catch (error) {
    console.error('Fetch transport bookings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  bookTransport,
  getMyBookings
};
