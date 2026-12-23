/* 瀏覽器端資料庫：記帳、打勾、必帶物品都存在這台裝置的 localStorage。
   介面為 doc / collection / onSnapshot，之後要改接雲端資料庫，換掉這個檔案即可。 */
const Store = (() => {
  const KEY = 'busan-db', subs = new Set();
  let data = {};
  const load = () => { try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { data = {}; } };
  const save = next => {
    try { localStorage.setItem(KEY, JSON.stringify(next)); }
    catch (e) { throw { code: e && e.name === 'QuotaExceededError' ? 'quota_exceeded' : 'unavailable' }; }
    data = next; subs.forEach(f => f());
  };
  const meta = { fromCache: false, hasPendingWrites: false };
  const snap = p => ({ id: p.split('/').pop(), exists: p in data, data: () => data[p], metadata: meta });
  const watch = f => { subs.add(f); f(); return () => subs.delete(f); };
  const doc = p => ({
    set: async d => { load(); save({ ...data, [p]: d }); },
    update: async d => { load(); if (!(p in data)) throw { code: 'unavailable' }; save({ ...data, [p]: { ...data[p], ...d } }); },
    delete: async () => { load(); const n = { ...data }; delete n[p]; save(n); },
    onSnapshot: f => watch(() => f(snap(p)))
  });
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const collection = c => ({
    add: async d => doc(c + '/' + newId()).set(d),
    onSnapshot: f => watch(() => {
      const docs = Object.keys(data).filter(k => k.startsWith(c + '/')).sort().map(snap);
      f({ docs, size: docs.length, empty: !docs.length, metadata: meta });
    })
  });
  const available = () => { try { localStorage.setItem('busan-test', '1'); localStorage.removeItem('busan-test'); return true; } catch (e) { return false; } };
  const OK = /^(ledger|checks|items|pack|config|packmeta)\/[\w.~:@+-]+$/;
  load();
  addEventListener('storage', e => { if (e.key === KEY) { load(); subs.forEach(f => f()); } });
  return {
    open: () => available() ? { doc, collection } : null,
    /* 預設資料只帶入一次，之後刪掉的不會再跑回來 */
    seed: (flag, rows) => { load(); if (flag in data) return; save({ ...rows, ...data, [flag]: { done: true } }); },
    dump: () => { load(); return { app: 'busan-trip', version: 1, data }; },
    /* 合併匯入：編號相同的以備份檔為準，其他保留 */
    merge: b => {
      if (!b || b.app !== 'busan-trip' || !b.data || typeof b.data !== 'object') throw new Error('format');
      const ok = Object.entries(b.data).filter(([k, v]) => OK.test(k) && v && typeof v === 'object' && !Array.isArray(v));
      load(); save({ ...data, ...Object.fromEntries(ok) }); return ok.length;
    }
  };
})();
