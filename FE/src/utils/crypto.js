// Polyfill for crypto.getRandomValues in React Native
import "react-native-get-random-values";
import CryptoJS from "crypto-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import forge from "node-forge";

/**
 * Asymmetric E2EE Crypto Utilities for Frontend
 *
 * Handles client-side decryption of messages using RSA private keys
 * Messages are encrypted on backend using recipient's public keys
 */

/**
 * Store user's RSA private key securely
 * @param {string} privateKey - User's RSA private key (PEM format)
 */
export const storeUserPrivateKey = async (privateKey) => {
  try {
    await AsyncStorage.setItem("@userPrivateKey", privateKey);
  } catch (error) {
    console.error("Failed to store user private key:", error);
    throw error;
  }
};

/**
 * Retrieve user's RSA private key
 * @returns {Promise<string|null>} User's private key or null
 */
export const getUserPrivateKey = async () => {
  try {
    return await AsyncStorage.getItem("@userPrivateKey");
  } catch (error) {
    console.error("Failed to retrieve user private key:", error);
    return null;
  }
};

/**
 * Clear user's private key (on logout)
 */
export const clearUserPrivateKey = async () => {
  try {
    await AsyncStorage.removeItem("@userPrivateKey");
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
