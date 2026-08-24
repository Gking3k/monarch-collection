const pool = require("../config/db");

async function getDashboardStats(req, res) {
  try {
    const [
      productsResult,
      customersResult,
      ordersResult,
      revenueResult,
      pendingResult,
    ] = await Promise.all([
      pool.query(`
        SELECT COUNT(*)::INTEGER AS count
        FROM products
      `),

      pool.query(`
        SELECT COUNT(*)::INTEGER AS count
        FROM users
        WHERE role = 'customer'
      `),

      pool.query(`
        SELECT COUNT(*)::INTEGER AS count
        FROM orders
      `),

      pool.query(`
        SELECT
          COALESCE(
            SUM(total_amount),
            0
          ) AS revenue
        FROM orders
        WHERE payment_status = 'paid'
      `),

      pool.query(`
        SELECT COUNT(*)::INTEGER AS count
        FROM orders
        WHERE status = 'pending'
      `),
    ]);

    res.json({
      products:
        productsResult.rows[0].count,

      customers:
        customersResult.rows[0].count,

      orders:
        ordersResult.rows[0].count,

      revenue:
        Number(
          revenueResult.rows[0].revenue
        ),

      pendingOrders:
        pendingResult.rows[0].count,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Failed to load dashboard statistics",
    });
  }
}

module.exports = {
  getDashboardStats,
};