const express = require('express');
const pool = require('../db');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { businessId } = req.query;
    const result = await pool.query(
      'SELECT * FROM tables WHERE business_id = $1 ORDER BY table_number',
      [businessId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { businessId, tableNumber, capacity, positionX, positionY } = req.body;

    const result = await pool.query(
      'INSERT INTO tables (business_id, table_number, capacity, position_x, position_y) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [businessId, tableNumber, capacity, positionX, positionY]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await pool.query(
      'UPDATE tables SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
