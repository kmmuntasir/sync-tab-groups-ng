// Browser tab group colors (chrome.tabGroups.Color)
export const NATIVE_COLORS = {
  grey: "#5f6368",
  blue: "#1a73e8",
  red: "#d93025",
  yellow: "#f9ab00",
  green: "#188038",
  pink: "#d01884",
  purple: "#a142f4",
  cyan: "#007b83",
  orange: "#fa903e",
};

// Group colors, by name (the CSS variables --gc-<name> in share/ng/ng.css give a
// light and a dark shade). Includes the 9 tab group color names, so a group made
// from a browser tab group keeps its color. Grey only when the others are taken.
export const GROUP_COLORS = ["red", "orange", "amber", "yellow", "lime", "green", "teal",
  "cyan", "sky", "blue", "indigo", "purple", "magenta", "pink", "brown"];
export const ALL_GROUP_COLORS = [...GROUP_COLORS, "grey"];

/**
 * A color for a new group: one no other group uses yet; grey when all are
 * taken; then one of the least used.
 * @param {Array<string>} used - colors of the existing groups
 * @param {Function} random
 * @returns {string}
 */
export function pickGroupColor(used, random = Math.random) {
  const count = c => used.filter(u => u === c).length;
  let pool = GROUP_COLORS.filter(c => !count(c));
  if (!pool.length && !count("grey")) pool = ["grey"];
  if (!pool.length) {
    const min = Math.min(...ALL_GROUP_COLORS.map(count));
    pool = ALL_GROUP_COLORS.filter(c => count(c) === min);
  }
  return pool[Math.floor(random() * pool.length)];
}

// Stable color per group, from its id
export function avatarColor(group) {
  if (group.incognito) return "#6b3fa0";
  const hue = (group.id * 137.508) % 360;
  return `hsl(${hue.toFixed(0)}, 55%, 48%)`;
}

export function avatarLetter(group) {
  const title = (group.title || "").trim();
  return title ? Array.from(title)[0].toUpperCase() : "#";
}
