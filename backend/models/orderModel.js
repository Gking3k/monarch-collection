const pool = require("../config/db");

async function createOrder({
  userId,
  customer,
  fulfillmentMethod,
  items,
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Make sure the store has configuration.
    const settingsResult = await client.query(`
      SELECT
        delivery_fee,
        delivery_estimate,
        pickup_location,
        pickup_hours
      FROM store_settings
      WHERE id = 1
    `);

    const settings = settingsResult.rows[0];

    if (!settings) {
      throw new Error(
        "Store settings are not configured"
      );
    }

    // Only these two fulfillment methods are allowed.
    if (
      !["delivery", "pickup"].includes(
        fulfillmentMethod
      )
    ) {
      throw new Error(
        "Invalid fulfillment method"
      );
    }

    // Delivery costs money.
    // Pickup is free.
    const deliveryFee =
      fulfillmentMethod === "delivery"
        ? Number(settings.delivery_fee)
        : 0;

    let totalAmount = 0;

    const validatedItems = [];

    // Validate every item against the database.
    for (const item of items) {
      const productResult =
        await client.query(
          `
            SELECT
              p.id,
              p.name,
              p.price
            FROM products p
            WHERE p.id = $1
          `,
          [item.productId]
        );

      if (productResult.rows.length === 0) {
        throw new Error(
          `Product ${item.productId} not found`
        );
      }

      const product =
        productResult.rows[0];

      let inventoryResult;

      if (item.variantId) {
        inventoryResult =
          await client.query(
            `
              SELECT
                id,
                quantity
              FROM inventory
              WHERE product_id = $1
                AND variant_id = $2
            `,
            [
              item.productId,
              item.variantId,
            ]
          );
      } else {
        inventoryResult =
          await client.query(
            `
              SELECT
                id,
                quantity
              FROM inventory
              WHERE product_id = $1
                AND variant_id IS NULL
            `,
            [item.productId]
          );
      }

      if (inventoryResult.rows.length === 0) {
        throw new Error(
          `No inventory found for ${product.name}`
        );
      }

      const inventory =
        inventoryResult.rows[0];

      const quantity =
        Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        throw new Error(
          `Invalid quantity for ${product.name}`
        );
      }

      if (
        Number(inventory.quantity) <
        quantity
      ) {
        throw new Error(
          `Insufficient stock for ${product.name}`
        );
      }

      // IMPORTANT:
      // Use the database price, not the
      // price sent by the browser.
      const productPrice =
        Number(product.price);

      totalAmount +=
        productPrice * quantity;

      validatedItems.push({
        productId: product.id,
        variantId:
          item.variantId || null,
        quantity,
        price: productPrice,
      });
    }

    // Add delivery fee after calculating
    // the product subtotal.
    const finalTotal =
      totalAmount + deliveryFee;

    /*
      Create the address.

      For pickup we don't actually need a delivery
      address, so store the customer information
      but leave address-specific fields null.
    */
    let addressId = null;

    if (fulfillmentMethod === "delivery") {
      const addressResult = await client.query(
        `
          INSERT INTO addresses (
            user_id,
            full_name,
            phone,
            address_line,
            city,
            state,
            country,
            postal_code
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING id
        `,
        [
          userId || null,
          customer.fullName,
          customer.phone,
          customer.address,
          customer.city,
          customer.state || null,
          customer.country,
          customer.postalCode || null,
        ]
      );

      addressId =
        addressResult.rows[0].id;
    }

    /*
      Save the exact fulfillment information
      that applied to this order.

      This means changing store settings later
      won't alter old orders.
    */
    const orderResult =
      await client.query(
        `
          INSERT INTO orders (
            user_id,
            customer_email,
            total_amount,
            status,
            payment_status,
            shipping_address_id,
            fulfillment_method,
            delivery_fee,
            delivery_estimate,
            pickup_location,
            pickup_hours
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            $9,
            $10,
            $11
          )
          RETURNING *
        `,
        [
          userId || null,

          customer.email,

          finalTotal,

          "pending",

          "pending",

          addressId,

          fulfillmentMethod,

          deliveryFee,

          fulfillmentMethod ===
          "delivery"
            ? settings.delivery_estimate
            : null,

          fulfillmentMethod ===
          "pickup"
            ? settings.pickup_location
            : null,

          fulfillmentMethod ===
          "pickup"
            ? settings.pickup_hours
            : null,
        ]
      );

    const order =
      orderResult.rows[0];

    // Save each order item.
    for (const item of validatedItems) {
      await client.query(
        `
          INSERT INTO order_items (
            order_id,
            product_id,
            variant_id,
            quantity,
            price
          )
          VALUES ($1, $2, $3, $4, $5)
        `,
        [
          order.id,
          item.productId,
          item.variantId,
          item.quantity,
          item.price,
        ]
      );
    }

    await client.query("COMMIT");

    return order;
  } catch (error) {
    await client.query("ROLLBACK");

    throw error;
  } finally {
    client.release();
  }
}

async function getOrderById(orderId) {
  const result = await pool.query(
    `
      SELECT *
      FROM orders
      WHERE id = $1
    `,
    [orderId]
  );

  return result.rows[0];
}

async function getOrderItems(orderId) {
  const result = await pool.query(
    `
      SELECT
        oi.*,
        p.name AS product_name
      FROM order_items oi
      LEFT JOIN products p
        ON p.id = oi.product_id
      WHERE oi.order_id = $1
    `,
    [orderId]
  );

  return result.rows;
}

async function getOrderDetails(orderId) {
  const orderResult = await pool.query(
    `
      SELECT
        o.*,

        a.full_name,
        a.phone,
        a.address_line,
        a.city,
        a.state,
        a.country,
        a.postal_code

      FROM orders o

      LEFT JOIN addresses a
        ON a.id = o.shipping_address_id

      WHERE o.id = $1
    `,
    [orderId]
  );

  if (orderResult.rows.length === 0) {
    return null;
  }

  const order =
    orderResult.rows[0];

  const itemsResult =
    await pool.query(
      `
        SELECT
          oi.*,

          p.name AS product_name,

          pi.image_url

        FROM order_items oi

        LEFT JOIN products p
          ON p.id = oi.product_id

        LEFT JOIN LATERAL (
          SELECT image_url
          FROM product_images
          WHERE product_id = p.id
          ORDER BY
            is_primary DESC,
            id ASC
          LIMIT 1
        ) pi ON true

        WHERE oi.order_id = $1

        ORDER BY oi.id
      `,
      [orderId]
    );

  return {
    ...order,
    items: itemsResult.rows,
  };
}

module.exports = {
  createOrder,
  getOrderById,
  getOrderItems,
  getOrderDetails,
};