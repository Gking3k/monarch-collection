const multer = require("multer");
const path = require("path");

const storage =
  multer.memoryStorage();

const fileFilter = (
  req,
  file,
  cb
) => {
  const allowedTypes = {
    "image/jpeg": [
      ".jpg",
      ".jpeg",
    ],

    "image/png": [
      ".png",
    ],

    "image/webp": [
      ".webp",
    ],

    "image/gif": [
      ".gif",
    ],
  };

  const allowedExtensions =
    allowedTypes[file.mimetype];

  const extension =
    path
      .extname(
        file.originalname
      )
      .toLowerCase();

  if (
    allowedExtensions &&
    allowedExtensions.includes(
      extension
    )
  ) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid image file type"
      )
    );
  }
};

const upload = multer({
  storage,

  fileFilter,

  limits: {
    fileSize:
      5 * 1024 * 1024,
  },
});

module.exports = upload;