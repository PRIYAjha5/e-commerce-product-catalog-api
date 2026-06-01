// ============================================================
// utils/generateToken.js - JWT Token Generator Utility
// This utility function creates a signed JWT token for a user.
// The token is used for authentication in protected routes.
// ============================================================

const jwt = require("jsonwebtoken");

/**
 * generateToken - Creates a JWT token for a given user ID
 *
 * @param {string} userId - The MongoDB _id of the user
 * @returns {string} - A signed JWT token string
 *
 * How JWT works:
 * 1. jwt.sign() takes a payload (data), a secret key, and options
 * 2. It creates a token: header.payload.signature
 * 3. The signature is created using the secret key
 * 4. Only the server (with the secret) can verify the token
 */
const generateToken = (userId) => {
  return jwt.sign(
    // Payload: data stored inside the token (visible but not editable)
    { id: userId },

    // Secret key: used to sign and verify the token
    // Stored in .env file for security
    process.env.JWT_SECRET,

    // Options
    {
      expiresIn: process.env.JWT_EXPIRE || "7d", // token expires in 7 days
    }
  );
};

module.exports = generateToken;
