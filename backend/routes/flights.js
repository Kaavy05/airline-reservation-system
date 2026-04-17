// backend/routes/flights.js
const express = require('express');
const router = express.Router();
const db = require('../db/connection');

// GET /api/flights — all flights with full details
router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT
          f.flight_id,
          src.airport_id  AS source_airport_id,
          src.name        AS source_airport,
          src.city        AS from_city,
          dst.airport_id  AS destination_airport_id,
          dst.name        AS destination_airport,
          dst.city        AS to_city,
          pl.plane_id,
          pl.license_no,
          pl.model_type,
          pl.capacity,
          f.departure_time,
          f.arrival_time,
          TO_CHAR(f.flight_date, 'YYYY-MM-DD') AS flight_date,
          f.fare,
          NVL(booked.cnt, 0)                   AS booked_seats,
          pl.capacity - NVL(booked.cnt, 0)     AS available_seats
       FROM FLIGHT f
       JOIN AIRPORT src ON f.source_airport_id      = src.airport_id
       JOIN AIRPORT dst ON f.destination_airport_id = dst.airport_id
       JOIN PLANE   pl  ON f.plane_id               = pl.plane_id
       LEFT JOIN (
           SELECT flight_id, COUNT(*) AS cnt
           FROM   RESERVATION
           WHERE  status = 'CONFIRMED'
           GROUP  BY flight_id
       ) booked ON f.flight_id = booked.flight_id
       ORDER BY f.flight_date, f.departure_time`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/flights/search?from=Delhi&to=Mumbai&date=2025-01-15
router.get('/search', async (req, res) => {
  const { from, to, date } = req.query;
  if (!from || !to) return res.status(400).json({ error: 'from and to cities are required' });

  try {
    let sql = `
      SELECT
          f.flight_id,
          src.name        AS source_airport,
          src.city        AS from_city,
          dst.name        AS destination_airport,
          dst.city        AS to_city,
          pl.model_type,
          pl.capacity,
          f.departure_time,
          f.arrival_time,
          TO_CHAR(f.flight_date, 'YYYY-MM-DD') AS flight_date,
          f.fare,
          NVL(booked.cnt, 0)               AS booked_seats,
          pl.capacity - NVL(booked.cnt, 0) AS available_seats
      FROM FLIGHT f
      JOIN AIRPORT src ON f.source_airport_id      = src.airport_id
      JOIN AIRPORT dst ON f.destination_airport_id = dst.airport_id
      JOIN PLANE   pl  ON f.plane_id               = pl.plane_id
      LEFT JOIN (
          SELECT flight_id, COUNT(*) AS cnt FROM RESERVATION WHERE status = 'CONFIRMED' GROUP BY flight_id
      ) booked ON f.flight_id = booked.flight_id
      WHERE UPPER(src.city) LIKE UPPER(:from)
        AND UPPER(dst.city) LIKE UPPER(:to)`;

    const binds = { from: `%${from}%`, to: `%${to}%` };

    if (date) {
      sql += ` AND f.flight_date = TO_DATE(:date, 'YYYY-MM-DD')`;
      binds.date = date;
    }

    sql += ` ORDER BY f.flight_date, f.departure_time`;

    const result = await db.execute(sql, binds);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/flights/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT
          f.flight_id,
          src.name        AS source_airport,
          src.city        AS from_city,
          dst.name        AS destination_airport,
          dst.city        AS to_city,
          pl.license_no,
          pl.model_type,
          pl.manufacturer,
          pl.capacity,
          f.departure_time,
          f.arrival_time,
          TO_CHAR(f.flight_date, 'YYYY-MM-DD') AS flight_date,
          f.fare,
          NVL(booked.cnt, 0)               AS booked_seats,
          pl.capacity - NVL(booked.cnt, 0) AS available_seats
       FROM FLIGHT f
       JOIN AIRPORT src ON f.source_airport_id      = src.airport_id
       JOIN AIRPORT dst ON f.destination_airport_id = dst.airport_id
       JOIN PLANE   pl  ON f.plane_id               = pl.plane_id
       LEFT JOIN (
           SELECT flight_id, COUNT(*) AS cnt FROM RESERVATION WHERE status='CONFIRMED' GROUP BY flight_id
       ) booked ON f.flight_id = booked.flight_id
       WHERE f.flight_id = :id`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Flight not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/flights — add a new flight
router.post('/', async (req, res) => {
  const { source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare } = req.body;
  if (!source_airport_id || !destination_airport_id || !plane_id || !departure_time || !arrival_time || !flight_date || !fare)
    return res.status(400).json({ error: 'All fields are required' });
  if (source_airport_id === destination_airport_id)
    return res.status(400).json({ error: 'Source and destination airports must be different' });
  if (Number(fare) <= 0)
    return res.status(400).json({ error: 'Fare must be greater than 0' });
  try {
    await db.execute(
      `INSERT INTO FLIGHT (source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare)
       VALUES (:source_airport_id, :destination_airport_id, :plane_id, :departure_time, :arrival_time, TO_DATE(:flight_date, 'YYYY-MM-DD'), :fare)`,
      { source_airport_id, destination_airport_id, plane_id, departure_time, arrival_time, flight_date, fare: Number(fare) }
    );
    res.status(201).json({ message: 'Flight added successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/flights/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.execute(`DELETE FROM FLIGHT WHERE flight_id = :id`, [req.params.id]);
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Flight not found' });
    res.json({ message: 'Flight deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
