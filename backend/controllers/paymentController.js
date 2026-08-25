const crypto = require("crypto");

const orderModel = require("../models/orderModel");
const paymentModel = require("../models/paymentModel");
const {
  sendOrderConfirmationEmail,
} = require("../services/orderEmailService");

const {
  initializeTransaction,
  verifyTransaction,
} = require("../utils/paystack");


async function initializePayment(req, res) {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        message: "orderId is required",
      });
    }

    const order =
      await orderModel.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.payment_status === "paid") {
      return res.status(400).json({
        message: "This order has already been paid for",
      });
    }

    const reference = `MONARCH-${order.id}-${crypto
      .randomBytes(8)
      .toString("hex")}`;

    // Paystack expects amounts in the smallest currency unit.
    const amountInKobo =
      Math.round(
        Number(order.total_amount) * 100
      );

    const payment =
      await paymentModel.createPayment({
        orderId: order.id,
        provider: "paystack",
        reference,
        amount: order.total_amount,
      });

    try {
      const result =
        await initializeTransaction({
          email: order.customer_email,
          amount: amountInKobo,
          reference,

          callback_url:
            `${process.env.FRONTEND_URL}/payment/callback`,
        });

      if (!result.status) {
        throw new Error(
          "Paystack failed to initialize payment"
        );
      }

      res.json({
        message:
          "Payment initialized successfully",
        paymentId: payment.id,
        authorizationUrl:
          result.data.authorization_url,
        accessCode: result.data.access_code,
        reference: result.data.reference,
      });
    } catch (error) {
      await paymentModel.updatePaymentStatus(
        reference,
        "failed"
      );

      throw error;
    }
  } catch (error) {
    console.error(
      "Payment initialization error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      message:
        error.response?.data?.message ||
        "Failed to initialize payment",
    });
  }
}

async function verifyPayment(req, res) {
  try {
    const { reference } = req.params;

    if (!reference) {
      return res.status(400).json({
        message: "Payment reference is required",
      });
    }

    const payment =
      await paymentModel.getPaymentByReference(
        reference
      );

    if (!payment) {
      return res.status(404).json({
        message: "Payment record not found",
      });
    }

    // Get the order associated with this payment.
    const order =
      await orderModel.getOrderById(
        payment.order_id
      );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    // If the webhook already confirmed the payment,
    // don't make another request to Paystack.
    if (order.payment_status === "paid") {
      return res.json({
        message: "Payment already confirmed",
        orderId: payment.order_id,
        status: "success",
      });
    }

    // Verify the transaction directly with Paystack.
    const verification =
      await verifyTransaction(reference);

    if (!verification.status) {
      return res.status(400).json({
        message: "Unable to verify payment",
      });
    }

    const transaction =
      verification.data;

    const expectedAmount =
      Math.round(
        Number(payment.amount) * 100
      );

    // Verify both payment status and amount.
    if (
      transaction.status !== "success" ||
      Number(transaction.amount) !==
        expectedAmount
    ) {
      await paymentModel.updatePaymentStatus(
        reference,
        transaction.status
      );

      return res.status(400).json({
        message:
          "Payment verification failed",
      });
    }

    await paymentModel.updatePaymentStatus(
      reference,
      "success"
    );

    await markOrderAsPaid(
      payment.order_id
    );

    await sendOrderConfirmationEmail(
      payment.order_id
    );

    res.json({
      message: "Payment verified successfully",
      orderId: payment.order_id,
      status: "success",
    });
  } catch (error) {
    console.error(
      "Payment verification error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      message: "Failed to verify payment",
    });
  }
}

async function markOrderAsPaid(orderId) {
  const pool = require("../config/db");

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const orderResult = await client.query(
      `
        SELECT
          id,
          payment_status
        FROM orders
        WHERE id = $1
        FOR UPDATE
      `,
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      throw new Error(
        "Order not found"
      );
    }

    const order = orderResult.rows[0];

    // Prevent duplicate inventory deductions.
    if (order.payment_status === "paid") {
      await client.query("COMMIT");
      return false;
    }

    const itemsResult = await client.query(
      `
        SELECT
          oi.product_id,
          oi.variant_id,
          oi.quantity
        FROM order_items oi
        WHERE oi.order_id = $1
      `,
      [orderId]
    );

    for (const item of itemsResult.rows) {
      let inventoryResult;

      if (item.variant_id) {
        inventoryResult =
          await client.query(
            `
              SELECT
                id,
                quantity
              FROM inventory
              WHERE product_id = $1
                AND variant_id = $2
              FOR UPDATE
            `,
            [
              item.product_id,
              item.variant_id,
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
              FOR UPDATE
            `,
            [item.product_id]
          );
      }

      if (
        inventoryResult.rows.length === 0
      ) {
        throw new Error(
          "Inventory record not found"
        );
      }

      const inventory =
        inventoryResult.rows[0];

      if (
        Number(inventory.quantity) <
        Number(item.quantity)
      ) {
        throw new Error(
          "Insufficient inventory at payment time"
        );
      }

      await client.query(
        `
          UPDATE inventory
          SET
            quantity = quantity - $1,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $2
        `,
        [
          item.quantity,
          inventory.id,
        ]
      );
    }

    await client.query(
      `
        UPDATE orders
        SET
          payment_status = 'paid',
          status = 'processing'
        WHERE id = $1
      `,
      [orderId]
    );

    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  initializePayment,
  verifyPayment,
  markOrderAsPaid,
};