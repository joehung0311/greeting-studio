/* baihua 長輩圖工作室｜本機儲存
 * localStorage：製作進度、設定、常用祝福文字、創作紀錄（只存文字設定）
 * IndexedDB：圖片檔案與使用者上傳的照片（避免把大量圖片塞進 localStorage）
 */
window.BH = window.BH || {};
(function () {
  const KEY_STATE = 'bhgs.state.v1';
  const KEY_HISTORY = 'bhgs.history.v1';
  const KEY_FAV = 'bhgs.favTexts.v1';
  const KEY_MINE = 'bhgs.myGreetings.v1';
  const DB_NAME = 'baihua-greeting-studio';
  const DB_VER = 1;

  function readJSON(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { console.warn('localStorage 寫入失敗', e); return false; }
  }

  let dbPromise = null;
  function db() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('no-idb')); return; }
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains('images')) d.createObjectStore('images', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('files')) d.createObjectStore('files', { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    dbPromise.catch(() => { dbPromise = null; });
    return dbPromise;
  }
  function tx(store, mode, fn) {
    return db().then(d => new Promise((resolve, reject) => {
      const t = d.transaction(store, mode);
      const s = t.objectStore(store);
      let result;
      const r = fn(s);
      if (r && 'onsuccess' in r) r.onsuccess = () => { result = r.result; };
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || new Error('abort'));
    }));
  }

  BH.Store = {
    loadState: () => readJSON(KEY_STATE, null),
    saveState: s => writeJSON(KEY_STATE, s),
    clearState: () => { try { localStorage.removeItem(KEY_STATE); } catch (e) {} },

    getHistory: () => readJSON(KEY_HISTORY, []),
    addHistory(entry) {
      const list = readJSON(KEY_HISTORY, []).filter(h => h.sig !== entry.sig);
      list.unshift(entry);
      writeJSON(KEY_HISTORY, list.slice(0, 30));
    },
    removeHistory(id) { writeJSON(KEY_HISTORY, readJSON(KEY_HISTORY, []).filter(h => h.id !== id)); },

    /* V1.0.1：我的常用祝福語（可依語言分類、收藏、新增、修改、刪除） */
    getMyGreetings() {
      let list = readJSON(KEY_MINE, null);
      if (!list) { // 從 V1.0 的「常用祝福文字」轉移過來
        const guess = t => /[\u3040-\u30ff]/.test(t) ? 'ja' : /[\uac00-\ud7af]/.test(t) ? 'ko' : /^[\x00-\x7F\s]+$/.test(t) ? 'en' : /\n[\x00-\x7F]/.test(t) ? 'zhen' : 'zh';
        list = readJSON(KEY_FAV, []).map((t, i) => ({ id: 'mine-' + (Date.now() + i), lang: guess(t), text: t, zh: '', theme: '', createdAt: Date.now() }));
        writeJSON(KEY_MINE, list);
      }
      return list;
    },
    saveMyGreetings: list => writeJSON(KEY_MINE, list.slice(0, 200)),
    addMyGreeting(item) {
      const text = (item.text || '').trim();
      if (!text) return null;
      const list = BH.Store.getMyGreetings();
      const dup = list.find(m => m.lang === item.lang && m.text === text);
      if (dup) return dup;
      const rec = { id: 'mine-' + Date.now(), lang: item.lang || 'zh', text, zh: (item.zh || '').trim(), theme: item.theme || '', fromId: item.fromId || '', createdAt: Date.now() };
      list.unshift(rec);
      BH.Store.saveMyGreetings(list);
      return rec;
    },
    updateMyGreeting(id, patch) {
      const list = BH.Store.getMyGreetings().map(m => (m.id === id ? { ...m, ...patch } : m));
      BH.Store.saveMyGreetings(list);
    },
    removeMyGreeting(id) { BH.Store.saveMyGreetings(BH.Store.getMyGreetings().filter(m => m.id !== id)); },
    /* 舊介面：編輯器的「我常用的話」 */
    getFavTexts: () => BH.Store.getMyGreetings().map(m => m.text).slice(0, 10),
    addFavText() { /* V1.0.1 起改為使用者主動收藏，不再自動記錄 */ },

    /* 圖片 */
    putImage: rec => tx('images', 'readwrite', s => s.put(rec)),
    getImages: () => tx('images', 'readonly', s => s.getAll()).then(list => (list || []).sort((a, b) => b.createdAt - a.createdAt)),
    getImage: id => tx('images', 'readonly', s => s.get(id)),
    deleteImage: id => tx('images', 'readwrite', s => s.delete(id)),

    /* 使用者照片 */
    putFile: (key, blob) => tx('files', 'readwrite', s => s.put({ key, blob, at: Date.now() })),
    getFile: key => tx('files', 'readonly', s => s.get(key)).then(r => (r ? r.blob : null)),
    deleteFile: key => tx('files', 'readwrite', s => s.delete(key)),

    async clearAll() {
      try { [KEY_STATE, KEY_HISTORY, KEY_FAV, KEY_MINE].forEach(k => localStorage.removeItem(k)); } catch (e) {}
      try { await tx('images', 'readwrite', s => s.clear()); await tx('files', 'readwrite', s => s.clear()); } catch (e) {}
    }
  };
})();
