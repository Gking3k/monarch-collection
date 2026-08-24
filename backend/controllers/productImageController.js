const {
  uploadProductImage,
  deleteProductImage: deleteStorageImage,
} = require("../services/storageService");

const productModel =
  require("../models/productModel");

async function addImages(req, res) {
  try {
    const productId = req.params.productId;

    const files = req.files || [];

    if (files.length === 0) {
      return res.status(400).json({
        message: "Please select at least one image",
      });
    }

    // Make sure the product exists before
    // uploading anything to Supabase.
    const product =
      await productModel.getProductById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Upload each image to Supabase Storage.
    const uploadedImages = [];

    for (const file of files) {
      const uploaded =
        await uploadProductImage(file);

      uploadedImages.push(uploaded);
    }

    // Save the Supabase URL and storage path
    // in PostgreSQL.
    await productModel.addProductImages(
      productId,
      uploadedImages
    );

    const updatedProduct =
      await productModel.getProductById(
        productId
      );

    res.status(201).json({
      message:
        "Product images added successfully",

      images: updatedProduct.images,
    });
  } catch (error) {
    console.error(
      "Add product images error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to add product images",
    });
  }
}

async function deleteImage(req, res) {
  try {
    const imageId = req.params.imageId;

    // Get the image record first so we know
    // which Supabase Storage file to delete.
    const image =
      await getImageById(imageId);

    if (!image) {
      return res.status(404).json({
        message:
          "Product image not found",
      });
    }

    // Delete the database record first.
    const deletedImage =
      await productModel.deleteProductImage(
        imageId
      );

    if (!deletedImage) {
      return res.status(404).json({
        message:
          "Product image not found",
      });
    }

    // Delete the actual file from Supabase
    // Storage using the saved storage path.
    await deleteStorageImage(
      deletedImage.storage_path
    );

    // If the deleted image was the primary
    // image, make another image primary.
    if (deletedImage.is_primary) {
      await makeFirstImagePrimary(
        deletedImage.product_id
      );
    }

    res.json({
      message:
        "Product image deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete product image error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to delete product image",
    });
  }
}

async function setPrimaryImage(req, res) {
  try {
    const imageId = req.params.imageId;

    const image =
      await getImageById(imageId);

    if (!image) {
      return res.status(404).json({
        message:
          "Product image not found",
      });
    }

    const updatedImage =
      await productModel.setPrimaryProductImage(
        imageId
      );

    res.json({
      message:
        "Primary image updated successfully",

      image: updatedImage,
    });
  } catch (error) {
    console.error(
      "Set primary image error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to set primary image",
    });
  }
}

async function getImageById(imageId) {
  const pool =
    require("../config/db");

  const result = await pool.query(
    `
      SELECT
        id,
        product_id,
        image_url,
        storage_path,
        is_primary
      FROM product_images
      WHERE id = $1
    `,
    [imageId]
  );

  return result.rows[0];
}

async function makeFirstImagePrimary(
  productId
) {
  const pool =
    require("../config/db");

  const result = await pool.query(
    `
      SELECT id
      FROM product_images
      WHERE product_id = $1
      ORDER BY id ASC
      LIMIT 1
    `,
    [productId]
  );

  // There are no remaining images.
  if (result.rows.length === 0) {
    return;
  }

  await productModel.setPrimaryProductImage(
    result.rows[0].id
  );
}

module.exports = {
  addImages,
  deleteImage,
  setPrimaryImage,
};