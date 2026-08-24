const express = require("express");

const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateInventory,
} = require("../controllers/productController");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const upload =
  require("../middleware/uploadMiddleware");

const router = express.Router();

// Public
router.get("/", getProducts);

router.get("/:id", getProduct);

// Admin
router.post(
  "/",
  authenticateToken,
  requireAdmin,
  upload.array("images", 8),
  createProduct
);

router.put(
  "/:id",
  authenticateToken,
  requireAdmin,
  updateProduct
);

router.delete(
  "/:id",
  authenticateToken,
  requireAdmin,
  deleteProduct
);

router.patch(
  "/inventory/:variantId",
  authenticateToken,
  requireAdmin,
  updateInventory
);

module.exports = router;