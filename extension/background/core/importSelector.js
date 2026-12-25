import Utils from '../utils/utils'
import GroupManager from './groupmanager'
import SELECTOR_TYPE from './SELECTOR_TYPE'

const ImportSelector = {};
globalThis.ImportSelector = ImportSelector

ImportSelector.WINDOW_ID = browser.windows.WINDOW_ID_NONE;

// Export or Import
ImportSelector.type = SELECTOR_TYPE.IMPORT;
// The groups currently under selection (never directly the groups in place)
ImportSelector.groups = [];
// What kind of groups (Example: my-groups.json, back-up-10-1993..)
ImportSelector.file = "No groups selected";


ImportSelector.onOpenGroupsSelector = async function({
  title=ImportSelector.file,
  groups=[],
  type=SELECTOR_TYPE.IMPORT,
  force=false,
}={}) {
  if (groups.length === 0 && !force) {
    browser.notifications.create({
      "type": "basic",
      "iconUrl": browser.runtime.getURL("/share/icons/tabspace-active-64.png"),
      "title": type + " " + title,
      "message": "The group list was empty...",
      "eventTime": 4000,
    });
    return;
  }
  if (GroupManager.checkCorruptedGroups(groups)) {
    browser.notifications.create({
      "type": "basic",
      "iconUrl": browser.runtime.getURL("/share/icons/tabspace-active-64.png"),
      "title": type + " " + title,
      "message": "The group list is corrupted... It is impossible to load it.",
      "eventTime": 4000,
    });
    return;
  }

  const preUrl = Utils.SELECTOR_PAGE_URL
  + "?title=" + encodeURIComponent(type + " " + title)
  + "&type=" + encodeURIComponent(type);
  const url = browser.runtime.getURL(
    preUrl
  );

  // MV3 service worker has no window.screen: center on the focused window
  const screen = await browser.windows.getLastFocused();
  let height = (screen.height - 100);
  const windowInfo = {
    height,
    width: Math.min(screen.width, 850),
    top: screen.top + 50,
    left: screen.left + Math.round((screen.width
      - Math.min(screen.width, 850))/2),
  };

  ImportSelector.groups = GroupManager.getGroupsWithoutPrivate(
    groups.filter(group => group.tabs.length) // Only non empty groups
  );
  GroupManager.prepareGroups(ImportSelector.groups);
  ImportSelector.type = type;

  if (ImportSelector.WINDOW_ID === browser.windows.WINDOW_ID_NONE) {
    windowInfo["url"] = url;
    // The window is not visible
    windowInfo["type"] = "popup";
    let win;
    try {
      win = await browser.windows.create(windowInfo);
    } catch (e) {
      // Bounds rejected (window larger than the screen): let the browser size it
      win = await browser.windows.create({url, type: "popup"});
    }
    ImportSelector.WINDOW_ID = win.id;
  } else {
    const tab = await browser.tabs.query({
      windowId: ImportSelector.WINDOW_ID,
      index: 0,
    });
    await browser.tabs.update(tab[0].id, {
      url,
    });
    windowInfo["focused"] = true;
    await browser.windows.update(ImportSelector.WINDOW_ID, windowInfo);
  }
}

ImportSelector.wasClosedGroupsSelector = function(windowId) {
  if (windowId === ImportSelector.WINDOW_ID && windowId !== browser.windows.WINDOW_ID_NONE) {
    ImportSelector.WINDOW_ID = browser.windows.WINDOW_ID_NONE;
  }
}

ImportSelector.closeGroupsSelector = async function() {
  if (ImportSelector.WINDOW_ID !== browser.windows.WINDOW_ID_NONE) {
    try {
      await browser.windows.remove(ImportSelector.WINDOW_ID);
    } catch (e) {return} finally {
      ImportSelector.WINDOW_ID = browser.windows.WINDOW_ID_NONE;
    }
  }
}

export default ImportSelector