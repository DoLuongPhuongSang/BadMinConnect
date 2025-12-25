const crypto = require("crypto");
const CryptoJS = require("crypto-js");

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

const generateAESKey = () => {
  const key = CryptoJS.lib.WordArray.random(256 / 8);
  return CryptoJS.enc.Base64.stringify(key);
};

const encryptMessageAES = (message, aesKey) => {
  if (!message || !aesKey) {
    throw new Error("Message and AES key are required");
  }

  try {
    const encrypted = CryptoJS.AES.encrypt(message, aesKey);
    return encrypted.toString();
  } catch (error) {
    throw new Error(`AES encryption failed: ${error.message}`);
  }
};

const encryptAESKeyWithRSA = (aesKey, publicKeyPem) => {
  if (!aesKey || !publicKeyPem) {
    throw new Error("AES key and public key are required");
  }

  try {
    const aesKeyBuffer = Buffer.from(aesKey, 'base64');
    const encrypted = crypto.publicEncrypt(
      {
        key: publicKeyPem,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256'
      },
      aesKeyBuffer
    );
    return encrypted.toString('base64');
  } catch (error) {
    throw new Error(`RSA encryption of AES key failed: ${error.message}`);
  }
};

const encryptMessageHybrid = (message, recipientPublicKey) => {
  if (!message || !recipientPublicKey) {
    throw new Error("Message and recipient public key are required");
  }

  try {
    const aesKey = generateAESKey();
    
    const encryptedContent = encryptMessageAES(message, aesKey);
    
    const encryptedAESKey = encryptAESKeyWithRSA(aesKey, recipientPublicKey);
    
    return {
      encryptedContent,
      encryptedAESKey
    };
  } catch (error) {
    throw new Error(`Hybrid encryption failed: ${error.message}`);
  }
};

const generateConversationKey = () => {
  const key = CryptoJS.lib.WordArray.random(256 / 8);
  return CryptoJS.enc.Base64.stringify(key);
};

const encryptMessage = (content, conversationKey) => {
  if (!content || !conversationKey) {
    throw new Error("Content and conversation key are required");
  }

  const encrypted = CryptoJS.AES.encrypt(content, conversationKey);
  return encrypted.toString();
};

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

const generateUserKey = (userId, password) => {
  const salt = CryptoJS.SHA256(userId).toString();
  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: 1000,
  });

  return CryptoJS.enc.Base64.stringify(key);
};

const encryptConversationKey = (conversationKey, userKey) => {
  const encrypted = CryptoJS.AES.encrypt(conversationKey, userKey);
  return encrypted.toString();
};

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

const generateHash = (content) => {
  return CryptoJS.SHA256(content).toString();
};

const getServerKey = () => {
  // Use environment variable or generate a consistent server key
  // In production, this should be a secure key stored in environment
  const serverKey = process.env.SERVER_ENCRYPTION_KEY || "default-server-key-change-in-production";
  return CryptoJS.SHA256(serverKey).toString();
};

const encryptWithServerKey = (data) => {
  const serverKey = getServerKey();
  return CryptoJS.AES.encrypt(data, serverKey).toString();
};

const decryptWithServerKey = (encryptedData) => {
  try {
    const serverKey = getServerKey();
    const decrypted = CryptoJS.AES.decrypt(encryptedData, serverKey);
    const plaintext = decrypted.toString(CryptoJS.enc.Utf8);
    if (!plaintext) {
      throw new Error("Decryption failed");
    }
    return plaintext;
  } catch (error) {
    throw new Error(`Server key decryption error: ${error.message}`);
  }
};

module.exports = {
  generateKeyPair,
  encryptMessageAsymmetric,
  decryptMessageAsymmetric,
  generateAESKey,
  encryptMessageAES,
  encryptAESKeyWithRSA,
  encryptMessageHybrid,
  generateConversationKey,
  encryptMessage,
  decryptMessage,
  generateUserKey,
  encryptConversationKey,
  decryptConversationKey,
  generateHash,
  encryptWithServerKey,
  decryptWithServerKey,
};
