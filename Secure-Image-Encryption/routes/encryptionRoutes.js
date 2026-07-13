// routes/encryptionRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const encryptionController = require("../controllers/encryptionController");
const { requireLogin } = require("../middleware/authMiddleware");

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE, 10) || 10 * 1024 * 1024; // 10MB default

// ---------------- Multer storage for ENCRYPT (plain images) ----------------
const uploadStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const imageFileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, JPEG and PNG image files are allowed."));
  }
};

const uploadImage = multer({
  storage: uploadStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

// ---------------- Multer storage for DECRYPT (.enc files) ----------------
const encStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const encFileFilter = (req, file, cb) => {
  if (file.originalname.toLowerCase().endsWith(".enc")) {
    cb(null, true);
  } else {
    cb(new Error("Only .enc encrypted files are allowed."));
  }
};

const uploadEnc = multer({
  storage: encStorage,
  fileFilter: encFileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

// Wrap multer so file-type/size errors render nicely instead of crashing
function handleUpload(uploader, view) {
  return (req, res, next) => {
    uploader(req, res, (err) => {
      if (err) {
        return res.render(view, {
          error: err.message,
          success: null,
          downloadFile: null,
        });
      }
      next();
    });
  };
}

// ---------------------- Dashboard ----------------------
router.get("/dashboard", requireLogin, encryptionController.getDashboard);

// ---------------------- Encrypt ----------------------
router.get("/encrypt", requireLogin, encryptionController.getEncryptPage);
router.post(
  "/encrypt",
  requireLogin,
  handleUpload(uploadImage.single("image"), "encrypt"),
  encryptionController.postEncrypt
);
router.get("/download/encrypted/:filename", requireLogin, encryptionController.downloadEncrypted);

// ---------------------- Decrypt ----------------------
router.get("/decrypt", requireLogin, encryptionController.getDecryptPage);
router.post(
  "/decrypt",
  requireLogin,
  handleUpload(uploadEnc.single("encryptedImage"), "decrypt"),
  encryptionController.postDecrypt
);
router.get("/download/decrypted/:filename", requireLogin, encryptionController.downloadDecrypted);

// ---------------------- History ----------------------
router.get("/history", requireLogin, encryptionController.getHistory);
router.post("/history/delete/:id", requireLogin, encryptionController.deleteHistoryItem);
router.post("/history/clear", requireLogin, encryptionController.clearHistory);

// ---------------------- Profile ----------------------
router.get("/profile", requireLogin, encryptionController.getProfile);

module.exports = router;
