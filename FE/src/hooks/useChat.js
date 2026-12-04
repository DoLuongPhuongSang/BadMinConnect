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
import { decryptMessageAsync, decryptMessagesBatch } from "../utils/cryptoAsync";
import messageCache from "../utils/messageCache";
import conversationKeyCache from "../utils/conversationKeyCache";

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
  const [conversationKey, setConversationKey] = useState(null);
  const [keyLoading, setKeyLoading] = useState(true);
  const decryptingRef = useRef(new Set());

  useEffect(() => {
    const loadUserData = async () => {
      try {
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
          console.warn("Private key not cached yet, will retry once...");
          await new Promise(resolve => setTimeout(resolve, 500));
          const retryKey = await AsyncStorage.getItem('@cachedPrivateKey');
          if (retryKey) {
            setUserPrivateKey(retryKey);
            console.log("Private key loaded after retry");
          } else {
            console.error("Private key still not available after retry");
          }
        }

        if (conversationId && cachedKey) {
          try {
            const keyData = await chatService.getConversationKey(conversationId);
            if (keyData.success && keyData.encryptedConversationKey) {
              const decryptedKey = await conversationKeyCache.decryptAndCache(
                conversationId,
                keyData.encryptedConversationKey,
                cachedKey
              );
              setConversationKey(decryptedKey);
              console.log("Conversation key loaded successfully");
            }
          } catch (err) {
            console.error("Failed to load conversation key:", err);
          }
        }
      } catch (err) {
        console.error("Failed to load user data:", err);
      } finally {
        setKeyLoading(false);
      }
    };

    loadUserData();
  }, [conversationId]);

  const decryptMessageContent = useCallback(async (message) => {
    if (messageCache.has(message._id)) {
      return messageCache.get(message._id);
    }

    if (decryptingRef.current.has(message._id)) {
      return message;
    }

    decryptingRef.current.add(message._id);

    try {
      // Check if message uses conversation key but we don't have it yet
      if (message.encryptionFormat === 'conversation_key' && !conversationKey && userPrivateKey) {
        console.log("Message uses conversation key but we don't have it - fetching...");
        try {
          const keyData = await chatService.getConversationKey(conversationId);
          if (keyData.success && keyData.encryptedConversationKey) {
            const decryptedKey = await conversationKeyCache.decryptAndCache(
              conversationId,
              keyData.encryptedConversationKey,
              userPrivateKey
            );
            setConversationKey(decryptedKey);
            console.log("Conversation key fetched successfully, retrying decrypt...");

            const decryptedMessage = await decryptMessageAsync(
              message,
              decryptedKey,
              userPrivateKey,
              currentUserId
            );

            messageCache.set(message._id, decryptedMessage);
            return decryptedMessage;
          }
        } catch (keyErr) {
          console.error("Failed to fetch conversation key:", keyErr);
        }
      }

      const decryptedMessage = await decryptMessageAsync(
        message,
        conversationKey,
        userPrivateKey,
        currentUserId
      );

      messageCache.set(message._id, decryptedMessage);

      return decryptedMessage;
    } catch (err) {
      console.error("Failed to decrypt message:", err);
      return {
        ...message,
        content: "[Failed to decrypt message]",
      };
    } finally {
      decryptingRef.current.delete(message._id);
    }
  }, [currentUserId, userPrivateKey, conversationKey, conversationId]);

  const decryptMessages = useCallback(async (messagesToDecrypt) => {
    const uncachedMessages = messagesToDecrypt.filter(msg => !messageCache.has(msg._id));
    const cachedMessages = messagesToDecrypt.filter(msg => messageCache.has(msg._id));

    const cachedDecrypted = cachedMessages.map(msg => messageCache.get(msg._id));

    if (uncachedMessages.length > 0) {
      const decryptedBatch = await decryptMessagesBatch(
        uncachedMessages,
        conversationKey,
        userPrivateKey,
        currentUserId,
        20
      );

      decryptedBatch.forEach(msg => {
        if (msg.content && !msg.content.startsWith('[')) {
          messageCache.set(msg._id, msg);
        }
      });

      const allDecrypted = messagesToDecrypt.map(msg => {
        const cached = cachedDecrypted.find(c => c._id === msg._id);
        const decrypted = decryptedBatch.find(d => d._id === msg._id);
        return cached || decrypted || msg;
      });

      return allDecrypted;
    }

    return messagesToDecrypt.map(msg => {
      const cached = cachedDecrypted.find(c => c._id === msg._id);
      return cached || msg;
    });
  }, [conversationKey, userPrivateKey, currentUserId]);

  const fetchMessages = useCallback(
    async (before = null) => {
      if (!conversationId) return;

      try {
        setLoading(true);
        const data = await chatService.getMessages(conversationId, before);

        const messagesWithPlaceholder = data.messages.map(msg => ({
          ...msg,
          content: msg.content || "[Decrypting...]",
        }));

        if (before) {
          setMessages((prev) => [...messagesWithPlaceholder, ...prev]);
        } else {
          setMessages(messagesWithPlaceholder);
        }

        if (currentUserId && (userPrivateKey || conversationKey)) {
          decryptMessages(data.messages).then(decryptedMessages => {
            setMessages(prev => {
              const updated = prev.map(msg => {
                const decrypted = decryptedMessages.find(d => d._id === msg._id);
                return decrypted || msg;
              });
              return updated;
            });
          });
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
    [conversationId, currentUserId, userPrivateKey, conversationKey, decryptMessages]
  );

  useEffect(() => {
    if (conversationId && currentUserId && !keyLoading && (userPrivateKey || conversationKey)) {
      fetchMessages();
      socketService.joinConversation(conversationId);

      return () => {
        socketService.leaveConversation(conversationId);
      };
    }
  }, [conversationId, currentUserId, userPrivateKey, conversationKey, keyLoading]);

  useSocketEvent(
    "new_message",
    useCallback(
      (data) => {
        if (data.message.conversationId === conversationId) {
          const messageWithPlaceholder = {
            ...data.message,
            content: "[Decrypting...]",
          };
          setMessages((prev) => [...prev, messageWithPlaceholder]);

          decryptMessageContent(data.message).then(decryptedMessage => {
            setMessages((prev) =>
              prev.map(msg =>
                msg._id === decryptedMessage._id ? decryptedMessage : msg
              )
            );
          });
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