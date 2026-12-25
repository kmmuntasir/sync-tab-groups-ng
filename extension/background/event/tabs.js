import TabManager from '../core/tabmanager/tabManager'
import Ready from "../utils/ready"

const TabsEvents = {};

TabsEvents.initTabsEventListener = function() {
  browser.tabs.onActivated.addListener(Ready.gate(async(activeInfo) => {
    // Necessary for Chrome, this event is fired before the onRemovedWindow event
    // Else the group is finally updated with empty tabs.
    setTimeout(async function updateGroupWhenTabActivated() {
      TabManager.updateTabsInGroup(activeInfo.windowId);
    }, 300);
  }));
  browser.tabs.onCreated.addListener(Ready.gate(async(tab) => {
    await TabManager.updateTabsInGroup(tab.windowId);
  }));
  browser.tabs.onRemoved.addListener(Ready.gate(async(tabId, removeInfo) => {
    // onRemoved can fire before the tab is gone from tabs.query: wait a bit
    setTimeout(async function updateGroupWhenTabRemoved() {
      if (!removeInfo.isWindowClosing) {
        await TabManager.updateTabsInGroup(removeInfo.windowId);
      }
    }, 300);
  }));
  browser.tabs.onMoved.addListener(Ready.gate(async(tabId, moveInfo) => {
    await TabManager.updateTabsInGroup(moveInfo.windowId);
  }));
  browser.tabs.onUpdated.addListener(Ready.gate(async(tabId, changeInfo, tab) => {
    await TabManager.updateTabsInGroup(tab.windowId);
  }));
  browser.tabs.onAttached.addListener(Ready.gate(async(tabId, attachInfo) => {
    await TabManager.updateTabsInGroup(attachInfo.newWindowId);
  }));
  browser.tabs.onDetached.addListener(Ready.gate(async(tabId, detachInfo) => {
    await TabManager.updateTabsInGroup(detachInfo.oldWindowId);
  }));
  // Browser tab group renamed, recolored, collapsed (membership: tabs.onUpdated)
  browser.tabGroups?.onUpdated.addListener(Ready.gate(async(group) => {
    await TabManager.updateTabsInGroup(group.windowId);
  }));
}

export default TabsEvents