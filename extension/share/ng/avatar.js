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
