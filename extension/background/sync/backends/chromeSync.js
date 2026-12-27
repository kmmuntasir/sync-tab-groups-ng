/**
 * chrome.storage.sync: synced by the browser with the user's account.
 * Limits: 100 KB in total, 8 KB per item, 120 writes per minute.
 * A profile = 1 meta item + gzip/base64 chunks:
 *   stg:<profile>:meta   {profile, device, updatedAt, gen, n}
 *   stg:<profile>:<gen>:<i>
 * The generation in the chunk keys lets a reader detect a half-synced write.
 */
import {compress, decompress} from '../codec'

const PREFIX = "stg:";
// Firefox has the same limits but no QUOTA_BYTES constant
const QUOTA = chrome.storage.sync.QUOTA_BYTES || 102400;
const CHUNK = 7900; // QUOTA_BYTES_PER_ITEM 8192 minus key and JSON quotes

const key = (profile, ...rest) => PREFIX + [encodeURIComponent(profile), ...rest].join(":");

const ChromeSyncBackend = {
  id: "chrome",

  async available() {
    return {ok: Boolean(chrome.storage.sync)};
  },

  async list() {
    const all = await chrome.storage.sync.get(null);
    return Object.entries(all)
      .filter(([k]) => k.startsWith(PREFIX) && k.endsWith(":meta"))
      .map(([, m]) => ({profile: m.profile,
        device: m.device,
        updatedAt: m.updatedAt}));
  },

  async read(profile) {
    const metaKey = key(profile, "meta");
    const meta = (await chrome.storage.sync.get(metaKey))[metaKey];
    if (!meta) return null;
    const keys = [...Array(meta.n).keys()].map(i => key(profile, meta.gen, i));
    const items = await chrome.storage.sync.get(keys);
    if (keys.some(k => typeof items[k] !== "string")) {
      throw new Error("The profile is still being synced by the browser, retry later");
    }
    return decompress(keys.map(k => items[k]).join(""));
  },

  async write(snapshot) {
    const {profile} = snapshot;
    const data = await compress(snapshot);
    const gen = Date.now().toString(36);
    const items = {};
    const n = Math.ceil(data.length / CHUNK) || 1;
    for (let i = 0; i < n; i++) items[key(profile, gen, i)] = data.slice(i * CHUNK, (i + 1) * CHUNK);
    items[key(profile, "meta")] = {profile,
      device: snapshot.device,
      updatedAt: snapshot.updatedAt,
      gen,
      n};

    const size = Object.entries(items).reduce((s, [k, v]) => s + k.length + JSON.stringify(v).length, 0);
    const old = Object.keys(await chrome.storage.sync.get(null))
      .filter(k => k.startsWith(key(profile, "")) && !(k in items));
    const othersSize = await chrome.storage.sync.getBytesInUse(null) - await chrome.storage.sync.getBytesInUse(old)
      - await chrome.storage.sync.getBytesInUse(key(profile, "meta"));
    if (othersSize + size > QUOTA) {
      throw new Error(`Too large for the browser sync storage: ${Math.ceil(size / 1024)} KB, `
        + `${Math.floor((QUOTA - othersSize) / 1024)} KB available. `
        + "Choose bookmarks or a folder instead.");
    }
    // Not enough room for old + new together: drop the old copy first
    if (othersSize + size + await chrome.storage.sync.getBytesInUse(old) > QUOTA) {
      await chrome.storage.sync.remove(old);
      old.length = 0;
    }
    await chrome.storage.sync.set(items);
    if (old.length) await chrome.storage.sync.remove(old);
  },

  async remove(profile) {
    const keys = Object.keys(await chrome.storage.sync.get(null)).filter(k => k.startsWith(key(profile, "")));
    await chrome.storage.sync.remove(keys);
  },

  // Calls back when another device changed a profile
  watch(callback) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "sync" && Object.keys(changes).some(k => k.startsWith(PREFIX))) callback();
    });
  },
};

export default ChromeSyncBackend
