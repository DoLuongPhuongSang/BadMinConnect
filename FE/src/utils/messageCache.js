class MessageCache {
  constructor(maxSize = 200) {
    this.maxSize = maxSize;
    this.cache = new Map();
  }

  get(messageId) {
    if (!this.cache.has(messageId)) {
      return null;
    }

    const value = this.cache.get(messageId);
    this.cache.delete(messageId);
    this.cache.set(messageId, value);
    return value;
  }

  set(messageId, message) {
    if (this.cache.has(messageId)) {
      this.cache.delete(messageId);
    } else if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(messageId, message);
  }

  has(messageId) {
    return this.cache.has(messageId);
  }

  delete(messageId) {
    this.cache.delete(messageId);
  }

  clear() {
    this.cache.clear();
  }

  size() {
    return this.cache.size;
  }
}

const messageCache = new MessageCache(200);

export default messageCache;

