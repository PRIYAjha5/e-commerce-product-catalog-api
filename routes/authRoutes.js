// ============================================================
// routes/authRoutes.js - Authentication Routes
// Defines the URL endpoints for authentication operations.
// Routes are kept thin - all logic is in the controller.
// ============================================================

const express = require("express");
const router = express.Router();

// Import controller functions
const {
  registerUser,
  loginUser,
  getUserProfile,
} = require("../controllers/authController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const {
  validateRegister,
  validateLogin,
} = require("../middleware/validateMiddleware");

// ─── Auth Routes ──────────────────────────────────────────

// POST /api/auth/register
// Public route - anyone can register
// validateRegister runs first to validate input, then registerUser handles it
router.post("/register", validateRegister, registerUser);

// POST /api/auth/login
// Public route - anyone can login
// validateLogin runs first to validate input, then loginUser handles it
router.post("/login", validateLogin, loginUser);

// GET /api/auth/profile
// Private route - requires valid JWT token
// protect middleware verifies the token before getUserProfile runs
router.get("/profile", protect, getUserProfile);

module.exports = router;
