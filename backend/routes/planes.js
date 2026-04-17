// backend/routes/planes.js
const express = require('express');
const router = express.Router();
const db = require('../db/connection');

// GET /api/planes
router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT plane_id, license_no, model_type, manufacturer, capacity FROM PLANE ORDER BY manufacturer, model_type`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/planes/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT plane_id, license_no, model_type, manufacturer, capacity FROM PLANE WHERE plane_id = :id`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Plane not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/planes
router.post('/', async (req, res) => {
  const { license_no, model_type, manufacturer, capacity } = req.body;
  if (!license_no || !model_type || !manufacturer || !capacity)
    return res.status(400).json({ error: 'All fields are required' });
  if (Number(capacity) <= 0)
    return res.status(400).json({ error: 'Capacity must be greater than 0' });
  try {
    await db.execute(
      `INSERT INTO PLANE (license_no, model_type, manufacturer, capacity) VALUES (:license_no, :model_type, :manufacturer, :capacity)`,
      { license_no, model_type, manufacturer, capacity: Number(capacity) }
    );
    res.status(201).json({ message: 'Plane added successfully' });
  } catch (err) {
    if (err.message.includes('ORA-00001')) return res.status(409).json({ error: 'License number already exists' });
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/planes/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.execute(`DELETE FROM PLANE WHERE plane_id = :id`, [req.params.id]);
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Plane not found' });
    res.json({ message: 'Plane deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
