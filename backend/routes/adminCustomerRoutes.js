const express = require("express");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const {
  getCustomers,
} = require("../controllers/adminCustomerController");

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  requireAdmin,
  getCustomers
);

module.exports = router;