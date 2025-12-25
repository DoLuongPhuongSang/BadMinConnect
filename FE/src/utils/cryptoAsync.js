import { InteractionManager } from 'react-native';
import CryptoJS from 'crypto-js';
import { decryptMessageAES, decryptAESKeyWithRSA, decryptMessageAsymmetric } from './crypto';

export const decryptMessageAsync = (message, conversationKey, privateKey, currentUserId) => {
  return new Promise((resolve, reject) => {
    InteractionManager.runAfterInteractions(() => {
      try {
        let decryptedContent;

        const isNewFormat = typeof message.encryptedContent === 'string' && 
                           message.encryptionFormat === 'conversation_key' &&
                           conversationKey;

        if (isNewFormat) {
          decryptedContent = CryptoJS.AES.decrypt(message.encryptedContent, conversationKey)
            .toString(CryptoJS.enc.Utf8);

          if (!decryptedContent) {
            throw new Error('Decryption failed - invalid key or corrupted data');
          }
        } else {
          if (!message.encryptedContent || !Array.isArray(message.encryptedContent)) {
            resolve({
              ...message,
              content: '[Unable to decrypt - invalid format]',
            });
            return;
          }

          const userEncryptedContent = message.encryptedContent.find(
            ec => ec.recipientId === currentUserId || ec.recipientId?.toString() === currentUserId?.toString()
          );

          if (!userEncryptedContent) {
            resolve({
              ...message,
              content: '[Message not encrypted for you]',
            });
            return;
          }

          if (!privateKey) {
            resolve({
              ...message,
              content: '[Unable to decrypt - missing private key]',
            });
            return;
          }

          try {
            if (userEncryptedContent.aesKey) {
              const aesKey = decryptAESKeyWithRSA(userEncryptedContent.aesKey, privateKey);
              decryptedContent = decryptMessageAES(userEncryptedContent.content, aesKey);
            } else {
              decryptedContent = decryptMessageAsymmetric(userEncryptedContent.content, privateKey);
            }
          } catch (error) {
            console.error('Failed to decrypt legacy message:', error);
            resolve({
              ...message,
              content: '[Failed to decrypt message]',
            });
            return;
          }
        }

        resolve({
          ...message,
          content: decryptedContent,
        });
      } catch (error) {
        console.error('Decryption error:', error);
        resolve({
          ...message,
          content: '[Failed to decrypt message]',
        });
      }
    });
  });
};

export const decryptMessagesBatch = async (
  messages,
  conversationKey,
  privateKey,
  currentUserId,
  batchSize = 10
) => {
  const decryptedMessages = [];
  
  for (let i = 0; i < messages.length; i += batchSize) {
    const batch = messages.slice(i, i + batchSize);
    const batchPromises = batch.map(msg => 
      decryptMessageAsync(msg, conversationKey, privateKey, currentUserId)
    );
    
    const batchResults = await Promise.all(batchPromises);
    decryptedMessages.push(...batchResults);
    
    if (i + batchSize < messages.length) {
      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }
  
  return decryptedMessages;
};

