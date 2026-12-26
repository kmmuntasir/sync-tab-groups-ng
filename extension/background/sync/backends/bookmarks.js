/**
 * Bookmarks: synced by the browser's bookmark sync (Chrome, Edge, Brave...),
 * no size limit, and readable by the user.
 *   Other bookmarks / SyncTabGroups / _sync / <profile> /
 *     _meta  (data: URL with the group ids, pinned tabs, tab groups and dates)
 *     <group title> / <tab bookmarks>
 * Needs the optional "bookmarks" permission.
 */
const ROOT = "SyncTabGroups";
const SYNC = "_sync";
const META = "_meta";
const SAVING = " (saving...)";

async function folder(title, parentId) {
  const found = parentId
    ? (await chrome.bookmarks.getChildren(parentId)).find(b => !b.url && b.title === title)
    : (await chrome.bookmarks.search({title})).find(b => !b.url);
  return found || chrome.bookmarks.create({title,
    parentId});
}

async function syncFolder() {
  return folder(SYNC, (await folder(ROOT)).id);
}

const encodeMeta = meta => "data:application/json;base64,"
  + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(meta))));

function decodeMeta(url) {
  const bin = atob(url.slice(url.indexOf(",") + 1));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
}

async function profileFolders() {
  const children = await chrome.bookmarks.getChildren((await syncFolder()).id);
  return children.filter(b => !b.url && !b.title.endsWith(SAVING));
}

async function readFolder(node) {
  const [tree] = await chrome.bookmarks.getSubTree(node.id);
  const metaNode = tree.children.find(b => b.url && b.title === META);
  const meta = metaNode ? decodeMeta(metaNode.url) : {groups: [],
    tombstones: {}};
  const groupFolders = tree.children.filter(b => !b.url);
  return Object.assign(meta, {
    profile: node.title,
    // The folders are the truth for the tabs (the user may have edited them)
    groups: groupFolders.map((f, i) => {
      const m = meta.groups[i] || {uid: "bm-" + f.id,
        updatedAt: 0,
        pinned: []};
      return {
        uid: m.uid,
        title: f.title,
        ...(m.color ? {color: m.color} : {}),
        updatedAt: m.updatedAt,
        tabs: (f.children || []).filter(b => b.url)
          .map((b, j) => {
            const tab = [b.url, b.title, m.pinned.includes(j) ? 1 : 0];
            if (m.tg && m.tg[j]) tab.push(m.tg[j]);
            return tab;
          }),
      };
    }),
  });
}

const BookmarksBackend = {
  id: "bookmarks",

  async available() {
    return chrome.bookmarks ? {ok: true} : {ok: false,
      reason: "permission"};
  },

  async list() {
    const result = [];
    for (const node of await profileFolders()) {
      const meta = (await chrome.bookmarks.getChildren(node.id)).find(b => b.url && b.title === META);
      const m = meta ? decodeMeta(meta.url) : {};
      result.push({profile: node.title,
        device: m.device,
        updatedAt: m.updatedAt || 0});
    }
    return result;
  },

  async read(profile) {
    const node = (await profileFolders()).find(b => b.title === profile);
    return node ? readFolder(node) : null;
  },

  // The new copy is written first; the old one is removed only on success
  async write(snapshot) {
    const parent = await syncFolder();
    const fresh = await chrome.bookmarks.create({parentId: parent.id,
      title: snapshot.profile + SAVING});
    await chrome.bookmarks.create({parentId: fresh.id,
      title: META,
      url: encodeMeta({
        v: snapshot.v,
        device: snapshot.device,
        updatedAt: snapshot.updatedAt,
        tombstones: snapshot.tombstones,
        groups: snapshot.groups.map(g => ({
          uid: g.uid,
          updatedAt: g.updatedAt,
          pinned: g.tabs.map((t, i) => (t[2] ? i : -1)).filter(i => i >= 0),
          ...(g.color ? {color: g.color} : {}),
          // Browser tab groups: a bookmark can not hold them
          ...(g.tabs.some(t => t[3]) ? {tg: g.tabs.map(t => t[3] || 0)} : {}),
        })),
      })});
    for (const g of snapshot.groups) {
      const gf = await chrome.bookmarks.create({parentId: fresh.id,
        title: g.title || ""});
      for (const [url, title] of g.tabs) {
        try {
          await chrome.bookmarks.create({parentId: gf.id,
            title,
            url});
        } catch (e) {
          // URL refused by the bookmarks (e.g. javascript:): keep the slot
          await chrome.bookmarks.create({parentId: gf.id,
            title,
            url: "about:blank"});
        }
      }
    }
    for (const b of await chrome.bookmarks.getChildren(parent.id)) {
      if (b.id !== fresh.id && !b.url
          && (b.title === snapshot.profile || b.title === snapshot.profile + SAVING)) {
        await chrome.bookmarks.removeTree(b.id);
      }
    }
    await chrome.bookmarks.update(fresh.id, {title: snapshot.profile});
  },

  async remove(profile) {
    for (const b of await chrome.bookmarks.getChildren((await syncFolder()).id)) {
      if (!b.url && (b.title === profile || b.title === profile + SAVING)) await chrome.bookmarks.removeTree(b.id);
    }
  },
};

export default BookmarksBackend
