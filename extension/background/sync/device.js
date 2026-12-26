// "Google Chrome" -> "Chrome", "Microsoft Edge" -> "Edge"; skips the "Not A Brand" filler.
export function browserName(brands = navigator.userAgentData?.brands || []) {
  const names = brands.map((b) => b.brand).filter((n) => !/not.?a.?brand/i.test(n));
  const name = names.find((n) => n !== "Chromium") || names[0] || "Chrome";
  return name.replace(/^(Google|Microsoft) /, "");
}
