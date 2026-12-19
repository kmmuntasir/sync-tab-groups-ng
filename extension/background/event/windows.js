import Utils from '../utils/utils'
import Ready from "../utils/ready"
import OptionManager from '../core/optionmanager'
import ImportSelector from '../core/importSelector'
import LogManager from '../error/logmanager'
import GroupManager from '../core/groupmanager'
import BackgroundHelper from '../core/backgroundHelper'
import WindowManager from '../core/windowmanager'
import ContextMenu from '../core/contextmenus'

const WindowsEvents = {};

WindowsEvents.initWindowsEventListener = function() {
  browser.windows.onCreated.addListener(Ready.gate((window) => {
    if (Utils.DEBUG_MODE) console.log("Window Created: " + window.id)
    if (!OptionManager.options.privateWindow.sync
          && window.incognito) {
      return; // Don't lose time
    }

    // Let time for opening well and be sure it is a new one
    setTimeout(async function integrationWindowWhenCreated() {
      if (!WindowManager.WINDOW_EXCLUDED['opening']) {
        try {
          await WindowManager.integrateWindow(window.id);
        } catch (e) {
          LogManager.error(e, {window});
        }
      }
    }, 300); // Below 400, it can fail
  }));

  browser.windows.onRemoved.addListener(Ready.gate(function(windowId) {
    if (Utils.DEBUG_MODE) console.log("Window removed: " + windowId)
    WindowManager.WINDOW_CURRENTLY_CLOSING[windowId] = true;
    ImportSelector.wasClosedGroupsSelector(windowId);

    setTimeout(()=>{
      delete WindowManager.WINDOW_CURRENTLY_CLOSING[windowId];
    }, 5000);

    GroupManager.detachWindow(windowId);
  }));

  /* TODO: doenst update context menu well if right click on a tab from another window
   */
  browser.windows.onFocusChanged.addListener(Ready.gate(async function(windowId) {
    BackgroundHelper.refreshUi();

    try {
      if (windowId >= 0) {
        const w = await browser.windows.getLastFocused();
        await ContextMenu.updateMoveFocus(w.id);

        let groupId = GroupManager.getGroupIdInWindow(windowId, {error: false});
        if (groupId >= 0) { // Only grouped window
          GroupManager.setLastAccessed(groupId, Date.now());
        }
      }
    } catch (e) {
      LogManager.error(e, {args: arguments});
    }
  }));
}

export default WindowsEvents