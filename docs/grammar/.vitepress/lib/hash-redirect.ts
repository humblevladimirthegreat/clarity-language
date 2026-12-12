/**
 * Retired fragments on a grammar path: band fragments (`joins.html#intermediate`)
 * and H3s that moved to another page (`a.html#x` → `b.html#x`).
 * Amplify never sees hashes; the theme rewrites them in the browser. The rows come from each
 * landing page's `movedFrom` front matter (src/lint/moved-from.ts), through hash-redirects.data.ts;
 * `npm run move-heading` and `npm run peel-headings` write them there.
 */
export type HashRedirect = {
  /** Grammar page file (`joins.md`). */
  page: string
  /** Retired fragment without `#` (`intermediate`). */
  hash: string
  /** Target grammar page file. Same as `page` with no `toHash` means drop the hash and stay. */
  to: string
  /** Fragment to land on, without `#`. Omitted: the old fragment is dropped (page top). */
  toHash?: string
}

/**
 * In the browser VitePress's `route.path` keeps the site base (`/grammar/joins.html`);
 * the rows are keyed by the path after it (`/joins.html`). `base` is `site.base` (`/grammar/`).
 */
export function stripSiteBase(path: string, base: string): string {
  return base !== '/' && path.startsWith(base) ? `/${path.slice(base.length)}` : path
}

/** VitePress route path (`/joins.html`) → grammar page file (`joins.md`). */
export function routePathToPage(path: string): string {
  const stem = path
    .split(/[?#]/, 1)[0]!
    .replace(/^\//, '')
    .replace(/\.html$/, '')
  return `${stem || 'index'}.md`
}

/** Grammar page file (`rank-joins.md`) → VitePress route path (`/rank-joins.html`). */
export function pageToRoutePath(page: string): string {
  const stem = page.replace(/\.md$/, '')
  return stem === 'index' ? '/' : `/${stem}.html`
}

/**
 * Where a retired hash should go. `hash` may include `#`.
 * The caller keeps `?query`. The result's `hash` is the row's `toHash`, or `''`
 * (drop the fragment) for band rows.
 */
export function applyHashRedirect(
  path: string | undefined,
  hash: string | undefined,
  map: readonly HashRedirect[],
): { path: string; hash: string } | undefined {
  const fragment = hash?.replace(/^#/, '')
  if (!fragment || !path) return
  const page = routePathToPage(path)
  const row = map.find((item) => item.page === page && item.hash === fragment)
  if (!row) return
  return { path: pageToRoutePath(row.to), hash: row.toHash ?? '' }
}
