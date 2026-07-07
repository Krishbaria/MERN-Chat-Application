const Message = require("../models/Message");
const User = require("../models/User");
const Chat = require("../models/Chat");

// ======================
// SEND MESSAGE
// ======================

const sendMessage = async (
  req,
  res
) => {

  try {

    const {
      content,
      chatId,
      fileUrl,
      fileType,
    } = req.body;

    // ======================
    // VALIDATION
    // ======================

    if (
      !chatId ||
      (
        !content &&
        !fileUrl
      )
    ) {

      return res.status(400).json({
        message: "Invalid data",
      });
    }

    // ======================
    // CREATE MESSAGE
    // ======================

    let newMessage = {
      sender: req.user._id,

      content,

      chat: chatId,

      // FILES

      fileUrl,

      fileType,

      // READ STATUS

      readBy: [req.user._id],
    };

    // ======================
    // SAVE MESSAGE
    // ======================

    let message =
      await Message.create(
        newMessage
      );

    // ======================
    // POPULATE SENDER
    // ======================

    message =
      await message.populate(
        "sender",
        "name email"
      );

    // ======================
    // POPULATE CHAT
    // ======================

    message =
      await message.populate(
        "chat"
      );

    // ======================
    // POPULATE CHAT USERS
    // ======================

    message =
      await User.populate(
        message,
        {
          path: "chat.users",
          select:
            "name email",
        }
      );

    // ======================
    // UPDATE LATEST MESSAGE
    // ======================

    await Chat.findByIdAndUpdate(
      chatId,
      {
        latestMessage:
          message,
      }
    );

    // ======================
    // RESPONSE
    // ======================

    res.status(200).json(
      message
    );

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        error.message,
    });
  }
};

// ======================
// FETCH ALL MESSAGES
// ======================

const allMessages = async (
  req,
  res
) => {

  try {

    const messages =
      await Message.find({
        chat: req.params.chatId,
      })
        .populate(
          "sender",
          "name email"
        )
        .populate("chat");

    res.status(200).json(
      messages
    );

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        error.message,
    });
  }
};

// ======================
// MARK MESSAGES AS READ
// ======================

const markMessagesAsRead =
  async (req, res) => {

    try {

      await Message.updateMany(
        {
          chat:
            req.params.chatId,

          readBy: {
            $ne:
              req.user._id,
          },
        },
        {
          $push: {
            readBy:
              req.user._id,
          },
        }
      );

      res.status(200).json({
        success: true,
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({
        message:
          error.message,
      });
    }
  };

// ======================
// EXPORTS
// ======================

module.exports = {
  sendMessage,
  allMessages,
  markMessagesAsRead,
};