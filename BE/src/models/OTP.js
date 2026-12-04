const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    otp: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index - tự động xóa sau khi hết hạn
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index để tìm OTP nhanh hơn
otpSchema.index({ email: 1, expiresAt: 1 });

// Method để check OTP còn hạn không
otpSchema.methods.isExpired = function () {
  return Date.now() > this.expiresAt;
};

const OTP = mongoose.model("OTP", otpSchema);

module.exports = OTP;
