/**
 * MV3: service workers have no URL.createObjectURL, and data: URLs are capped
 * at 2 MB by Chrome. This offscreen document creates the blob URLs that the
 * service worker gives to browser.downloads.download.
 * It also reports the system dark mode (prefers-color-scheme), which a
 * service worker can't read, for the toolbar icon, and does the file
 * reads and writes of the folder sync backend.
 */
import * as Folder from './folder'

const FOLDER_OPS = {
  folderState: () => Folder.folderState(),
  folderList: () => Folder.folderList(),
  folderRead: m => Folder.folderRead(m.profile),
  folderWrite: m => Folder.folderWrite(m.snapshot),
  folderRemove: m => Folder.folderRemove(m.profile),
};
const darkQuery = matchMedia("(prefers-color-scheme: dark)");
darkQuery.addEventListener("change", (e) => {
  chrome.runtime.sendMessage({task: "Theme:SystemDark",
    params: {dark: e.matches}})
    .catch(() => {});
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.target !== "offscreen") {
    return false;
  }
  if (FOLDER_OPS[message.type]) {
    FOLDER_OPS[message.type](message).then(
      result => sendResponse({result}),
      e => sendResponse({error: e.message}),
    );
    return true; // async response
  }
  switch (message.type) {
  case "createBlobUrl":
    sendResponse(URL.createObjectURL(
      new Blob([message.content], {type: message.mimeType})
    ));
    break;
  case "isSystemDark":
    sendResponse(darkQuery.matches);
    break;
  case "revokeBlobUrl":
    URL.revokeObjectURL(message.url);
    sendResponse(true);
    break;
  }
  return false;
});
