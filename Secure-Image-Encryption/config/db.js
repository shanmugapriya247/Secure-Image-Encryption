// config/db.js
// Handles the connection to MongoDB Atlas using Mongoose.

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // mongoose.connect returns a promise, so we await it.
    // MONGO_URI is read from the .env file (never hardcode credentials).
    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB Atlas connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    // Exit the process if the DB connection fails — the app cannot run without it.
    process.exit(1);
  }
};

module.exports = connectDB;
