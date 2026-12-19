/**
 * Apply the "theme" option to an extension page: sets <html data-theme>,
 * read by share/components/css/tabgroups-colors.css. No attribute = system.
 * Cached in localStorage so the page paints with the right theme at once.
 */
const THEMES = {1: "light",
  2: "dark"};

function applyTheme(theme) {
  const name = THEMES[theme];
  if (name) {
    document.documentElement.dataset.theme = name;
  } else {
    delete document.documentElement.dataset.theme;
  }
  try {
    localStorage.setItem("theme", String(theme));
  } catch (e) {
    // Storage disabled: the theme is applied a bit later only
  }
}

applyTheme(Number(localStorage.getItem("theme")));

chrome.storage.local.get("options").then(({options}) => {
  if (options && options.popup) applyTheme(options.popup.theme);
});

// Live update when changed in the preferences
chrome.runtime.onMessage.addListener((message) => {
  if (message && message.task === "Option:Changed") {
    applyTheme(message.params.options.popup.theme);
  }
});
