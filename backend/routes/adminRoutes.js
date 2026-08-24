const express = require("express");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const {
  getDashboardStats,
} = require("../controllers/adminController");

const router = express.Router();

router.get(
  "/stats",
  authenticateToken,
  requireAdmin,
  getDashboardStats
);

module.exports = router;