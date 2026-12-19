// The sync folder chosen by the user (File System Access handle), kept in
// IndexedDB: shared by the options page (picker) and the offscreen document.
const DB = "stg";
const STORE = "handles";
const KEY = "syncFolder";

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const getFolderHandle = () => run("readonly", s => s.get(KEY));
export const setFolderHandle = handle => run("readwrite", s => s.put(handle, KEY));
