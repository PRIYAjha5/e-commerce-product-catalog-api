// ============================================================
// routes/productRoutes.js - Product Routes
// Defines the URL endpoints for product CRUD operations.
// Some routes are public, some require authentication.
// ============================================================

const express = require("express");
const router = express.Router();

// Import controller functions
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const { validateProduct } = require("../middleware/validateMiddleware");

// ─── Product Routes ───────────────────────────────────────

// GET  /api/products        → Get all products (public, supports search/filter/sort/pagination)
// POST /api/products        → Create a product (private, requires login)
router
  .route("/")
  .get(getAllProducts)                          // Public
  .post(protect, validateProduct, createProduct); // Private

// GET    /api/products/:id  → Get single product (public)
// PUT    /api/products/:id  → Update product (private, must be creator)
// DELETE /api/products/:id  → Delete product (private, must be creator)
router
  .route("/:id")
  .get(getProductById)                           // Public
  .put(protect, validateProduct, updateProduct)  // Private
  .delete(protect, deleteProduct);               // Private

module.exports = router;
