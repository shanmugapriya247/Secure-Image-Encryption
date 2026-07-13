// middleware/authMiddleware.js
// Protects routes that require the user to be logged in.

function requireLogin(req, res, next) {
  if (req.session && req.session.userId) {
    // User is logged in — continue to the next middleware/route handler
    return next();
  }
  // Not logged in — send them to the login page
  return res.redirect("/login");
}

// Prevents a logged-in user from viewing login/register pages again
function redirectIfLoggedIn(req, res, next) {
  if (req.session && req.session.userId) {
    return res.redirect("/dashboard");
  }
  return next();
}

module.exports = { requireLogin, redirectIfLoggedIn };
