const express = require("express");
const router = express.Router();

const { verifyIdToken } = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");
const { parentSignUp } = require("../controllers/ParentAuthController");
// Public routes
router.get("/verify-token", verifyIdToken);
router.post("/parent/signup", parentSignUp);

// Protected example route
router.get("/protected", authenticate, (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
