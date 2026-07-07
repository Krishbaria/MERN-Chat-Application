const express = require("express");

const { protect } = require("../middleware/authMiddleware");

const {
  getUserProfile,
  searchUsers,
} = require("../controllers/userController");

const router = express.Router();

// PROFILE ROUTE
router.get("/profile", protect, getUserProfile);

// SEARCH USERS ROUTE
router.get("/", protect, searchUsers);

module.exports = router;