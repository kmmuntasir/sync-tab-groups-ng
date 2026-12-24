import Utils from '../../utils/utils'
import OptionManager from '../optionmanager'
import LogManager from '../../error/logmanager'
import {getTabsInWindowId} from './getTabs'
import {openListOfTabs} from './openTabs'
import {waitTabsToBeClosed} from './utilsTabs'

/**
 * Close tabs
 */
async function removeTabs(tabIdsToRemove) {
  try {
    const ids = Utils.getCopy(tabIdsToRemove);
    if (ids.length > 0) {
      await browser.tabs.remove(ids);
      await waitTabsToBeClosed(ids);
    }
  } catch (e) {
    console.error("removeTabs failed.");
    console.error(e);
  }
}

/**
 * Remove all the tabs in the windowId
 * Pinned are avoided except if there are synchronized or the option to force is set
 * @param {number} windowId
 * @param {Object} optional
 * @param {boolean} optional.openBlankTab - if force to open a new tab for letting the window open
 * @param {boolean} optional.forceClosing - if force to close the Pinned Tabs, else take in account the option: pinnedTab.sync
 * @returns {Promise} - The only tab saved (first one or blank), or nothing if pinned tabs are staying
 * @deprecated
 */
async function removeTabsInWindow(windowId, {
  openBlankTab = false,
  remove_pinned = OptionManager.options.pinnedTab.sync,
  forceClosing=false,
}={}) {
  try {
    let tabs = await getTabsInWindowId(windowId, {
      withoutRealUrl: false,
      withPinned: true,
    });

    let survivorTab = undefined;

    if (openBlankTab
          && !(!remove_pinned
                && tabs[0].pinned)
    ) {
      // Opened or single blank...
      survivorTab = (await openListOfTabs([], windowId, {
        inLastPos: true,
        openAtLeastOne: true,
      }))[0];
      // Already just a new tab, don't close anything
      if (tabs.length === 1
            && survivorTab.id === tabs[0].id) {
        return survivorTab;
      }
    } else { // Keep a tab from previous session
      if (!remove_pinned && tabs[0].pinned) {
        // Kill all
        await browser.tabs.update(tabs[0].id, {active: true});
      } else {
        survivorTab = tabs.shift();
      }
    }

    if (survivorTab !== undefined) {
      await browser.tabs.update(survivorTab.id, {active: true});
    }

    // 2. Remove previous tabs in window
    let tabsToRemove = tabs.filter(tab => remove_pinned || !tab.pinned);

    tabsToRemove = tabsToRemove.map(tab => tab.id);
    if (tabsToRemove.length > 0) {
      await browser.tabs.remove(tabsToRemove);
      await waitTabsToBeClosed(tabsToRemove);
    }

    return survivorTab;
  } catch (e) {
    LogManager.error(e, {args: arguments});
  }
}

export {
  removeTabs,
  removeTabsInWindow,
}