const express = require('express');
const pool = require('../db');
const router = express.Router();

router.get('/batches', async (req, res) => {
  try {
    const { productId } = req.query;
    const result = await pool.query(
      `SELECT ib.*, p.name as product_name, s.name as supplier_name
       FROM inventory_batches ib
       LEFT JOIN products p ON ib.product_id = p.id
       LEFT JOIN suppliers s ON ib.supplier_id = s.id
       WHERE ib.product_id = $1
       ORDER BY ib.received_date DESC`,
      [productId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/batches', async (req, res) => {
  try {
    const { productId, batchNumber, quantity, costPrice, expiryDate, supplierId } = req.body;

    const result = await pool.query(
      `INSERT INTO inventory_batches (product_id, batch_number, quantity, cost_price, expiry_date, supplier_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [productId, batchNumber, quantity, costPrice, expiryDate, supplierId]
    );

    // Update product stock
    await pool.query(
      'UPDATE products SET stock = stock + $1 WHERE id = $2',
      [quantity, productId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/expiring', async (req, res) => {
  try {
    const { businessId, days = 30 } = req.query;
    const result = await pool.query(
      `SELECT ib.*, p.name as product_name
       FROM inventory_batches ib
       JOIN products p ON ib.product_id = p.id
       WHERE p.business_id = $1
       AND ib.expiry_date IS NOT NULL
       AND ib.expiry_date <= CURRENT_DATE + INTERVAL '${days} days'
       AND ib.quantity > 0
       ORDER BY ib.expiry_date ASC`,
      [businessId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
