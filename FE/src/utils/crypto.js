// Polyfill for crypto.getRandomValues in React Native
import "react-native-get-random-values";
import CryptoJS from "crypto-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * E2EE Crypto Utilities for Frontend
 *
 * Handles client-side encryption/decryption of messages
 */

// Cache for conversation keys
const conversationKeysCache = new Map();

/**
 * Generate user's personal encryption key from userId and password
 * @param {string} userId - User ID
 * @param {string} password - User password
 * @returns {string} Base64 encoded user key
 */
export const generateUserKey = (userId, password) => {
  const salt = CryptoJS.SHA256(userId).toString();
  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: 1000,
  });

  return CryptoJS.enc.Base64.stringify(key);
};

/**
 * Store user's encryption key securely
 * @param {string} userKey - User's personal key
 */
export const storeUserKey = async (userKey) => {
  try {
    await AsyncStorage.setItem("@userEncryptionKey", userKey);
  } catch (error) {
    console.error("Failed to store user key:", error);
    throw error;
  }
};

/**
 * Retrieve user's encryption key
 * @returns {Promise<string|null>} User's personal key or null
 */
export const getUserKey = async () => {
  try {
    return await AsyncStorage.getItem("@userEncryptionKey");
  } catch (error) {
    console.error("Failed to retrieve user key:", error);
    return null;
  }
};

/**
 * Clear user's encryption key (on logout)
 */
export const clearUserKey = async () => {
  try {
    await AsyncStorage.removeItem("@userEncryptionKey");
    conversationKeysCache.clear();
  } catch (error) {
    console.error("Failed to clear user key:", error);
  }
};

/**
 * Decrypt conversation key using user's personal key
 * @param {string} encryptedConversationKey - Encrypted conversation key
 * @param {string} userKey - User's personal key
 * @returns {string} Decrypted conversation key
 */
export const decryptConversationKey = (encryptedConversationKey, userKey) => {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedConversationKey, userKey);
    const key = decrypted.toString(CryptoJS.enc.Utf8);

    if (!key) {
      throw new Error("Failed to decrypt conversation key");
    }

    return key;
  } catch (error) {
    console.error("Conversation key decryption error:", error);
    throw new Error(`Failed to decrypt conversation key: ${error.message}`);
  }
};

/**
 * Cache conversation key for quick access
 * @param {string} conversationId - Conversation ID
 * @param {string} conversationKey - Decrypted conversation key
 */
export const cacheConversationKey = (conversationId, conversationKey) => {
  conversationKeysCache.set(conversationId, conversationKey);
};

/**
 * Get cached conversation key
 * @param {string} conversationId - Conversation ID
 * @returns {string|null} Cached conversation key or null
 */
export const getCachedConversationKey = (conversationId) => {
  return conversationKeysCache.get(conversationId) || null;
};

/**
 * Encrypt message content
 * @param {string} content - Plain text message
 * @param {string} conversationKey - Conversation's AES key
 * @returns {string} Encrypted message
 */
export const encryptMessage = (content, conversationKey) => {
  if (!content || !conversationKey) {
    throw new Error("Content and conversation key are required");
  }

  try {
    console.log("Message before encryption:", content);
    const encrypted = CryptoJS.AES.encrypt(content, conversationKey);
    return encrypted.toString();
  } catch (error) {
    console.error("Encryption error:", error);
    throw new Error(`Failed to encrypt message: ${error.message}`);
  }
};

/**
 * Decrypt message content
 * @param {string} encryptedContent - Encrypted message
 * @param {string} conversationKey - Conversation's AES key
 * @returns {string} Decrypted plain text
 */
export const decryptMessage = (encryptedContent, conversationKey) => {
  if (!encryptedContent || !conversationKey) {
    throw new Error("Encrypted content and conversation key are required");
  }

  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedContent, conversationKey);
    const plaintext = decrypted.toString(CryptoJS.enc.Utf8);

    if (!plaintext) {
      throw new Error("Decryption failed - invalid key or corrupted data");
    }

    return plaintext;
  } catch (error) {
    console.error("Decryption error:", error);
    throw new Error(`Failed to decrypt message: ${error.message}`);
  }
};

/**
 * Initialize conversation key for a conversation
 * @param {string} conversationId - Conversation ID
 * @param {string} encryptedConversationKey - Encrypted conversation key for this user
 * @returns {Promise<string>} Decrypted conversation key
 */
export const initConversationKey = async (
  conversationId,
  encryptedConversationKey
) => {
  try {
    // Check cache first
    const cached = getCachedConversationKey(conversationId);
    if (cached) {
      return cached;
    }

    // Get user's personal key
    const userKey = await getUserKey();
    if (!userKey) {
      throw new Error("User encryption key not found. Please re-login.");
    }

    // Decrypt conversation key
    const conversationKey = decryptConversationKey(
      encryptedConversationKey,
      userKey
    );

    // Cache it
    cacheConversationKey(conversationId, conversationKey);

    return conversationKey;
  } catch (error) {
    console.error("Failed to initialize conversation key:", error);
    throw error;
  }
};

/**
 * Clear conversation key cache (useful when leaving conversation)
 * @param {string} conversationId - Conversation ID
 */
export const clearConversationKeyCache = (conversationId) => {
  if (conversationId) {
    conversationKeysCache.delete(conversationId);
  } else {
    conversationKeysCache.clear();
  }
};
