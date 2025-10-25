const express = require('express');
const pool = require('../db');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { businessId } = req.query;
    const result = await pool.query(
      `SELECT p.*, c.name as category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.business_id = $1
       ORDER BY p.created_at DESC`,
      [businessId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { businessId, categoryId, name, description, sku, barcode, price, cost, stock, variants, addons, imageUrl } = req.body;

    const result = await pool.query(
      `INSERT INTO products (business_id, category_id, name, description, sku, barcode, price, cost, stock, variants, addons, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [businessId, categoryId, name, description, sku, barcode, price, cost, stock, JSON.stringify(variants || []), JSON.stringify(addons || []), imageUrl]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, cost, stock, variants, addons, isActive } = req.body;

    const result = await pool.query(
      `UPDATE products
       SET name = $1, description = $2, price = $3, cost = $4, stock = $5, variants = $6, addons = $7, is_active = $8
       WHERE id = $9
       RETURNING *`,
      [name, description, price, cost, stock, JSON.stringify(variants || []), JSON.stringify(addons || []), isActive, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/low-stock', async (req, res) => {
  try {
    const { businessId } = req.query;
    const result = await pool.query(
      'SELECT * FROM products WHERE business_id = $1 AND stock <= low_stock_threshold AND is_active = true',
      [businessId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
