const pool = require("../config/db");

async function getAllProducts() {
  const result = await pool.query(`
    SELECT
      p.id,
      p.name,
      p.description,
      p.price,
      p.brand,
      p.featured,
      p.created_at,
      p.updated_at,
      p.category_id,

      c.name AS category,

      (
        SELECT pi.image_url
        FROM product_images pi
        WHERE pi.product_id = p.id
        ORDER BY
          pi.is_primary DESC,
          pi.id ASC
        LIMIT 1
      ) AS image_url,

      COALESCE(
        (
          SELECT SUM(i.quantity)
          FROM inventory i
          WHERE i.product_id = p.id
        ),
        0
      ) AS total_stock,

      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id',
              pv.id,

              'variant_name',
              pv.variant_name,

              'variant_value',
              pv.variant_value,

              'quantity',
              COALESCE(i.quantity, 0)
            )
            ORDER BY pv.id
          )
          FROM product_variants pv
          LEFT JOIN inventory i
            ON i.variant_id = pv.id
          WHERE pv.product_id = p.id
        ),
        '[]'::json
      ) AS variants,

      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id',
              pi.id,

              'image_url',
              pi.image_url,

              'storage_path',
              pi.storage_path,

              'is_primary',
              pi.is_primary
            )
            ORDER BY
              pi.is_primary DESC,
              pi.id ASC
          )
          FROM product_images pi
          WHERE pi.product_id = p.id
        ),
        '[]'::json
      ) AS images

    FROM products p

    LEFT JOIN categories c
      ON p.category_id = c.id

    ORDER BY
      p.created_at DESC
  `);

  return result.rows;
}

async function getProductById(id) {
  const productResult = await pool.query(
    `
      SELECT
        p.id,
        p.name,
        p.description,
        p.price,
        p.brand,
        p.featured,
        p.created_at,
        p.updated_at,
        c.name AS category,
        p.category_id
      FROM products p
      LEFT JOIN categories c
        ON p.category_id = c.id
      WHERE p.id = $1
    `,
    [id]
  );

  const product = productResult.rows[0];

  if (!product) {
    return null;
  }

  const imagesResult = await pool.query(
    `
      SELECT
        id,
        image_url,
        is_primary
      FROM product_images
      WHERE product_id = $1
      ORDER BY is_primary DESC, id ASC
    `,
    [id]
  );

  const variantsResult = await pool.query(
    `
      SELECT
        pv.id,
        pv.variant_name,
        pv.variant_value,
        COALESCE(i.quantity, 0) AS quantity
      FROM product_variants pv
      LEFT JOIN inventory i
        ON i.variant_id = pv.id
      WHERE pv.product_id = $1
      ORDER BY pv.id ASC
    `,
    [id]
  );

  return {
    ...product,
    images: imagesResult.rows,
    variants: variantsResult.rows,
  };
}

async function createProduct({
  categoryId,
  name,
  description,
  price,
  brand,
  featured,
  variants = [],
  images = [],
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const productResult = await client.query(
      `
        INSERT INTO products (
          category_id,
          name,
          description,
          price,
          brand,
          featured
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `,
      [
        categoryId || null,
        name,
        description || null,
        price,
        brand || null,
        Boolean(featured),
      ]
    );

    const product = productResult.rows[0];

    for (let index = 0; index < variants.length; index++) {
      const variant = variants[index];

      const variantResult = await client.query(
        `
          INSERT INTO product_variants (
            product_id,
            variant_name,
            variant_value
          )
          VALUES ($1, $2, $3)
          RETURNING id
        `,
        [
          product.id,
          variant.name,
          variant.value,
        ]
      );

      await client.query(
        `
          INSERT INTO inventory (
            product_id,
            variant_id,
            quantity
          )
          VALUES ($1, $2, $3)
        `,
        [
          product.id,
          variantResult.rows[0].id,
          Number(variant.quantity) || 0,
        ]
      );
    }

    for (let index = 0; index < images.length; index++) {
      await client.query(
        `
          INSERT INTO product_images (
            product_id,
            image_url,
            storage_path,
            is_primary
          )
          VALUES ($1, $2, $3, $4)
        `,
        [
          product.id,
          images[index].url,
          images[index].path,
          index === 0,
        ]
      );
    }

    await client.query("COMMIT");

    return getProductById(product.id);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function updateProduct(
  id,
  {
    categoryId,
    name,
    description,
    price,
    brand,
    featured,
  }
) {
  const result = await pool.query(
    `
      UPDATE products
      SET
        category_id = $1,
        name = $2,
        description = $3,
        price = $4,
        brand = $5,
        featured = $6,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING *
    `,
    [
      categoryId || null,
      name,
      description || null,
      price,
      brand || null,
      Boolean(featured),
      id,
    ]
  );

  return result.rows[0];
}

async function deleteProduct(id) {
  const result = await pool.query(
    `
      DELETE FROM products
      WHERE id = $1
      RETURNING *
    `,
    [id]
  );

  return result.rows[0];
}

async function addProductImages(
  productId,
  images
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check whether this product already has a
    // primary image.
    const existingImageResult =
      await client.query(
        `
          SELECT COUNT(*)::INTEGER AS count
          FROM product_images
          WHERE product_id = $1
            AND is_primary = TRUE
        `,
        [productId]
      );

    const hasPrimaryImage =
      existingImageResult.rows[0].count > 0;

    for (
      let index = 0;
      index < images.length;
      index++
    ) {
      const shouldBePrimary =
        !hasPrimaryImage &&
        index === 0;

      await client.query(
        `
          INSERT INTO product_images (
            product_id,
            image_url,
            storage_path,
            is_primary
          )
          VALUES ($1, $2, $3, $4)
        `,
        [
          productId,
          images[index].url,
          images[index].path,
          shouldBePrimary,
        ]
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function deleteProductImage(
  imageId
) {
  const result = await pool.query(
    `
      DELETE FROM product_images
      WHERE id = $1
      RETURNING *
    `,
    [imageId]
  );

  return result.rows[0];
}

async function setPrimaryProductImage(
  imageId
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const imageResult =
      await client.query(
        `
          SELECT
            id,
            product_id
          FROM product_images
          WHERE id = $1
        `,
        [imageId]
      );

    if (
      imageResult.rows.length === 0
    ) {
      throw new Error(
        "Product image not found"
      );
    }

    const image =
      imageResult.rows[0];

    // Remove primary status from all images
    // belonging to this product.
    await client.query(
      `
        UPDATE product_images
        SET is_primary = FALSE
        WHERE product_id = $1
      `,
      [image.product_id]
    );

    // Make the selected image primary.
    const result =
      await client.query(
        `
          UPDATE product_images
          SET is_primary = TRUE
          WHERE id = $1
          RETURNING *
        `,
        [imageId]
      );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function updateInventory(
  variantId,
  quantity
) {
  const result = await pool.query(
    `
      UPDATE inventory
      SET
        quantity = $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE variant_id = $2
      RETURNING *
    `,
    [quantity, variantId]
  );

  return result.rows[0];
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateInventory,
  addProductImages,
  deleteProductImage,
  setPrimaryProductImage,
};