function notFound(
  req,
  res
) {
  res.status(404).json({
    message:
      "The requested resource was not found",
  });
}

function errorHandler(
  error,
  req,
  res,
  next
) {
  console.error(
    `${req.method} ${req.originalUrl}`,
    error
  );

  const statusCode =
    res.statusCode >= 400
      ? res.statusCode
      : 500;

  res.status(statusCode).json({
    message:
      statusCode === 500
        ? "An unexpected server error occurred"
        : error.message,
  });
}

module.exports = {
  notFound,
  errorHandler,
};