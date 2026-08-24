const crypto = require("crypto");

const paymentModel = require("../models/paymentModel");
const {
  verifyTransaction,
} = require("../utils/paystack");

const {
  markOrderAsPaid,
} = require("./paymentController");

const {
  sendOrderConfirmationEmail,
} = require("../services/orderEmailService");

async function handlePaystackWebhook(req, res) {
  const signature =
    req.headers["x-paystack-signature"];

  const secret =
    process.env.PAYSTACK_SECRET_KEY;

  if (!signature || !secret) {
    return res.sendStatus(401);
  }

  const hash = crypto
    .createHmac("sha512", secret)
    .update(req.body)
    .digest("hex");

  if (
    !crypto.timingSafeEqual(
      Buffer.from(hash),
      Buffer.from(signature)
    )
  ) {
    return res.sendStatus(401);
  }

  let event;

  try {
    event = JSON.parse(req.body.toString("utf8"));
  } catch (error) {
    console.error(
      "Invalid webhook JSON:",
      error
    );

    return res.sendStatus(400);
  }

  // We only need successful payments here.
  if (event.event !== "charge.success") {
    return res.sendStatus(200);
  }

  const transaction = event.data;

  if (
    !transaction ||
    !transaction.reference ||
    transaction.status !== "success"
  ) {
    return res.sendStatus(200);
  }

  try {
    const payment =
      await paymentModel.getPaymentByReference(
        transaction.reference
      );

    // Ignore transactions that don't belong
    // to an order in our system.
    if (!payment) {
      console.warn(
        "Unknown Paystack reference:",
        transaction.reference
      );

      return res.sendStatus(200);
    }

    const expectedAmount =
      Math.round(
        Number(payment.amount) * 100
      );

    // Never trust the webhook amount blindly.
    if (
      Number(transaction.amount) !==
      expectedAmount
    ) {
      console.error(
        "Webhook amount mismatch:",
        transaction.reference
      );

      await paymentModel.updatePaymentStatus(
        transaction.reference,
        "amount_mismatch"
      );

      return res.sendStatus(200);
    }

    // Verify independently with Paystack's API.
    const verification =
      await verifyTransaction(
        transaction.reference
      );

    if (
      !verification.status ||
      verification.data.status !== "success" ||
      Number(verification.data.amount) !==
        expectedAmount
    ) {
      console.error(
        "Webhook transaction verification failed:",
        transaction.reference
      );

      return res.sendStatus(200);
    }

    // markOrderAsPaid() is idempotent.
    await markOrderAsPaid(
      payment.order_id
    );

    await sendOrderConfirmationEmail(
      payment.order_id
    );

    await paymentModel.updatePaymentStatus(
      transaction.reference,
      "success"
    );

    console.log(
      `Payment confirmed for order #${payment.order_id}`
    );

    return res.sendStatus(200);
  } catch (error) {
    console.error(
      "Webhook processing error:",
      error
    );

    /*
      We intentionally return a non-200 response when
      our own processing fails.

      Paystack can retry the webhook.
    */
    return res.sendStatus(500);
  }
}

module.exports = {
  handlePaystackWebhook,
};