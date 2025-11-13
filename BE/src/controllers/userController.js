const User = require("../models/User");

exports.getPlayers = async (req, res) => {
  try {
    const { search, level, area, page = 1, limit = 20 } = req.query;

    const currentUserId = req.user.userId;

    const query = { _id: { $ne: currentUserId } };

    if (search) {
      query.$or = [
        { username: { $regex: search, $options: "i" } },

        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (level && level !== "all") {
      query.level = level;
    }

    if (area && area !== "all") {
      query.area = { $regex: area, $options: "i" };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [players, total] = await Promise.all([
      User.find(query)

        .select("username email phone avatar area level rating bio createdAt")

        .sort({ rating: -1, createdAt: -1 })

        .skip(skip)

        .limit(parseInt(limit)),

      User.countDocuments(query),
    ]);

    res.json({
      success: true,

      players,

      pagination: {
        page: parseInt(page),

        limit: parseInt(limit),

        total,

        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get players error:", error);

    res.status(500).json({
      success: false,

      message: "Failed to fetch players",
    });
  }
};

exports.getPlayerById = async (req, res) => {
  try {
    const { playerId } = req.params;

    const player = await User.findById(playerId).select(
      "username email phone avatar area level rating bio createdAt"
    );

    if (!player) {
      return res.status(404).json({
        success: false,

        message: "Player not found",
      });
    }

    res.json({
      success: true,

      player,
    });
  } catch (error) {
    console.error("Get player by id error:", error);

    res.status(500).json({
      success: false,

      message: "Failed to fetch player",
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { username, phone, area, level, bio, avatar } = req.body;

    const updateData = {};

    if (username) updateData.username = username;

    if (phone) updateData.phone = phone;

    if (area) updateData.area = area;

    if (level) updateData.level = level;

    if (bio !== undefined) updateData.bio = bio;

    if (avatar !== undefined) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      userId,

      updateData,

      { new: true, runValidators: true }
    ).select("-password");

    res.json({
      success: true,

      user,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      success: false,

      message: "Failed to update profile",
    });
  }
};
