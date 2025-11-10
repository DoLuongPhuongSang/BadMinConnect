import { useState, useEffect, useCallback } from "react";
import { useSocketEvent } from "./useSocket";
import socketService from "../services/socketService";
import chatService from "../services/chatService";

export const useConversations = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await chatService.getConversations();
      setConversations(data.conversations);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useSocketEvent(
    "conversation_updated",
    useCallback((data) => {
      setConversations((prev) => {
        const index = prev.findIndex((c) => c._id === data.conversationId);
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            lastMessage: data.lastMessage,
            unreadCount: data.unreadCount,
            updatedAt: new Date(),
          };

          return updated.sort(
            (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
          );
        }
        return prev;
      });
    }, [])
  );

  return { conversations, loading, error, refetch: fetchConversations };
};

export const useMessages = (conversationId) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const fetchMessages = useCallback(
    async (before = null) => {
      if (!conversationId) return;
      try {
        setLoading(true);
        const data = await chatService.getMessages(conversationId, before);
        if (before) {
          setMessages((prev) => [...data.messages, ...prev]);
        } else {
          setMessages(data.messages);
        }
        setHasMore(data.messages.length >= 50);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [conversationId]
  );

  useEffect(() => {
    if (conversationId) {
      fetchMessages();
      socketService.joinConversation(conversationId);
      return () => {
        socketService.leaveConversation(conversationId);
      };
    }
  }, [conversationId, fetchMessages]);

  useSocketEvent(
    "new_message",
    useCallback(
      (data) => {
        if (data.message.conversationId === conversationId) {
          setMessages((prev) => [...prev, data.message]);
        }
      },
      [conversationId]
    )
  );

  useSocketEvent(
    "messages_read",
    useCallback(
      (data) => {
        if (data.conversationId === conversationId) {
          setMessages((prev) =>
            prev.map((msg) => {
              if (data.messageIds.includes(msg._id)) {
                return {
                  ...msg,
                  readBy: [
                    ...(msg.readBy || []),
                    { user: data.userId, readAt: new Date() },
                  ],
                };
              }
              return msg;
            })
          );
        }
      },
      [conversationId]
    )
  );

  const sendMessage = useCallback(
    async (content, type = "text", courtInfo = null) => {
      if (!conversationId) return;
      socketService.sendMessage({
        conversationId,
        content,
        type,
        courtInfo,
      });
    },
    [conversationId]
  );

  const markAsRead = useCallback(
    (messageIds) => {
      if (!conversationId || !messageIds.length) return;
      socketService.markAsRead(conversationId, messageIds);
    },
    [conversationId]
  );

  return {
    messages,
    loading,
    error,
    hasMore,
    sendMessage,
    markAsRead,
    loadMore: () => fetchMessages(messages[0]?.createdAt),
  };
};

export const useTypingIndicator = (conversationId) => {
  const [typingUsers, setTypingUsers] = useState([]);

  useSocketEvent(
    "user_typing",
    useCallback(
      (data) => {
        if (data.conversationId === conversationId) {
          setTypingUsers((prev) => {
            if (!prev.includes(data.userId)) {
              return [...prev, data.userId];
            }
            return prev;
          });
        }
      },
      [conversationId]
    )
  );

  useSocketEvent(
    "user_stopped_typing",
    useCallback(
      (data) => {
        if (data.conversationId === conversationId) {
          setTypingUsers((prev) => prev.filter((id) => id !== data.userId));
        }
      },
      [conversationId]
    )
  );

  const startTyping = useCallback(() => {
    socketService.startTyping(conversationId);
  }, [conversationId]);

  const stopTyping = useCallback(() => {
    socketService.stopTyping(conversationId);
  }, [conversationId]);

  return { typingUsers, startTyping, stopTyping };
};
