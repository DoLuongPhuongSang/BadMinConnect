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

    encryptedConversationKeys: {
      type: Map,
      of: String,
      default: {},
    },

    serverEncryptedConversationKey: {
      type: String,
      required: false,
    },

    conversationKeyVersion: {
      type: Number,
      default: 1,
    },

    courtId: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

conversationSchema.index({ participants: 1 });

conversationSchema.index({ updatedAt: -1 });

module.exports = mongoose.model("Conversation", conversationSchema);
