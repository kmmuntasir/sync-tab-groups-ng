import Utils from '../../utils/utils'
import OptionManager from '../../core/optionmanager'
import LogManager from '../../error/logmanager'
import TAB_CONSTANTS from '../TAB_CONSTANTS'
import {countPinnedTabs} from './utilsTabs'
import {getTabsInWindowId} from './getTabs'
import {removeTabs} from './removeTabs'

/**
 * Put the opened tabs back in their browser tab groups (see addNativeGroups)
 * @param {Array<Tab>} tabsToOpen - saved tabs, with tab.groupId and tab.tabGroup
 * @param {Array<Tab>} createdTabs - opened tabs, same order
 * @param {number} windowId
 */
async function restoreNativeGroups(tabsToOpen, createdTabs, windowId) {
  if (!browser.tabGroups) return;
  const groups = new Map();
  tabsToOpen.forEach((tab, i) => {
    // Pinned tabs can not be in a tab group
    if (!tab.tabGroup || tab.pinned || !createdTabs[i]) return;
    // groupId is only unique in one window: tabs moved from other groups may reuse it
    const key = [tab.groupId, tab.tabGroup.title, tab.tabGroup.color].join("|");
    if (!groups.has(key)) groups.set(key, {info: tab.tabGroup, ids: [], active: false});
    const group = groups.get(key);
    group.ids.push(createdTabs[i].id);
    group.active = group.active || tab.active;
  });
  for (const {info, ids, active} of groups.values()) {
    try {
      const groupId = await browser.tabs.group({tabIds: ids, createProperties: {windowId}});
      await browser.tabGroups.update(groupId, {
        title: info.title,
        color: info.color,
        // Collapsing the group of the active tab would hide it
        collapsed: info.collapsed && !active,
      });
    } catch (e) {
      LogManager.warning(e.message);
    }
  }
}

/**
 * Open A Tab
 * @param {Tab} tab
 * @param {number} windowId
 * @param {number} index (tab)
  */
async function openTab(
  tab,
  windowId,
  index,
  tabIdsCrossRef=undefined
) {
  let url = tab.url;

  // Extension pages (placeholder tabs) can not open in incognito windows
  const incognitoAllowed = !(await browser.windows.get(windowId)).incognito;

  if (Utils.isPrivilegedURL(url) && incognitoAllowed) {
    url = Utils.getPrivilegedURL(tab.title, url, tab.favIconUrl)
  }

  if (OptionManager.options.groups.discardedOpen && !tab.active
        && incognitoAllowed) {
    url = Utils.getDiscardedURL(tab.title, url, tab.favIconUrl)
  }

  if (url === "about:privatebrowsing" || url === TAB_CONSTANTS.NEW_TAB) {
    url = undefined;
  }

  // Create a tab to tab.url or to newtab
  let tabCreationProperties = {
    url: url,
    active: tab.active,
    pinned: tab.pinned,
    index: index,
    windowId: windowId,
  };

  if (tab.hasOwnProperty("openerTabId")
        && tabIdsCrossRef !== undefined) {
    // Check tab is still present -> was not removed when group was closed
    // Parent tab has to be opened before children else it will be lost
    if (tabIdsCrossRef.hasOwnProperty(tab.openerTabId)) {
      tabCreationProperties["openerTabId"] = tabIdsCrossRef[tab.openerTabId];
    }
  }

  return await browser.tabs.create(tabCreationProperties);
}

/**
 * Open all the tabs in tabsToOpen
 * By default:
    1. Pinned Tabs are always open in last pinned postion
    2. Normal Tabs are always open in first Position
 * @param {Array<Tab>} tabsToOpen
 * @param {number} windowId
 * @param {Object} optional
 * @param {boolean} optional.inLastPos (optional) - if true the tabs are opened in last index
 * @param {boolean} optional.openAtLeastOne (optional) - if true and tabsToOpen is empty, open at least a new tab
 * @param {Tab} optional.pendingTab (optional) - A tab to close once the fist tab is open; At least one tab has to be open for closing it
 * @returns {Promise<Array<Tab>>} - created tab
 */
