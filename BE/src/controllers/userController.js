const User = require("../models/User");
const { uploadImage } = require("../config/cloudinary");

exports.saveFcmToken = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fcmToken } = req.body;

    if (!fcmToken) {
      return res.status(400).json({ message: "Missing fcmToken" });
    }

    await User.findByIdAndUpdate(userId, { fcmToken }, { new: true });

    return res.json({ message: "FCM token saved" });
  } catch (err) {
    console.error("Save FCM error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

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
        .select(
          "username fullName email phone avatar area level rating bio createdAt"
        )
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
      "username fullName email phone avatar area level rating bio createdAt"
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
    const { username, fullName, phone, area, level, bio, avatar } = req.body;

    const updateData = {
      ...(username && { username }),
      ...(fullName !== undefined && { fullName }),
      ...(phone && { phone }),
      ...(area && { area }),
      ...(level && { level }),
      ...(bio !== undefined && { bio }),
      ...(avatar !== undefined && { avatar }),
    };

    const user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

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

exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided",
      });
    }

    // Convert buffer to base64 dataURI
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    // Upload to Cloudinary with avatar-specific settings
    const imageUrl = await uploadImage(dataURI, "badminconnect/avatars", {
      width: 400,
      height: 400,
    });

    res.json({
      success: true,
      imageUrl,
    });
  } catch (error) {
    console.error("Upload avatar error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload avatar",
      error: error.message,
    });
  }
};
