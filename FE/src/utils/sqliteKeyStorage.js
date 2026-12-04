import 'react-native-get-random-values';
import * as SQLite from 'expo-sqlite';
import CryptoJS from 'crypto-js';

class KeyStorageService {
  constructor() {
    this.db = null;
    this.dbName = 'e2ee_keys.db';
    this.initialized = false;
  }

  async init() {
    try {
      if (this.initialized && this.db) {
        return true;
      }

      this.db = await SQLite.openDatabaseAsync(this.dbName);

      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS user_keys (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT UNIQUE NOT NULL,
          encrypted_private_key TEXT NOT NULL,
          salt TEXT NOT NULL,
          public_key TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_user_id ON user_keys(user_id);
      `);

      this.initialized = true;
      return true;
    } catch (error) {
      console.error('Failed to initialize SQLite:', error);
      throw error;
    }
  }

  encryptPrivateKey(privateKey, password) {
    try {
      if (!privateKey || !password) {
        throw new Error(`Invalid params: privateKey=${!!privateKey}, password=${!!password}`);
      }

      const saltBytes = new Uint8Array(16);
      crypto.getRandomValues(saltBytes);
      const salt = Array.from(saltBytes).map(b => b.toString(16).padStart(2, '0')).join('');

      const key = CryptoJS.PBKDF2(password, salt, {
        keySize: 256/32,
        iterations: 1000
      });

      const encrypted = CryptoJS.AES.encrypt(privateKey, key.toString()).toString();

      return {
        encrypted,
        salt
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw error;
    }
  }

  decryptPrivateKey(encryptedData, salt, password) {
    const key = CryptoJS.PBKDF2(password, salt, {
      keySize: 256/32,
      iterations: 1000
    });

    const decrypted = CryptoJS.AES.decrypt(encryptedData, key.toString());
    const privateKey = decrypted.toString(CryptoJS.enc.Utf8);

    if (!privateKey || privateKey.length === 0) {
      throw new Error('Failed to decrypt private key - invalid password or iterations mismatch');
    }

    if (!privateKey.includes('BEGIN RSA PRIVATE KEY') && !privateKey.includes('BEGIN PRIVATE KEY')) {
      throw new Error('Malformed private key - likely iterations mismatch (old: 10000, new: 1000)');
    }

    return privateKey;
  }

  async storeKeys(userId, publicKey, privateKey, password) {
    try {
      if (!this.initialized) {
        await this.init();
      }

      const { encrypted, salt } = this.encryptPrivateKey(privateKey, password);
      const now = Date.now();

      await this.db.runAsync(
        `INSERT OR REPLACE INTO user_keys
         (user_id, encrypted_private_key, salt, public_key, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, encrypted, salt, publicKey, now, now]
      );

      return true;
    } catch (error) {
      console.error('Failed to store keys:', error);
      throw error;
    }
  }

  async getPrivateKey(userId, password) {
    try {
      if (!this.initialized) {
        await this.init();
      }

      const result = await this.db.getFirstAsync(
        `SELECT encrypted_private_key, salt FROM user_keys WHERE user_id = ?`,
        [userId]
      );

      if (!result) {
        throw new Error('Private key not found for user');
      }

      const privateKey = this.decryptPrivateKey(
        result.encrypted_private_key,
        result.salt,
        password
      );

      return privateKey;
    } catch (error) {
      console.error('Failed to retrieve private key:', error);
      throw error;
    }
  }

  async getPublicKey(userId) {
    try {
      if (!this.initialized) {
        await this.init();
      }

      const result = await this.db.getFirstAsync(
        `SELECT public_key FROM user_keys WHERE user_id = ?`,
        [userId]
      );

      return result?.public_key || null;
    } catch (error) {
      console.error('Failed to retrieve public key:', error);
      return null;
    }
  }

  async hasKeys(userId) {
    try {
      if (!this.initialized) {
        await this.init();
      }

      const result = await this.db.getFirstAsync(
        `SELECT COUNT(*) as count FROM user_keys WHERE user_id = ?`,
        [userId]
      );

      return result?.count > 0;
    } catch (error) {
      console.error('Failed to check keys:', error);
      return false;
    }
  }

  async deleteKeys(userId) {
    try {
      if (!this.initialized) {
        await this.init();
      }

      await this.db.runAsync(
        `DELETE FROM user_keys WHERE user_id = ?`,
        [userId]
      );

      return true;
    } catch (error) {
      console.error('Failed to delete keys:', error);
      throw error;
    }
  }

  async updatePrivateKey(userId, newPrivateKey, password) {
    try {
      if (!this.initialized) {
        await this.init();
      }

      const { encrypted, salt } = this.encryptPrivateKey(newPrivateKey, password);
      const now = Date.now();

      await this.db.runAsync(
        `UPDATE user_keys 
         SET encrypted_private_key = ?, salt = ?, updated_at = ?
         WHERE user_id = ?`,
        [encrypted, salt, now, userId]
      );

      return true;
    } catch (error) {
      console.error('Failed to update private key:', error);
      throw error;
    }
  }

  async getKeyMetadata(userId) {
    try {
      if (!this.initialized) {
        await this.init();
      }

      const result = await this.db.getFirstAsync(
        `SELECT created_at, updated_at FROM user_keys WHERE user_id = ?`,
        [userId]
      );

      return result ? {
        createdAt: new Date(result.created_at),
        updatedAt: new Date(result.updated_at)
      } : null;
    } catch (error) {
      console.error('Failed to get metadata:', error);
      return null;
    }
  }

  async close() {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
      this.initialized = false;
    }
  }
}

export default new KeyStorageService();