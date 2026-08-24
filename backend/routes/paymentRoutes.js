const express = require("express");

const {
  initializePayment,
  verifyPayment,
} = require("../controllers/paymentController");

const {
  paymentLimiter,
} = require("../middleware/rateLimiters");

const router = express.Router();

router.post(
  "/initialize",
  paymentLimiter,
  initializePayment
);

router.get(
  "/verify/:reference",
  paymentLimiter,
  verifyPayment
);

module.exports = router;