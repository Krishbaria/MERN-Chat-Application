const express = require("express");

const { protect } = require("../middleware/authMiddleware");

const {
  accessChat,
  fetchChats,
} = require("../controllers/chatController");

const router = express.Router();

// CREATE CHAT
router.post("/", protect, accessChat);

// FETCH CHATS
router.get("/", protect, fetchChats);

module.exports = router;