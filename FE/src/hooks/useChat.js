import { useState, useEffect, useCallback, useRef } from "react";
import { useSocketEvent } from "./useSocket";
import socketService from "../services/socketService";
import chatService from "../services/chatService";
import {
  initConversationKey,
  encryptMessage,
  decryptMessage,
  getCachedConversationKey,
  clearConversationKeyCache,
} from "../utils/crypto";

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

  // E2EE state
  const [e2eeEnabled, setE2eeEnabled] = useState(false);
  const conversationKeyRef = useRef(null);

  // Decrypt a single message
  const decryptMessageContent = useCallback((message) => {
    if (!message.isEncrypted || !conversationKeyRef.current) {
      return message;
    }

    try {
      const decryptedContent = decryptMessage(
        message.content,
        conversationKeyRef.current
      );

      return {
        ...message,
        content: decryptedContent,
      };
    } catch (err) {
      console.error("❌ Failed to decrypt message:", err);
      return {
        ...message,
        content: "[Encrypted message - failed to decrypt]",
      };
    }
  }, []);

  // Fetch and decrypt messages
  const fetchMessages = useCallback(
    async (before = null) => {
      if (!conversationId) return;

      try {
        setLoading(true);
        const data = await chatService.getMessages(conversationId, before);

        // E2EE: Initialize conversation key if available
        if (data.encryptedKey && !conversationKeyRef.current) {
          try {
            const convKey = await initConversationKey(
              conversationId,
              data.encryptedKey
            );
            conversationKeyRef.current = convKey;
            setE2eeEnabled(true);
            console.log("✅ E2EE: Conversation key initialized");
          } catch (err) {
            console.error("❌ E2EE: Failed to init conversation key:", err);
            setE2eeEnabled(false);
          }
        }

        // Decrypt messages if E2EE enabled
        const decryptedMessages = data.messages.map(decryptMessageContent);

        if (before) {
          setMessages((prev) => [...decryptedMessages, ...prev]);
        } else {
          setMessages(decryptedMessages);
        }

        setHasMore(data.messages.length >= 50);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error("❌ Fetch messages error:", err);
      } finally {
        setLoading(false);
      }
    },
    [conversationId, decryptMessageContent]
  );

  useEffect(() => {
    if (conversationId) {
      fetchMessages();
      socketService.joinConversation(conversationId);

      return () => {
        socketService.leaveConversation(conversationId);
        // Clear cached conversation key when leaving
        clearConversationKeyCache(conversationId);
        conversationKeyRef.current = null;
      };
    }
  }, [conversationId, fetchMessages]);

  // Listen for new messages and decrypt
  useSocketEvent(
    "new_message",
    useCallback(
      (data) => {
        if (data.message.conversationId === conversationId) {
          const decryptedMessage = decryptMessageContent(data.message);
          setMessages((prev) => [...prev, decryptedMessage]);
        }
      },
      [conversationId, decryptMessageContent]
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

  // Send message with E2EE encryption
  const sendMessage = useCallback(
    async (content, type = "text", courtInfo = null) => {
      if (!conversationId) return;

      let finalContent = content;
      let isEncrypted = false;

      // E2EE: Encrypt if enabled and conversation key available
      if (e2eeEnabled && conversationKeyRef.current && type === "text") {
        try {
          finalContent = encryptMessage(content, conversationKeyRef.current);
          isEncrypted = true;
          console.log("✅ E2EE: Message encrypted before sending");
        } catch (err) {
          console.error("❌ E2EE: Failed to encrypt message:", err);
          // Fallback to plaintext
          finalContent = content;
          isEncrypted = false;
        }
      }

      socketService.sendMessage({
        conversationId,
        content: finalContent,
        type,
        courtInfo,
        isEncrypted,
      });
    },
    [conversationId, e2eeEnabled]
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
    e2eeEnabled, // Expose E2EE status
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
