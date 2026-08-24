const pool = require("../config/db");

async function getStoreSettings() {
  const result = await pool.query(`
    SELECT
      id,
      store_name,
      delivery_fee,
      delivery_estimate,
      pickup_location,
      pickup_hours,
      updated_at
    FROM store_settings
    WHERE id = 1
  `);

  return result.rows[0];
}

async function updateStoreSettings({
  storeName,
  deliveryFee,
  deliveryEstimate,
  pickupLocation,
  pickupHours,
}) {
  const result = await pool.query(
    `
      UPDATE store_settings
      SET
        store_name = $1,
        delivery_fee = $2,
        delivery_estimate = $3,
        pickup_location = $4,
        pickup_hours = $5,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
      RETURNING *
    `,
    [
      storeName,
      deliveryFee,
      deliveryEstimate,
      pickupLocation,
      pickupHours,
    ]
  );

  return result.rows[0];
}

module.exports = {
  getStoreSettings,
  updateStoreSettings,
};