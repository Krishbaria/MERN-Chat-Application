const express = require("express");

const router =
  express.Router();

const upload = require(
  "../middleware/upload"
);

const {
  sendMessage,
  allMessages,
  markMessagesAsRead,
} = require(
  "../controllers/messageController"
);

const {
  protect,
} = require(
  "../middleware/authMiddleware"
);

// ======================
// FILE UPLOAD
// ======================

router.post(
  "/upload",
  protect,
  upload.single("file"),
  (req, res) => {

    res.status(200).json({
      fileUrl:
        `http://localhost:6000/uploads/${req.file.filename}`,
      fileType:
        req.file.mimetype,
    });
  }
);

// ======================
// SEND MESSAGE
// ======================

router.post(
  "/",
  protect,
  sendMessage
);

// ======================
// FETCH ALL MESSAGES
// ======================

router.get(
  "/:chatId",
  protect,
  allMessages
);

// ======================
// MARK AS READ
// ======================

router.put(
  "/read/:chatId",
  protect,
  markMessagesAsRead
);

module.exports = router;