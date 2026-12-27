/**
 * A folder on this computer: offline backup, or a folder synced by another
 * tool (Dropbox, OneDrive, Syncthing...). One JSON file per profile.
 * File System Access only works in a document: the offscreen document does
 * the reads and writes. Chrome may ask to allow the folder again after a
 * restart: the options page has a button for it.
 */
import Utils from '../../utils/utils'
import {IS_FIREFOX} from '../../../share/browser'

async function call(type, params={}) {
  await Utils.ensureOffscreen();
  const res = await chrome.runtime.sendMessage(Object.assign({target: "offscreen",
    type}, params));
  if (!res || res.error) throw new Error((res && res.error) || "No answer from the folder");
  return res.result;
}

const FolderBackend = {
  id: "folder",

  async available() {
    if (IS_FIREFOX) return {ok: false, reason: "unsupported"};
    const state = await call("folderState");
    return state === "granted" ? {ok: true} : {ok: false,
      reason: state}; // none | prompt | denied
  },

  list: () => call("folderList"),
  read: profile => call("folderRead", {profile}),
  write: snapshot => call("folderWrite", {snapshot}),
  remove: profile => call("folderRemove", {profile}),
};

export default FolderBackend
