import "react-native-get-random-values";
import CryptoJS from "crypto-js";
import jsrsasign from "jsrsasign";
import keyStorage from "./sqliteKeyStorage";
import AsyncStorage from "@react-native-async-storage/async-storage";
import forge from "node-forge";

const privateKeyCache = new Map();

const getCachedPrivateKey = (privateKeyPem) => {
  if (!privateKeyCache.has(privateKeyPem)) {
    const parsed = forge.pki.privateKeyFromPem(privateKeyPem);
    privateKeyCache.set(privateKeyPem, parsed);
  }
  return privateKeyCache.get(privateKeyPem);
};

export const generateKeyPairOnDevice = () => {
  try {
    const keypair = forge.pki.rsa.generateKeyPair({
      bits: 2048,
      workers: -1
    });

    const publicKey = forge.pki.publicKeyToPem(keypair.publicKey);
    const privateKey = forge.pki.privateKeyToPem(keypair.privateKey);

    return { publicKey, privateKey };
  } catch (error) {
    console.error("Failed to generate key pair:", error);
    throw new Error(`Key generation failed: ${error.message}`);
  }
};

export const storeUserKeys = async (userId, publicKey, privateKey, password) => {
  try {
    await keyStorage.storeKeys(userId, publicKey, privateKey, password);
  } catch (error) {
    console.error("Failed to store user keys:", error);
    throw error;
  }
};

export const getUserPrivateKey = async (userId, password) => {
  try {
    return await keyStorage.getPrivateKey(userId, password);
  } catch (error) {
    console.error("Failed to retrieve private key:", error);
    return null;
  }
};

export const getUserPublicKey = async (userId) => {
  try {
    return await keyStorage.getPublicKey(userId);
  } catch (error) {
    console.error("Failed to retrieve public key:", error);
    return null;
  }
};

export const hasUserKeys = async (userId) => {
  try {
    return await keyStorage.hasKeys(userId);
  } catch (error) {
    console.error("Failed to check keys:", error);
    return false;
  }
};

export const clearUserPrivateKey = async (userId) => {
  try {
    await keyStorage.deleteKeys(userId);
  } catch (error) {
    console.error("Failed to clear user private key:", error);
  }
};

export const decryptMessageAsymmetric = (encryptedMessage, privateKey) => {
  if (!encryptedMessage || !privateKey) {
    throw new Error("Encrypted message and private key are required");
  }

  try {
    const privateKeyObj = getCachedPrivateKey(privateKey);

    const encryptedBytes = forge.util.decode64(encryptedMessage);

    const decryptedBytes = privateKeyObj.decrypt(encryptedBytes, 'RSA-OAEP', {
      md: forge.md.sha256.create(),
    });

    if (!decryptedBytes) {
      throw new Error("Decryption failed - invalid key or corrupted data");
    }

    const decrypted = forge.util.decodeUtf8(decryptedBytes);

    return decrypted;
  } catch (error) {
    console.error("RSA decryption error:", error);
    throw new Error(`Failed to decrypt message: ${error.message}`);
  }
};

export const decryptMessageAES = (encryptedMessage, aesKey) => {
  if (!encryptedMessage || !aesKey) {
    throw new Error("Encrypted message and AES key are required");
  }

  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedMessage, aesKey);
    const plaintext = decrypted.toString(CryptoJS.enc.Utf8);

    if (!plaintext) {
      throw new Error("Decryption failed - invalid key or corrupted data");
    }

    return plaintext;
  } catch (error) {
    throw new Error(`AES decryption failed: ${error.message}`);
  }
};

export const decryptAESKeyWithRSA = (encryptedAESKey, privateKeyPem) => {
  if (!encryptedAESKey || !privateKeyPem) {
    throw new Error("Encrypted AES key and private key are required");
  }

  try {
    const privateKeyObj = getCachedPrivateKey(privateKeyPem);
    
    const encryptedBytes = forge.util.decode64(encryptedAESKey);
    
    const decryptedBytes = privateKeyObj.decrypt(encryptedBytes, 'RSA-OAEP', {
      md: forge.md.sha256.create(),
    });

    if (!decryptedBytes) {
      throw new Error("Decryption failed - invalid key or corrupted data");
    }

    const aesKey = forge.util.encode64(decryptedBytes);
    
    return aesKey;
  } catch (error) {
    console.error("RSA decryption of AES key error:", error);
    throw new Error(`Failed to decrypt AES key: ${error.message}`);
  }
};

export const decryptMessageHybrid = (encryptedContent, encryptedAESKey, privateKeyPem) => {
  if (!encryptedContent || !encryptedAESKey || !privateKeyPem) {
    throw new Error("Encrypted content, encrypted AES key, and private key are required");
  }

  try {
    const aesKey = decryptAESKeyWithRSA(encryptedAESKey, privateKeyPem);
    
    const message = decryptMessageAES(encryptedContent, aesKey);
    
    return message;
  } catch (error) {
    console.error("Hybrid decryption error:", error);
    throw new Error(`Failed to decrypt message with hybrid method: ${error.message}`);
  }
};

export const decryptMessageForUser = (encryptedContent, currentUserId, privateKey) => {
  if (!encryptedContent || !Array.isArray(encryptedContent) || !currentUserId || !privateKey) {
    return "[Unable to decrypt - missing data]";
  }

  const userEncryptedContent = encryptedContent.find(
    ec => ec.recipientId === currentUserId || ec.recipientId?.toString() === currentUserId?.toString()
  );

  if (!userEncryptedContent) {
    return "[Message not encrypted for you]";
  }

  try {
    if (userEncryptedContent.aesKey) {
      return decryptMessageHybrid(
        userEncryptedContent.content,
        userEncryptedContent.aesKey,
        privateKey
      );
    } else {
      return decryptMessageAsymmetric(userEncryptedContent.content, privateKey);
    }
  } catch (error) {
    console.error("Failed to decrypt message for user:", error);
    return "[Failed to decrypt message]";
  }
};
