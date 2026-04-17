// backend/routes/employees.js
const express = require('express');
const router = express.Router();
const db = require('../db/connection');

router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT e.employee_id, e.name, e.designation, e.address, e.contact_no,
              a.airport_id, a.name AS airport_name, a.city
       FROM EMPLOYEE e
       JOIN AIRPORT a ON e.airport_id = a.airport_id
       ORDER BY e.name`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { name, designation, address, contact_no, airport_id } = req.body;
  if (!name || !designation || !address || !contact_no || !airport_id)
    return res.status(400).json({ error: 'All fields are required' });
  try {
    await db.execute(
      `INSERT INTO EMPLOYEE (name, designation, address, contact_no, airport_id)
       VALUES (:name, :designation, :address, :contact_no, :airport_id)`,
      { name, designation, address, contact_no, airport_id }
    );
    res.status(201).json({ message: 'Employee added successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await db.execute(`DELETE FROM EMPLOYEE WHERE employee_id = :id`, [req.params.id]);
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
