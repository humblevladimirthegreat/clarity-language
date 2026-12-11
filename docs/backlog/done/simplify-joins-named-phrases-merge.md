---
{
  "epic": "simplify-joins.md",
  "after": [
    "simplify-joins-endings-arity"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Merge `advanced/named-phrases.md` into `intermediate/set-joins.md`, beside `zan` *null*, as decided in `simplify-joins.md` decision 1 (a) (`simplify-joins.md#merge`). No reading change. The page is removed with a redirect (`docs/grammar/.vitepress/lib/hash-redirect.ts`), dropped from the reading order (`docs/grammar/.vitepress/lib/reading-order.ts`), and every link to it retargeted, including those on pages outside the cluster (`terminology.md`, `singability.md`, `as-of.md`, `evidentiality.md`, `review-advanced.md`, `cheat-sheets/restrictors-spans.md`, `cheat-sheets/joins-hooks.md`) and in `src/grammar/joins/universals.ts`, whose page cites change what the realizer is handed. Its examples move to the first page where all their forms are taught.

## Definition of Done

- `named-phrases.md`'s content is in `set-joins.md` beside `zan` *null*, and its examples on the first page where all their forms are taught.
- `named-phrases.md` is removed, with a redirect in `hash-redirect.ts`, and dropped from `reading-order.ts`.
- No link to `named-phrases` is left but the redirect, `src/grammar/joins/universals.ts` included.
- `npm run -s lint:forward-links` passes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
