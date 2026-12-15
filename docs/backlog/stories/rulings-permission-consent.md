---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle items 28 and 29 of the knowing-frames rulings, on `permission-consent.md`. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`permission-consent.md#say-words`

28. **The say profile's order anchor.** The `say` family row carries an `orderCite` that the hand profile lacks, so filling the profile from the row would add `orderAnchor: permission-consent.md#say-words` to the say pair rows. Repro: replace the `say` profile in `src/parse/scope-profiles.ts` with `{ fromRows: "say" }` and run `npm test -- src/parse/scope-profiles.test.ts` (the `PAIR_ROWS` anchors differ). Source: `e2.md` *Differences seen* item 1. Rule: `page-wins`: the anchors follow the row; no reading changes.

`permission-consent.md#consent`

29. **`-x` on a say word.** The page says a say word takes no group ending `-x`, and the parser rejects it, but the hand entry gives it as *open*. `'zazozon vowurol hwuvamx.'` → `ERROR hwuvamx: -x is unused on /w/, /h/, /th/ …` (`pluralOnPos`). Source: `kn4.md` item 3. Rule: `no-reading` (settling rule 3): it stays *open*, unless an existing `design-decisions.md` entry already closes it.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- The `say` profile in `src/parse/scope-profiles.ts` is filled from its row (`{ fromRows: "say" }`), and the say pair rows carry the row's order anchor.
- `zazozon vowurol hwuvamx.` is the reject witness of a reservation row, `open` or `closed` with the `design-decisions.md` entry that closes it, rendered into `unassigned-reserved.md`.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
