import Utils from '../../utils/utils'
import OptionManager from '../../core/optionmanager'
import LogManager from '../../error/logmanager'
import GroupManager from '../../core/groupmanager'
import {
  secureIndex,
  countPinnedTabs,
} from './utilsTabs'
import {removeTabs} from './removeTabs'

/**
 * Move a tab opened between two open windows
 * The tab is put at the last position for pinned and normal tabs
 * in the targeted window.
 * @param {Tab} tab
 * @param {number} windowId
 * @param {number} targetIndex
 */
async function moveOpenTabToGroup(tab, windowId, targetIndex = -1) {
  try {
    const tabs = await browser.tabs.query({windowId: windowId});
    if (!OptionManager.options.pinnedTab.sync && targetIndex > -1) { // Add offset of unvisible unsync pinned tab
      targetIndex += countPinnedTabs(tabs);
    }
    let realIndex = secureIndex(targetIndex, tab, tabs);

    if (tab.windowId === windowId && realIndex > tab.index) { // The move will first removed the tab before the next place it will appear
      realIndex--;
    }

    await browser.tabs.move(tab.id, {
      index: realIndex,
      windowId: windowId,
    });
    return "moveOpenTabToGroup done!";
  } catch (e) {
    LogManager.error(e, {args: arguments});
  }
}

/**
 * Move tab beetwen groups already created (closed or opened)
 * If targetTabIndex is -1, put the tab at the end
 * @param {number} sourceGroupId
 * @param {number} sourceTabIndex
 * @param {number} targetGroupId
 * @param {number} targetTabIndex (default=-1)
 * @returns {Promise}
 */
async function moveTabBetweenGroups(sourceGroupId, sourceTabIndex, targetGroupId, targetTabIndex = -1) {
  try {
    let targetGroupIndex = GroupManager.getGroupIndexFromGroupId(targetGroupId);
    let sourceGroupIndex = GroupManager.getGroupIndexFromGroupId(sourceGroupId);

    let tab = GroupManager.groups[sourceGroupIndex].tabs[sourceTabIndex];

    let isSourceGroupOpen = GroupManager.isGroupIndexInOpenWindow(sourceGroupIndex);
    let isTargetGroupOpen = GroupManager.isGroupIndexInOpenWindow(targetGroupIndex);

    // Case 1: same group same index
    if (sourceGroupId === targetGroupId && // Same group
    (sourceTabIndex === targetTabIndex || // Same index
        targetTabIndex === sourceTabIndex + 1 || // After removing source, target are in the same place
        (sourceTabIndex === GroupManager.groups[sourceGroupIndex].tabs.length - 1 && // Still same last index
        targetTabIndex === -1))) {
      // Nothing to do
      return "moveTabBetweenGroups done!";
    }

    // Case 5: Open Group -> Open Group (Even the same)
    if ((isSourceGroupOpen && isTargetGroupOpen)) {
      await moveOpenTabToGroup(tab, GroupManager.groups[targetGroupIndex].windowId, targetTabIndex);
      // Case 2: Closed Group -> Closed Group
      // Case 3: Open Group -> Closed Groups
      // Case 4: Closed Group -> Open Group
    } else {
      if (sourceGroupId === targetGroupId) { // Update index because tabs will change
        if (targetTabIndex > -1 && targetTabIndex < sourceTabIndex) {
          sourceTabIndex++;
        }
      }
      await GroupManager.moveTabBetweenGroups(tab, sourceGroupId, sourceTabIndex, targetGroupId, targetTabIndex);
    }
    return "moveTabBetweenGroups done!";

  } catch (e) {
    LogManager.error(e, {args: arguments});
  }
}

/**
 * Move a tab from a non followed window to a group
 * @param {number} tabId
 * @param {number} targetGroupId
 */
