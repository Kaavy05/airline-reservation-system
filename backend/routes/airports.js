// backend/routes/airports.js
const express = require('express');
const router = express.Router();
const db = require('../db/connection');

// GET /api/airports — list all airports
router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT airport_id, name, city, address, contact_no FROM AIRPORT ORDER BY city`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/airports/:id — get single airport
router.get('/:id', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT airport_id, name, city, address, contact_no FROM AIRPORT WHERE airport_id = :id`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Airport not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/airports — create airport
router.post('/', async (req, res) => {
  const { name, city, address, contact_no } = req.body;
  if (!name || !city || !address || !contact_no)
    return res.status(400).json({ error: 'All fields are required: name, city, address, contact_no' });
  try {
    await db.execute(
      `INSERT INTO AIRPORT (name, city, address, contact_no) VALUES (:name, :city, :address, :contact_no)`,
      { name, city, address, contact_no }
    );
    res.status(201).json({ message: 'Airport created successfully' });
  } catch (err) {
    if (err.message.includes('ORA-00001')) return res.status(409).json({ error: 'Airport name already exists' });
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/airports/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.execute(
      `DELETE FROM AIRPORT WHERE airport_id = :id`,
      [req.params.id]
    );
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Airport not found' });
    res.json({ message: 'Airport deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
