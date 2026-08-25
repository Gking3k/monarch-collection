const express = require("express");

const {
  register,
  login,
  setupAdmin,
} = require("../controllers/authController");

const {
  loginLimiter,
} = require("../middleware/rateLimiters");

const router = express.Router();

router.post(
  "/register",
  register
);

router.post(
  "/login",
  loginLimiter,
  login
);

router.post(
  "/setup-admin",
  setupAdmin
);

module.exports = router;