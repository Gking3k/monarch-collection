const express = require("express");

const {
  handlePaystackWebhook,
} = require("../controllers/webhookController");

const router = express.Router();

router.post(
  "/",
  handlePaystackWebhook
);

module.exports = router;