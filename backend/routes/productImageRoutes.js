const express = require("express");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const upload =
  require("../middleware/uploadMiddleware");

const {
  addImages,
  deleteImage,
  setPrimaryImage,
} = require("../controllers/productImageController");

const router = express.Router();

/*
  Add images to an existing product.
*/
router.post(
  "/:productId/images",
  authenticateToken,
  requireAdmin,
  upload.array("images", 8),
  addImages
);

/*
  Delete an existing product image.
*/
router.delete(
  "/images/:imageId",
  authenticateToken,
  requireAdmin,
  deleteImage
);

/*
  Make an image the primary image.
*/
router.patch(
  "/images/:imageId/primary",
  authenticateToken,
  requireAdmin,
  setPrimaryImage
);

module.exports = router;