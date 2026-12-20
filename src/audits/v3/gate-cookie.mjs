/**
 * A page behind a signed link or sign-in: GATE_COOKIE="name=value" is set on the audited origin
 * only, and never printed. Unset, empty or malformed sets nothing.
 * @param {string | undefined} raw
 * @param {string} origin
 * @returns {{ name: string, value: string, url: string }[]}
 */
export function gateCookies(raw, origin) {
  const gc = (raw ?? "").trim();
  const i = gc.indexOf("=");
  if (i <= 0 || i >= gc.length - 1) return [];
  const name = gc.slice(0, i).trim();
  const value = gc.slice(i + 1).trim();
  return name && value ? [{ name, value, url: origin }] : [];
}
