import { useState, useEffect, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSocketEvent } from "./useSocket";
import socketService from "../services/socketService";
import chatService from "../services/chatService";
import {
  decryptMessageAsymmetric,
  decryptMessageForUser,
  getUserPrivateKey,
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
  const [currentUserId, setCurrentUserId] = useState(null);
  const [userPrivateKey, setUserPrivateKey] = useState(null);

  // Load user's private key and ID on mount
  useEffect(() => {
    const loadUserData = async () => {
      try {
        // Get current user ID from storage
        const storedUser = await AsyncStorage.getItem('user');
        if (!storedUser) {
          console.warn("No user data found");
          return;
        }

        const userData = JSON.parse(storedUser);
        const userId = userData.id;
        setCurrentUserId(userId);

        const cachedKey = await AsyncStorage.getItem('@cachedPrivateKey');
        if (cachedKey) {
          setUserPrivateKey(cachedKey);
          console.log("Using cached private key");
        } else {
          console.warn("Private key not cached yet, will retry...");
          const retryDelays = [500, 1000, 2000];

          for (const delay of retryDelays) {
            await new Promise(resolve => setTimeout(resolve, delay));
            const retryKey = await AsyncStorage.getItem('@cachedPrivateKey');
            if (retryKey) {
              setUserPrivateKey(retryKey);
              console.log(`Private key loaded after ${delay}ms retry`);
              return;
            }
          }

          console.error("Private key not available after retries, messages may not decrypt");
        }
      } catch (err) {
        console.error("Failed to load user data:", err);
      }
    };

    loadUserData();
  }, []);

  // Decrypt a single message for current user
  const decryptMessageContent = useCallback((message) => {
    if (!message.encryptedContent || !currentUserId || !userPrivateKey) {
      return {
        ...message,
        content: "[Unable to decrypt - missing keys]",
      };
    }

    try {
      const decryptedContent = decryptMessageForUser(
        message.encryptedContent,
        currentUserId,
        userPrivateKey
      );

      return {
        ...message,
        content: decryptedContent,
      };
    } catch (err) {
      console.error("Failed to decrypt message:", err);
      return {
        ...message,
        content: "[Failed to decrypt message]",
      };
    }
  }, [currentUserId, userPrivateKey]);

  // Fetch and decrypt messages
  const fetchMessages = useCallback(
    async (before = null) => {
      if (!conversationId) return;

      try {
        setLoading(true);
        const data = await chatService.getMessages(conversationId, before);

        // Decrypt messages for current user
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
        console.error("Fetch messages error:", err);
      } finally {
        setLoading(false);
      }
    },
    [conversationId, decryptMessageContent]
  );

  useEffect(() => {
    if (conversationId && currentUserId && userPrivateKey) {
      fetchMessages();
      socketService.joinConversation(conversationId);

      return () => {
        socketService.leaveConversation(conversationId);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, currentUserId, userPrivateKey]);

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

  // Send message (encryption happens on backend)
  const sendMessage = useCallback(
    async (content, type = "text", courtInfo = null) => {
      if (!conversationId) return;

      // Send plaintext - backend will encrypt for each recipient
      socketService.sendMessage({
        conversationId,
        content, // Plaintext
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
