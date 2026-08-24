const express = require("express");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const {
  getOrders,
  updateOrderStatus,
} = require("../controllers/adminOrderController");

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  requireAdmin,
  getOrders
);

router.patch(
  "/:id/status",
  authenticateToken,
  requireAdmin,
  updateOrderStatus
);

module.exports = router;