// ============================================================
// config/db.js - MongoDB Database Connection
// This file handles the connection to MongoDB Atlas using
// Mongoose. It is called once when the server starts.
// ============================================================

const mongoose = require("mongoose");

// connectDB is an async function that connects to MongoDB
const connectDB = async () => {
  try {
    // mongoose.connect() returns a promise, so we await it
    // process.env.MONGO_URI comes from the .env file
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If connection is successful, log the host name
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, log the error and exit the process
    console.error(`❌ MongoDB Connection Error: ${error.message}`);

    // Exit with failure code (1 means error)
    process.exit(1);
  }
};

module.exports = connectDB;
