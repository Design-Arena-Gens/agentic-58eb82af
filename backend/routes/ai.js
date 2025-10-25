const express = require('express');
const pool = require('../db');
const router = express.Router();

// AI-powered insights and predictions
router.get('/insights', async (req, res) => {
  try {
    const { businessId } = req.query;

    // Get recent sales data
    const salesData = await pool.query(
      `SELECT DATE(created_at) as date, COUNT(*) as orders, SUM(total) as revenue
       FROM orders
       WHERE business_id = $1
       AND created_at >= CURRENT_DATE - INTERVAL '30 days'
       AND status != 'cancelled'
       GROUP BY DATE(created_at)
       ORDER BY date`,
      [businessId]
    );

    // Demand forecasting (simple moving average)
    const insights = [];

    if (salesData.rows.length > 7) {
      const recentRevenue = salesData.rows.slice(-7).reduce((sum, row) => sum + parseFloat(row.revenue), 0) / 7;
      const previousRevenue = salesData.rows.slice(-14, -7).reduce((sum, row) => sum + parseFloat(row.revenue), 0) / 7;
      const trend = ((recentRevenue - previousRevenue) / previousRevenue) * 100;

      insights.push({
        type: 'demand_forecast',
        title: 'Revenue Trend',
        description: `Your revenue is ${trend > 0 ? 'increasing' : 'decreasing'} by ${Math.abs(trend).toFixed(1)}% compared to last week`,
        data: { trend, current: recentRevenue, previous: previousRevenue },
        priority: Math.abs(trend) > 10 ? 'high' : 'medium'
      });
    }

    // Low stock alerts
    const lowStock = await pool.query(
      'SELECT COUNT(*) as count FROM products WHERE business_id = $1 AND stock <= low_stock_threshold AND is_active = true',
      [businessId]
    );

    if (lowStock.rows[0].count > 0) {
      insights.push({
        type: 'inventory_alert',
        title: 'Low Stock Items',
        description: `${lowStock.rows[0].count} products are running low on stock`,
        data: { count: lowStock.rows[0].count },
        priority: 'high'
      });
    }

    // Top performing products
    const topProducts = await pool.query(
      `SELECT p.name, SUM((item->>'quantity')::int) as quantity
       FROM orders o, jsonb_array_elements(o.items) as item
       JOIN products p ON (item->>'productId')::int = p.id
       WHERE o.business_id = $1
       AND o.created_at >= CURRENT_DATE - INTERVAL '7 days'
       AND o.status != 'cancelled'
       GROUP BY p.name
       ORDER BY quantity DESC
       LIMIT 5`,
      [businessId]
    );

    if (topProducts.rows.length > 0) {
      insights.push({
        type: 'product_performance',
        title: 'Top Selling Products',
        description: `${topProducts.rows[0].name} is your best seller this week`,
        data: { products: topProducts.rows },
        priority: 'medium'
      });
    }

    // Peak hours analysis
    const peakHours = await pool.query(
      `SELECT EXTRACT(HOUR FROM created_at) as hour, COUNT(*) as orders
       FROM orders
       WHERE business_id = $1
       AND created_at >= CURRENT_DATE - INTERVAL '7 days'
       AND status != 'cancelled'
       GROUP BY hour
       ORDER BY orders DESC
       LIMIT 3`,
      [businessId]
    );

    if (peakHours.rows.length > 0) {
      insights.push({
        type: 'peak_hours',
        title: 'Busiest Hours',
        description: `Your peak hour is ${peakHours.rows[0].hour}:00 with ${peakHours.rows[0].orders} orders`,
        data: { hours: peakHours.rows },
        priority: 'low'
      });
    }

    // Save insights to database
    for (const insight of insights) {
      await pool.query(
        'INSERT INTO ai_insights (business_id, insight_type, title, description, data, priority) VALUES ($1, $2, $3, $4, $5, $6)',
        [businessId, insight.type, insight.title, insight.description, JSON.stringify(insight.data), insight.priority]
      );
    }

    res.json(insights);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get restock suggestions
router.get('/restock-suggestions', async (req, res) => {
  try {
    const { businessId } = req.query;

    const suggestions = await pool.query(
      `SELECT
        p.id,
        p.name,
        p.stock,
        p.low_stock_threshold,
        COALESCE(SUM((item->>'quantity')::int), 0) as sold_last_30_days,
        CASE
          WHEN COALESCE(SUM((item->>'quantity')::int), 0) > 0
          THEN CEIL(COALESCE(SUM((item->>'quantity')::int), 0) * 1.5 / 30 * 7)
          ELSE p.low_stock_threshold * 2
        END as suggested_quantity
       FROM products p
       LEFT JOIN orders o ON o.business_id = p.business_id
         AND o.created_at >= CURRENT_DATE - INTERVAL '30 days'
         AND o.status != 'cancelled'
       LEFT JOIN jsonb_array_elements(o.items) as item ON (item->>'productId')::int = p.id
       WHERE p.business_id = $1
       AND p.stock <= p.low_stock_threshold
       AND p.is_active = true
       GROUP BY p.id, p.name, p.stock, p.low_stock_threshold
       ORDER BY p.stock ASC`,
      [businessId]
    );

    res.json(suggestions.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
