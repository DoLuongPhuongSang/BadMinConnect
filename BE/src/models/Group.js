const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tên nhóm là bắt buộc"],
      trim: true,
      minlength: [3, "Tên nhóm phải có ít nhất 3 ký tự"],
      maxlength: [100, "Tên nhóm không được vượt quá 100 ký tự"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Mô tả không được vượt quá 500 ký tự"],
      default: "Nhóm mới được tạo, chờ cập nhật mô tả.",
    },
    location: {
      type: String,
      required: [true, "Địa điểm là bắt buộc"],
      trim: true,
    },
    level: {
      type: String,
      required: true,
      enum: ["Mới bắt đầu", "Trung bình", "Khá", "Giỏi", "Chuyên nghiệp"],
      default: "Mới bắt đầu",
    },
    image: {
      type: String,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    memberCount: {
      type: Number,
      default: 1,
      min: 0,
    },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
    },
  },
  {
    timestamps: true,
  }
);

groupSchema.index({ name: "text", location: "text" });
groupSchema.index({ level: 1 });
groupSchema.index({ createdAt: -1 });
groupSchema.index({ memberCount: -1 });

const Group = mongoose.model("Group", groupSchema);

module.exports = Group;
