const pool = require("../config/db");

async function claimNotification(
  orderId,
  notificationType
) {
  const result = await pool.query(
    `
      INSERT INTO order_notifications (
        order_id,
        notification_type,
        status
      )
      VALUES ($1, $2, 'pending')
      ON CONFLICT (
        order_id,
        notification_type
      )
      DO NOTHING
      RETURNING *
    `,
    [
      orderId,
      notificationType,
    ]
  );

  return result.rows[0] || null;
}

async function markNotificationSent(
  id
) {
  const result = await pool.query(
    `
      UPDATE order_notifications
      SET
        status = 'sent',
        sent_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `,
    [id]
  );

  return result.rows[0];
}

async function markNotificationFailed(
  id
) {
  const result = await pool.query(
    `
      UPDATE order_notifications
      SET status = 'failed'
      WHERE id = $1
      RETURNING *
    `,
    [id]
  );

  return result.rows[0];
}

module.exports = {
  claimNotification,
  markNotificationSent,
  markNotificationFailed,
};