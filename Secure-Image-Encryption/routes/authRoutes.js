// routes/authRoutes.js
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { redirectIfLoggedIn } = require("../middleware/authMiddleware");

router.get("/register", redirectIfLoggedIn, authController.getRegister);
router.post("/register", redirectIfLoggedIn, authController.postRegister);

router.get("/login", redirectIfLoggedIn, authController.getLogin);
router.post("/login", redirectIfLoggedIn, authController.postLogin);

router.get("/logout", authController.logout);

module.exports = router;
