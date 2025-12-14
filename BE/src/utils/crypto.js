const crypto = require("crypto");
const CryptoJS = require("crypto-js");

/**
 * Asymmetric E2EE Crypto Utilities
 *
 * Approach:
 * - Each user has RSA-2048 public/private key pair
 * - Messages are encrypted with recipient's public key
 * - Only recipient's private key can decrypt the message
 * - Perfect forward secrecy with per-message encryption
 */

/**
 * Generate RSA key pair for user
 * @returns {Object} Object with publicKey and privateKey (PEM format)
 */
const generateKeyPair = () => {
  try {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: {
        type: 'spki',
        format: 'pem'
      },
      privateKeyEncoding: {
        type: 'pkcs8',
        format: 'pem'
      }
    });

    return { publicKey, privateKey };
  } catch (error) {
    throw new Error(`Key pair generation failed: ${error.message}`);
  }
};

/**
 * Encrypt message with recipient's public key (asymmetric)
 * @param {string} message - Plain text message
 * @param {string} recipientPublicKey - Recipient's RSA public key (PEM)
 * @returns {string} Base64 encoded encrypted message
 */
const encryptMessageAsymmetric = (message, recipientPublicKey) => {
  if (!message || !recipientPublicKey) {
    throw new Error("Message and recipient public key are required");
  }

  try {
    const buffer = Buffer.from(message, 'utf8');
    const encrypted = crypto.publicEncrypt(
      {
        key: recipientPublicKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256'
      },
      buffer
    );
    return encrypted.toString('base64');
  } catch (error) {
    throw new Error(`Asymmetric encryption failed: ${error.message}`);
  }
};

/**
 * Decrypt message with user's private key (asymmetric)
 * @param {string} encryptedMessage - Base64 encoded encrypted message
 * @param {string} privateKey - User's RSA private key (PEM)
 * @returns {string} Decrypted plain text message
 */
const decryptMessageAsymmetric = (encryptedMessage, privateKey) => {
  if (!encryptedMessage || !privateKey) {
    throw new Error("Encrypted message and private key are required");
  }

  try {
    const buffer = Buffer.from(encryptedMessage, 'base64');
    const decrypted = crypto.privateDecrypt(
      {
        key: privateKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256'
      },
      buffer
    );
    return decrypted.toString('utf8');
  } catch (error) {
    throw new Error(`Asymmetric decryption failed: ${error.message}`);
  }
};

// LEGACY FUNCTIONS - Keep for backward compatibility during migration
/**
 * Generate a random AES key for conversation (legacy)
 * @returns {string} Base64 encoded key
 */
const generateConversationKey = () => {
  // Generate 256-bit random key
  const key = CryptoJS.lib.WordArray.random(256 / 8);
  return CryptoJS.enc.Base64.stringify(key);
};

/**
 * Encrypt message content with conversation key (legacy)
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
 * Decrypt message content with conversation key (legacy)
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

// LEGACY FUNCTIONS - Keep for backward compatibility during migration
/**
 * Generate user's personal encryption key (legacy)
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
 * Encrypt conversation key for a specific user (legacy)
 * @param {string} conversationKey - The conversation's AES key
 * @param {string} userKey - User's personal key
 * @returns {string} Encrypted conversation key
 */
const encryptConversationKey = (conversationKey, userKey) => {
  const encrypted = CryptoJS.AES.encrypt(conversationKey, userKey);
  return encrypted.toString();
};

/**
 * Decrypt conversation key for a specific user (legacy)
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
  // New asymmetric functions
  generateKeyPair,
  encryptMessageAsymmetric,
  decryptMessageAsymmetric,

  // Legacy functions (keep during migration)
  generateConversationKey,
  encryptMessage,
  decryptMessage,
  generateUserKey,
  encryptConversationKey,
  decryptConversationKey,
  generateHash,
};
