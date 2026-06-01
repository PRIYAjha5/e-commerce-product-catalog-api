// ============================================================
// controllers/authController.js - Authentication Controller
// Contains all the logic for user registration, login,
// and fetching the current user's profile.
// ============================================================

const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// ─── @desc    Register a new user
// ─── @route   POST /api/auth/register
// ─── @access  Public (no token required)
const registerUser = async (req, res, next) => {
  try {
    // Destructure the required fields from the request body
    const { name, email, password, role } = req.body;

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      // 400 Bad Request - email already taken
      return res.status(400).json({
        success: false,
        message: "User with this email already exists.",
      });
    }

    // Create a new user document in the database
    // Password hashing happens automatically in the User model's pre-save hook
    const user = await User.create({
      name,
      email,
      password,
      role: role || "user", // default to "user" if not provided
    });

    // Generate a JWT token for the newly registered user
    const token = generateToken(user._id);

    // 201 Created - user successfully registered
    res.status(201).json({
      success: true,
      message: "User registered successfully.",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        token: token, // send token so user is immediately logged in
      },
    });
  } catch (error) {
    // Pass error to global error handler in errorMiddleware.js
    next(error);
  }
};

// ─── @desc    Login user and get token
// ─── @route   POST /api/auth/login
// ─── @access  Public (no token required)
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    // We use .select("+password") because password has select:false in schema
    // This explicitly includes the password field for this query only
    const user = await User.findOne({ email }).select("+password");

    // If no user found with that email
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Compare the entered password with the hashed password in the database
    // matchPassword() is a custom method defined in the User model
    const isPasswordMatch = await user.matchPassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate JWT token for the authenticated user
    const token = generateToken(user._id);

    // 200 OK - login successful
    res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get current logged-in user's profile
// ─── @route   GET /api/auth/profile
// ─── @access  Private (requires valid JWT token)
const getUserProfile = async (req, res, next) => {
  try {
    // req.user is set by the protect middleware in authMiddleware.js
    // It already contains the user data (without password)
    const user = req.user;

    // 200 OK - return user profile
    res.status(200).json({
      success: true,
      message: "User profile fetched successfully.",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
};
