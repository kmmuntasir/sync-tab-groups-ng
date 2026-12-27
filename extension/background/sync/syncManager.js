/**
 * Sync of the groups across devices, through a "profile" stored on a backend.
 * - Each device syncs one profile (default: a profile named after the device).
 * - Linking a device to another profile (e.g. "Desktop") makes both devices
 *   share it; the merge rules are in merge.js.
 * - Importing a profile copies its groups once (new groups, no link).
 * Private window groups are never synced.
 */
import GroupManager from '../core/groupmanager'
import OptionManager from '../core/optionmanager'
import OPTION_CONSTANTS from '../core/OPTION_CONSTANTS'
import Utils from '../utils/utils'
import LogManager from '../error/logmanager'
import {mergeGroups, hashGroup, packTabs, unpackTabs, SNAPSHOT_VERSION} from './merge'
import {browserName} from './device'
import ChromeSyncBackend from './backends/chromeSync'
import BookmarksBackend from './backends/bookmarks'
import FolderBackend from './backends/folder'

const BACKENDS = {
  [OPTION_CONSTANTS.SYNC_CHROME]: ChromeSyncBackend,
  [OPTION_CONSTANTS.SYNC_BOOKMARKS]: BookmarksBackend,
  [OPTION_CONSTANTS.SYNC_FOLDER]: FolderBackend,
};
// Delay before pushing a local change (bookmarks are slow to write)
const PUSH_DELAY = {
  chrome: 30 * 1000,
  bookmarks: 2 * 60 * 1000,
  folder: 10 * 1000,
};
const PULL_INTERVAL = 5 * 60 * 1000;
const STATE_KEY = "syncState";

const SyncManager = {
  BACKENDS,
  status: {running: false,
    lastSyncAt: 0,
    lastError: null},
  state: null,
  timer: null,
  running: null,
};

const options = () => OptionManager.options.sync;
const backend = () => BACKENDS[options().backend];
const stateKey = () => options().backend + "|" + options().profile;

async function loadState() {
  if (!SyncManager.state) {
    SyncManager.state = (await chrome.storage.local.get(STATE_KEY))[STATE_KEY]
      || {key: null,
        lastSynced: {},
        localMeta: {},
        localTombstones: {}};
  }
  if (SyncManager.state.key !== stateKey()) { // other profile/backend: start over
    Object.assign(SyncManager.state, {key: stateKey(),
      lastSynced: {},
      localTombstones: {}});
  }
  return SyncManager.state;
}

const saveState = () => chrome.storage.local.set({[STATE_KEY]: SyncManager.state});

const syncedGroups = () => GroupManager.getGroupsWithoutPrivate(GroupManager.groups);

const compact = g => Object.assign({
  uid: g.uid,
  title: g.title,
  tabs: packTabs(g.tabs),
}, g.color ? {color: g.color} : {});

function broadcast() {
  Utils.sendMessage("Sync:Status", {status: SyncManager.getStatus()});
}

SyncManager.getStatus = function() {
  return Object.assign({}, SyncManager.status, {
    enable: options().enable,
    backend: backend().id,
    profile: options().profile,
    device: options().device,
  });
}

// Every group gets a stable id, shared by the devices
function ensureUids() {
  let changed = false;
  for (const g of GroupManager.groups) {
    if (!g.uid) {
      g.uid = crypto.randomUUID();
      changed = true;
    }
  }
  if (changed) GroupManager.eventlistener.fire(GroupManager.EVENT_CHANGE);
}

// Note when each group changed on this device, and the deleted ones
async function trackLocalChanges() {
  ensureUids();
  const state = await loadState();
  const now = Date.now();
  let changed = false;
  const present = new Set();
  for (const g of syncedGroups()) {
    present.add(g.uid);
    const hash = hashGroup(compact(g));
    const meta = state.localMeta[g.uid];
    if (!meta || meta.hash !== hash) {
      state.localMeta[g.uid] = {hash,
        modifiedAt: now};
      changed = true;
    }
  }
  for (const uid of Object.keys(state.localMeta)) {
    if (!present.has(uid)) {
      delete state.localMeta[uid];
      if (state.lastSynced[uid]) state.localTombstones[uid] = now;
      changed = true;
    }
  }
  if (changed) {
    await saveState();
    if (options().enable) SyncManager.schedule(PUSH_DELAY[backend().id]);
  }
}

const newGroup = g => {
  const group = new GroupManager.Group({
    title: g.title,
    color: g.color,
    tabs: unpackTabs(g.tabs),
  });
  return group;
};

