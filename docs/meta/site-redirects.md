# Public URL remaps (editors)

The live grammar site is VitePress under **`/grammar/`**, published by Amplify from **`dist/`**. Learner pages stay current names only ([present the current language only](grammar-docs.md#present-the-current-language-only)). **Published old URLs** are a hosting concern: map them in [`scripts/site-redirects.json`](../../scripts/site-redirects.json), then paste the generated Amplify JSON.

Do **not** keep a `coordination.md` (or any retired filename) in `docs/grammar/`, and do **not** leave silent `<a id="old-slug">` for retired headings.

## What the build already does

`npm run build` runs [`scripts/publish-docs-extras.mjs`](../../scripts/publish-docs-extras.mjs), which writes the root redirect, the 404 page, a stub per `pageMoves` row and `dist/amplify-redirects.json` (from `amplifyRedirectRules` in [`scripts/lib/site-redirects.ts`](../../scripts/lib/site-redirects.ts)). Stubs work before the console is updated; a real **HTTP 301** and **404 status** need the Amplify rules.

## Add a remap (page rename)

When a **public `.html` path** changes (example: `coordination.md` → `joins.md`):

1. Rename the Markdown; retarget every in-repo link to the **current** file and heading ids.
2. Append a `pageMoves` object (`from`, `to`, `note`) in [`scripts/site-redirects.json`](../../scripts/site-redirects.json). Paths are root-absolute, under `/grammar/`, with `.html` (`cleanUrls` is off). Do not map `#fragments` here: Amplify never sees hashes, and browsers keep the hash when the **path** 301s. If a **heading id** changed, the new page loads without that section; that is allowed (no silent old ids). Retired **band** fragments (`#beginner` / `#intermediate` / `#advanced`) are a separate map, [`hash-redirect.ts`](../../docs/grammar/.vitepress/lib/hash-redirect.ts), whose rows `npm run peel-band` appends.
3. Run `npm run build` and confirm the stub `dist/grammar/<from>.html` exists, and `dist/amplify-redirects.json` lists the 301 **above** the `/<*>` 404 rule.
4. Amplify console → the app → **Hosting → Rewrites and redirects → Manage redirects**. Replace the editor contents with `dist/amplify-redirects.json`. **Save**.
5. **Remove** Amplify's default SPA rule if it is still present: regex source targeting `/index.html` with status **200**, which turns misses into a home bounce. The catch-all in our JSON is status **404** → `/grammar/404.html`.

First match wins. Keep every `pageMoves` 301 **above** `/<*>`.

`amplify.yml` does not apply these rules. Redeploy alone does not update the console list; paste again after you add a row.

After save: an old path (and `#…` on it) opens its new page; `/grammar/no-such-page.html` shows **PAGE NOT FOUND**, not the home page.

## Old links

Put **every retired public path** in `pageMoves`, not only the latest rename. When you find another circulating URL (Cool Features, Reddit, Discord), add a row in the same commit as the rename when you can; otherwise add the row as soon as you notice the miss.

Do not remap paths that still have a real VitePress page. Do not invent aliases for English names that were never URLs.
