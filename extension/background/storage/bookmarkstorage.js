/**
 * Save the groups as bookmarks for having a back up
 * In : Other bookmarks / Bookmark.ROOT /
 */
import TaskManager from '../utils/taskManager'
import Utils from '../utils/utils'
import LogManager from '../error/logmanager'
import OptionManager from '../core/optionmanager'
import GroupManager from '../core/groupmanager'

const BookmarkStorage = {};

BookmarkStorage.ROOT = "SyncTabGroups";
BookmarkStorage.ROOT_ID = null;

BookmarkStorage.getBackupFolderTitle = function() {
  return (OptionManager.options && OptionManager.options.bookmarks.folder) ? OptionManager.options.bookmarks.folder : "Default";
};

BookmarkStorage.repeatedtask = new TaskManager.RepeatedTask(30000);


// Snapshot of the last saved groups: skip the save when nothing changed
BookmarkStorage.lastSaved = null;

/**
 * Save the groups as bookmarks for having a back up.
 * In : Other bookmarks / Bookmark.ROOT / session folder
 * The new folder is written first; the old one is removed only on success.
 * Needs the optional "bookmarks" permission: does nothing without it.
 * @param {Array<Group>} groups
 * @param {boolean} force - save now even if unchanged or throttled
 */
BookmarkStorage.backUp = function(groups, force=false) {
  // Never do it asynchronously or you can break Firefox
  BookmarkStorage.repeatedtask.add(
    async() => {
      try {
        if (!chrome.bookmarks) {
          return "Bookmark.backUp skipped: no permission";
        }
        groups = GroupManager.getGroupsWithoutPrivate(groups);
        const snapshot = JSON.stringify([
          BookmarkStorage.getBackupFolderTitle(),
          groups.map(g => [Utils.getGroupTitle(g), g.tabs.map(t => [t.title, t.url])]),
        ]);
        if (!force && snapshot === BookmarkStorage.lastSaved) {
          return "Bookmark.backUp skipped: unchanged";
        }
        await BookmarkStorage.init();
        const newFolderId = await BookmarkStorage.saveGroups(groups);
        await BookmarkStorage.cleanGroups(newFolderId);
        await chrome.bookmarks.update(newFolderId, {
          title: BookmarkStorage.getBackupFolderTitle(),
        });
        BookmarkStorage.lastSaved = snapshot;
        return "Bookmark.backUp done!";
      } catch (e) {
        LogManager.error(e, {args: arguments});
      }
    },
    force)
}

/**
 * Save the groups in a new temporary folder
 * Format: Other bookmarks / Bookmark.ROOT / session folder / Group Title / Each tabs
 * @param {Array<Group>} groups
 * @returns {string} id of the new folder
 */
BookmarkStorage.saveGroups = async function(groups) {
  const bmRoot = await chrome.bookmarks.create({
    title: BookmarkStorage.getBackupFolderTitle() + " (saving...)",
    parentId: BookmarkStorage.ROOT_ID,
  });

  for (let g of groups) {
    const bmGroup = await chrome.bookmarks.create({
      title: Utils.getGroupTitle(g),
      parentId: bmRoot.id,
    });

    // Sequential for keeping the order
    for (let tab of g.tabs) {
      try {
        await chrome.bookmarks.create({
          title: tab.title,
          url: tab.url,
          parentId: bmGroup.id,
        });
      } catch (e) {
        // URL refused by the bookmarks (e.g. javascript:): skip this tab only
      }
    }
  }
  return bmRoot.id;
}

/**
 * Delete the previous backups of this session folder in Bookmark.ROOT
 * @param {string} keepId - the new backup folder
 */
BookmarkStorage.cleanGroups = async function(keepId) {
  const [root] = await chrome.bookmarks.getSubTree(BookmarkStorage.ROOT_ID);
  const folderTitle = BookmarkStorage.getBackupFolderTitle();
  for (let b of root.children || []) {
    if (b.id !== keepId && !b.url
        && (b.title === folderTitle || b.title === folderTitle + " (saving...)")) {
      await chrome.bookmarks.removeTree(b.id);
    }
  }
}

/**
 * Create Other bookmarks / Bookmark.ROOT / if doesn't exist.
 * Save the id of this bookmark (Bookmark.ROOT_ID) in order to do the backup inside later.
 */
BookmarkStorage.init = async function() {
  try {
    const searchResults = await chrome.bookmarks.search({
      title: BookmarkStorage.ROOT,
    });
    const folderResult = searchResults.find(bm => !bm.url);

    if (!folderResult) {
      const folder = await chrome.bookmarks.create({
        title: BookmarkStorage.ROOT,
      });
      BookmarkStorage.ROOT_ID = folder.id;
    } else {
      BookmarkStorage.ROOT_ID = folderResult.id;
    }
    return "Bookmark.init done!";
  } catch (e) {
    LogManager.error(e, {args: arguments});
  }
}

export default BookmarkStorage
