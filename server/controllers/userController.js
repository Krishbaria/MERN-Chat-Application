const User = require("../models/User");

// GET USER PROFILE
const getUserProfile = async (req, res) => {
  try {

    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
      });
    } else {
      res.status(404).json({
        message: "User not found",
      });
    }

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// SEARCH USERS
const searchUsers = async (req, res) => {
  try {

    const keyword = req.query.search
      ? {
          $or: [
            {
              name: {
                $regex: req.query.search,
                $options: "i",
              },
            },
            {
              email: {
                $regex: req.query.search,
                $options: "i",
              },
            },
          ],
        }
      : {};

    const users = await User.find(keyword).find({
      _id: { $ne: req.user._id },
    });

    res.json(users);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getUserProfile,
  searchUsers,
};