---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-realizer-places",
    "rulings-pages-and-data"
  ],
  "related": [],
  "effort": "xhigh",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Rule every open entry under `docs/meta/realizer.md#gaps` on its grammar row. The second of the seven stories split from `rulings-realizer` on 2026-12-17. Its rulings land on grammar pages, so it runs before the round-trip residue: the stories waiting on the page rulings (`prose-in-step-witness-examples`, `prose-in-step-judge-beginner`) are unblocked once it and `rulings-realizer-doc-residue` land.

**Why `xhigh`:** each entry is a page left silent on a meaning, and the owner settles it by the audited-runs rules, a ruling the checks cannot judge. It runs on `fable`, as the epic's other `xhigh` stories do.

**Design authority:** what each entry's ruling names, on its row and its page; `docs/meta/realizer.md` (*Gaps*), `docs/meta/interpreter.md#equal-readings`.

## The entries

The entries of `docs/meta/realizer.md#gaps` on 2026-12-17, each with its reproduction and a recommendation there: reach on a role pointer on `-l` (`role-parts.md#reach`); a role pointer that names the event's unsaid part; a calendar date with a digitless exponent (`special-values.md`); a rank amount in a channel's offset measure (`dated-channel.md#counting-from-now`); the hostless ability word on `-r` (`can-and-cant.md`); a date on PLAN, LIVE or a holder seam's channel (`dated-channel.md`); and `blaerl` after a channel, which `rulings-pages-and-data` (C4) removes, so this story waits on it. The owner works from the entries open at the story's start.

Under this epic a gap is not left logged: each entry is ruled with its recommendation adopted, on its row, by the audited-runs rules (`idea-rulings.md#how-a-ruling-lands`); the owner departs from a recommendation only when a tripwire fires or a probe shows its premise false, and logs why. A ruling that rejects a form gives the count of doc examples it breaks, measured with `find.mjs --count` before the change, and rewrites more than 5 with `find.mjs` (`docs/meta/procedures/read-ageben.md#rewrite-examples`).

## Definition of Done

- Each entry open under `realizer.md#gaps` at the story's start is ruled on its row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and its entry is gone from `realizer.md#gaps` or says how it was ruled.
- Each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- Each new reader field has its `interpreter.md` sentence, and each new `equal.ts` rule its cited grammar sentence.
- Each move of the round-trip ratchets is one this story's rulings name, and the handoff lists them.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
