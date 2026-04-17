// backend/routes/reservations.js
const express = require('express');
const router = express.Router();
const db = require('../db/connection');

// GET /api/reservations — all reservations with full details
router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT
          r.reservation_id,
          r.status,
          TO_CHAR(r.booking_date,  'YYYY-MM-DD') AS booking_date,
          TO_CHAR(r.travel_date,   'YYYY-MM-DD') AS travel_date,
          p.passenger_id,
          p.name          AS passenger_name,
          p.contact_no,
          f.flight_id,
          src.city        AS from_city,
          dst.city        AS to_city,
          f.departure_time,
          f.arrival_time,
          TO_CHAR(f.flight_date, 'YYYY-MM-DD') AS flight_date,
          f.fare,
          s.name          AS staff_name
       FROM RESERVATION r
       JOIN PASSENGER    p   ON r.passenger_id = p.passenger_id
       JOIN FLIGHT       f   ON r.flight_id    = f.flight_id
       JOIN AIRPORT      src ON f.source_airport_id      = src.airport_id
       JOIN AIRPORT      dst ON f.destination_airport_id = dst.airport_id
       LEFT JOIN AIRLINE_STAFF s ON r.staff_id = s.staff_id
       ORDER BY r.booking_date DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reservations/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT
          r.reservation_id,
          r.status,
          TO_CHAR(r.booking_date,  'DD-Mon-YYYY') AS booking_date,
          TO_CHAR(r.travel_date,   'DD-Mon-YYYY') AS travel_date,
          p.name          AS passenger_name,
          p.contact_no,
          p.address,
          src.name        AS source_airport,
          src.city        AS from_city,
          dst.name        AS destination_airport,
          dst.city        AS to_city,
          f.departure_time,
          f.arrival_time,
          TO_CHAR(f.flight_date, 'DD-Mon-YYYY') AS flight_date,
          f.fare,
          pl.model_type,
          pl.license_no,
          s.name          AS staff_name
       FROM RESERVATION r
       JOIN PASSENGER    p   ON r.passenger_id = p.passenger_id
       JOIN FLIGHT       f   ON r.flight_id    = f.flight_id
       JOIN AIRPORT      src ON f.source_airport_id      = src.airport_id
       JOIN AIRPORT      dst ON f.destination_airport_id = dst.airport_id
       JOIN PLANE        pl  ON f.plane_id     = pl.plane_id
       LEFT JOIN AIRLINE_STAFF s ON r.staff_id = s.staff_id
       WHERE r.reservation_id = :id`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Reservation not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reservations — book a flight
router.post('/', async (req, res) => {
  const { passenger_id, flight_id, staff_id, travel_date } = req.body;
  if (!passenger_id || !flight_id || !travel_date)
    return res.status(400).json({ error: 'passenger_id, flight_id and travel_date are required' });

  try {
    // Check if passenger already booked this flight
    const dupCheck = await db.execute(
      `SELECT reservation_id FROM RESERVATION WHERE passenger_id = :pid AND flight_id = :fid`,
      { pid: passenger_id, fid: flight_id }
    );
    if (dupCheck.rows.length > 0)
      return res.status(409).json({ error: 'Passenger has already booked this flight' });

    // Check seat availability
    const seatCheck = await db.execute(
      `SELECT pl.capacity - NVL(booked.cnt, 0) AS available_seats
       FROM FLIGHT f
       JOIN PLANE pl ON f.plane_id = pl.plane_id
       LEFT JOIN (
           SELECT flight_id, COUNT(*) AS cnt FROM RESERVATION WHERE status='CONFIRMED' GROUP BY flight_id
       ) booked ON f.flight_id = booked.flight_id
       WHERE f.flight_id = :fid`,
      { fid: flight_id }
    );
    if (seatCheck.rows.length === 0) return res.status(404).json({ error: 'Flight not found' });

    const availableSeats = seatCheck.rows[0].AVAILABLE_SEATS;
    const status = availableSeats > 0 ? 'CONFIRMED' : 'WAITLISTED';

    await db.execute(
      `INSERT INTO RESERVATION (passenger_id, flight_id, staff_id, travel_date, status)
       VALUES (:passenger_id, :flight_id, :staff_id, TO_DATE(:travel_date, 'YYYY-MM-DD'), :status)`,
      {
        passenger_id,
        flight_id,
        staff_id: staff_id || null,
        travel_date,
        status,
      }
    );
    res.status(201).json({
      message: `Reservation created. Status: ${status}`,
      status,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/reservations/:id/cancel — cancel a reservation
router.patch('/:id/cancel', async (req, res) => {
  try {
    const result = await db.execute(
      `UPDATE RESERVATION SET status = 'CANCELLED' WHERE reservation_id = :id AND status != 'CANCELLED'`,
      [req.params.id]
    );
    if (result.rowsAffected === 0)
      return res.status(400).json({ error: 'Reservation not found or already cancelled' });
    res.json({ message: 'Reservation cancelled successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/reservations/:id/status — update status
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['CONFIRMED', 'CANCELLED', 'WAITLISTED'];
  if (!validStatuses.includes(status))
    return res.status(400).json({ error: 'Status must be CONFIRMED, CANCELLED, or WAITLISTED' });
  try {
    const result = await db.execute(
      `UPDATE RESERVATION SET status = :status WHERE reservation_id = :id`,
      { status, id: req.params.id }
    );
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Reservation not found' });
    res.json({ message: `Status updated to ${status}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/reservations/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.execute(`DELETE FROM RESERVATION WHERE reservation_id = :id`, [req.params.id]);
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Reservation not found' });
    res.json({ message: 'Reservation deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
