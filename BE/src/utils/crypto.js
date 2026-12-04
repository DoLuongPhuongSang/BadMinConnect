const CryptoJS = require("crypto-js");

/**
 * E2EE Crypto Utilities
 *
 * Approach:
 * - Each conversation has a shared symmetric AES key
 * - Messages are encrypted with conversation key
 * - Conversation keys are stored encrypted for each participant
 */

/**
 * Generate a random AES key for conversation
 * @returns {string} Base64 encoded key
 */
const generateConversationKey = () => {
  // Generate 256-bit random key
  const key = CryptoJS.lib.WordArray.random(256 / 8);
  return CryptoJS.enc.Base64.stringify(key);
};

/**
 * Encrypt message content with conversation key
 * @param {string} content - Plain text message
 * @param {string} conversationKey - Base64 encoded AES key
 * @returns {string} Encrypted message (base64)
 */
const encryptMessage = (content, conversationKey) => {
  if (!content || !conversationKey) {
    throw new Error("Content and conversation key are required");
  }

  const encrypted = CryptoJS.AES.encrypt(content, conversationKey);
  return encrypted.toString();
};

/**
 * Decrypt message content with conversation key
 * @param {string} encryptedContent - Encrypted message
 * @param {string} conversationKey - Base64 encoded AES key
 * @returns {string} Decrypted plain text
 */
const decryptMessage = (encryptedContent, conversationKey) => {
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
    throw new Error(`Decryption error: ${error.message}`);
  }
};

/**
 * Generate user's personal encryption key
 * This key is used to encrypt conversation keys
 * @param {string} userId - User ID
 * @param {string} password - User password (for key derivation)
 * @returns {string} Base64 encoded personal key
 */
const generateUserKey = (userId, password) => {
  // Derive key from userId and password using PBKDF2
  const salt = CryptoJS.SHA256(userId).toString();
  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: 1000,
  });

  return CryptoJS.enc.Base64.stringify(key);
};

/**
 * Encrypt conversation key for a specific user
 * @param {string} conversationKey - The conversation's AES key
 * @param {string} userKey - User's personal key
 * @returns {string} Encrypted conversation key
 */
const encryptConversationKey = (conversationKey, userKey) => {
  const encrypted = CryptoJS.AES.encrypt(conversationKey, userKey);
  return encrypted.toString();
};

/**
 * Decrypt conversation key for a specific user
 * @param {string} encryptedConversationKey - Encrypted conversation key
 * @param {string} userKey - User's personal key
 * @returns {string} Decrypted conversation key
 */
const decryptConversationKey = (encryptedConversationKey, userKey) => {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedConversationKey, userKey);
    const key = decrypted.toString(CryptoJS.enc.Utf8);

    if (!key) {
      throw new Error("Failed to decrypt conversation key");
    }

    return key;
  } catch (error) {
    throw new Error(`Conversation key decryption error: ${error.message}`);
  }
};

/**
 * Generate hash for integrity check
 * @param {string} content - Content to hash
 * @returns {string} SHA256 hash
 */
const generateHash = (content) => {
  return CryptoJS.SHA256(content).toString();
};

module.exports = {
  generateConversationKey,
  encryptMessage,
  decryptMessage,
  generateUserKey,
  encryptConversationKey,
  decryptConversationKey,
  generateHash,
};
