import Utils from '../utils/utils'
import LogManager from '../error/logmanager'
import GroupManager from '../core/groupmanager'
import TabManager from '../core/tabmanager/tabManager'
import BackgroundHelper from '../core/backgroundHelper'
import TaskManager from '../utils/taskManager'
import Ready from '../utils/ready'

import getGroupIndexSortedByPosition from './getGroupIndexSortedByPosition'
import ExtensionStorageManager from '../storage/storageManager'

const ContextMenu = {};

ContextMenu.MoveTabMenu_ID = "stg-move-tab-group-";
ContextMenu.SpecialActionMenu_ID = "stg-special-actions-";
ContextMenu.MoveTabMenuIds = [];
ContextMenu.SpecialActionMenuIds = [];

ContextMenu.repeatedtask = new TaskManager.RepeatedTask(1000);

ContextMenu.occupied = false;
ContextMenu.again = false;

ContextMenu.createMoveTabMenu = async function() {
  try {
    // Security for avoiding concurrency
    if (ContextMenu.occupied) {
      ContextMenu.again = true;
      return;
    }
    ContextMenu.occupied = true;

    for (let id of ContextMenu.MoveTabMenuIds) {
      try {
        await browser.contextMenus.remove(id);
      } catch (e) {
        // Ignore if already removed
      }
    }
    await Utils.wait(100)
    ContextMenu.MoveTabMenuIds.length = 0;

    const contexts = ["page"];

    let parentId = ContextMenu.MoveTabMenu_ID + "title";
    ContextMenu.MoveTabMenuIds.push(parentId);

    const contextManageGroups = {
      id: parentId,
      title: browser.i18n.getMessage("move_tab_group"),
      contexts: contexts,
    };
    await browser.contextMenus.create(contextManageGroups);


    let currentWindowId;
    try {
      currentWindowId = (await browser.windows.getLastFocused()).id;
    } catch (e) {
      LogManager.warning(e.message);
    }


    let groups = GroupManager.getCopy();
    let sortedIndex = getGroupIndexSortedByPosition(groups);
    for (let i of sortedIndex) {
      ContextMenu.MoveTabMenuIds.push(ContextMenu.MoveTabMenu_ID + groups[i].id);
      const openPrefix = groups[i].windowId !== browser.windows.WINDOW_ID_NONE ? "[OPEN]" : "";
      await browser.contextMenus.create({
        id: ContextMenu.MoveTabMenu_ID + groups[i].id,
        title: openPrefix + " " + Utils.getGroupTitle(groups[i]),
        contexts: contexts,
        parentId: parentId,
        enabled: currentWindowId !== groups[i].windowId,
      });
    }

    ContextMenu.MoveTabMenuIds.push(ContextMenu.MoveTabMenu_ID + "separator-2");
    await browser.contextMenus.create({
      id: ContextMenu.MoveTabMenu_ID + "separator-2",
      type: "separator",
      contexts: contexts,
      parentId: parentId,
    });

    ContextMenu.MoveTabMenuIds.push(ContextMenu.MoveTabMenu_ID + "new");
    await browser.contextMenus.create({
      id: ContextMenu.MoveTabMenu_ID + "new",
      title: browser.i18n.getMessage("add_group"),
      contexts: contexts,
      parentId: parentId,
    });

    // Browser tab groups: tabs.group is Chromium only
    if (browser.tabGroups) {
      for (const [id, message] of [["native", "native_group_move"], ["native-all", "native_group_move_all"]]) {
        ContextMenu.MoveTabMenuIds.push(ContextMenu.MoveTabMenu_ID + id);
        await browser.contextMenus.create({
          id: ContextMenu.MoveTabMenu_ID + id,
          title: browser.i18n.getMessage(message),
          contexts: contexts,
          parentId: parentId,
        });
      }
    }

    if (ContextMenu.again) {
      setTimeout(() => {
        ContextMenu.repeatedtask.add(() => ContextMenu.createMoveTabMenu())
      }, 0);
      ContextMenu.again = false;
    }
  } catch (e) {
    LogManager.error(e);
  } finally {
    ContextMenu.occupied = false;
  }
};

