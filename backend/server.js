const express = require("express");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const cors = require("cors");
const path = require("path");

require("dotenv").config();

// ----------------------------------------
// Environment validation
// ----------------------------------------

if (!process.env.JWT_SECRET) {
  throw new Error(
    "JWT_SECRET is not configured in .env"
  );
}

if (!process.env.PAYSTACK_SECRET_KEY) {
  throw new Error(
    "PAYSTACK_SECRET_KEY is not configured in .env"
  );
}

if (
  !process.env.FRONTEND_URL
) {
  console.warn(
    "FRONTEND_URL is not configured."
  );
}

if (
  !process.env.SMTP_USER ||
  !process.env.SMTP_PASS
) {
  console.warn(
    "SMTP credentials are not configured."
  );
}

// ----------------------------------------
// Database
// ----------------------------------------

const pool = require("./config/db");

// ----------------------------------------
// Routes
// ----------------------------------------

const productRoutes =
  require("./routes/productRoutes");

const productImageRoutes =
  require("./routes/productImageRoutes");

const authRoutes =
  require("./routes/authRoutes");

const userRoutes =
  require("./routes/userRoutes");

const orderRoutes =
  require("./routes/orderRoutes");

const paymentRoutes =
  require("./routes/paymentRoutes");

const webhookRoutes =
  require("./routes/webhookRoutes");

const categoryRoutes =
  require("./routes/categoryRoutes");

const adminRoutes =
  require("./routes/adminRoutes");

const adminOrderRoutes =
  require("./routes/adminOrderRoutes");

const adminCustomerRoutes =
  require("./routes/adminCustomerRoutes");

const settingsRoutes =
  require("./routes/settingsRoutes");

// ----------------------------------------
// Email
// ----------------------------------------

const {
  verifyEmailConnection,
} = require("./utils/email");

// ----------------------------------------
// Error handling
// ----------------------------------------

const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");

// ----------------------------------------
// App
// ----------------------------------------

const app = express();

const PORT =
  process.env.PORT || 5000;

// ----------------------------------------
// CORS
// ----------------------------------------

const allowedOrigins = [
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      /*
        Requests from Postman, Paystack,
        server-to-server tools, etc. may
        not contain an Origin header.
      */
      if (!origin) {
        return callback(null, true);
      }

      if (
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }

      return callback(
        new Error(
          "CORS origin not allowed"
        )
      );
    },

    methods: [
      "GET",
      "HEAD",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Paystack-Signature",
    ],
  })
);

// ----------------------------------------
// Security headers
// ----------------------------------------

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// ----------------------------------------
// Development/local uploaded images
//
// Keep this temporarily while existing
// local images are being migrated to
// Supabase Storage.
// ----------------------------------------

app.use(
  "/uploads",
  express.static(
    path.join(
      __dirname,
      "uploads"
    )
  )
);

// ----------------------------------------
// Paystack webhook
//
// IMPORTANT:
// This MUST remain before express.json()
// because webhook signature verification
// requires the raw request body.
// ----------------------------------------

app.use(
  "/api/payments/webhook",
  express.raw({
    type: "application/json",
  }),
  webhookRoutes
);

// ----------------------------------------
// Normal request body parsing
// ----------------------------------------

app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// ----------------------------------------
// General API rate limiting
// ----------------------------------------

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 300,

  standardHeaders: "draft-8",

  legacyHeaders: false,

  message: {
    message:
      "Too many requests. Please try again later.",
  },
});

app.use(
  "/api",
  apiLimiter
);

// ----------------------------------------
// API routes
// ----------------------------------------

app.use(
  "/api/products",
  productRoutes
);

app.use(
  "/api/products",
  productImageRoutes
);

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/users",
  userRoutes
);

app.use(
  "/api/orders",
  orderRoutes
);

app.use(
  "/api/payments",
  paymentRoutes
);

app.use(
  "/api/categories",
  categoryRoutes
);

app.use(
  "/api/admin",
  adminRoutes
);

app.use(
  "/api/admin/orders",
  adminOrderRoutes
);

app.use(
  "/api/admin/customers",
  adminCustomerRoutes
);

app.use(
  "/api/settings",
  settingsRoutes
);

// ----------------------------------------
// Home route
// ----------------------------------------

app.get("/", (req, res) => {
  res.json({
    message:
      "Welcome to The Monarch Collection API",
  });
});

// ----------------------------------------
// Health check
// ----------------------------------------

app.get(
  "/health",
  (req, res) => {
    res.json({
      status: "ok",
      service:
        "The Monarch Collection API",
    });
  }
);

// ----------------------------------------
// Database test
// ----------------------------------------

app.get(
  "/api/test-db",
  async (req, res) => {
    try {
      const result =
        await pool.query(
          "SELECT NOW()"
        );

      res.json({
        message:
          "Database connected successfully",
        time:
          result.rows[0].now,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message:
          "Database connection failed",
      });
    }
  }
);

// ----------------------------------------
// 404 handler
// ----------------------------------------

app.use(notFound);

// ----------------------------------------
// Global error handler
// ----------------------------------------

app.use(errorHandler);

// ----------------------------------------
// Start server
// ----------------------------------------

app.listen(
  PORT,
  "0.0.0.0",
  async () => {
    console.log(
      `Server running on port ${PORT}`
    );

    try {
      await verifyEmailConnection();
    } catch (error) {
      console.error(
        "Email server verification failed:",
        error.message
      );
    }
  }
);