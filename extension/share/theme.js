/**
 * Apply the "theme" (light/dark) and "design" (Next Generation/Classic)
 * options to an extension page: sets <html data-theme> and <html data-design>,
 * and <html data-colors="off"> when the group colors are turned off,
 * read by share/components/css/tabgroups-colors.css and share/ng/ng.css.
 * No data-theme = system. Cached in localStorage so the page paints at once.
 */
const THEMES = {1: "light",
  2: "dark"};
// OPTION_CONSTANTS.DESIGN_CLASSIC = 0, DESIGN_NG = 1
const DESIGNS = {0: "classic",
  1: "ng"};

function setData(name, value) {
  if (value) {
    document.documentElement.dataset[name] = value;
  } else {
    delete document.documentElement.dataset[name];
  }
}

function applyTheme(popup, groups) {
  setData("theme", THEMES[popup.theme]);
  setData("design", DESIGNS[popup.design] || "classic");
  // Group colors (options.groups.color), on by default
  const colorsOff = groups ? groups.color === false : localStorage.getItem("colors") === "off";
  setData("colors", colorsOff ? "off" : "");
  try {
    localStorage.setItem("theme", String(popup.theme));
    localStorage.setItem("design", String(popup.design));
    localStorage.setItem("colors", colorsOff ? "off" : "on");
  } catch (e) {
    // Storage disabled: the theme is applied a bit later only
  }
}

applyTheme({
  theme: Number(localStorage.getItem("theme")),
  design: Number(localStorage.getItem("design")),
});

// A message from the background is newer than the saved options
let live = false;

chrome.storage.local.get("options").then(({options}) => {
  if (!live && options && options.popup) applyTheme(options.popup, options.groups || {});
});

// Live update when changed in the preferences
chrome.runtime.onMessage.addListener((message) => {
  if (message && message.task === "Option:Changed") {
    live = true;
    applyTheme(message.params.options.popup, message.params.options.groups || {});
  }
});