async function moveUnFollowedTabToGroup(tabId, targetGroupId) {
  try {
    let sourceGroupId = GroupManager.getGroupIdFromTabId(tabId, false);
    if (sourceGroupId >= 0) { // Is in groups
      let sourceGroupIndex = GroupManager.getGroupIndexFromGroupId(sourceGroupId);
      let tabIndex = GroupManager.getTabIndexFromTabId(tabId, sourceGroupIndex, {error: true});
      await moveTabBetweenGroups(sourceGroupId, tabIndex, targetGroupId);
    } else { // Unsync window
      let targetGroupIndex = GroupManager.getGroupIndexFromGroupId(targetGroupId);
      let isTargetGroupOpen = GroupManager.isGroupIndexInOpenWindow(targetGroupIndex);
      const tab = await browser.tabs.get(tabId);
      if (isTargetGroupOpen) { // To open group
        await moveOpenTabToGroup(tab, GroupManager.groups[targetGroupIndex].windowId, -1);
      } else { // To close group
        await GroupManager.addTabInGroupId(targetGroupId, tab);
        await browser.tabs.remove(tabId);
      }
    }
    return "moveUnFollowedTabToGroup done!";

  } catch (e) {
    LogManager.error(e, {args: arguments});
  }
}

/**
 * Move a tab to a new group
 * @param {number} sourceGroupId
 * @param {number} tabIndex
 * @returns {number} id of the created group or -1
 */
async function moveTabToNewGroup(sourceGroupId, tabIndex, title = "") {
  try {
    let sourceGroupIndex = GroupManager.getGroupIndexFromGroupId(sourceGroupId);

    let tab = GroupManager.groups[sourceGroupIndex].tabs[tabIndex];
    let id = GroupManager.addGroupWithTab([tab], {
      title,
    });

    await GroupManager.removeTabFromIndexInGroupId(sourceGroupId, tabIndex);

    return id;
  } catch (e) {
    LogManager.error(e, {args: arguments});
    return -1;
  }
}

/**
 * Move a tab from a non followed window to a new group
 * @param {number} tabId
 * @returns {number} id of the created group or -1
 */
async function moveUnFollowedTabToNewGroup(tabId) {
  try {
    const tab = await browser.tabs.get(tabId);

    let id = GroupManager.addGroupWithTab([tab]);
    await browser.tabs.remove(tabId);

    return id;
  } catch (e) {
    LogManager.error(e, {args: arguments});
    return -1;
  }
}

/**
 * Move the tabs of browser tab groups to new groups, one per tab group,
 * named like the tab group. The tabs are closed in the window.
 * @param {number} tabId - a tab in the tab group to move
 * @param {boolean} all - move every tab group of the tab window
 * @returns {Array<number>} ids of the created groups
 */
async function moveNativeGroupsToNewGroups(tabId, all = false) {
  try {
    const tab = await browser.tabs.get(tabId);
    let nativeGroups = [];
    if (all) {
      nativeGroups = await browser.tabGroups.query({windowId: tab.windowId});
    } else if (tab.groupId > -1) {
      nativeGroups = [await browser.tabGroups.get(tab.groupId)];
    }
    if (nativeGroups.length === 0) {
      browser.notifications.create({
        "type": "basic",
        "iconUrl": browser.runtime.getURL("/share/icons/tabspace-active-64.png"),
        "title": browser.i18n.getMessage("native_group_none_title"),
        "message": browser.i18n.getMessage(all ? "native_group_none_window" : "native_group_none_tab"),
      });
      return [];
    }

    const windowTabs = await browser.tabs.query({windowId: tab.windowId});
    const tabsToMove = windowTabs.filter(t => nativeGroups.some(g => g.id === t.groupId));
    // Keep the window open
    if (tabsToMove.length === windowTabs.length) {
      await browser.tabs.create({windowId: tab.windowId, active: true});
    }

    const ids = nativeGroups.map(g => GroupManager.addGroupWithTab(
      tabsToMove.filter(t => t.groupId === g.id)
        .map(t => ({...t, url: Utils.extractTabUrl(t.url), groupId: -1})),
      // The new group keeps the color of the tab group (if colors are on)
      {title: g.title || "",
        color: OptionManager.options.groups.color ? g.color : undefined}));
    await removeTabs(tabsToMove.map(t => t.id));
    return ids;
  } catch (e) {
    LogManager.error(e, {args: arguments});
    return [];
  }
}

export {
  moveNativeGroupsToNewGroups,
  moveTabToNewGroup,
  moveUnFollowedTabToNewGroup,
  moveUnFollowedTabToGroup,
  moveTabBetweenGroups,
  moveOpenTabToGroup,
}