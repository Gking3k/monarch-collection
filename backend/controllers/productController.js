const productModel =
  require("../models/productModel");

const {
  uploadProductImage,
} = require("../services/storageService");

async function getProducts(req, res) {
  try {
    const products =
      await productModel.getAllProducts();

    res.json(products);
  } catch (error) {
    console.error(
      "Get products error:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch products",
    });
  }
}

async function getProduct(req, res) {
  try {
    const product =
      await productModel.getProductById(
        req.params.id
      );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json(product);
  } catch (error) {
    console.error(
      "Get product error:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch product",
    });
  }
}

async function createProduct(req, res) {
  try {
    const {
      categoryId,
      name,
      description,
      price,
      brand,
      featured,
      variants,
    } = req.body;

    // ----------------------------------------
    // Validate basic product information
    // ----------------------------------------

    if (!name || price === undefined) {
      return res.status(400).json({
        message:
          "Name and price are required",
      });
    }

    const trimmedName =
      name.trim();

    if (!trimmedName) {
      return res.status(400).json({
        message:
          "Product name cannot be empty",
      });
    }

    // ----------------------------------------
    // Validate price
    // ----------------------------------------

    const numericPrice =
      Number(price);

    if (
      !Number.isFinite(
        numericPrice
      ) ||
      numericPrice < 0
    ) {
      return res.status(400).json({
        message:
          "Price must be a valid non-negative number",
      });
    }

    // ----------------------------------------
    // Parse variants
    // ----------------------------------------

    let parsedVariants = [];

    if (variants) {
      try {
        parsedVariants =
          typeof variants === "string"
            ? JSON.parse(variants)
            : variants;
      } catch (error) {
        return res.status(400).json({
          message:
            "Invalid variants data",
        });
      }
    }

    if (
      !Array.isArray(parsedVariants)
    ) {
      return res.status(400).json({
        message:
          "Variants must be an array",
      });
    }

    // ----------------------------------------
    // Upload product images to Supabase
    // ----------------------------------------

    const uploadedImages = [];

    for (const file of req.files || []) {
      const uploaded =
        await uploadProductImage(
          file
        );

      uploadedImages.push(
        uploaded
      );
    }

    /*
      Each uploaded image has this shape:

      {
        url: "...",
        path: "products/..."
      }

      We keep both because:
      - url is displayed to customers
      - path is needed to delete the file later
    */

    // ----------------------------------------
    // Create the product
    // ----------------------------------------

    const product =
      await productModel.createProduct({
        categoryId:
          categoryId || null,

        name: trimmedName,

        description:
          description?.trim() || "",

        price: numericPrice,

        brand:
          brand?.trim() ||
          "The Monarch Collection",

        featured:
          featured === true ||
          featured === "true",

        variants:
          parsedVariants,

        images:
          uploadedImages,
      });

    res.status(201).json({
      message:
        "Product created successfully",

      product,
    });
  } catch (error) {
    console.error(
      "Create product error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to create product",
    });
  }
}

async function updateProduct(req, res) {
  try {
    const {
      categoryId,
      name,
      description,
      price,
      brand,
      featured,
    } = req.body;

    // ----------------------------------------
    // Validate basic information
    // ----------------------------------------

    if (
      !name ||
      price === undefined
    ) {
      return res.status(400).json({
        message:
          "Name and price are required",
      });
    }

    const trimmedName =
      name.trim();

    if (!trimmedName) {
      return res.status(400).json({
        message:
          "Product name cannot be empty",
      });
    }

    // ----------------------------------------
    // Validate price
    // ----------------------------------------

    const numericPrice =
      Number(price);

    if (
      !Number.isFinite(
        numericPrice
      ) ||
      numericPrice < 0
    ) {
      return res.status(400).json({
        message:
          "Price must be a valid non-negative number",
      });
    }

    // ----------------------------------------
    // Update product
    // ----------------------------------------

    const product =
      await productModel.updateProduct(
        req.params.id,
        {
          categoryId:
            categoryId || null,

          name: trimmedName,

          description:
            description?.trim() || "",

          price: numericPrice,

          brand:
            brand?.trim() ||
            "The Monarch Collection",

          featured:
            featured === true ||
            featured === "true",
        }
      );

    if (!product) {
      return res.status(404).json({
        message:
          "Product not found",
      });
    }

    res.json({
      message:
        "Product updated successfully",

      product,
    });
  } catch (error) {
    console.error(
      "Update product error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to update product",
    });
  }
}

async function deleteProduct(req, res) {
  try {
    const product =
      await productModel.deleteProduct(
        req.params.id
      );

    if (!product) {
      return res.status(404).json({
        message:
          "Product not found",
      });
    }

    res.json({
      message:
        "Product deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete product error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to delete product",
    });
  }
}

async function updateInventory(
  req,
  res
) {
  try {
    const quantity =
      Number(
        req.body.quantity
      );

    if (
      !Number.isInteger(
        quantity
      ) ||
      quantity < 0
    ) {
      return res.status(400).json({
        message:
          "Quantity must be a non-negative integer",
      });
    }

    const inventory =
      await productModel.updateInventory(
        req.params.variantId,
        quantity
      );

    if (!inventory) {
      return res.status(404).json({
        message:
          "Inventory record not found",
      });
    }

    res.json({
      message:
        "Inventory updated successfully",

      inventory,
    });
  } catch (error) {
    console.error(
      "Update inventory error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to update inventory",
    });
  }
}

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateInventory,
};