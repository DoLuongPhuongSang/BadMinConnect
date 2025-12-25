import AsyncStorage from '@react-native-async-storage/async-storage';
import { decryptAESKeyWithRSA } from './crypto';

class ConversationKeyCache {
  constructor() {
    this.cache = new Map();
    this.storageKey = '@conversationKeys';
  }

  get(conversationId) {
    return this.cache.get(conversationId) || null;
  }

  set(conversationId, key) {
    this.cache.set(conversationId, key);
    this._persistToStorage();
  }

  has(conversationId) {
    return this.cache.has(conversationId);
  }

  delete(conversationId) {
    this.cache.delete(conversationId);
    this._persistToStorage();
  }

  clear() {
    this.cache.clear();
    AsyncStorage.removeItem(this.storageKey);
  }

  async decryptAndCache(conversationId, encryptedKey, privateKey) {
    try {
      if (this.cache.has(conversationId)) {
        return this.cache.get(conversationId);
      }

      const decryptedKey = decryptAESKeyWithRSA(encryptedKey, privateKey);

      this.set(conversationId, decryptedKey);

      return decryptedKey;
    } catch (error) {
      console.error(`Failed to decrypt conversation key for ${conversationId}:`, error);
      throw error;
    }
  }

  async loadFromStorage() {
    try {
      const stored = await AsyncStorage.getItem(this.storageKey);
      if (stored) {
        const keys = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load conversation keys from storage:', error);
    }
  }

  async _persistToStorage() {
    try {
      const keys = Object.fromEntries(this.cache);
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(keys));
    } catch (error) {
      console.error('Failed to persist conversation keys to storage:', error);
    }
  }
}

const conversationKeyCache = new ConversationKeyCache();

export default conversationKeyCache;

