import Emittery from 'emittery';

class StorageWrapper extends Emittery {
  
  constructor(options = {}) {
    super();
    this.prefix = options.prefix || 'app_';
    this.ttl = options.ttl || 0;
    this.cache = new Map();
  }

  getKey(key) {
    return `${this.prefix}${key}`;
  }

  isExpired(item) {
    if (!item.expiry) {
      return false;
    }
    return Date.now() > item.expiry;
  }
  /**
   * 存储数据
   * @param key 
   * @param value 
   * @param opt {persistent: 是否持久化}， 默认不持久化数据
   */
  setItem(key, value, opt = {persistent: false}) {
    const item = {
      value,
      expiry: this.ttl ? Date.now() + this.ttl : null
    };
    if (localStorage && opt.persistent) {
      localStorage.setItem(this.getKey(key), JSON.stringify(item));
    }
    this.cache.set(this.getKey(key), item);
    this.emit(key, value);
  }

  getItem(key) {
    const fullKey = this.getKey(key);

    if (this.cache.has(fullKey)) {
      const cachedItem = this.cache.get(fullKey);
      if (!this.isExpired(cachedItem)) {
        return cachedItem.value;
      } else {
        this.cache.delete(fullKey);
      }
    }
    if (localStorage) {
      const storedItem = localStorage.getItem(fullKey);
      if (!storedItem) {
        return null;
      }

      const item = JSON.parse(storedItem);
      if (this.isExpired(item)) {
        localStorage.removeItem(fullKey);
        return null;
      }

      this.cache.set(fullKey, item);
      return item.value;
    }
    return null
  }

  removeItem(key) {
    const fullKey = this.getKey(key);
    this.cache.delete(fullKey);
    if (localStorage) {
      localStorage.removeItem(fullKey);
    }
  }

  clear() {
    this.cache.clear();
    if (localStorage) {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });
    }
  }
}

// 缓存14天
export default new StorageWrapper({ prefix: 'quante_', ttl: 14 * 24 * 60 * 60 * 1000 });
