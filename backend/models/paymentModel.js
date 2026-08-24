const pool = require("../config/db");

async function createPayment({
  orderId,
  provider,
  reference,
  amount,
}) {
  const result = await pool.query(
    `
      INSERT INTO payments (
        order_id,
        provider,
        transaction_reference,
        amount,
        status
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `,
    [
      orderId,
      provider,
      reference,
      amount,
      "pending",
    ]
  );

  return result.rows[0];
}

async function getPaymentByReference(reference) {
  const result = await pool.query(
    `
      SELECT *
      FROM payments
      WHERE transaction_reference = $1
    `,
    [reference]
  );

  return result.rows[0];
}

async function updatePaymentStatus(
  reference,
  status
) {
  const result = await pool.query(
    `
      UPDATE payments
      SET status = $1
      WHERE transaction_reference = $2
      RETURNING *
    `,
    [status, reference]
  );

  return result.rows[0];
}

module.exports = {
  createPayment,
  getPaymentByReference,
  updatePaymentStatus,
};