const Message = require("../models/Message");
const Conversation = require("../models/Conversation");
const User = require("../models/User");
const { sendNotificationToUser } = require("../services/notification.service");
const { encryptMessageAsymmetric } = require("../utils/crypto");

// Track typing users with timeout
const typingTimeouts = new Map(); // conversationId -> Map<userId, timeoutId>

// Track online users
const onlineUsers = new Map(); // userId -> Set<socketId> (user can have multiple connections)

// Sanitize HTML to prevent XSS
const sanitizeContent = (content) => {
  if (typeof content !== "string") return "";
  return content
    .trim()
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
};

// Validate message data
const validateMessageData = (data) => {
  const errors = [];

  if (!data || typeof data !== "object") {
    errors.push("Invalid data format");
    return { valid: false, errors };
  }

  if (!data.conversationId || typeof data.conversationId !== "string") {
    errors.push("conversationId is required");
  }

  const validTypes = ["text", "court_share", "image", "file"];
  const messageType = data.type || "text";

  if (!validTypes.includes(messageType)) {
    errors.push("Invalid message type");
  }

  if (messageType === "text" || messageType === "court_share") {
    if (!data.content || typeof data.content !== "string") {
      errors.push("content is required for text messages");
    } else if (data.content.trim().length === 0) {
      errors.push("content cannot be empty");
    } else {
      // All messages are now encrypted asymmetrically
      const maxLength = 5000; // Reasonable limit for plaintext before encryption
      if (data.content.length > maxLength) {
        errors.push(`content exceeds maximum length of ${maxLength} characters`);
      }
    }
  }

  if (data.courtInfo && typeof data.courtInfo !== "object") {
    errors.push("courtInfo must be an object");
  }

  return { valid: errors.length === 0, errors };
};

// Clear typing indicator for a user in a conversation
const clearTypingIndicator = (io, conversationId, userId) => {
  const conversationTyping = typingTimeouts.get(conversationId);
  if (conversationTyping) {
    const timeoutId = conversationTyping.get(userId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      conversationTyping.delete(userId);
      if (conversationTyping.size === 0) {
        typingTimeouts.delete(conversationId);
      }
      // Emit stop typing event
      io.to(conversationId).emit("user_stopped_typing", {
        userId,
        conversationId,
      });
    }
  }
};

