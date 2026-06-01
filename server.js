// ============================================================
// server.js - Entry point of the application
// This file sets up Express, connects to MongoDB, and starts
// the HTTP server.
// ============================================================

// Load environment variables from .env file FIRST
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

// Import database connection function
const connectDB = require("./config/db");

// Import route files
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");

// Import global error handler middleware
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

// ─── Initialize Express App ───────────────────────────────
const app = express();

// ─── Connect to MongoDB ───────────────────────────────────
connectDB();

// ─── Built-in Middleware ──────────────────────────────────

// Parse incoming JSON request bodies
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ─── Third-party Middleware ───────────────────────────────

// Enable Cross-Origin Resource Sharing (allows frontend to call this API)
app.use(cors());

// HTTP request logger - logs method, URL, status, response time
// "dev" format: colored output for development
app.use(morgan("dev"));

// ─── API Routes ───────────────────────────────────────────

// Authentication routes: /api/auth/register, /api/auth/login, etc.
app.use("/api/auth", authRoutes);

// Product routes: /api/products
app.use("/api/products", productRoutes);

// ─── Root Route (Health Check) ────────────────────────────
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "E-commerce Product Catalog API is running!",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      products: "/api/products",
    },
  });
});

// ─── Error Handling Middleware ────────────────────────────
// Must be placed AFTER all routes

// Handle 404 - Route not found
app.use(notFound);

// Global error handler - catches all errors thrown in controllers
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
  console.log(`🔗 Health Check: http://localhost:${PORT}/\n`);
});