// Apply the remote changes to the local groups
function applyLocalOps(ops, state) {
  for (const {op, uid, group} of ops) {
    const index = GroupManager.groups.findIndex(g => g.uid === uid);
    if (op === "add" && index < 0) {
      const [id] = GroupManager.addGroups([newGroup(group)]);
      GroupManager.groups[GroupManager.getGroupIndexFromGroupId(id)].uid = uid;
    } else if (op === "update" && index >= 0
        && GroupManager.groups[index].windowId === browser.windows.WINDOW_ID_NONE) {
      GroupManager.groups[index].title = group.title;
      if (group.color) GroupManager.groups[index].color = group.color;
      else delete GroupManager.groups[index].color;
      GroupManager.groups[index].tabs = newGroup(group).tabs;
    } else if (op === "remove" && index >= 0
        && GroupManager.groups[index].windowId === browser.windows.WINDOW_ID_NONE) {
      GroupManager.groups.splice(index, 1);
    } else {
      continue;
    }
    // A change made by the sync is not a local change
    if (op === "remove") {
      delete state.localMeta[uid];
    } else {
      state.localMeta[uid] = {hash: hashGroup(group),
        modifiedAt: group.updatedAt};
    }
  }
  if (ops.length) GroupManager.eventlistener.fire(GroupManager.EVENT_PREPARE);
}

async function cycle() {
  const be = backend();
  const avail = await be.available();
  if (!avail.ok) throw new Error({
    "permission": "Allow the access in Preferences > Sync",
    "none": "Choose a folder in Preferences > Sync",
    "prompt": "Allow the access to the folder again in Preferences > Sync",
    "denied": "The access to the folder was denied",
    "unsupported": "This browser has no folder sync: choose another storage in Preferences > Sync",
  }[avail.reason] || "The sync storage is not available");

  await trackLocalChanges();
  const state = await loadState();
  const remote = await be.read(options().profile);
  const local = syncedGroups().map(g => Object.assign(compact(g), {
    open: g.windowId !== browser.windows.WINDOW_ID_NONE,
    modifiedAt: (state.localMeta[g.uid] || {}).modifiedAt,
  }));
  const now = Date.now();
  const result = mergeGroups({
    local,
    remote,
    lastSynced: state.lastSynced,
    localTombstones: state.localTombstones,
    now,
    device: options().device,
    newUid: () => crypto.randomUUID(),
  });

  applyLocalOps(result.localOps, state);
  if (result.changedRemote) {
    await be.write({
      v: SNAPSHOT_VERSION,
      profile: options().profile,
      device: options().device,
      updatedAt: now,
      groups: result.snapshotGroups,
      tombstones: result.tombstones,
    });
  }
  state.lastSynced = result.lastSynced;
  state.localTombstones = {};
  await saveState();
}

/**
 * Run a sync now (one at a time; a request during a run runs once after it)
 */
SyncManager.syncNow = async function() {
  if (!options().enable) return;
  if (SyncManager.running) {
    SyncManager.again = true;
    return SyncManager.running;
  }
  SyncManager.status.running = true;
  broadcast();
  SyncManager.running = (async() => {
    try {
      await cycle();
      SyncManager.status.lastError = null;
      SyncManager.status.lastSyncAt = Date.now();
    } catch (e) {
      SyncManager.status.lastError = e.message;
      LogManager.warning("Sync failed: " + e.message);
    }
  })();
  await SyncManager.running;
  SyncManager.running = null;
  SyncManager.status.running = false;
  broadcast();
  if (SyncManager.again) {
    SyncManager.again = false;
    return SyncManager.syncNow();
  }
}

SyncManager.schedule = function(delay=3000) {
  clearTimeout(SyncManager.timer);
  SyncManager.timer = setTimeout(SyncManager.syncNow, delay);
}

SyncManager.listProfiles = async function(backendId=options().backend) {
  const be = BACKENDS[backendId];
  if (!(await be.available()).ok) return [];
  return (await be.list()).sort((a, b) => b.updatedAt - a.updatedAt);
}

/**
 * Sync this device with a profile (e.g. the one of another device)
 */
SyncManager.link = async function(profile) {
  await OptionManager.updateOption("sync-profile", profile);
  await OptionManager.updateOption("sync-enable", true);
  await SyncManager.syncNow();
}

/**
 * Rename the profile this device syncs. The groups and the sync history move
 * to the new name; the old profile is deleted once the new one is written.
 * A device that still syncs the old name creates it again (its user links it to the new name).
 * @param {string} newName
 */
