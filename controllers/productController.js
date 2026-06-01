// ============================================================
// controllers/productController.js - Product Controller
// Contains all the logic for CRUD operations on products.
// Also handles search, filter, sort, and pagination.
// ============================================================

const Product = require("../models/Product");

// ─── @desc    Create a new product
// ─── @route   POST /api/products
// ─── @access  Private (requires JWT token)
const createProduct = async (req, res, next) => {
  try {
    const { title, description, category, price, stock, imageUrl } = req.body;

    // Create the product and link it to the logged-in user
    // req.user._id comes from the protect middleware
    const product = await Product.create({
      title,
      description,
      category,
      price,
      stock,
      imageUrl,
      createdBy: req.user._id, // associate product with the creator
    });

    // 201 Created
    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get all products with search, filter, sort, pagination
// ─── @route   GET /api/products
// ─── @access  Public (no token required)
//
// Query Parameters:
//   ?search=laptop        → search by title (case-insensitive)
//   ?category=electronics → filter by category
//   ?minPrice=100         → filter by minimum price
//   ?maxPrice=1000        → filter by maximum price
//   ?sortBy=price         → sort field (price, createdAt, title)
//   ?order=asc            → sort order (asc or desc)
//   ?page=1               → page number (default: 1)
//   ?limit=10             → items per page (default: 10)
const getAllProducts = async (req, res, next) => {
  try {
    // ── Build the Query Filter Object ──────────────────────
    const filter = {};

    // Search by title (case-insensitive using regex)
    // Example: ?search=laptop → finds "Laptop", "Gaming Laptop", etc.
    if (req.query.search) {
      filter.title = {
        $regex: req.query.search,
        $options: "i", // "i" = case-insensitive
      };
    }

    // Filter by category (exact match, case-insensitive)
    // Example: ?category=electronics
    if (req.query.category) {
      filter.category = req.query.category.toLowerCase();
    }

    // Filter by price range
    // Example: ?minPrice=100&maxPrice=500
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) {
        filter.price.$gte = Number(req.query.minPrice); // greater than or equal
      }
      if (req.query.maxPrice) {
        filter.price.$lte = Number(req.query.maxPrice); // less than or equal
      }
    }

    // ── Build the Sort Object ──────────────────────────────
    // Example: ?sortBy=price&order=asc → sort by price ascending
    const sortBy = req.query.sortBy || "createdAt"; // default: newest first
    const order = req.query.order === "asc" ? 1 : -1; // 1=ascending, -1=descending
    const sortObj = { [sortBy]: order };

    // ── Pagination ─────────────────────────────────────────
    const page = parseInt(req.query.page) || 1; // current page (default: 1)
    const limit = parseInt(req.query.limit) || 10; // items per page (default: 10)
    const skip = (page - 1) * limit; // how many documents to skip

    // ── Execute the Query ──────────────────────────────────
    // .populate("createdBy", "name email") replaces the ObjectId with actual user data
    const products = await Product.find(filter)
      .populate("createdBy", "name email") // join with User collection
      .sort(sortObj)
      .skip(skip)
      .limit(limit);

    // Count total matching documents (for pagination metadata)
    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / limit);

    // 200 OK
    res.status(200).json({
      success: true,
      message: "Products fetched successfully.",
      pagination: {
        currentPage: page,
        totalPages: totalPages,
        totalProducts: totalProducts,
        productsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get a single product by ID
// ─── @route   GET /api/products/:id
// ─── @access  Public (no token required)
const getProductById = async (req, res, next) => {
  try {
    // req.params.id is the :id from the URL
    // .populate() replaces createdBy ObjectId with user's name and email
    const product = await Product.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );

    // If no product found with that ID
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // 200 OK
    res.status(200).json({
      success: true,
      message: "Product fetched successfully.",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Update a product by ID
// ─── @route   PUT /api/products/:id
// ─── @access  Private (requires JWT token, must be creator)
const updateProduct = async (req, res, next) => {
  try {
    // Find the product first to check ownership
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Authorization check: only the creator or an admin can update
    // product.createdBy is an ObjectId, so we convert both to strings for comparison
    if (
      product.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized. You can only update your own products.",
      });
    }

    // Extract fields to update from request body
    const { title, description, category, price, stock, imageUrl } = req.body;

    // Update only the fields that were provided
    // { new: true } returns the updated document instead of the old one
    // { runValidators: true } runs schema validations on the updated fields
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { title, description, category, price, stock, imageUrl },
      { new: true, runValidators: true }
    ).populate("createdBy", "name email");

    // 200 OK
    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      data: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Delete a product by ID
// ─── @route   DELETE /api/products/:id
// ─── @access  Private (requires JWT token, must be creator)
const deleteProduct = async (req, res, next) => {
  try {
    // Find the product first to check ownership
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Authorization check: only the creator or an admin can delete
    if (
      product.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized. You can only delete your own products.",
      });
    }

    // Delete the product from the database
    await Product.findByIdAndDelete(req.params.id);

    // 200 OK
    res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
