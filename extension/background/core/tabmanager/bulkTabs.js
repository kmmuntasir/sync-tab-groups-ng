import LogManager from '../../error/logmanager'
import GroupManager from '../groupmanager'
import WindowManager from '../windowmanager'
import {getTabsInWindowId} from './getTabs'
import {moveOpenTabToGroup} from './moveTabs'
import {openListOfTabs} from './openTabs'
import {removeTabs} from './removeTabs'
import {secureIndex} from './utilsTabs'

// Indexes change while the browser works: always look the group up again
function findGroup(groupId) {
  return GroupManager.groups[GroupManager.getGroupIndexFromGroupId(groupId, {error: false})];
}

const isOpen = (group) => group.windowId !== browser.windows.WINDOW_ID_NONE;

// Without its last tab the window closes, and its group would keep the old tabs
async function keepWindowOpen(windowId, leavingIds) {
  const tabs = await browser.tabs.query({windowId});
  if (tabs.every(tab => leavingIds.includes(tab.id))) {
    await browser.tabs.create({windowId, active: true});
  }
}

// Read the tabs of an open group again, without waiting for the browser events
async function refreshOpenGroup(groupId) {
  const group = findGroup(groupId);
  if (!group || !isOpen(group)) return;
  const tabs = await getTabsInWindowId(group.windowId);
  if (findGroup(groupId)) GroupManager.setTabsInGroupId(groupId, tabs);
}

async function takeTabsOut(groupId, tabIds) {
  const group = findGroup(groupId);
  if (!group) return;
  if (isOpen(group)) {
    await keepWindowOpen(group.windowId, tabIds);
    await removeTabs(tabIds);
    await refreshOpenGroup(groupId);
  } else {
    group.tabs = group.tabs.filter(tab => !tabIds.includes(tab.id));
  }
}

/**
 * Remove groups, and tabs from other groups. Open ones are closed too.
 * @param {Array<number>} groupIds
 * @param {Array<{groupId: number, tabIds: Array}>} tabs - entries of groups in groupIds are ignored
 */
async function removeGroupsAndTabs(groupIds, tabs) {
  try {
    for (const {groupId, tabIds} of tabs) {
      if (groupIds.includes(groupId)) continue;
      const group = findGroup(groupId);
      if (!group) continue;
      const ids = group.tabs.map(tab => tab.id).filter(id => tabIds.includes(id));
      if (ids.length) await takeTabsOut(groupId, ids);
    }

    // Open groups last: the Groups Manager may be in one of them
    const groups = groupIds.map(findGroup).filter(Boolean);
    for (const {id} of [...groups.filter(g => !isOpen(g)), ...groups.filter(isOpen)]) {
      if (findGroup(id)) await WindowManager.removeGroup(id);
    }
  } catch (e) {
    LogManager.error(e, {args: arguments});
  } finally {
    GroupManager.eventlistener.fire(GroupManager.EVENT_PREPARE);
  }
}

/**
 * Move tabs of one or more groups to the end of a group, in the same order.
 * They are added to the target before they leave their group: an error can
 * leave a tab twice, but never loses it.
 * @param {Array<{groupId: number, tabIds: Array}>} tabs
 * @param {number} targetGroupId
 */
async function moveTabsToGroup(tabs, targetGroupId) {
  try {
    for (const {groupId, tabIds} of tabs) {
      const source = findGroup(groupId);
      const target = findGroup(targetGroupId);
      if (!target) return;
      if (!source || groupId === targetGroupId
        || Boolean(source.incognito) !== Boolean(target.incognito)) continue;

      const moving = source.tabs.filter(tab => tabIds.includes(tab.id));
      if (moving.length === 0) continue;
      const ids = moving.map(tab => tab.id);

      if (isOpen(source) && isOpen(target)) {
        await keepWindowOpen(source.windowId, ids);
        for (const tab of moving) {
          await moveOpenTabToGroup(tab, target.windowId);
        }
        await refreshOpenGroup(groupId);
        await refreshOpenGroup(targetGroupId);
        continue;
      }

      const copies = moving.map(tab => ({...tab, active: false}));
      if (isOpen(target)) {
        const opened = await openListOfTabs(copies, target.windowId, {inLastPos: true,
          // Pinned tabs go after the ones already in the window
          remove_pinned: false});
        if (!opened || opened.filter(Boolean).length < copies.length) {
          throw Error("moveTabsToGroup: some tabs did not open");
        }
        await refreshOpenGroup(targetGroupId);
      } else {
        for (const tab of copies) {
          delete tab.id; // prepareGroups gives a new one
          target.tabs.splice(secureIndex(-1, tab, target.tabs), 0, tab);
        }
      }
      await takeTabsOut(groupId, ids);
    }
  } catch (e) {
    LogManager.error(e, {args: arguments});
  } finally {
    GroupManager.eventlistener.fire(GroupManager.EVENT_PREPARE);
  }
}

export {
  removeGroupsAndTabs,
  moveTabsToGroup,
}