SyncManager.renameProfile = async function(newName) {
  const name = String(newName || "").trim();
  const old = options().profile;
  if (!name || name === old || !options().enable) return;
  const be = backend();
  if ((await be.list()).some(p => p.profile === name)) {
    throw new Error(browser.i18n.getMessage("sync_rename_taken", [name]));
  }
  // Keep lastSynced: the same groups, nothing to merge again
  const state = await loadState();
  state.key = options().backend + "|" + name;
  await saveState();
  await OptionManager.updateOption("sync-profile", name);
  await SyncManager.syncNow();
  if (SyncManager.status.lastError) throw new Error(SyncManager.status.lastError);
  await be.remove(old);
}

/**
 * Delete a profile from the backend (e.g. a device that no longer exists).
 * The profile this device syncs can not be deleted.
 */
SyncManager.removeProfile = async function(profile, backendId=options().backend) {
  if (backendId === options().backend && profile === options().profile) {
    throw new Error("This device syncs this profile: it can not be deleted");
  }
  await BACKENDS[backendId].remove(profile);
}

/**
 * Copy once the groups of a profile, as new groups
 */
SyncManager.importProfile = async function(profile) {
  const snapshot = await backend().read(profile);
  if (!snapshot) return 0;
  GroupManager.addGroups(snapshot.groups.map(newGroup), {showNotification: true});
  return snapshot.groups.length;
}

async function defaultDevice() {
  const os = (await browser.runtime.getPlatformInfo()).os;
  const name = {mac: "Mac",
    win: "Windows",
    linux: "Linux",
    cros: "ChromeOS",
    android: "Android"}[os] || os;
  // The suffix keeps two devices of the same kind on separate profiles.
  return `${browserName()} on ${name} (${crypto.randomUUID().slice(0, 4)})`;
}


let previous = null;
async function onOptionsChange() {
  const o = options();
  const key = JSON.stringify([o.enable, o.backend, o.profile, o.device]);
  if (key === previous) return;
  previous = key;
  broadcast();
  if (o.enable) SyncManager.schedule(1000);
}

SyncManager.init = async function() {
  if (!options().device) {
    const device = await defaultDevice();
    await OptionManager.updateOption("sync-device", device);
  }
  if (!options().profile) {
    await OptionManager.updateOption("sync-profile", options().device);
  }
  previous = JSON.stringify([options().enable, options().backend, options().profile, options().device]);
  ensureUids();

  let trackTimer;
  GroupManager.eventlistener.on(GroupManager.EVENT_CHANGE, () => {
    clearTimeout(trackTimer);
    trackTimer = setTimeout(() => trackLocalChanges().catch(e => LogManager.error(e)), 2000);
  });
  OptionManager.eventlistener.on(OptionManager.EVENT_CHANGE, onOptionsChange);
  ChromeSyncBackend.watch(() => {
    if (options().enable && backend() === ChromeSyncBackend) SyncManager.schedule(3000);
  });
  setInterval(() => SyncManager.syncNow(), PULL_INTERVAL);
  if (options().enable) SyncManager.schedule(5000);
}

/**
 * New install: if the browser sync already has profiles (other devices),
 * offer to restore them. The browser can take a few minutes to bring them.
 */
SyncManager.offerRestore = function() {
  const NOTIFICATION = "stg-sync-restore";
  let done = false;
  const check = async() => {
    if (done || options().enable) return;
    const profiles = (await ChromeSyncBackend.list()).filter(p => p.profile !== options().profile);
    if (!profiles.length) return;
    done = true;
    browser.notifications.create(NOTIFICATION, {
      type: "basic",
      iconUrl: browser.runtime.getURL("/share/icons/tabspace-active-64.png"),
      title: browser.i18n.getMessage("sync_restore_title"),
      message: browser.i18n.getMessage("sync_restore_message", [profiles[0].profile]),
    });
  };
  chrome.notifications.onClicked.addListener((id) => {
    if (id === NOTIFICATION) {
      Utils.openUrlOncePerWindow(browser.runtime.getURL("/options/option-page.html#sync"));
    }
  });
  check();
  const onChange = (changes, area) => {
    if (area === "sync") check();
  };
  chrome.storage.onChanged.addListener(onChange);
  setTimeout(() => chrome.storage.onChanged.removeListener(onChange), 15 * 60 * 1000);
}

globalThis.SyncManager = SyncManager

export default SyncManager
