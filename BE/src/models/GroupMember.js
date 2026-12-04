const mongoose = require("mongoose");

const groupMemberSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "joined", "rejected"],
      default: "pending",
    },
    role: {
      type: String,
      enum: ["owner", "admin", "member"],
      default: "member",
    },
    joinedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

groupMemberSchema.index({ group: 1, user: 1 }, { unique: true });
groupMemberSchema.index({ user: 1, status: 1 });
groupMemberSchema.index({ group: 1, status: 1 });

groupMemberSchema.pre("save", function (next) {
  if (this.status === "joined" && !this.joinedAt) {
    this.joinedAt = new Date();
  }
  next();
});

const GroupMember = mongoose.model("GroupMember", groupMemberSchema);

module.exports = GroupMember;
