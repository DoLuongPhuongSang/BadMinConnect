const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    fullName: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: function () {
        return !this.firebaseUid;
      },
    },
    firebaseUid: {
      type: String,
      unique: true,
      sparse: true,
    },
    authProvider: {
      type: String,
      enum: ["local", "google", "facebook"],
      default: "local",
    },
    phone: {
      type: String,
      required: function () {
        return this.authProvider === "local";
      },
    },
    dateOfBirth: {
      type: Date,
      required: function () {
        return this.authProvider === "local";
      },
    },
    gender: {
      type: String,
      required: function () {
        return this.authProvider === "local";
      },
      enum: ["Nam", "Nữ", "Khác"],
    },
    avatar: {
      type: String,
      default: null,
    },
    area: {
      type: String,
      default: "Không xác định",
    },
    level: {
      type: String,
      enum: [
        "Mới bắt đầu",
        "Trung bình",
        "Khá",
        "Giỏi",
        "Chuyên nghiệp",
        "Chưa xếp loại",
      ],
      default: "Chưa xếp loại",
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: null,
    },
    bio: {
      type: String,
      default: "",
      maxlength: 500,
    },

    // E2EE: User's RSA public key (shared for encryption)
    publicKey: {
      type: String,
      required: true,
    },

    // E2EE: User's RSA private key (secret for decryption)
    privateKey: {
      type: String,
      select: false, // Never return in queries
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password trước khi lưu vào database
userSchema.pre("save", async function (next) {
  if (!this.password || !this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// So sánh password khi login
userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

const User = mongoose.model("User", userSchema);

module.exports = User;