module.exports = (io, socket) => {
  // Track user as online when connected
  if (!onlineUsers.has(socket.userId)) {
    onlineUsers.set(socket.userId, new Set());
  }
  onlineUsers.get(socket.userId).add(socket.id);

  // Get user's conversations and notify others
  (async () => {
    try {
      const conversations = await Conversation.find({
        participants: socket.userId,
      }).select("_id participants");

      // Notify all conversation participants that this user is online
      conversations.forEach((conv) => {
        conv.participants.forEach((participantId) => {
          if (participantId.toString() !== socket.userId) {
            io.to(participantId.toString()).emit("user_online", {
              userId: socket.userId,
            });
          }
        });
      });

      console.log(`✅ User ${socket.userId} is now online`);
    } catch (error) {
      console.error("Failed to broadcast online status:", error);
    }
  })();

  // Join conversation
  socket.on("join_conversation", async (conversationId) => {
    try {
      if (!conversationId || typeof conversationId !== "string") {
        return socket.emit("error", { message: "Invalid conversation ID" });
      }

      socket.join(conversationId);
      console.log(
        `User ${socket.userId} joined conversation ${conversationId}`
      );
    } catch (error) {
      console.error("Join conversation error:", error);
      socket.emit("error", { message: "Failed to join conversation" });
    }
  });

  // Leave conversation
  socket.on("leave_conversation", (conversationId) => {
    try {
      if (!conversationId || typeof conversationId !== "string") {
        return;
      }

      socket.leave(conversationId);

      // Clear typing indicator if any
      clearTypingIndicator(io, conversationId, socket.userId);

      console.log(`User ${socket.userId} left conversation ${conversationId}`);
    } catch (error) {
      console.error("Leave conversation error:", error);
    }
  });

  // Send message
  socket.on("send_message", async (data) => {
    try {
      // Validate input
      const validation = validateMessageData(data);
      if (!validation.valid) {
        return socket.emit("error", {
          message: "Invalid message data",
          errors: validation.errors,
        });
      }

      const { conversationId, content, type, courtInfo } = data;

      // Check conversation exists and user is participant
      const conversation = await Conversation.findById(conversationId);

      if (!conversation) {
        return socket.emit("error", { message: "Conversation not found" });
      }

      if (!conversation.participants.includes(socket.userId)) {
        return socket.emit("error", { message: "Not authorized" });
      }

      // Clear typing indicator when message is sent
      clearTypingIndicator(io, conversationId, socket.userId);

      // Get public keys for ALL participants (including sender)
      // Sender also needs encrypted version to decrypt their own message later
      const allParticipantIds = conversation.participants.map(p => p.toString());

      const participants = await User.find({
        _id: { $in: allParticipantIds }
      }).select('_id publicKey');

      // Filter out participants without publicKey and log warning
      const validParticipants = participants.filter(p => {
        if (!p.publicKey) {
          console.warn(`⚠️ User ${p._id} has no publicKey - skipping encryption`);
          return false;
        }
        return true;
      });

      if (validParticipants.length === 0) {
        return socket.emit("error", {
          message: "No participants have encryption keys. Please update all participants to support E2EE."
        });
      }

      // Encrypt message for each participant using their public key
      const encryptedContent = validParticipants.map(participant => {
        try {
          const encrypted = encryptMessageAsymmetric(content, participant.publicKey);
          return {
            recipientId: participant._id,
            content: encrypted
          };
        } catch (error) {
          console.error(`Failed to encrypt for participant ${participant._id}:`, error);
          return null;
        }
      }).filter(Boolean); // Remove null entries

      if (encryptedContent.length === 0) {
        return socket.emit("error", {
          message: "Failed to encrypt message for any participants"
        });
      }

      // Create message with encrypted content per recipient
      const message = new Message({
        conversationId,
        sender: socket.userId,
        encryptedContent,
        type: type || "text",
        courtInfo,
        readBy: [{ user: socket.userId }],
      });

      await message.save();
      await message.populate("sender", "username email");

      // Update conversation - use atomic operation to prevent race condition
      await Conversation.findByIdAndUpdate(
        conversationId,
        {
          lastMessage: message._id,
          updatedAt: new Date(),
        }
      );

      // Update unread count for other participants - atomic increment
      for (const participantId of conversation.participants) {
        if (participantId.toString() !== socket.userId.toString()) {
          await Conversation.updateOne(
            { _id: conversationId },
            {
              $inc: {
                [`unreadCount.${participantId.toString()}`]: 1,
              },
            }
          );
        }
      }

      // Emit new message to conversation
      io.to(conversationId).emit("new_message", {
        message: {
          _id: message._id,
          conversationId: message.conversationId,
          sender: message.sender,
          encryptedContent: message.encryptedContent,
          type: message.type,
          courtInfo: message.courtInfo,
          readBy: message.readBy,
          createdAt: message.createdAt,
          updatedAt: message.updatedAt,
        },
      });

      // Get updated conversation for unread counts
      const updatedConversation = await Conversation.findById(conversationId);

      // Emit conversation update to participants
      conversation.participants.forEach((participantId) => {
        if (participantId.toString() !== socket.userId.toString()) {
          io.to(participantId.toString()).emit("conversation_updated", {
            conversationId: updatedConversation._id,
            lastMessage: message,
            unreadCount:
              updatedConversation.unreadCount.get(participantId.toString()) ||
              0,
          });
        }
      });

      // Send notifications to participants (except sender)
      const senderName = message.sender?.username || message.sender?.fullName || "Ai đó";
      let messagePreview = "";

      if (message.type === "text" || message.type === "court_share") {
        // All messages are now encrypted with asymmetric encryption
        messagePreview = "🔒 Tin nhắn được mã hóa";
      } else if (message.type === "image") {
        messagePreview = "📷 Đã gửi một hình ảnh";
      } else if (message.type === "file") {
        messagePreview = "📎 Đã gửi một tệp tin";
      }

      // Send notification to each participant (except sender)
      for (const participantId of conversation.participants) {
        if (participantId.toString() !== socket.userId.toString()) {
          const title = conversation.type === "personal" 
            ? senderName 
            : conversation.name || "Nhóm chat";
          
          await sendNotificationToUser(
            io,
            participantId.toString(),
            "chat",
            title,
            messagePreview,
            {
              conversationId: conversationId.toString(),
              messageId: message._id.toString(),
              senderId: socket.userId.toString(),
              senderName: senderName,
            }
          ).catch((err) => {
            console.error(`Failed to send notification to user ${participantId}:`, err);
          });
        }
      }
    } catch (error) {
      console.error("Send message error:", error);
      socket.emit("error", { message: "Failed to send message" });
    }
  });

  // Typing start
  socket.on("typing_start", ({ conversationId }) => {
    try {
      if (!conversationId || typeof conversationId !== "string") {
        return;
      }

      // Clear existing timeout for this user/conversation
      clearTypingIndicator(io, conversationId, socket.userId);

      // Set new timeout (auto-stop typing after 3 seconds)
      const timeoutId = setTimeout(() => {
        clearTypingIndicator(io, conversationId, socket.userId);
      }, 3000);

      // Track timeout
      if (!typingTimeouts.has(conversationId)) {
        typingTimeouts.set(conversationId, new Map());
      }
      typingTimeouts.get(conversationId).set(socket.userId, timeoutId);

      // Emit typing event
      socket.to(conversationId).emit("user_typing", {
        userId: socket.userId,
        conversationId,
      });
    } catch (error) {
      console.error("Typing start error:", error);
    }
  });

  // Typing stop
  socket.on("typing_stop", ({ conversationId }) => {
    try {
      if (!conversationId || typeof conversationId !== "string") {
        return;
      }

      clearTypingIndicator(io, conversationId, socket.userId);
    } catch (error) {
      console.error("Typing stop error:", error);
    }
  });

  // Mark as read
  socket.on("mark_as_read", async ({ conversationId, messageIds }) => {
    try {
      if (!conversationId || typeof conversationId !== "string") {
        return socket.emit("error", { message: "Invalid conversation ID" });
      }

      if (!Array.isArray(messageIds) || messageIds.length === 0) {
        return socket.emit("error", { message: "Invalid message IDs" });
      }

      // Limit to 100 messages at a time to prevent abuse
      const limitedMessageIds = messageIds.slice(0, 100);

      await Message.updateMany(
        {
          _id: { $in: limitedMessageIds },
          conversationId,
          "readBy.user": { $ne: socket.userId },
        },
        {
          $push: {
            readBy: {
              user: socket.userId,
              readAt: new Date(),
            },
          },
        }
      );

      // Reset unread count for this user - atomic operation
      await Conversation.updateOne(
        { _id: conversationId },
        {
          $set: {
            [`unreadCount.${socket.userId.toString()}`]: 0,
          },
        }
      );

      socket.to(conversationId).emit("messages_read", {
        conversationId,
        messageIds: limitedMessageIds,
        userId: socket.userId,
      });
    } catch (error) {
      console.error("Mark as read error:", error);
      socket.emit("error", { message: "Failed to mark messages as read" });
    }
  });

  // Get online status
  socket.on("get_online_status", async ({ userIds }) => {
    try {
      if (!Array.isArray(userIds)) {
        return socket.emit("error", { message: "Invalid user IDs" });
      }

      // Limit to 50 users at a time
      const limitedUserIds = userIds.slice(0, 50);

      const onlineUsers = [];
      for (const userId of limitedUserIds) {
        const sockets = await io.in(userId.toString()).fetchSockets();
        if (sockets.length > 0) {
          onlineUsers.push(userId);
        }
      }

      socket.emit("online_status", { onlineUsers });
    } catch (error) {
      console.error("Get online status error:", error);
      socket.emit("error", { message: "Failed to get online status" });
    }
  });

  // Cleanup on disconnect
  socket.on("disconnect", async () => {
    // Clear all typing indicators for this user
    typingTimeouts.forEach((conversationTyping, conversationId) => {
      const timeoutId = conversationTyping.get(socket.userId);
      if (timeoutId) {
        clearTimeout(timeoutId);
        conversationTyping.delete(socket.userId);
        if (conversationTyping.size === 0) {
          typingTimeouts.delete(conversationId);
        }
        // Emit stop typing
        io.to(conversationId).emit("user_stopped_typing", {
          userId: socket.userId,
          conversationId,
        });
      }
    });

    // Remove this socket from online users
    if (onlineUsers.has(socket.userId)) {
      const userSockets = onlineUsers.get(socket.userId);
      userSockets.delete(socket.id);

      // If user has no more active connections, mark as offline
      if (userSockets.size === 0) {
        onlineUsers.delete(socket.userId);

        // Notify conversation participants that user is offline
        try {
          const conversations = await Conversation.find({
            participants: socket.userId,
          }).select("_id participants");

          conversations.forEach((conv) => {
            conv.participants.forEach((participantId) => {
              if (participantId.toString() !== socket.userId) {
                io.to(participantId.toString()).emit("user_offline", {
                  userId: socket.userId,
                });
              }
            });
          });

          console.log(`❌ User ${socket.userId} is now offline`);
        } catch (error) {
          console.error("Failed to broadcast offline status:", error);
        }
      }
    }
  });
};
