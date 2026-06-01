// ============================================================
// middleware/errorMiddleware.js - Global Error Handler
// These middleware functions handle errors across the entire app.
// They are registered LAST in server.js after all routes.
// ============================================================

/**
 * notFound - Handles requests to undefined routes (404)
 *
 * If no route matches the request, this middleware creates
 * a 404 error and passes it to the errorHandler below.
 */
const notFound = (req, res, next) => {
  // Create a new Error with a descriptive message
  const error = new Error(`Route not found: ${req.originalUrl}`);

  // Set the response status to 404
  res.status(404);

  // Pass the error to the next error-handling middleware
  next(error);
};

/**
 * errorHandler - Global error handler for all errors
 *
 * Express recognizes this as an error handler because it has
 * 4 parameters: (err, req, res, next)
 *
 * Any error thrown with next(error) or throw new Error()
 * in controllers will be caught here.
 */
const errorHandler = (err, req, res, next) => {
  // Sometimes the status code is already set (e.g., 404 from notFound)
  // If status is 200 but there's an error, change it to 500
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // ─── Handle Specific Mongoose Errors ──────────────────

  // CastError: Invalid MongoDB ObjectId format
  // Example: /api/products/invalid-id
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Resource not found. Invalid ID format.";
  }

  // ValidationError: Mongoose schema validation failed
  // Example: required field missing, min/max violated
  if (err.name === "ValidationError") {
    statusCode = 400;
    // Extract all validation error messages and join them
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
  }

  // Duplicate key error (MongoDB error code 11000)
  // Example: trying to register with an email that already exists
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0]; // get the duplicate field name
    message = `${field} already exists. Please use a different ${field}.`;
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token. Please log in again.";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired. Please log in again.";
  }

  // ─── Send Error Response ───────────────────────────────
  res.status(statusCode).json({
    success: false,
    message: message,
    // Only show stack trace in development mode (not in production)
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

module.exports = { notFound, errorHandler };
