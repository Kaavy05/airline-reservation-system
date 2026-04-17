// backend/routes/passengers.js
const express = require('express');
const router = express.Router();
const db = require('../db/connection');

// GET /api/passengers
router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT passenger_id, name, address, contact_no FROM PASSENGER ORDER BY name`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/passengers/:id — with their reservation history
router.get('/:id', async (req, res) => {
  try {
    const passengerResult = await db.execute(
      `SELECT passenger_id, name, address, contact_no FROM PASSENGER WHERE passenger_id = :id`,
      [req.params.id]
    );
    if (passengerResult.rows.length === 0) return res.status(404).json({ error: 'Passenger not found' });

    const reservationsResult = await db.execute(
      `SELECT r.reservation_id, r.status, r.booking_date, r.travel_date,
              src.city AS from_city, dst.city AS to_city,
              f.flight_date, f.fare, f.departure_time, f.arrival_time
       FROM RESERVATION r
       JOIN FLIGHT f ON r.flight_id = f.flight_id
       JOIN AIRPORT src ON f.source_airport_id = src.airport_id
       JOIN AIRPORT dst ON f.destination_airport_id = dst.airport_id
       WHERE r.passenger_id = :id
       ORDER BY r.booking_date DESC`,
      [req.params.id]
    );
    res.json({ ...passengerResult.rows[0], reservations: reservationsResult.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/passengers
router.post('/', async (req, res) => {
  const { name, address, contact_no } = req.body;
  if (!name || !address || !contact_no)
    return res.status(400).json({ error: 'All fields are required: name, address, contact_no' });
  try {
    await db.execute(
      `INSERT INTO PASSENGER (name, address, contact_no) VALUES (:name, :address, :contact_no)`,
      { name, address, contact_no }
    );
    res.status(201).json({ message: 'Passenger registered successfully' });
  } catch (err) {
    if (err.message.includes('ORA-00001')) return res.status(409).json({ error: 'Contact number already registered' });
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/passengers/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.execute(`DELETE FROM PASSENGER WHERE passenger_id = :id`, [req.params.id]);
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Passenger not found' });
    res.json({ message: 'Passenger deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
