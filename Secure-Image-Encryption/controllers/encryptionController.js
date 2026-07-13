// controllers/encryptionController.js
// Handles the Dashboard, Encrypt, Decrypt, History and Profile modules.

const path = require("path");
const fs = require("fs");
const User = require("../models/User");
const History = require("../models/Encryption");
const { encryptFile, decryptFile } = require("../utils/aesEncryption");

const ENCRYPTED_DIR = path.join(__dirname, "..", "encrypted");
const DECRYPTED_DIR = path.join(__dirname, "..", "decrypted");

// ---------------------- DASHBOARD (Module 3) ----------------------
exports.getDashboard = (req, res) => {
  res.render("dashboard", { userName: req.session.userName });
};

// ---------------------- ENCRYPT IMAGE (Module 4) ----------------------
exports.getEncryptPage = (req, res) => {
  res.render("encrypt", { error: null, success: null, downloadFile: null });
};

exports.postEncrypt = async (req, res) => {
  try {
    if (!req.file) {
      return res.render("encrypt", {
        error: "Please select an image file to upload.",
        success: null,
        downloadFile: null,
      });
    }

    const { secretKey } = req.body;
    if (!secretKey || secretKey.trim().length === 0) {
      // Clean up the uploaded file since we can't use it
      fs.unlinkSync(req.file.path);
      return res.render("encrypt", {
        error: "Please enter a secret key.",
        success: null,
        downloadFile: null,
      });
    }

    const originalFileName = req.file.originalname;
    const encryptedFileName = `${Date.now()}-${originalFileName}.enc`;
    const outputPath = path.join(ENCRYPTED_DIR, encryptedFileName);

    // Core AES-256 encryption step
    encryptFile(req.file.path, outputPath, secretKey);

    // Remove the temporary uploaded (plain) image now that it's encrypted
    fs.unlinkSync(req.file.path);

    // Save a record in MongoDB (Module 6 — History)
    await History.create({
      userId: req.session.userId,
      originalFileName,
      resultFileName: encryptedFileName,
      action: "encrypt",
    });

    return res.render("encrypt", {
      error: null,
      success: "Image encrypted successfully!",
      downloadFile: encryptedFileName,
    });
  } catch (error) {
    console.error("Encrypt error:", error);
    return res.render("encrypt", {
      error: "Something went wrong while encrypting the image.",
      success: null,
      downloadFile: null,
    });
  }
};

// Download an encrypted file
exports.downloadEncrypted = (req, res) => {
  const filePath = path.join(ENCRYPTED_DIR, req.params.filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).send("File not found.");
  }
  res.download(filePath);
};

// ---------------------- DECRYPT IMAGE (Module 5) ----------------------
exports.getDecryptPage = (req, res) => {
  res.render("decrypt", { error: null, success: null, downloadFile: null });
};

exports.postDecrypt = async (req, res) => {
  try {
    if (!req.file) {
      return res.render("decrypt", {
        error: "Please select an encrypted (.enc) file to upload.",
        success: null,
        downloadFile: null,
      });
    }

    const { secretKey } = req.body;
    if (!secretKey || secretKey.trim().length === 0) {
      fs.unlinkSync(req.file.path);
      return res.render("decrypt", {
        error: "Please enter the secret key.",
        success: null,
        downloadFile: null,
      });
    }

    // Restore the original file name by stripping ".enc" and the timestamp
    // prefix we added during encryption, e.g. "173.....-photo.jpg.enc" -> "photo.jpg"
    const uploadedName = req.file.originalname.replace(/\.enc$/i, "");
    const restoredFileName = `restored-${Date.now()}-${uploadedName}`;
    const outputPath = path.join(DECRYPTED_DIR, restoredFileName);

    try {
      // Core AES-256 decryption step — throws if the secret key is wrong
      decryptFile(req.file.path, outputPath, secretKey);
    } catch (decryptErr) {
      fs.unlinkSync(req.file.path);
      return res.render("decrypt", {
        error: "Invalid Secret Key",
        success: null,
        downloadFile: null,
      });
    }

    fs.unlinkSync(req.file.path);

    await History.create({
      userId: req.session.userId,
      originalFileName: req.file.originalname,
      resultFileName: restoredFileName,
      action: "decrypt",
    });

    return res.render("decrypt", {
      error: null,
      success: "Image decrypted successfully!",
      downloadFile: restoredFileName,
    });
  } catch (error) {
    console.error("Decrypt error:", error);
    return res.render("decrypt", {
      error: "Something went wrong while decrypting the image.",
      success: null,
      downloadFile: null,
    });
  }
};

// Download a decrypted (restored) file
exports.downloadDecrypted = (req, res) => {
  const filePath = path.join(DECRYPTED_DIR, req.params.filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).send("File not found.");
  }
  res.download(filePath);
};

// ---------------------- HISTORY (Module 6) ----------------------
exports.getHistory = async (req, res) => {
  try {
    const records = await History.find({ userId: req.session.userId }).sort({
      createdAt: -1,
    });
    res.render("history", { records, error: null });
  } catch (error) {
    console.error("History error:", error);
    res.render("history", { records: [], error: "Could not load history." });
  }
};

exports.deleteHistoryItem = async (req, res) => {
  try {
    await History.deleteOne({
      _id: req.params.id,
      userId: req.session.userId, // ensure users can only delete their own records
    });
    res.redirect("/history");
  } catch (error) {
    console.error("Delete history error:", error);
    res.redirect("/history");
  }
};

exports.clearHistory = async (req, res) => {
  try {
    await History.deleteMany({ userId: req.session.userId });
    res.redirect("/history");
  } catch (error) {
    console.error("Clear history error:", error);
    res.redirect("/history");
  }
};

// ---------------------- PROFILE (Module 7) ----------------------
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    const totalEncrypted = await History.countDocuments({
      userId: req.session.userId,
      action: "encrypt",
    });
    const totalDecrypted = await History.countDocuments({
      userId: req.session.userId,
      action: "decrypt",
    });

    res.render("profile", { user, totalEncrypted, totalDecrypted });
  } catch (error) {
    console.error("Profile error:", error);
    res.redirect("/dashboard");
  }
};
