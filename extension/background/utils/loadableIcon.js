/**
 * Extension pages can only load web, inline and extension icons: not the ones of
 * the browser itself (chrome:, about:), which show as broken and log an error.
 * @param {string} url
 * @returns {string} the url, or "" when it can't be loaded
 */
export default function loadableIcon(url) {
  return /^(https?:|data:image\/|(chrome|moz)-extension:)/i.test(url || "") ? url : "";
}
