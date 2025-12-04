const User = require("../models/User");
const { verifyFirebaseToken } = require("../config/firebase");
const { generateToken } = require("../utils/jwt");

exports.firebaseLogin = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Firebase ID token is required",
      });
    }

    const firebaseUser = await verifyFirebaseToken(idToken);

    const {
      uid,
      email,
      name,
      picture,
      firebase: { sign_in_provider },
    } = firebaseUser;

    let authProvider = "google";
    if (sign_in_provider === "facebook.com") {
      authProvider = "facebook";
    } else if (sign_in_provider === "password") {
      authProvider = "local";
    }

    let user = await User.findOne({
      $or: [{ firebaseUid: uid }, { email: email }],
    });

    if (user) {
      if (!user.firebaseUid) {
        user.firebaseUid = uid;
        user.authProvider = authProvider;
        if (picture && !user.avatar) {
          user.avatar = picture;
        }
        await user.save();
      }
    } else {
      user = new User({
        username: name || email.split("@")[0],
        email: email,
        firebaseUid: uid,
        authProvider: authProvider,
        avatar: picture || null,
        phone: "",
        dateOfBirth: new Date("2000-01-01"),
        gender: "Khác",
      });

      await user.save();
    }

    const token = generateToken(user._id);

    const userResponse = {
      id: user._id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      dateOfBirth: user.dateOfBirth,
      gender: user.gender,
      avatar: user.avatar,
      level: user.level,
      area: user.area,
      rating: user.rating,
      bio: user.bio,
      authProvider: user.authProvider,
      isProfileComplete: !!(
        user.phone &&
        user.dateOfBirth &&
        user.gender !== "Khác"
      ),
    };

    res.json({
      success: true,
      message: "Đăng nhập thành công",
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Firebase login error:", error);
    res.status(401).json({
      success: false,
      message: "Xác thực Firebase thất bại",
      error: error.message,
    });
  }
};

exports.linkFirebaseAccount = async (req, res) => {
  try {
    const { idToken } = req.body;
    const userId = req.user.userId;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Firebase ID token is required",
      });
    }

    const firebaseUser = await verifyFirebaseToken(idToken);

    const existingUser = await User.findOne({ firebaseUid: firebaseUser.uid });
    if (existingUser && existingUser._id.toString() !== userId.toString()) {
      return res.status(400).json({
        success: false,
        message: "Tài khoản Firebase này đã được liên kết với tài khoản khác",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        firebaseUid: firebaseUser.uid,
        avatar: firebaseUser.picture || undefined,
      },
      { new: true }
    ).select("-password");

    res.json({
      success: true,
      message: "Liên kết tài khoản thành công",
      user,
    });
  } catch (error) {
    console.error("Link Firebase account error:", error);
    res.status(500).json({
      success: false,
      message: "Liên kết tài khoản thất bại",
    });
  }
};
