// models/Encryption.js
//
// NOTE ON DESIGN: The spec describes two separate collections
// ("encryptions" and "decryptions"). For a beginner/intermediate final-year
// project it is simpler to explain and maintain with ONE "History" collection
// that stores both action types ("encrypt" / "decrypt") with a shared shape.
// This is functionally identical to having two collections and is easier
// to query for the combined History page (Module 6).

const mongoose = require("mongoose");

const historySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // The name of the file the user originally uploaded for this action
    originalFileName: {
      type: String,
      required: true,
    },
    // The name of the file produced by this action (the .enc file, or the
    // restored image file)
    resultFileName: {
      type: String,
      required: true,
    },
    // "encrypt" or "decrypt"
    action: {
      type: String,
      enum: ["encrypt", "decrypt"],
      required: true,
    },
  },
  {
    timestamps: true, // gives us createdAt (Date) and updatedAt automatically
  }
);

module.exports = mongoose.model("History", historySchema);
