// "Google Chrome" -> "Chrome", "Microsoft Edge" -> "Edge"; skips the "Not A Brand" filler.
// Firefox has no userAgentData: read its user agent.
export function browserName(brands = navigator.userAgentData?.brands || [], ua = navigator.userAgent || "") {
  const names = brands.map((b) => b.brand).filter((n) => !/not.?a.?brand/i.test(n));
  const name = names.find((n) => n !== "Chromium") || names[0] || (/Firefox\//.test(ua) ? "Firefox" : "Chrome");
  return name.replace(/^(Google|Microsoft) /, "");
}
