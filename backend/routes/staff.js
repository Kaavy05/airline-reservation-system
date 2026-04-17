// backend/routes/staff.js
const express = require('express');
const router = express.Router();
const db = require('../db/connection');

router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT staff_id, name, designation, contact_no FROM AIRLINE_STAFF ORDER BY name`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { name, designation, contact_no } = req.body;
  if (!name || !designation || !contact_no)
    return res.status(400).json({ error: 'All fields are required' });
  try {
    await db.execute(
      `INSERT INTO AIRLINE_STAFF (name, designation, contact_no) VALUES (:name, :designation, :contact_no)`,
      { name, designation, contact_no }
    );
    res.status(201).json({ message: 'Staff member added successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await db.execute(`DELETE FROM AIRLINE_STAFF WHERE staff_id = :id`, [req.params.id]);
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Staff not found' });
    res.json({ message: 'Staff member deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
