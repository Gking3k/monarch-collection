const path = require("path");

const supabase =
  require("../config/supabase");

const BUCKET =
  "monarch-products";

async function uploadProductImage(
  file
) {
  const extension =
    path
      .extname(file.originalname)
      .toLowerCase();

  const filename =
    `${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${extension}`;

  const filePath =
    `products/${filename}`;

  const {
    error,
  } =
    await supabase.storage
      .from(BUCKET)
      .upload(
        filePath,
        file.buffer,
        {
          contentType:
            file.mimetype,

          cacheControl:
            "31536000",

          upsert: false,
        }
      );

  if (error) {
    throw error;
  }

  const {
    data,
  } =
    supabase.storage
      .from(BUCKET)
      .getPublicUrl(
        filePath
      );

  return {
    path: filePath,
    url: data.publicUrl,
  };
}

async function deleteProductImage(
  filePath
) {
  if (!filePath) {
    return;
  }

  const {
    error,
  } =
    await supabase.storage
      .from(BUCKET)
      .remove([filePath]);

  if (error) {
    console.error(
      "Failed to delete storage file:",
      error
    );
  }
}

module.exports = {
  uploadProductImage,
  deleteProductImage,
};