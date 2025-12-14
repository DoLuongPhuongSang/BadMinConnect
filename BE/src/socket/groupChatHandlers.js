const GroupMessage = require("../models/GroupMessage");
const GroupMember = require("../models/GroupMember");
const Group = require("../models/Group");

// Track typing users in groups
const groupTypingTimeouts = new Map(); // groupId -> Map<userId, timeoutId>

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

// Clear typing indicator for a user in a group
const clearGroupTypingIndicator = (io, groupId, userId) => {
  const groupTyping = groupTypingTimeouts.get(groupId);
  if (groupTyping) {
    const timeoutId = groupTyping.get(userId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      groupTyping.delete(userId);
      if (groupTyping.size === 0) {
        groupTypingTimeouts.delete(groupId);
      }
      io.to(`group_${groupId}`).emit("user_stopped_typing_group", {
        userId,
        groupId,
      });
    }
  }
};

module.exports = (io, socket) => {
  // Join group room - automatically called when user opens group chat
  socket.on("join_group_room", async (groupId) => {
    try {
      if (!groupId || typeof groupId !== "string") {
        return socket.emit("error", { message: "Invalid group ID" });
      }

      // Check if user is a member of the group
      const membership = await GroupMember.findOne({
        group: groupId,
        user: socket.userId,
        status: "joined",
      });

      if (!membership) {
        return socket.emit("error", {
          message: "You are not a member of this group",
        });
      }

      const roomName = `group_${groupId}`;
      socket.join(roomName);
      console.log(`User ${socket.userId} joined group room ${roomName}`);

      // Notify other members that user joined
      socket.to(roomName).emit("user_joined_group_room", {
        userId: socket.userId,
        groupId,
      });
    } catch (error) {
      console.error("Join group room error:", error);
      socket.emit("error", { message: "Failed to join group room" });
    }
  });

  // Leave group room
  socket.on("leave_group_room", (groupId) => {
    try {
      if (!groupId || typeof groupId !== "string") {
        return;
      }

      const roomName = `group_${groupId}`;
      socket.leave(roomName);

      // Clear typing indicator if any
      clearGroupTypingIndicator(io, groupId, socket.userId);

      console.log(`User ${socket.userId} left group room ${roomName}`);

      // Notify other members that user left
      socket.to(roomName).emit("user_left_group_room", {
        userId: socket.userId,
        groupId,
      });
    } catch (error) {
      console.error("Leave group room error:", error);
    }
  });

  // Send group message
  socket.on("send_group_message", async (data) => {
    try {
      const { groupId, content, type, courtInfo } = data;

      if (!groupId || !content) {
        return socket.emit("error", {
          message: "Group ID and content are required",
        });
      }

      // Check if user is a member of the group
      const membership = await GroupMember.findOne({
        group: groupId,
        user: socket.userId,
        status: "joined",
      });

      if (!membership) {
        return socket.emit("error", {
          message: "You are not a member of this group",
        });
      }

      // Check group exists
      const group = await Group.findById(groupId);
      if (!group) {
        return socket.emit("error", { message: "Group not found" });
      }

      // Clear typing indicator when message is sent
      clearGroupTypingIndicator(io, groupId, socket.userId);

      // Sanitize content
      const finalContent =
        type === "text" ? sanitizeContent(content) : content;

      // Create group message
      const message = new GroupMessage({
        groupId,
        sender: socket.userId,
        content: finalContent,
        type: type || "text",
        courtInfo,
        readBy: [{ user: socket.userId }],
      });

      await message.save();
      await message.populate("sender", "username email");

      // Emit new message to group room
      const roomName = `group_${groupId}`;
      io.to(roomName).emit("new_group_message", {
        message: {
          _id: message._id,
          groupId: message.groupId,
          sender: message.sender,
          content: message.content,
          type: message.type,
          courtInfo: message.courtInfo,
          readBy: message.readBy,
          createdAt: message.createdAt,
          updatedAt: message.updatedAt,
        },
      });

      console.log(`Message sent to group ${groupId} by user ${socket.userId}`);
    } catch (error) {
      console.error("Send group message error:", error);
      socket.emit("error", { message: "Failed to send message" });
    }
  });

  // Typing start in group
  socket.on("typing_start_group", ({ groupId }) => {
    try {
      if (!groupId || typeof groupId !== "string") {
        return;
      }

      // Clear existing timeout
      clearGroupTypingIndicator(io, groupId, socket.userId);

      // Set new timeout (auto-stop after 3 seconds)
      const timeoutId = setTimeout(() => {
        clearGroupTypingIndicator(io, groupId, socket.userId);
      }, 3000);

      // Track timeout
      if (!groupTypingTimeouts.has(groupId)) {
        groupTypingTimeouts.set(groupId, new Map());
      }
      groupTypingTimeouts.get(groupId).set(socket.userId, timeoutId);

      // Emit typing event to group room (except sender)
      const roomName = `group_${groupId}`;
      socket.to(roomName).emit("user_typing_group", {
        userId: socket.userId,
        groupId,
      });
    } catch (error) {
      console.error("Typing start group error:", error);
    }
  });

  // Typing stop in group
  socket.on("typing_stop_group", ({ groupId }) => {
    try {
      if (!groupId || typeof groupId !== "string") {
        return;
      }

      clearGroupTypingIndicator(io, groupId, socket.userId);
    } catch (error) {
      console.error("Typing stop group error:", error);
    }
  });

  // Mark group messages as read
  socket.on("mark_group_messages_read", async ({ groupId, messageIds }) => {
    try {
      if (!groupId || typeof groupId !== "string") {
        return socket.emit("error", { message: "Invalid group ID" });
      }

      if (!Array.isArray(messageIds) || messageIds.length === 0) {
        return socket.emit("error", { message: "Invalid message IDs" });
      }

      // Limit to 100 messages
      const limitedMessageIds = messageIds.slice(0, 100);

      await GroupMessage.updateMany(
        {
          _id: { $in: limitedMessageIds },
          groupId,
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

      const roomName = `group_${groupId}`;
      socket.to(roomName).emit("group_messages_read", {
        groupId,
        messageIds: limitedMessageIds,
        userId: socket.userId,
      });
    } catch (error) {
      console.error("Mark group messages read error:", error);
      socket.emit("error", { message: "Failed to mark messages as read" });
    }
  });

  // Cleanup on disconnect - clear all group typing indicators
  socket.on("disconnect", () => {
    groupTypingTimeouts.forEach((groupTyping, groupId) => {
      const timeoutId = groupTyping.get(socket.userId);
      if (timeoutId) {
        clearTimeout(timeoutId);
        groupTyping.delete(socket.userId);
        if (groupTyping.size === 0) {
          groupTypingTimeouts.delete(groupId);
        }
        io.to(`group_${groupId}`).emit("user_stopped_typing_group", {
          userId: socket.userId,
          groupId,
        });
      }
    });
  });
};
