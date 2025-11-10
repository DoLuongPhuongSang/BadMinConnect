const Message = require("../models/Message");
const Conversation = require("../models/Conversation");

module.exports = (io, socket) => {
  socket.on("join_conversation", async (conversationId) => {
    try {
      socket.join(conversationId);
      console.log(
        `User ${socket.userId} joined conversation ${conversationId}`
      );
    } catch (error) {
      socket.emit("error", { message: "Failed to join conversation" });
    }
  });
  socket.on("leave_conversation", (conversationId) => {
    socket.leave(conversationId);
    console.log(`User ${socket.userId} left conversation ${conversationId}`);
  });

  socket.on("send_message", async (data) => {
    try {
      const { conversationId, content, type, courtInfo } = data;
      const conversation = await Conversation.findById(conversationId);

      if (!conversation) {
        return socket.emit("error", { message: "Conversation not found" });
      }

      if (!conversation.participants.includes(socket.userId)) {
        return socket.emit("error", { message: "Not authorized" });
      }

      const message = new Message({
        conversationId,
        sender: socket.userId,
        content,
        type: type || "text",
        courtInfo,
        readBy: [{ user: socket.userId }],
      });
      await message.save();
      await message.populate("sender", "username email");

      conversation.lastMessage = message._id;

      conversation.participants.forEach((participantId) => {
        if (participantId.toString() !== socket.userId.toString()) {
          const currentCount =
            conversation.unreadCount.get(participantId.toString()) || 0;
          conversation.unreadCount.set(
            participantId.toString(),
            currentCount + 1
          );
        }
      });
      await conversation.save();

      io.to(conversationId).emit("new_message", {
        message: {
          _id: message._id,
          conversationId: message.conversationId,
          sender: message.sender,
          content: message.content,
          type: message.type,
          courtInfo: message.courtInfo,
          readBy: message.readBy,
          createdAt: message.createdAt,
          updatedAt: message.updatedAt,
        },
      });

      conversation.participants.forEach((participantId) => {
        if (participantId.toString() !== socket.userId.toString()) {
          io.to(participantId.toString()).emit("conversation_updated", {
            conversationId: conversation._id,
            lastMessage: message,
            unreadCount:
              conversation.unreadCount.get(participantId.toString()) || 0,
          });
        }
      });
    } catch (error) {
      console.error("Send message error:", error);
      socket.emit("error", { message: "Failed to send message" });
    }
  });

  socket.on("typing_start", ({ conversationId }) => {
    socket.to(conversationId).emit("user_typing", {
      userId: socket.userId,
      conversationId,
    });
  });

  socket.on("typing_stop", ({ conversationId }) => {
    socket.to(conversationId).emit("user_stopped_typing", {
      userId: socket.userId,

      conversationId,
    });
  });

  socket.on("mark_as_read", async ({ conversationId, messageIds }) => {
    try {
      await Message.updateMany(
        {
          _id: { $in: messageIds },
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

      const conversation = await Conversation.findById(conversationId);
      if (conversation) {
        conversation.unreadCount.set(socket.userId.toString(), 0);
        await conversation.save();
      }

      socket.to(conversationId).emit("messages_read", {
        conversationId,
        messageIds,
        userId: socket.userId,
      });
    } catch (error) {
      console.error("Mark as read error:", error);
    }
  });

  socket.on("get_online_status", async ({ userIds }) => {
    const onlineUsers = [];
    for (const userId of userIds) {
      const sockets = await io.in(userId.toString()).fetchSockets();
      if (sockets.length > 0) {
        onlineUsers.push(userId);
      }
    }
    socket.emit("online_status", { onlineUsers });
  });
};
