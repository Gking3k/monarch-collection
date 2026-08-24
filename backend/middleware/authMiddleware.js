const jwt =
  require("jsonwebtoken");

function authenticateToken(
  req,
  res,
  next
) {
  const authHeader =
    req.headers.authorization;

  if (
    !authHeader ||
    !authHeader.startsWith(
      "Bearer "
    )
  ) {
    return res.status(401).json({
      message:
        "Authentication required",
    });
  }

  const token =
    authHeader.slice(7).trim();

  if (!token) {
    return res.status(401).json({
      message:
        "Authentication required",
    });
  }

  try {
    const decoded =
      jwt.verify(
        token,
        process.env.JWT_SECRET,
        {
          algorithms: ["HS256"],
        }
      );

    if (
      !decoded ||
      !decoded.id ||
      !decoded.role
    ) {
      return res.status(401).json({
        message:
          "Invalid authentication token",
      });
    }

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message:
        "Invalid or expired token",
    });
  }
}

function requireAdmin(
  req,
  res,
  next
) {
  if (!req.user) {
    return res.status(401).json({
      message:
        "Authentication required",
    });
  }

  if (
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      message:
        "Admin access required",
    });
  }

  next();
}

module.exports = {
  authenticateToken,
  requireAdmin,
};