const express = require("express");

const {
  getSettings,
  updateSettings,
} = require("../controllers/settingsController");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public
router.get("/", getSettings);

// Admin
router.put(
  "/",
  authenticateToken,
  requireAdmin,
  updateSettings
);

module.exports = router;