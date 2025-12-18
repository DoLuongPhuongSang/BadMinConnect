// Polyfill for crypto.getRandomValues in React Native
import "react-native-get-random-values";
import CryptoJS from "crypto-js";
import jsrsasign from "jsrsasign";
import keyStorage from "./sqliteKeyStorage";
import AsyncStorage from "@react-native-async-storage/async-storage";
import forge from "node-forge";

/**
 * Asymmetric E2EE Crypto Utilities for Frontend
 *
 * Handles client-side key generation and decryption of messages using RSA private keys
 * Messages are encrypted on backend using recipient's public keys
 * Private keys are stored securely in SQLite encrypted with user password
 */

/**
 * Generate RSA key pair on device
 * @returns {Object} Object with publicKey and privateKey (PEM format)
 */
export const generateKeyPairOnDevice = () => {
  try {
    // Generate RSA-2048 key pair
    const keyPair = jsrsasign.KEYUTIL.generateKeypair("RSA", 2048);
    
    // Convert to PEM format
    const publicKey = jsrsasign.KEYUTIL.getPEM(keyPair.pubKeyObj, "PKCS8PUB");
    const privateKey = jsrsasign.KEYUTIL.getPEM(keyPair.prvKeyObj, "PKCS8PRV");
    
    return { publicKey, privateKey };
  } catch (error) {
    console.error("Failed to generate key pair:", error);
    throw new Error(`Key generation failed: ${error.message}`);
  }
};

/**
 * Store user's key pair securely in SQLite
 * @param {string} userId - User ID
 * @param {string} publicKey - RSA public key (PEM)
 * @param {string} privateKey - RSA private key (PEM)
 * @param {string} password - User password for encryption
 */
export const storeUserKeys = async (userId, publicKey, privateKey, password) => {
  try {
    await keyStorage.storeKeys(userId, publicKey, privateKey, password);
    console.log("✅ User keys stored securely in SQLite");
  } catch (error) {
    console.error("Failed to store user keys:", error);
    throw error;
  }
};

/**
 * Retrieve user's private key from SQLite
 * @param {string} userId - User ID
 * @param {string} password - User password
 * @returns {Promise<string|null>} Decrypted private key or null
 */
export const getUserPrivateKey = async (userId, password) => {
  try {
    return await keyStorage.getPrivateKey(userId, password);
  } catch (error) {
    console.error("Failed to retrieve private key:", error);
    return null;
  }
};

/**
 * Get user's public key from SQLite (no password needed)
 * @param {string} userId - User ID
 * @returns {Promise<string|null>} Public key or null
 */
export const getUserPublicKey = async (userId) => {
  try {
    return await keyStorage.getPublicKey(userId);
  } catch (error) {
    console.error("Failed to retrieve public key:", error);
    return null;
  }
};

/**
 * Check if user has keys stored
 * @param {string} userId - User ID
 * @returns {Promise<boolean>} True if keys exist
 */
export const hasUserKeys = async (userId) => {
  try {
    return await keyStorage.hasKeys(userId);
  } catch (error) {
    console.error("Failed to check keys:", error);
    return false;
  }
};

/**
 * Clear user's private key (on logout)
 * @param {string} userId - User ID
 */
export const clearUserPrivateKey = async (userId) => {
  try {
    await keyStorage.deleteKeys(userId);
    console.log("✅ User keys cleared");
  } catch (error) {
    console.error("Failed to clear user private key:", error);
  }
};

/**
 * Decrypt message using user's RSA private key (asymmetric)
 * @param {string} encryptedMessage - Base64 encoded encrypted message
 * @param {string} privateKey - User's RSA private key (PEM format)
 * @returns {string} Decrypted plain text message
 */
export const decryptMessageAsymmetric = (encryptedMessage, privateKey) => {
  if (!encryptedMessage || !privateKey) {
    throw new Error("Encrypted message and private key are required");
  }

  try {
    // Parse PEM private key
    const privateKeyObj = forge.pki.privateKeyFromPem(privateKey);

    // Decode base64 encrypted message to bytes
    const encryptedBytes = forge.util.decode64(encryptedMessage);

    // Decrypt using RSA-OAEP with SHA256
    // This matches backend: RSA_PKCS1_OAEP_PADDING with oaepHash: 'sha256'
    const decryptedBytes = privateKeyObj.decrypt(encryptedBytes, 'RSA-OAEP', {
      md: forge.md.sha256.create(),
    });

    if (!decryptedBytes) {
      throw new Error("Decryption failed - invalid key or corrupted data");
    }

    // Convert from binary string to UTF-8 (for Vietnamese and other multibyte chars)
    const decrypted = forge.util.decodeUtf8(decryptedBytes);

    return decrypted;
  } catch (error) {
    console.error("RSA decryption error:", error);
    throw new Error(`Failed to decrypt message: ${error.message}`);
  }
};

/**
 * Decrypt message content for current user from encryptedContent array
 * @param {Array} encryptedContent - Array of encrypted content per recipient
 * @param {string} currentUserId - Current user's ID
 * @param {string} privateKey - User's private key
 * @returns {string} Decrypted message content
 */
export const decryptMessageForUser = (encryptedContent, currentUserId, privateKey) => {
  if (!encryptedContent || !Array.isArray(encryptedContent) || !currentUserId || !privateKey) {
    return "[Unable to decrypt - missing data]";
  }

  // Find encrypted content for current user
  const userEncryptedContent = encryptedContent.find(
    ec => ec.recipientId === currentUserId
  );

  if (!userEncryptedContent) {
    return "[Message not encrypted for you]";
  }

  try {
    return decryptMessageAsymmetric(userEncryptedContent.content, privateKey);
  } catch (error) {
    console.error("Failed to decrypt message for user:", error);
    return "[Failed to decrypt message]";
  }
};
