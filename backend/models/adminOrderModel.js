const pool = require("../config/db");

async function getAllOrders() {
  const result = await pool.query(`
    SELECT
      o.id,
      o.customer_email,
      o.total_amount,
      o.status,
      o.payment_status,
      o.created_at,
      a.full_name,
      a.phone,
      a.city,
      a.state,
      a.country
    FROM orders o
    LEFT JOIN addresses a
      ON a.id = o.shipping_address_id
    ORDER BY o.created_at DESC
  `);

  return result.rows;
}

async function updateOrderStatus(
  orderId,
  status
) {
  const allowedStatuses = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error(
      "Invalid order status"
    );
  }

  const client =
    await pool.connect();

  try {
    await client.query("BEGIN");

    const orderResult =
      await client.query(
        `
          SELECT
            id,
            status,
            payment_status
          FROM orders
          WHERE id = $1
          FOR UPDATE
        `,
        [orderId]
      );

    if (
      orderResult.rows.length === 0
    ) {
      throw new Error(
        "Order not found"
      );
    }

    const order =
      orderResult.rows[0];

    if (
      order.status === "cancelled" &&
      status !== "cancelled"
    ) {
      throw new Error(
        "A cancelled order cannot be reopened from the admin panel"
      );
    }

    // If a paid order is cancelled, return the
    // purchased quantities to inventory.
    if (
      status === "cancelled" &&
      order.status !== "cancelled" &&
      order.payment_status === "paid"
    ) {
      const itemsResult =
        await client.query(
          `
            SELECT
              product_id,
              variant_id,
              quantity
            FROM order_items
            WHERE order_id = $1
          `,
          [orderId]
        );

      for (const item of itemsResult.rows) {
        if (item.variant_id) {
          await client.query(
            `
              UPDATE inventory
              SET
                quantity =
                  quantity + $1,
                updated_at =
                  CURRENT_TIMESTAMP
              WHERE variant_id = $2
            `,
            [
              item.quantity,
              item.variant_id,
            ]
          );
        }
      }
    }

    const result =
      await client.query(
        `
          UPDATE orders
          SET status = $1
          WHERE id = $2
          RETURNING *
        `,
        [status, orderId]
      );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  getAllOrders,
  updateOrderStatus,
};