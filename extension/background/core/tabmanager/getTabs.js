import Utils from '../../utils/utils'
import OptionManager from '../../core/optionmanager'
import LogManager from '../../error/logmanager'
import GroupManager from '../../core/groupmanager'
import WindowManager from '../../core/windowmanager'

/**
 * Save the browser tab group of each tab (title, color, collapsed) in
 * tab.tabGroup, so openListOfTabs can rebuild it. tab.groupId is the key.
 * @param {Array<Tab>} tabs
 * @param {number} windowId
 */
async function addNativeGroups(tabs, windowId) {
  if (!browser.tabGroups || !tabs.some(tab => tab.groupId > -1)) return;
  try {
    const nativeGroups = {};
    for (const g of await browser.tabGroups.query({windowId})) {
      nativeGroups[g.id] = {title: g.title || "", color: g.color, collapsed: g.collapsed};
    }
    tabs.forEach((tab) => {
      if (nativeGroups[tab.groupId]) tab.tabGroup = nativeGroups[tab.groupId];
    });
  } catch (e) {
    LogManager.warning(e.message);
  }
}

/**
 * Return all the tabs in the window with windowId
 * Pinned tabs are inlcuded/excluded depending options.pinnedTab.sync
 * If the window doesn't exist return an empty array
 * @param {number} windowId
 * @returns {Array<Tab>} tabs
 */
async function getTabsInWindowId(windowId, {
  withoutRealUrl = true,
  withPinned = OptionManager.options.pinnedTab.sync,
}={}) {
  let selector = {
    windowId,
  };

  // Pinned tab
  if (!withPinned) {
    selector["pinned"] = false;
  }
  let tabs = await browser.tabs.query(selector);

  // Remove fancy pages
  if (withoutRealUrl) {
    tabs.forEach((tab) => {
      tab.url = Utils.extractTabUrl(tab.url);
    });
  }

  await addNativeGroups(tabs, windowId);
  return tabs;
}

/**
 * Take the current tabs on the desire window and set it as the tabs
 * for the group
 * @param {number} windowId
 * @returns {Promise}
 */
async function updateTabsInGroup(windowId) {
  try {

    if (WindowManager.WINDOW_CURRENTLY_SWITCHING[windowId]) {
      return "Doesn't update the groups while it is changed by the extension."
    }

    if (WindowManager.WINDOW_CURRENTLY_CLOSING[windowId]) {
      return "Doesn't update the groups as the window is going to close."
    }

    const allWindows = await browser.windows.getAll();

    let window;
    for (let w of allWindows) {
      if (w.id === windowId) {
        window = w;
        break;
      }
    }

    if (window === undefined) {
      return ".updateTabsInGroup not done for windowId " + windowId + " because window has been closed";
    }

    // Private Window sync
    if (!OptionManager.options.privateWindow.sync && window.incognito) {
      return ".updateTabsInGroup not done for windowId " + windowId + " because private windows are not synchronized";
    }

    if (!GroupManager.isWindowAlreadyRegistered(window.id)) {
      return ".updateTabsInGroup not done for windowId " + windowId + " because window is not synchronized";
    }

    let groupId = GroupManager.getGroupIdInWindow(windowId, {error: false});
    if (groupId === -1) return false;
    const tabs = await getTabsInWindowId(windowId);

    // In case of delay
    if (WindowManager.WINDOW_CURRENTLY_CLOSING[windowId]) {
      return "Doesn't update the groups as the window is going to close."
    }

    GroupManager.setTabsInGroupId(groupId, tabs);
    return ".updateTabsInGroup done on window id " + windowId;

  } catch (e) {
    LogManager.error(e, {args: arguments});
  }
}

export {
  updateTabsInGroup,
  getTabsInWindowId,
}