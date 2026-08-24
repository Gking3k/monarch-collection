const pool = require("../config/db");

async function getCustomers(
  req,
  res
) {
  try {
    const result = await pool.query(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.created_at,
        COUNT(o.id)::INTEGER AS order_count,
        COALESCE(
          SUM(
            CASE
              WHEN o.payment_status = 'paid'
              THEN o.total_amount
              ELSE 0
            END
          ),
          0
        ) AS total_spent
      FROM users u
      LEFT JOIN orders o
        ON o.user_id = u.id
      WHERE u.role = 'customer'
      GROUP BY
        u.id,
        u.name,
        u.email,
        u.created_at
      ORDER BY u.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Failed to fetch customers",
    });
  }
}

module.exports = {
  getCustomers,
};