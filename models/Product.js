// ============================================================
// models/Product.js - Product Mongoose Schema & Model
// Defines the structure of a Product document in MongoDB.
// Each product is linked to the user who created it.
// ============================================================

const mongoose = require("mongoose");

// ─── Product Schema Definition ────────────────────────────
const productSchema = new mongoose.Schema(
  {
    // Product title/name
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    // Detailed description of the product
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },

    // Product category (e.g., Electronics, Clothing, Books)
    category: {
      type: String,
      required: [true, "Product category is required"],
      trim: true,
      lowercase: true, // store in lowercase for consistent filtering
    },

    // Product price - must be a positive number
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"], // price must be >= 0
    },

    // Available stock quantity - cannot be negative
    stock: {
      type: Number,
      required: [true, "Stock quantity is required"],
      min: [0, "Stock cannot be negative"], // stock must be >= 0
      default: 0,
    },

    // URL of the product image
    imageUrl: {
      type: String,
      trim: true,
      default: "https://via.placeholder.com/300x300?text=No+Image",
    },

    // Reference to the User who created this product
    // This creates a relationship between Product and User collections
    createdBy: {
      type: mongoose.Schema.Types.ObjectId, // stores MongoDB ObjectId
      ref: "User", // references the "User" model
      required: [true, "Product must be associated with a user"],
    },
  },
  {
    // Automatically adds createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// ─── Index for Search Performance ────────────────────────
// Adding a text index on title and description enables fast text search
productSchema.index({ title: "text", description: "text" });

// ─── Index for Filtering Performance ─────────────────────
// Adding index on category speeds up category-based filtering
productSchema.index({ category: 1 });

// Create and export the Product model
const Product = mongoose.model("Product", productSchema);

module.exports = Product;
