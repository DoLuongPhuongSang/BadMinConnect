const Message = require("../models/Message");
const Conversation = require("../models/Conversation");
const User = require("../models/User");
const { sendNotificationToUser } = require("../services/notification.service");
const { 
  encryptMessageAsymmetric, 
  encryptMessageHybrid,
  generateConversationKey,
  encryptMessage,
  encryptAESKeyWithRSA,
  encryptWithServerKey,
  decryptWithServerKey
} = require("../utils/crypto");

const typingTimeouts = new Map();

const onlineUsers = new Map();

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
      const maxLength = 5000;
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
      io.to(conversationId).emit("user_stopped_typing", {
        userId,
        conversationId,
      });
    }
  }
};

const ensureConversationKey = async (conversation) => {
  if (conversation.serverEncryptedConversationKey) {
    return null;
  }

  const conversationKey = generateConversationKey();
  const participants = await User.find({
    _id: { $in: conversation.participants }
  }).select('_id publicKey');

  const encryptedKeys = new Map();

  for (const participant of participants) {
    if (participant.publicKey) {
      try {
        const encryptedKey = encryptAESKeyWithRSA(conversationKey, participant.publicKey);
        encryptedKeys.set(participant._id.toString(), encryptedKey);
      } catch (error) {
        console.error(`Failed to encrypt conversation key for user ${participant._id}:`, error);
      }
    }
  }

  const serverEncryptedKey = encryptWithServerKey(conversationKey);

  conversation.encryptedConversationKeys = encryptedKeys;
  conversation.serverEncryptedConversationKey = serverEncryptedKey;
  conversation.conversationKeyVersion = 1;
  await conversation.save();

  return conversationKey; 
};

const getConversationKey = async (conversation) => {
  if (!conversation.serverEncryptedConversationKey) {
    return null;
  }
  
  try {
    return decryptWithServerKey(conversation.serverEncryptedConversationKey);
  } catch (error) {
    console.error("Failed to decrypt conversation key:", error);
    return null;
  }
};

