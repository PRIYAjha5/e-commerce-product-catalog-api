// ============================================================
// models/User.js - User Mongoose Schema & Model
// Defines the structure of a User document in MongoDB.
// Also handles password hashing before saving.
// ============================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ─── User Schema Definition ───────────────────────────────
const userSchema = new mongoose.Schema(
  {
    // User's full name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true, // removes leading/trailing whitespace
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    // User's email address (must be unique)
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // no two users can have the same email
      lowercase: true, // store email in lowercase
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email address",
      ],
    },

    // User's password (will be hashed before saving)
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      // select: false means password won't be returned in queries by default
      select: false,
    },

    // User role - either "user" or "admin"
    role: {
      type: String,
      enum: ["user", "admin"], // only these two values are allowed
      default: "user", // new users are regular users by default
    },
  },
  {
    // timestamps: true automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// ─── Pre-save Middleware (Password Hashing) ───────────────
// This runs BEFORE a user document is saved to the database
// It hashes the plain text password using bcrypt
userSchema.pre("save", async function (next) {
  // Only hash the password if it has been modified (or is new)
  // This prevents re-hashing an already hashed password on profile updates
  if (!this.isModified("password")) {
    return next();
  }

  // Generate a salt (random data added to password before hashing)
  // 10 is the number of rounds - higher = more secure but slower
  const salt = await bcrypt.genSalt(10);

  // Hash the password with the salt
  this.password = await bcrypt.hash(this.password, salt);

  next(); // continue to save
});

// ─── Instance Method: Compare Password ───────────────────
// This method is available on every User document
// Used during login to compare entered password with stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  // bcrypt.compare() returns true if passwords match, false otherwise
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create and export the User model
// mongoose.model("User", userSchema) creates a "users" collection in MongoDB
const User = mongoose.model("User", userSchema);

module.exports = User;
