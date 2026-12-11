# Public URL remaps (editors)

The live grammar site is VitePress under **`/grammar/`**, published by Amplify from **`dist/`**. Learner pages stay current names only ([present the current language only](grammar-docs.md#present-the-current-language-only)). **Published old URLs** are a hosting concern: record each on the grammar page it lands on, as a `movedFrom` entry in that page's front matter ([page skeleton](grammar-docs.md#page-skeleton)), then paste the generated Amplify JSON.

Do **not** keep a `coordination.md` (or any retired filename) in `docs/grammar/`, and do **not** leave silent `<a id="old-slug">` for retired headings.

## Where moves live

Each `movedFrom` entry has `from`, the retired VitePress route (`/coordination.html` for a retired page, `/causation.html#intermediate` for a retired fragment); for a fragment, `to`, the id it lands on (none for the page top); and, for a page, an optional `note` on why it moved. [`scripts/site-redirects.json`](../../scripts/site-redirects.json) `pageMoves` holds only moves whose target is no grammar page (none today), as `from`, `to`, `note` objects with root-absolute `.html` paths under `/grammar/` (`cleanUrls` is off).

`npm run move-heading`, `npm run peel-headings`, `npm run peel-band` and `npm run retarget-id` write their fragment entries themselves. `npm run rename-language` leaves a page's `movedFrom` block as written. `transformPageData` in `config.ts` drops `checkpoint` and `movedFrom` from the page data shipped to the browser.

## What the build already does

`npm run build` runs [`scripts/publish-docs-extras.mjs`](../../scripts/publish-docs-extras.mjs), which writes the root redirect, the 404 page, a stub per retired page and `dist/amplify-redirects.json`, from both sources (`loadSiteRedirects` in [`scripts/lib/site-redirects.ts`](../../scripts/lib/site-redirects.ts), which reads `loadPageMoves` of [`src/lint/moved-from.ts`](../../src/lint/moved-from.ts)). Stubs work before the console is updated; a real **HTTP 301** and **404 status** need the Amplify rules.

Amplify never sees `#fragments`, and browsers keep the hash when the **path** 301s. The theme maps retired fragments on the client: the VitePress data loader [`hash-redirects.data.ts`](../../docs/grammar/.vitepress/lib/hash-redirects.data.ts) gathers every page's fragment entries, and `applyHashRedirect` in [`hash-redirect.ts`](../../docs/grammar/.vitepress/lib/hash-redirect.ts) applies them.

## Add a remap (page rename)

When a **public `.html` path** changes (example: `coordination.md` → `joins.md`):

1. Rename the Markdown; retarget every in-repo link to the **current** file and heading ids.
2. Add a `movedFrom` entry (`from`, `note`) on the renamed page. If a **heading id** changed and no tool wrote its entry, the new page loads without that section; that is allowed (no silent old ids).
3. Run `npm run build` and confirm the stub `dist/grammar/<from>.html` exists, and `dist/amplify-redirects.json` lists the 301 **above** the `/<*>` 404 rule.
4. Amplify console → the app → **Hosting → Rewrites and redirects → Manage redirects**. Replace the editor contents with `dist/amplify-redirects.json`. **Save**.
5. **Remove** Amplify's default SPA rule if it is still present: regex source targeting `/index.html` with status **200**, which turns misses into a home bounce. The catch-all in our JSON is status **404** → `/grammar/404.html`.

First match wins. Keep every page-move 301 **above** `/<*>`.

`amplify.yml` does not apply these rules. Redeploy alone does not update the console list; paste again after you add an entry.

After save: an old path (and `#…` on it) opens its new page; `/grammar/no-such-page.html` shows **PAGE NOT FOUND**, not the home page.

## Old links

Record **every retired public path**, not only the latest rename. When you find another circulating URL (Cool Features, Reddit, Discord), add its entry in the same commit as the rename when you can; otherwise add it as soon as you notice the miss.

Do not remap paths that still have a real VitePress page. Do not invent aliases for English names that were never URLs.
