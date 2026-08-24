const express = require("express");

const {
  createOrder,
  getOrderDetails,
} = require("../controllers/orderController");

const {
  authenticateToken,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/",
  createOrder
);

router.post(
  "/account",
  authenticateToken,
  createOrder
);

router.get(
  "/:id",
  authenticateToken,
  getOrderDetails
);

module.exports = router;