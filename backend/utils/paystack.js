const axios = require("axios");

const PAYSTACK_BASE_URL =
  "https://api.paystack.co";

async function initializeTransaction({
  email,
  amount,
  reference,
  callback_url,
}) {
  const response = await axios.post(
    `${PAYSTACK_BASE_URL}/transaction/initialize`,
    {
      email,
      amount: String(amount),
      reference,
      currency: "NGN",
      callback_url,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}

async function verifyTransaction(reference) {
  const response = await axios.get(
    `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(
      reference
    )}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    }
  );

  return response.data;
}

module.exports = {
  initializeTransaction,
  verifyTransaction,
};