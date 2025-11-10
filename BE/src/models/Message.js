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

    content: {
      type: String,

      required: function () {
        return this.type === "text";
      },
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
