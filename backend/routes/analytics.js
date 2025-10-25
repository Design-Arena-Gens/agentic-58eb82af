const express = require('express');
const pool = require('../db');
const router = express.Router();

router.get('/dashboard', async (req, res) => {
  try {
    const { businessId, startDate, endDate } = req.query;

    const salesResult = await pool.query(
      `SELECT
        COUNT(*) as total_orders,
        SUM(total) as total_revenue,
        AVG(total) as avg_order_value,
        SUM(CASE WHEN created_at >= CURRENT_DATE THEN total ELSE 0 END) as today_revenue
       FROM orders
       WHERE business_id = $1
       AND created_at BETWEEN $2 AND $3
       AND status != 'cancelled'`,
      [businessId, startDate, endDate]
    );

    const topProductsResult = await pool.query(
      `SELECT
        p.name,
        p.id,
        SUM((item->>'quantity')::int) as quantity_sold,
        SUM((item->>'total')::numeric) as revenue
       FROM orders o, jsonb_array_elements(o.items) as item
       JOIN products p ON (item->>'productId')::int = p.id
       WHERE o.business_id = $1
       AND o.created_at BETWEEN $2 AND $3
       AND o.status != 'cancelled'
       GROUP BY p.id, p.name
       ORDER BY revenue DESC
       LIMIT 10`,
      [businessId, startDate, endDate]
    );

    const hourlyResult = await pool.query(
      `SELECT
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as order_count,
        SUM(total) as revenue
       FROM orders
       WHERE business_id = $1
       AND created_at BETWEEN $2 AND $3
       AND status != 'cancelled'
       GROUP BY hour
       ORDER BY hour`,
      [businessId, startDate, endDate]
    );

    res.json({
      summary: salesResult.rows[0],
      topProducts: topProductsResult.rows,
      hourlyData: hourlyResult.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/sales-trend', async (req, res) => {
  try {
    const { businessId, days = 30 } = req.query;

    const result = await pool.query(
      `SELECT
        DATE(created_at) as date,
        COUNT(*) as orders,
        SUM(total) as revenue
       FROM orders
       WHERE business_id = $1
       AND created_at >= CURRENT_DATE - INTERVAL '${days} days'
       AND status != 'cancelled'
       GROUP BY DATE(created_at)
       ORDER BY date`,
      [businessId]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