module.exports = (io, socket) => {
  if (!onlineUsers.has(socket.userId)) {
    onlineUsers.set(socket.userId, new Set());
  }
  onlineUsers.get(socket.userId).add(socket.id);

  (async () => {
    try {
      const conversations = await Conversation.find({
        participants: socket.userId,
      }).select("_id participants");

      conversations.forEach((conv) => {
        conv.participants.forEach((participantId) => {
          if (participantId.toString() !== socket.userId) {
            io.to(participantId.toString()).emit("user_online", {
              userId: socket.userId,
            });
          }
        });
      });

      console.log(`User ${socket.userId} is now online`);
    } catch (error) {
      console.error("Failed to broadcast online status:", error);
    }
  })();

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

  socket.on("leave_conversation", (conversationId) => {
    try {
      if (!conversationId || typeof conversationId !== "string") {
        return;
      }

      socket.leave(conversationId);

      clearTypingIndicator(io, conversationId, socket.userId);

      console.log(`User ${socket.userId} left conversation ${conversationId}`);
    } catch (error) {
      console.error("Leave conversation error:", error);
    }
  });

  socket.on("send_message", async (data) => {
    try {
      const validation = validateMessageData(data);
      if (!validation.valid) {
        return socket.emit("error", {
          message: "Invalid message data",
          errors: validation.errors,
        });
      }

      const { conversationId, content, type, courtInfo } = data;

      const conversation = await Conversation.findById(conversationId);

      if (!conversation) {
        return socket.emit("error", { message: "Conversation not found" });
      }

      if (!conversation.participants.includes(socket.userId)) {
        return socket.emit("error", { message: "Not authorized" });
      }

      clearTypingIndicator(io, conversationId, socket.userId);

      // Ensure conversation has a key (migration for old conversations)
      await ensureConversationKey(conversation);
      
      // Reload conversation to get updated keys if needed
      conversation = await Conversation.findById(conversationId);

      // Try to use conversation key encryption (new format)
      let encryptedContent = null;
      let encryptionFormat = "legacy";

      // Get conversation key for encryption
      const conversationKey = await getConversationKey(conversation);
      
      if (conversationKey) {
        // Use conversation key to encrypt message (much faster than per-participant RSA)
        encryptedContent = encryptMessage(content, conversationKey);
        encryptionFormat = "conversation_key";
      }

      // Fallback to legacy per-participant encryption if conversation key not available
      if (!encryptedContent) {
        const allParticipantIds = conversation.participants.map(p => p.toString());
        const participants = await User.find({
          _id: { $in: allParticipantIds }
        }).select('_id publicKey');

        const validParticipants = participants.filter(p => {
          if (!p.publicKey) {
            console.warn(`User ${p._id} has no publicKey - skipping encryption`);
            return false;
          }
          return true;
        });

        if (validParticipants.length === 0) {
          return socket.emit("error", {
            message: "No participants have encryption keys. Please update all participants to support E2EE."
          });
        }

        encryptedContent = validParticipants.map(participant => {
          try {
            const { encryptedContent: aesEncryptedContent, encryptedAESKey } = encryptMessageHybrid(
              content,
              participant.publicKey
            );
            
            return {
              recipientId: participant._id,
              content: aesEncryptedContent,
              aesKey: encryptedAESKey
            };
          } catch (error) {
            console.error(`Failed to encrypt with hybrid for participant ${participant._id}:`, error);
            
            try {
              const encrypted = encryptMessageAsymmetric(content, participant.publicKey);
              return {
                recipientId: participant._id,
                content: encrypted
              };
            } catch (rsaError) {
              console.error(`Failed to encrypt with RSA fallback for participant ${participant._id}:`, rsaError);
              return null;
            }
          }
        }).filter(Boolean);

        if (encryptedContent.length === 0) {
          return socket.emit("error", {
            message: "Failed to encrypt message for any participants"
          });
        }
        encryptionFormat = "legacy";
      }

      const message = new Message({
        conversationId,
        sender: socket.userId,
        encryptedContent,
        encryptionFormat,
        type: type || "text",
        courtInfo,
        readBy: [{ user: socket.userId }],
      });

      await message.save();
      await message.populate("sender", "username email");

      await Conversation.findByIdAndUpdate(
        conversationId,
        {
          lastMessage: message._id,
          updatedAt: new Date(),
        }
      );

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

      const updatedConversation = await Conversation.findById(conversationId);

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

      const senderName = message.sender?.username || message.sender?.fullName || "Ai đó";
      let messagePreview = "";

      if (message.type === "text" || message.type === "court_share") {
        messagePreview = "Tin nhắn được mã hóa";
      } else if (message.type === "image") {
        messagePreview = "Đã gửi một hình ảnh";
      } else if (message.type === "file") {
        messagePreview = "Đã gửi một tệp tin";
      }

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

  socket.on("typing_start", ({ conversationId }) => {
    try {
      if (!conversationId || typeof conversationId !== "string") {
        return;
      }

      clearTypingIndicator(io, conversationId, socket.userId);

      const timeoutId = setTimeout(() => {
        clearTypingIndicator(io, conversationId, socket.userId);
      }, 3000);

      if (!typingTimeouts.has(conversationId)) {
        typingTimeouts.set(conversationId, new Map());
      }
      typingTimeouts.get(conversationId).set(socket.userId, timeoutId);

      socket.to(conversationId).emit("user_typing", {
        userId: socket.userId,
        conversationId,
      });
    } catch (error) {
      console.error("Typing start error:", error);
    }
  });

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

  socket.on("mark_as_read", async ({ conversationId, messageIds }) => {
    try {
      if (!conversationId || typeof conversationId !== "string") {
        return socket.emit("error", { message: "Invalid conversation ID" });
      }

      if (!Array.isArray(messageIds) || messageIds.length === 0) {
        return socket.emit("error", { message: "Invalid message IDs" });
      }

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

  socket.on("get_online_status", async ({ userIds }) => {
    try {
      if (!Array.isArray(userIds)) {
        return socket.emit("error", { message: "Invalid user IDs" });
      }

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

  socket.on("disconnect", async () => {
    typingTimeouts.forEach((conversationTyping, conversationId) => {
      const timeoutId = conversationTyping.get(socket.userId);
      if (timeoutId) {
        clearTimeout(timeoutId);
        conversationTyping.delete(socket.userId);
        if (conversationTyping.size === 0) {
          typingTimeouts.delete(conversationId);
        }
        io.to(conversationId).emit("user_stopped_typing", {
          userId: socket.userId,
          conversationId,
        });
      }
    });

    if (onlineUsers.has(socket.userId)) {
      const userSockets = onlineUsers.get(socket.userId);
      userSockets.delete(socket.id);

      if (userSockets.size === 0) {
        onlineUsers.delete(socket.userId);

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

          console.log(`User ${socket.userId} is now offline`);
        } catch (error) {
          console.error("Failed to broadcast offline status:", error);
        }
      }
    }
  });
};
