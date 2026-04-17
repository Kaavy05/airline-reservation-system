// backend/routes/dashboard.js
// Returns summary statistics for the dashboard homepage
const express = require('express');
const router = express.Router();
const db = require('../db/connection');

router.get('/stats', async (req, res) => {
  try {
    const [airports, planes, passengers, flights, reservations, revenue] = await Promise.all([
      db.execute(`SELECT COUNT(*) AS total FROM AIRPORT`),
      db.execute(`SELECT COUNT(*) AS total FROM PLANE`),
      db.execute(`SELECT COUNT(*) AS total FROM PASSENGER`),
      db.execute(`SELECT COUNT(*) AS total FROM FLIGHT WHERE flight_date >= TRUNC(SYSDATE)`),
      db.execute(`SELECT
          COUNT(*) AS total,
          COUNT(CASE WHEN status='CONFIRMED'  THEN 1 END) AS confirmed,
          COUNT(CASE WHEN status='CANCELLED'  THEN 1 END) AS cancelled,
          COUNT(CASE WHEN status='WAITLISTED' THEN 1 END) AS waitlisted
        FROM RESERVATION`),
      db.execute(`SELECT NVL(SUM(f.fare), 0) AS total_revenue
        FROM RESERVATION r
        JOIN FLIGHT f ON r.flight_id = f.flight_id
        WHERE r.status = 'CONFIRMED'`),
    ]);

    res.json({
      airports: airports.rows[0].TOTAL,
      planes: planes.rows[0].TOTAL,
      passengers: passengers.rows[0].TOTAL,
      upcomingFlights: flights.rows[0].TOTAL,
      reservations: {
        total: reservations.rows[0].TOTAL,
        confirmed: reservations.rows[0].CONFIRMED,
        cancelled: reservations.rows[0].CANCELLED,
        waitlisted: reservations.rows[0].WAITLISTED,
      },
      totalRevenue: revenue.rows[0].TOTAL_REVENUE,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Recent reservations for dashboard table
router.get('/recent', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT r.reservation_id, p.name AS passenger_name,
              src.city AS from_city, dst.city AS to_city,
              TO_CHAR(f.flight_date,'YYYY-MM-DD') AS flight_date,
              f.fare, r.status
       FROM RESERVATION r
       JOIN PASSENGER p ON r.passenger_id = p.passenger_id
       JOIN FLIGHT f ON r.flight_id = f.flight_id
       JOIN AIRPORT src ON f.source_airport_id = src.airport_id
       JOIN AIRPORT dst ON f.destination_airport_id = dst.airport_id
       WHERE ROWNUM <= 8
       ORDER BY r.booking_date DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
