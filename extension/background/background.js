/**
 * Entry Point of the Extension
 * Init the Data -> Events
 * Manage the messages with all the extensive parts of the Extension
 */

import LogManager from "./error/logmanager"
import Utils from './utils/utils'
import ExtensionStorageManager from './storage/storageManager'
import Events from './event/event'
import Messenger from './messenger/messenger'
import TabManager from './core/tabmanager/tabManager'
import OptionManager from './core/optionmanager'
import GroupManager from './core/groupmanager'
import ContextMenu from './core/contextmenus'
import BackgroundHelper from './core/backgroundHelper'
import Ready from './utils/ready'

LogManager.LOCATION = LogManager.BACK

/**
 * Only read groups data, never write directly
 */
async function init() {
  LogManager.init();
  LogManager.information(LogManager.EXTENSION_START);

  // storage.session is cleared on browser restart and extension reload/update.
  // If the flag is there, only the service worker was restarted (MV3).
  const restart = Boolean((await chrome.storage.session.get("swStarted")).swStarted);

  await OptionManager.init();
  await GroupManager.init({restart});

  if (!restart) {
    Events.Install.prepareExtensionForUpdate(
      BackgroundHelper.lastVersion,
      (browser.runtime.getManifest()).version
    );
  }

  Events.Extension.initSendDataEventListener();
  await ContextMenu.initContextMenus();

  Ready.set({replay: restart});
  await chrome.storage.session.set({swStarted: true});

  Utils.setBrowserActionIcon(OptionManager.options.popup.whiteTheme);

  BackgroundHelper.refreshUi();
  BackgroundHelper.refreshOptionsUI();

  await Utils.wait(2000);
  ExtensionStorageManager.Local.planBackUp();
  ExtensionStorageManager.Backup.init();
  BackgroundHelper.install = false;

  LogManager.information(LogManager.EXTENSION_INITIALIZED, {
    groups: GroupManager.groups.map((group) => ({
      id: group.id,
      tabsLength: group.tabs.length,
      windowId: group.windowId,
    })),
  });
}

/*** Init CRITICAL Event ***/
browser.runtime.onInstalled.addListener((details) => {
  // Only when the extension is installed for the first time
  if (details.reason === "install") {
    Events.Install.onNewInstall();
    LogManager.information(LogManager.EXTENSION_INSTALLED);
  // Development mode detection
  } else if (Utils.DEBUG_MODE && ((Utils.isFirefox() && details.temporary)
      || (Utils.isChrome() && details.reason === "update" && (browser.runtime.getManifest()).version === details.previousVersion))) {

    Events.Install.onDevelopmentInstall();
  // Extension update detection
  } else if (details.reason === "update"
      && (browser.runtime.getManifest()).version !== details.previousVersion) {
    Events.Install.onUpdate(details.previousVersion);
    LogManager.information(LogManager.EXTENSION_UPDATED);
  }
});

if (Utils.isChrome()) { // Extension tabs are closed on update
  browser.runtime.onUpdateAvailable.addListener(TabManager.undiscardAll);
}

// MV3: makes Chrome start the worker with the browser, so the restored
// windows are bound to their groups right away (init does the work)
browser.runtime.onStartup.addListener(() => {});

/*** MV3: every listener is registered synchronously, gated until init is done ***/
Events.Tabs.initTabsEventListener();
Events.Windows.initWindowsEventListener();
Events.Commands.initCommandsEventListener();
ContextMenu.initContextMenusListeners();

browser.runtime.onMessage.addListener(Ready.wait(Messenger.Groups.popupMessenger));
browser.runtime.onMessage.addListener(Ready.wait(Messenger.Options.optionMessenger));
browser.runtime.onMessage.addListener(Ready.wait(Messenger.Selector.selectorMessenger));
browser.runtime.onMessage.addListener((message)=>{
  if (Utils.UTILS_SHOW_MESSAGES) {
    console.log(message);
  }
});

// MV3: Chrome stops an idle service worker after 30s and the groups state
// lives in memory (timers, pending stores, window bindings). Any extension API
// call resets the idle timer (Chrome 110+), so keep the worker alive.
setInterval(() => chrome.runtime.getPlatformInfo(), 20 * 1000);

// START of the extension
init().catch((e) => {
  LogManager.error(e);
  Ready.set(); // Never leave the UI messages waiting forever
});