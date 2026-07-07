const Chat = require("../models/Chat");
const User = require("../models/User");

// CREATE CHAT
const accessChat = async (req, res) => {
  try {

    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        message: "UserId not provided",
      });
    }

    let isChat = await Chat.find({
      isGroupChat: false,

      $and: [
        {
          users: {
            $elemMatch: {
              $eq: req.user._id,
            },
          },
        },

        {
          users: {
            $elemMatch: {
              $eq: userId,
            },
          },
        },
      ],
    }).populate("users", "-password");

    if (isChat.length > 0) {

      res.send(isChat[0]);

    } else {

      const chatData = {
        chatName: "sender",
        isGroupChat: false,
        users: [req.user._id, userId],
      };

      const createdChat = await Chat.create(chatData);

      const fullChat = await Chat.findOne({
        _id: createdChat._id,
      }).populate("users", "-password");

      res.status(200).json(fullChat);
    }

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// FETCH CHATS
const fetchChats = async (req, res) => {
  try {

    const chats = await Chat.find({
      users: {
        $elemMatch: {
          $eq: req.user._id,
        },
      },
    }).populate("users", "-password");

    res.status(200).json(chats);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  accessChat,
  fetchChats,
};