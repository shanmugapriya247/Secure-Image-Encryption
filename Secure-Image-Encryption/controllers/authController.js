// controllers/authController.js
// Handles registration, login and logout logic.

const bcrypt = require("bcrypt");
const User = require("../models/User");

const SALT_ROUNDS = 10;

// GET /register
exports.getRegister = (req, res) => {
  res.render("register", { error: null });
};

// POST /register
exports.postRegister = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // --- Basic input validation ---
    if (!name || !email || !password || !confirmPassword) {
      return res.render("register", { error: "All fields are required." });
    }

    if (password !== confirmPassword) {
      return res.render("register", { error: "Passwords do not match." });
    }

    if (password.length < 6) {
      return res.render("register", {
        error: "Password must be at least 6 characters long.",
      });
    }

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.render("register", {
        error: "An account with this email already exists.",
      });
    }

    // Hash the password before saving — never store plain-text passwords
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    await newUser.save();

    // Automatically log the user in after registering
    req.session.userId = newUser._id;
    req.session.userName = newUser.name;

    return res.redirect("/dashboard");
  } catch (error) {
    console.error("Register error:", error);
    return res.render("register", {
      error: "Something went wrong. Please try again.",
    });
  }
};

// GET /login
exports.getLogin = (req, res) => {
  res.render("login", { error: null });
};

// POST /login
exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.render("login", { error: "All fields are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.render("login", { error: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render("login", { error: "Invalid email or password." });
    }

    // Create the session
    req.session.userId = user._id;
    req.session.userName = user.name;

    return res.redirect("/dashboard");
  } catch (error) {
    console.error("Login error:", error);
    return res.render("login", { error: "Something went wrong. Please try again." });
  }
};

// GET /logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
    }
    res.redirect("/");
  });
};
