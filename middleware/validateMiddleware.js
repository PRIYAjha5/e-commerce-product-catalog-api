// ============================================================
// middleware/validateMiddleware.js - Request Validation Rules
// Uses express-validator to validate incoming request data.
// Each exported array is a set of validation rules for a route.
// ============================================================

const { body, validationResult } = require("express-validator");

// ─── Validation Result Handler ────────────────────────────
/**
 * handleValidationErrors - Checks if validation failed and sends errors
 *
 * This is always the LAST item in a validation middleware array.
 * If there are validation errors, it returns a 400 response.
 * If no errors, it calls next() to proceed to the controller.
 */
const handleValidationErrors = (req, res, next) => {
  // validationResult() collects all errors from the validators above it
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Format errors into a clean array of messages
    const errorMessages = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed. Please check your input.",
      errors: errorMessages,
    });
  }

  // No validation errors, proceed to controller
  next();
};

// ─── Auth Validation Rules ────────────────────────────────

/**
 * validateRegister - Validates user registration input
 * Used in: POST /api/auth/register
 */
const validateRegister = [
  // Name validation
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  // Email validation
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(), // converts to lowercase, removes dots in gmail

  // Password validation
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long")
    .matches(/\d/)
    .withMessage("Password must contain at least one number"),

  // Run the validation result handler
  handleValidationErrors,
];

/**
 * validateLogin - Validates user login input
 * Used in: POST /api/auth/login
 */
const validateLogin = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email address"),

  body("password").notEmpty().withMessage("Password is required"),

  handleValidationErrors,
];

// ─── Product Validation Rules ─────────────────────────────

/**
 * validateProduct - Validates product creation/update input
 * Used in: POST /api/products, PUT /api/products/:id
 */
const validateProduct = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Product title is required")
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be between 3 and 100 characters"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Product description is required")
    .isLength({ min: 10, max: 1000 })
    .withMessage("Description must be between 10 and 1000 characters"),

  body("category")
    .trim()
    .notEmpty()
    .withMessage("Product category is required"),

  body("price")
    .notEmpty()
    .withMessage("Price is required")
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),

  body("stock")
    .optional() // stock is optional (defaults to 0)
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer"),

  body("imageUrl")
    .optional()
    .isURL()
    .withMessage("Image URL must be a valid URL"),

  handleValidationErrors,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateProduct,
  handleValidationErrors,
};
