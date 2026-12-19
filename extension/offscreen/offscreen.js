/**
 * MV3: service workers have no URL.createObjectURL, and data: URLs are capped
 * at 2 MB by Chrome. This offscreen document creates the blob URLs that the
 * service worker gives to browser.downloads.download.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.target !== "offscreen") {
    return false;
  }
  switch (message.type) {
  case "createBlobUrl":
    sendResponse(URL.createObjectURL(
      new Blob([message.content], {type: message.mimeType})
    ));
    break;
  case "revokeBlobUrl":
    URL.revokeObjectURL(message.url);
    sendResponse(true);
    break;
  }
  return false;
});