async function openListOfTabs(tabsToOpen, windowId, {
  inLastPos = false,
  openAtLeastOne = false,
  forceOpenNewTab = false, // Force to open a new tab even if already one
  pendingTab = undefined, // @deprecated
  remove_pinned = OptionManager.options.pinnedTab.sync,
}={}) {
  try {
    if (windowId == null) throw new Error("Impossible to compute openListOfTabs: windowId is null.")
    // Look if has Tab in tabs
    if (tabsToOpen.length === 0) {
      if (openAtLeastOne) {
        tabsToOpen.push({url: TAB_CONSTANTS.NEW_TAB,
          active: true,
          pinned: false});
      } else {
        // tabsToOpen was empty, no tab to open
        return [];
      }
    }

    const tabs = await getTabsInWindowId(windowId, {
      withoutRealUrl: false,
      withPinned: true,
    });

    const isNewTab = (url) => url === TAB_CONSTANTS.NEW_TAB || url === "about:blank";

    // Don't Reopen only a new tab
    if (tabsToOpen.length === 1
      && isNewTab(tabsToOpen[0].url)
      && !forceOpenNewTab
    ) {
      // Else open new New Tab
      const notPinnedTabs = tabs.filter(tab => !tab.pinned);
      if (notPinnedTabs.length === 1 && isNewTab(notPinnedTabs[0].url)) {
        // open only a new tab that was already open
        return tabs;
      }
    }

    let createdTabs = [];
    let tabIdsCrossRef = {};

    // Prepare index
    let indexTabOffset = 0,
      indexPinnedOffset = 0;

    indexPinnedOffset = remove_pinned
      ? 0
      : countPinnedTabs(tabs);
    indexTabOffset = inLastPos
      ? tabs.length
      : indexPinnedOffset;

    let index = 0;

    // Extract active tab
    let activeIndex = tabsToOpen.reduce((accu, tab, index)=>{
      return tab.active ? index: accu;
    }, -1);

    // Prepare tabs to remove
    let tabsToRemove = tabs.filter(tab => remove_pinned || !tab.pinned);

    if (activeIndex >= 0) {
      let activeTab = tabsToOpen[activeIndex];
      // Open active tab first
      createdTabs[activeIndex] = await openTab(activeTab, windowId, indexTabOffset);
      tabIdsCrossRef[activeTab.id] = createdTabs[activeIndex].id;
    }

    // Open the tabs
    for (let tab of tabsToOpen) {

      // Open the tab
      if (index !== activeIndex) {
        let currentIndex = (tab.pinned)
          ? indexPinnedOffset
          : indexTabOffset;
        // Save results
        createdTabs[index] = await openTab(tab, windowId, currentIndex, tabIdsCrossRef);
        tabIdsCrossRef[tab.id] = createdTabs[index].id;
      } else {
        // Special case: move active pinned tab
        if (tab.pinned) {
          await browser.tabs.move(tabIdsCrossRef[tab.id], {index: indexPinnedOffset});
        }
      }

      if (pendingTab) {
        pendingTab = undefined;

        await removeTabs(tabsToRemove.map(tab => tab.id));
      }

      // Update current Index
      if (tab.pinned) {
        indexPinnedOffset++;
      }
      indexTabOffset++;
      index++;
    }

    // Update parentId for active tab
    if (activeIndex >= 0) {
      let tab = tabsToOpen[activeIndex];
      if (tab.hasOwnProperty("openerTabId")) {
        // Check tab is still present -> was not removed when group was closed
        // Parent tab has to be opened before children else it will be lost
        if (tabIdsCrossRef.hasOwnProperty(tab.openerTabId)) {
          // Set the new id of the parent Tab to the child
          browser.tabs.update(tabIdsCrossRef[tab.id], {
            openerTabId: tabIdsCrossRef[tab.openerTabId],
          });
        }
      }
    }

    await restoreNativeGroups(tabsToOpen, createdTabs, windowId);

    return createdTabs;

  } catch (e) {
    LogManager.error(e);
  }
}

export {
  openListOfTabs,
  openTab,
}