ContextMenu.updateMoveFocus = async function(disabledId) {
  try {
    if (ContextMenu.occupied) {
      //ContextMenu.again = true;
      return;
    }
    ContextMenu.occupied = true;

    await Promise.all(ContextMenu.MoveTabMenuIds.map((id) => {
      let order = id.substring(ContextMenu.MoveTabMenu_ID.length);
      let groupId = parseInt(order);
      if (groupId >= 0) {
        let groupIndex = GroupManager.getGroupIndexFromGroupId(groupId, {
          error: false,
        });
        if (groupIndex >= 0) {
          return browser.contextMenus.update(
            id, {
              enabled: disabledId !== GroupManager.groups[groupIndex].windowId,
            });
        }
      }
      return Promise.resolve();
    }));
    ContextMenu.occupied = false;
    return;
  } catch (e) {
    LogManager.error(e, null, {showNotification: false});
  } finally {
    ContextMenu.occupied = false;
  }
}

ContextMenu.createSpecialActionMenu = function() {
  [
    ["manage_groups", "group_manager"],
    ["export_groups", "export_groups"],
    ["backup", "contextmenu_backup"],
    ["open_preferences", "contextmenu_preferences"],
  ].forEach(([id, message]) => browser.contextMenus.create({
    id: ContextMenu.SpecialActionMenu_ID + id,
    title: browser.i18n.getMessage(message),
    contexts: ["action"],
  }));
}

ContextMenu.MoveTabMenuListener = function(info, tab) {
  if (info.menuItemId.includes(ContextMenu.MoveTabMenu_ID)) {
    let order = info.menuItemId.substring(ContextMenu.MoveTabMenu_ID.length, info.menuItemId.length);
    let groupId = parseInt(order);
    if (groupId >= 0) {
      TabManager.moveUnFollowedTabToGroup(
        tab.id,
        groupId
      );
    } else if (order === "new") {
      TabManager.moveUnFollowedTabToNewGroup(tab.id);
    } else if (order === "native" || order === "native-all") {
      TabManager.moveNativeGroupsToNewGroups(tab.id, order === "native-all");
    }
  }
};

ContextMenu.SpecialActionMenuListener = function(info, tab) {
  if (info.menuItemId.includes(ContextMenu.SpecialActionMenu_ID)) {
    let order = info.menuItemId.substring(ContextMenu.SpecialActionMenu_ID.length, info.menuItemId.length);
    switch (order) {
    case "export_groups":
      BackgroundHelper.onExportGroups();
      break;
    case "open_preferences":
      BackgroundHelper.onOpenSettings();
      break;
    case "manage_groups":
      Utils.openUrlOncePerWindow(browser.runtime.getURL(
        "/manage/manage-groups.html"
      ));
      break;
    case "backup":
      ExtensionStorageManager.Backup.backup("manual");
      break;
    }
  }
};

// Must be called synchronously at the service worker top level (MV3)
ContextMenu.initContextMenusListeners = function() {
  browser.contextMenus.onClicked.addListener(Ready.wait(ContextMenu.SpecialActionMenuListener));
  browser.contextMenus.onClicked.addListener(Ready.wait(ContextMenu.MoveTabMenuListener));
}

ContextMenu.initContextMenus = async function() {
  // Menus survive service worker restarts: start clean to avoid duplicate ids
  await browser.contextMenus.removeAll();
  ContextMenu.createMoveTabMenu();
  ContextMenu.createSpecialActionMenu();

  GroupManager.eventlistener.on(GroupManager.EVENT_CHANGE,
    () => {
      ContextMenu.repeatedtask.add(
        () => {
          ContextMenu.createMoveTabMenu();
        }
      )
    });
}

export default ContextMenu