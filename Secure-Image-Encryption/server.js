// server.js
// Entry point of the application.

require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const encryptionRoutes = require("./routes/encryptionRoutes");

const app = express();

// ---------------------- Connect to MongoDB Atlas ----------------------
connectDB();

// ---------------------- View Engine (EJS) ----------------------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ---------------------- Middleware ----------------------
app.use(express.urlencoded({ extended: true })); // parse form data
app.use(express.json()); // parse JSON bodies
app.use(express.static(path.join(__dirname, "public"))); // serve CSS/JS/images

app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallback_secret_change_me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 2, // 2 hours
    },
  })
);

// Make the logged-in user's name available to every EJS view automatically
app.use((req, res, next) => {
  res.locals.isLoggedIn = !!(req.session && req.session.userId);
  res.locals.userName = req.session ? req.session.userName : null;
  next();
});

// ---------------------- Routes ----------------------

// Module 1 — Home Page
app.get("/", (req, res) => {
  res.render("home");
});

app.use("/", authRoutes); // /register, /login, /logout
app.use("/", encryptionRoutes); // /dashboard, /encrypt, /decrypt, /history, /profile

// ---------------------- 404 handler ----------------------
app.use((req, res) => {
  res.status(404).send("404 - Page Not Found");
});

// ---------------------- Start Server ----------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
