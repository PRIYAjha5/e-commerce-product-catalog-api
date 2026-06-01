// ============================================================
// middleware/authMiddleware.js - JWT Authentication Middleware
// This middleware protects routes by verifying the JWT token.
// It runs BEFORE the controller function on protected routes.
// ============================================================

const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * protect - Middleware to protect private routes
 *
 * How it works:
 * 1. Checks if Authorization header exists with "Bearer <token>"
 * 2. Extracts the token from the header
 * 3. Verifies the token using the JWT secret
 * 4. Finds the user from the decoded token's ID
 * 5. Attaches the user to req.user for use in controllers
 * 6. Calls next() to proceed to the controller
 */
const protect = async (req, res, next) => {
  let token;

  // Check if Authorization header exists and starts with "Bearer"
  // Example header: "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Extract token from header (remove "Bearer " prefix)
      // "Bearer eyJhbGci..." → "eyJhbGci..."
      token = req.headers.authorization.split(" ")[1];

      // Verify the token using the secret key
      // If token is invalid or expired, this throws an error
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user by ID stored in the token payload
      // .select("-password") excludes the password field from the result
      req.user = await User.findById(decoded.id).select("-password");

      // If user not found (e.g., deleted after token was issued)
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found. Authorization denied.",
        });
      }

      // Proceed to the next middleware or controller
      next();
    } catch (error) {
      // Token verification failed (expired, tampered, etc.)
      console.error("Token verification failed:", error.message);
      return res.status(401).json({
        success: false,
        message: "Not authorized. Token is invalid or expired.",
      });
    }
  }

  // If no token was found in the header
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. No token provided.",
    });
  }
};

/**
 * adminOnly - Middleware to restrict access to admin users only
 * Must be used AFTER the protect middleware
 *
 * Usage: router.delete("/route", protect, adminOnly, controller)
 */
const adminOnly = (req, res, next) => {
  // req.user is set by the protect middleware above
  if (req.user && req.user.role === "admin") {
    next(); // user is admin, allow access
  } else {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required.",
    });
  }
};

module.exports = { protect, adminOnly };
