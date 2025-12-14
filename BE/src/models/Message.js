const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "Conversation",

      required: true,

      index: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      required: true,
    },

    // For asymmetric encryption: content encrypted per recipient
    encryptedContent: [{
      recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      content: {
        type: String,
        required: true,
      }
    }],

    // Legacy field - remove after migration
    content: {
      type: String,
      required: false, // Not required for new messages
    },

    // Legacy field - remove after migration
    isEncrypted: {
      type: Boolean,
      default: false, // Legacy messages are not encrypted with new system
    },

    type: {
      type: String,

      enum: ["text", "court_share", "image", "file"],

      default: "text",
    },

    courtInfo: {
      courtId: String,

      courtName: String,

      courtImage: String,
    },

    readBy: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,

          ref: "User",
        },

        readAt: {
          type: Date,

          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

messageSchema.index({ conversationId: 1, createdAt: -1 });

module.exports = mongoose.model("Message", messageSchema);
