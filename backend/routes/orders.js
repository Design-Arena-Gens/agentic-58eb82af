const express = require('express');
const pool = require('../db');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { businessId, status, startDate, endDate } = req.query;
    let query = 'SELECT * FROM orders WHERE business_id = $1';
    const params = [businessId];

    if (status) {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    if (startDate && endDate) {
      params.push(startDate, endDate);
      query += ` AND created_at BETWEEN $${params.length - 1} AND $${params.length}`;
    }

    query += ' ORDER BY created_at DESC LIMIT 100';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { businessId, customerId, tableId, orderType, items, subtotal, discount, tax, total, paymentMethod, staffId, notes } = req.body;

    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const orderResult = await client.query(
      `INSERT INTO orders (business_id, order_number, customer_id, table_id, order_type, items, subtotal, discount, tax, total, payment_method, staff_id, notes, status, payment_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       RETURNING *`,
      [businessId, orderNumber, customerId, tableId, orderType, JSON.stringify(items), subtotal, discount, tax, total, paymentMethod, staffId, notes, 'pending', 'completed']
    );

    // Update product stock
    for (const item of items) {
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.productId]
      );
    }

    // Update table status
    if (tableId) {
      await client.query(
        'UPDATE tables SET status = $1 WHERE id = $2',
        ['occupied', tableId]
      );
    }

    // Update customer stats
    if (customerId) {
      await client.query(
        `UPDATE customers
         SET total_spent = total_spent + $1, visit_count = visit_count + 1, last_visit = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [total, customerId]
      );
    }

    await client.query('COMMIT');
    res.json(orderResult.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await pool.query(
      'UPDATE orders SET status = $1, completed_at = CASE WHEN $1 = \'completed\' THEN CURRENT_TIMESTAMP ELSE completed_at END WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (status === 'completed' && result.rows[0].table_id) {
      await pool.query('UPDATE tables SET status = $1 WHERE id = $2', ['available', result.rows[0].table_id]);
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/refund', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { items } = req.body;

    const orderResult = await client.query('SELECT * FROM orders WHERE id = $1', [id]);
    const order = orderResult.rows[0];

    // Restore product stock
    for (const item of items) {
      await client.query(
        'UPDATE products SET stock = stock + $1 WHERE id = $2',
        [item.quantity, item.productId]
      );
    }

    await client.query(
      'UPDATE orders SET status = $1, payment_status = $2 WHERE id = $3',
      ['refunded', 'refunded', id]
    );

    await client.query('COMMIT');
    res.json({ success: true });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
