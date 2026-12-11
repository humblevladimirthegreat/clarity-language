---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "other",
  "audit": "review"
}
---
Make the grammar site's hash-redirect watcher fire, by reading `location.hash` on `hashchange` in place of the `route.hash` that VitePress's `Route` lacks.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`cli-lint-fixes.md` P1): the hash-redirect watcher in `docs/grammar/.vitepress/theme/Layout.vue` (line 25, now under a `@ts-expect-error`) watches `route.hash`, which VitePress 1.6.4's `Route` lacks, so it has never fired; read `location.hash` and listen for `hashchange`, then drop the `@ts-expect-error`.

**State at the refill (2026-12-11):** it holds. `docs/grammar/.vitepress/theme/Layout.vue` line 25 holds the `@ts-expect-error` (*VitePress 1.6's Route has no `hash`, so this reads undefined and the redirect never runs*), and line 26 watches `[route.path, route.hash]`. This changes the site's behaviour: old `#anchor` links start to redirect.

**The change.**

1. `docs/grammar/.vitepress/theme/Layout.vue`, the second `watch` (line 24): keep the hash in a `ref` set from `location.hash` (without its `#`) at mount and on each `hashchange` event, then watch `[route.path, hashRef]` with the handler as it stands (`applyHashRedirect`, line 29). Register the listener in `onMounted` and remove it in `onUnmounted`, and guard `typeof location` as the handler does. Then drop the `@ts-expect-error` line.
2. Build the site and, in a browser, open a page by an old anchor that `applyHashRedirect` maps, once on the same page and once to another page. Check that it lands on the new anchor and scrolls there.

**Files:** `docs/grammar/.vitepress/theme/Layout.vue`.

## Definition of Done

- `grep -c 'ts-expect-error\|route.hash' docs/grammar/.vitepress/theme/Layout.vue` prints `0`.
- `npm run verify -- --changed` passes (its type check reads the theme).
- In a browser, an old anchor that `applyHashRedirect` maps redirects to its new place, both on the same page and to another page.
