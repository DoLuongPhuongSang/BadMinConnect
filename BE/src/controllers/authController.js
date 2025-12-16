const User = require("../models/User");
const OTP = require("../models/OTP");
const generateOTP = require("../utils/generateOTP");
const sendEmail = require("../utils/sendEmail");
const { generateToken } = require("../utils/jwt");
const { generateKeyPair } = require("../utils/crypto");

// [POST] /api/auth/register
exports.register = async (req, res) => {
  try {
    const { username, email, password, phone, dateOfBirth, gender } = req.body;

    const existEmail = await User.findOne({ email });
    if (existEmail) {
      return res.status(400).json({
        success: false,
        message: "Email đã tồn tại",
      });
    }

    // Generate RSA key pair for E2EE
    const { publicKey, privateKey } = generateKeyPair();

    const user = new User({
      username,
      email,
      password,
      phone,
      dateOfBirth,
      gender,
      publicKey,
      privateKey,
    });

    await user.save();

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
      publicKey: user.publicKey, // E2EE public key for encryption
    };

    res.status(201).json({
      success: true,
      message: "Đăng ký thành công",
      token,
      user: userResponse,
      privateKey: user.privateKey, // Send private key to client for E2EE decryption
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      success: false,
      message: "Đăng ký thất bại",
      error: error.message,
    });
  }
};

// [POST] /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password +privateKey");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email không tồn tại",
      });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Mật khẩu không chính xác",
      });
    }

    // Auto-generate RSA keys for old users without keys
    if (!user.publicKey || !user.privateKey) {
      console.log(`🔑 Generating RSA keys for existing user: ${user.username}`);
      const { publicKey, privateKey } = generateKeyPair();
      user.publicKey = publicKey;
      user.privateKey = privateKey;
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
      publicKey: user.publicKey, // E2EE public key for encryption
    };

    res.json({
      success: true,
      message: "Đăng nhập thành công",
      token,
      user: userResponse,
      privateKey: user.privateKey, // Send private key to client for E2EE decryption
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Đăng nhập thất bại",
      error: error.message,
    });
  }
};

// [POST] /api/auth/request-otp
exports.requestOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Email không tồn tại",
      });
    }
    await OTP.deleteMany({ email });
    const otpCode = generateOTP(6);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 phút

    const otp = new OTP({
      email,
      otp: otpCode,
      expiresAt,
    });

    await otp.save();

    // Gửi email
    const subject = "Mã OTP xác minh lấy lại mật khẩu";
    const html = `
      <h2>BadminConnect - Lấy lại mật khẩu</h2>
      <p>Mã OTP của bạn là: <b style="font-size: 24px; color: #5F8F3C;">${otpCode}</b></p>
      <p>Mã OTP có hiệu lực trong 5 phút.</p>
    `;

    await sendEmail(email, subject, html);

    res.json({
      success: true,
      message: "Mã OTP đã được gửi đến email của bạn",
    });
  } catch (error) {
    console.error("Request OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Gửi OTP thất bại",
      error: error.message,
    });
  }
};

// [POST] /api/auth/verify-otp
exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const otpRecord = await OTP.findOne({ email, otp });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "Mã OTP không đúng",
      });
    }
    if (Date.now() > otpRecord.expiresAt) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        success: false,
        message: "Mã OTP đã hết hạn",
      });
    }

    const user = await User.findOne({ email });
    const resetToken = generateToken(user._id);
    await OTP.deleteOne({ _id: otpRecord._id });

    res.json({
      success: true,
      message: "Xác thực OTP thành công",
      resetToken,
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Xác thực OTP thất bại",
      error: error.message,
    });
  }
};

// [POST] /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { email, resetToken, newPassword } = req.body;
    const { verifyToken } = require("../utils/jwt");
    const decoded = verifyToken(resetToken);

    const user = await User.findOne({ email, _id: decoded.id });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Token không hợp lệ",
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: "Đặt lại mật khẩu thành công",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({
      success: false,
      message: "Đặt lại mật khẩu thất bại",
      error: error.message,
    });
  }
};

// [POST] /api/auth/logout
exports.logout = async (req, res) => {
  try {
    res.json({
      success: true,
      message: "Đăng xuất thành công",
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      message: "Đăng xuất thất bại",
      error: error.message,
    });
  }
};

// [GET] /api/auth/me
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User không tồn tại",
      });
    }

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
    };

    res.json({
      success: true,
      user: userResponse,
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy thông tin user",
      error: error.message,
    });
  }
};

// [PATCH] /api/auth/update-keys
exports.updateUserKeys = async (req, res) => {
  try {
    const userId = req.user.id;

    // Generate new RSA key pair
    const { publicKey, privateKey } = generateKeyPair();

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User không tồn tại",
      });
    }

    // Update with new key pair
    user.publicKey = publicKey;
    user.privateKey = privateKey;
    await user.save();

    res.json({
      success: true,
      message: "User encryption keys updated successfully",
      publicKey, // Return new public key to frontend
    });
  } catch (error) {
    console.error("Update user keys error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update user keys",
      error: error.message,
    });
  }
};
