const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    type: {
      type: String,

      enum: ["personal", "group", "court"],

      required: true,
    },

    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true,
      },
    ],

    name: {
      type: String,

      required: function () {
        return this.type !== "personal";
      },
    },

    avatar: {
      type: String,
    },

    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "Message",
    },

    unreadCount: {
      type: Map,

      of: Number,

      default: {},
    },

    courtId: {
      type: String,
    },

    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
    },

    // E2EE: Encrypted conversation keys for each participant
    // Map of userId -> encrypted conversation key
    encryptedKeys: {
      type: Map,
      of: String,
      default: {},
    },

    // Flag to indicate if E2EE is enabled for this conversation
    e2eeEnabled: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

conversationSchema.index({ participants: 1 });

conversationSchema.index({ updatedAt: -1 });

module.exports = mongoose.model("Conversation", conversationSchema);
