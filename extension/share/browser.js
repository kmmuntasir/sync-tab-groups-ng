// Firefox: a few labels differ, and there is no folder sync (no File System Access)
export const IS_FIREFOX = chrome.runtime.getURL("").startsWith("moz-extension:");
