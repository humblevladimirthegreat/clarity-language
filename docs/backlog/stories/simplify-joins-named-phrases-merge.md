---
{
  "status": "todo",
  "epic": "simplify-joins.md",
  "priority": null,
  "after": [
    "simplify-joins-endings-arity"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Merge `advanced/named-phrases.md` into `intermediate/set-joins.md`, beside `zan` *null*, if the user picks option (a) of `simplify-joins.md` decision 1 (`simplify-joins.md#merge`); with option (b), only cut its `-n` table to the link story `simplify-joins-endings-arity` left, and close this story. No reading change. The page is removed with a redirect (`docs/grammar/.vitepress/lib/hash-redirect.ts`), dropped from the reading order (`docs/grammar/.vitepress/lib/reading-order.ts`), and every link to it retargeted, including those on pages outside the cluster (`terminology.md`, `singability.md`, `as-of.md`, `evidentiality.md`, `review-advanced.md`, `cheat-sheets/restrictors-spans.md`, `cheat-sheets/joins-hooks.md`) and in `src/grammar/joins/universals.ts`, whose page cites change what the realizer is handed. Its examples move to the first page where all their forms are taught.

**Definition of Done:** no link to `named-phrases` is left but the redirect; `npm run -s lint:forward-links` passes; `npm run verify -- --changed` passes; `npm run build` clean.
