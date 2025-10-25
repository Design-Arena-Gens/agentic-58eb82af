const express = require('express');
const pool = require('../db');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { businessId } = req.query;
    const result = await pool.query(
      'SELECT * FROM customers WHERE business_id = $1 ORDER BY created_at DESC LIMIT 100',
      [businessId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { businessId, name, email, phone } = req.body;

    const result = await pool.query(
      'INSERT INTO customers (business_id, name, email, phone) VALUES ($1, $2, $3, $4) RETURNING *',
      [businessId, name, email, phone]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/loyalty', async (req, res) => {
  try {
    const { id } = req.params;
    const { points } = req.body;

    const result = await pool.query(
      'UPDATE customers SET loyalty_points = loyalty_points + $1 WHERE id = $2 RETURNING *',
      [points, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
