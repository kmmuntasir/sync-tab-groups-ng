/**
 * Pure merge of the local groups with a synced profile snapshot.
 * No browser API here: tested by merge.test.mjs.
 *
 * Snapshot (what the backends store):
 * {v: 1, profile, device, updatedAt,
 *  groups: [{uid, title, color?, updatedAt, tabs: [[url, title, pinned(0|1), tabGroup?]]}],
 *  color: a group color (tab group palette name), only when set. Older versions ignore it.
 *  tabGroup (browser tab group, only when the tab is in one): [n, title, color, collapsed(0|1)],
 *  n numbers the tab groups inside the group. Older versions ignore it.
 *  tombstones: {uid: deletedAt}}
 *
 * Rules, per group (uid):
 * - same content on both sides: nothing to do
 * - open in a window on this device: the local version wins (a live window is
 *   never rewritten)
 * - changed on one side only since the last sync: that side wins
 * - changed on both sides: the newer edit wins; the older one is kept as a
 *   closed "(conflict)" copy, so nothing is lost
 * - deleted on one side, unchanged on the other: deleted everywhere
 * - deleted on one side, edited on the other after: the edit is kept
 */

export const SNAPSHOT_VERSION = 1;
export const TOMBSTONE_TTL = 30 * 24 * 3600 * 1000;

// FNV-1a 32 bits: change detection only
export function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

/**
 * Saved tabs to snapshot tuples (see the format above)
 * @param {Array<Tab>} tabs - with tab.groupId and tab.tabGroup (see addNativeGroups)
 * @returns {Array}
 */
export function packTabs(tabs) {
  const keys = new Map();
  return tabs.map((t) => {
    const tuple = [t.url, t.title, t.pinned ? 1 : 0];
    // Pinned tabs can not be in a tab group
    if (t.tabGroup && !t.pinned) {
      const key = [t.groupId, t.tabGroup.title, t.tabGroup.color].join("|");
      if (!keys.has(key)) keys.set(key, keys.size);
      tuple.push([keys.get(key), t.tabGroup.title || "", t.tabGroup.color, t.tabGroup.collapsed ? 1 : 0]);
    }
    return tuple;
  });
}

export function unpackTabs(tuples) {
  return tuples.map(([url, title, pinned, tg]) => Object.assign({url,
    title,
    pinned: Boolean(pinned)}, tg ? {groupId: tg[0],
    tabGroup: {title: tg[1],
      color: tg[2],
      collapsed: Boolean(tg[3])}} : {}));
}

export function hashGroup(group) {
  // No color: the same hash as before colors existed
  return hashString(JSON.stringify(group.color
    ? [group.title, group.tabs, group.color]
    : [group.title, group.tabs]));
}

/**
 * @param {Object} args
 * @param {Array} args.local - [{uid, title, tabs: [[url, title, pinned]], open, modifiedAt}]
 *   modifiedAt: when this device last saw the group change
 * @param {Object|null} args.remote - the snapshot, null if none yet
 * @param {Object} args.lastSynced - {uid: hash} of the groups at the last sync
 * @param {Object} args.localTombstones - {uid: deletedAt} deleted on this device
 * @param {number} args.now
 * @param {string} args.device - this device name (for conflict copies)
 * @param {Function} args.newUid
 * @returns {{snapshotGroups, tombstones, localOps, lastSynced, changedRemote}}
 *   localOps: [{op: "add"|"update"|"remove", uid, group}]
 */
export function mergeGroups({
  local, remote, lastSynced, localTombstones, now, device, newUid,
}) {
  const remoteGroups = (remote && remote.groups) || [];
  const remoteByUid = new Map(remoteGroups.map(g => [g.uid, g]));
  const localByUid = new Map(local.map(g => [g.uid, g]));
  const tombstones = Object.assign({}, (remote && remote.tombstones) || {});
  for (const [uid, at] of Object.entries(localTombstones)) {
    tombstones[uid] = Math.max(tombstones[uid] || 0, at);
  }

  const result = []; // groups of the new snapshot, in order
  const localOps = [];
  const withColor = (o, g) => (g.color ? Object.assign(o, {color: g.color}) : o);
  const conflictCopy = (g, from) => withColor({
    uid: newUid(),
    title: `${g.title || ""} (conflict: ${from})`,
    tabs: g.tabs,
    updatedAt: now,
  }, g);
  const strip = g => withColor({uid: g.uid,
    title: g.title,
    tabs: g.tabs,
    updatedAt: g.updatedAt}, g);

  // Local groups first: keeps this device's order
  for (const l of local) {
    const lHash = hashGroup(l);
    const lChanged = lastSynced[l.uid] !== lHash;
    const lGroup = withColor({uid: l.uid,
      title: l.title,
      tabs: l.tabs,
      updatedAt: l.modifiedAt || now}, l);
    const r = remoteByUid.get(l.uid);

    if (!r) {
      const deletedAt = tombstones[l.uid];
      if (deletedAt && !l.open && !(lChanged && lGroup.updatedAt > deletedAt)) {
        localOps.push({op: "remove",
          uid: l.uid});
        continue;
      }
      delete tombstones[l.uid];
      result.push(lGroup);
      continue;
    }

    const rHash = hashGroup(r);
    const rChanged = lastSynced[l.uid] !== rHash;
    if (lHash === rHash) {
      result.push(strip(r));
    } else if (l.open || (lChanged && !rChanged)) {
      result.push(lGroup);
    } else if (!lChanged && rChanged) {
      result.push(strip(r));
      localOps.push({op: "update",
        uid: l.uid,
        group: strip(r)});
    } else if (lGroup.updatedAt >= r.updatedAt) { // both changed: newer wins
      result.push(lGroup);
      const copy = conflictCopy(r, (remote && remote.device) || "other device");
      result.push(copy);
      localOps.push({op: "add",
        uid: copy.uid,
        group: copy});
    } else {
      result.push(strip(r));
      localOps.push({op: "update",
        uid: l.uid,
        group: strip(r)});
      const copy = conflictCopy(lGroup, device);
      result.push(copy);
      localOps.push({op: "add",
        uid: copy.uid,
        group: copy});
    }
    delete tombstones[l.uid];
  }

  // Remote groups unknown here
  for (const r of remoteGroups) {
    if (localByUid.has(r.uid)) continue;
    const deletedHere = localTombstones[r.uid];
    const rChanged = lastSynced[r.uid] !== hashGroup(r);
    if (deletedHere && !(rChanged && r.updatedAt > deletedHere)) {
      continue; // deleted on this device: drop it from the profile too
    }
    delete tombstones[r.uid];
    result.push(strip(r));
    localOps.push({op: "add",
      uid: r.uid,
      group: strip(r)});
  }

  for (const [uid, at] of Object.entries(tombstones)) {
    if (now - at > TOMBSTONE_TTL || result.some(g => g.uid === uid)) {
      delete tombstones[uid];
    }
  }

  const newLastSynced = {};
  for (const g of result) newLastSynced[g.uid] = hashGroup(g);

  const changedRemote = !remote
    || JSON.stringify(remoteGroups.map(strip)) !== JSON.stringify(result.map(strip))
    || JSON.stringify(remote.tombstones || {}) !== JSON.stringify(tombstones);

  return {snapshotGroups: result,
    tombstones,
    localOps,
    lastSynced: newLastSynced,
    changedRemote};
}
