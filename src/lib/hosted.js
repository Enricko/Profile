/**
 * Where a hosted entry opens, and the short form of that address to show, or
 * null while it has no usable one. Only https counts, so an entry that isn't
 * online yet, or a slip in the data, can't become a dead link on the page.
 */
export function hostedAddress(url) {
  if (typeof url !== 'string') return null;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  return { href: parsed.href, label: (parsed.host + parsed.pathname).replace(/\/$/, '') };
}
