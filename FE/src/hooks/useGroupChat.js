import { useState, useEffect, useCallback, useRef } from "react";
import socketService from "../services/socketService";
import groupMessageService from "../services/groupMessageService";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const useGroupMessages = (groupId) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem("userId").then(setCurrentUserId);
  }, []);

  // Fetch initial messages
  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await groupMessageService.getGroupMessages(groupId);
      if (response.success) {
        setMessages(response.data || []);
      }
    } catch (err) {
      console.error("Fetch group messages error:", err);
      setError(err.response?.data?.message || "Không thể tải tin nhắn");
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    if (!groupId) return;
    fetchMessages();
  }, [groupId, fetchMessages]);

  // Listen for new messages
  useEffect(() => {
    if (!groupId) return;

    const handleNewMessage = ({ message }) => {
      setMessages((prev) => [...prev, message]);
    };

    socketService.on("new_group_message", handleNewMessage);

    return () => {
      socketService.off("new_group_message", handleNewMessage);
    };
  }, [groupId]);

  // Send message
  const sendMessage = useCallback(
    (content, type = "text", courtInfo = null) => {
      if (!groupId) return;

      socketService.sendGroupMessage({
        groupId,
        content,
        type,
        courtInfo,
      });
    },
    [groupId]
  );

  // Mark messages as read
  const markAsRead = useCallback(
    (messageIds) => {
      if (!groupId || !messageIds.length) return;
      socketService.markGroupMessagesRead(groupId, messageIds);
    },
    [groupId]
  );

  return {
    messages,
    loading,
    error,
    sendMessage,
    markAsRead,
    currentUserId,
    refetch: fetchMessages,
  };
};

export const useGroupTypingIndicator = (groupId) => {
  const [typingUsers, setTypingUsers] = useState([]);
  const typingTimeoutsRef = useRef(new Map());

  useEffect(() => {
    if (!groupId) return;

    const handleUserTyping = ({ userId }) => {
      setTypingUsers((prev) => {
        if (!prev.includes(userId)) {
          return [...prev, userId];
        }
        return prev;
      });

      // Auto-remove after 3 seconds
      if (typingTimeoutsRef.current.has(userId)) {
        clearTimeout(typingTimeoutsRef.current.get(userId));
      }

      const timeout = setTimeout(() => {
        setTypingUsers((prev) => prev.filter((id) => id !== userId));
        typingTimeoutsRef.current.delete(userId);
      }, 3000);

      typingTimeoutsRef.current.set(userId, timeout);
    };

    const handleUserStoppedTyping = ({ userId }) => {
      setTypingUsers((prev) => prev.filter((id) => id !== userId));
      if (typingTimeoutsRef.current.has(userId)) {
        clearTimeout(typingTimeoutsRef.current.get(userId));
        typingTimeoutsRef.current.delete(userId);
      }
    };

    socketService.on("user_typing_group", handleUserTyping);
    socketService.on("user_stopped_typing_group", handleUserStoppedTyping);

    return () => {
      socketService.off("user_typing_group", handleUserTyping);
      socketService.off("user_stopped_typing_group", handleUserStoppedTyping);

      // Clear all timeouts
      typingTimeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
      typingTimeoutsRef.current.clear();
    };
  }, [groupId]);

  const startTyping = useCallback(() => {
    if (!groupId) return;
    socketService.startTypingGroup(groupId);
  }, [groupId]);

  const stopTyping = useCallback(() => {
    if (!groupId) return;
    socketService.stopTypingGroup(groupId);
  }, [groupId]);

  return {
    typingUsers,
    startTyping,
    stopTyping,
  };
};
