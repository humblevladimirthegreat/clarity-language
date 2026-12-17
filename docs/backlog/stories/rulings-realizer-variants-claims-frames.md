---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-realizer-doc-residue",
    "engine-follow-ups-2026-12-16",
    "forms-by-id",
    "rulings-realizer-variants-speech",
    "rulings-realizer-variants-hooks-spans",
    "rulings-realizer-variants-members-numbers",
    "rulings-realizer-labels",
    "rulings-realizer-unread-forms",
    "rulings-realizer-placement"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Bring the variant corpus's round-trip failures under the claim, frame and shared keys, and every key no other variants story names to an end. One of the seven stories split from `rulings-realizer` on 2026-12-17; the four `rulings-realizer-variants-*` stories each own a set of keys, grouped by the pages and engine code they share, so no two read the same files twice. They wait on `rulings-realizer-doc-residue`, and on `engine-follow-ups-2026-12-16` and `forms-by-id`, which edit the same `src/realize/` and `src/interpret/` files and are smaller, so they land first and these stories build on their code.

**Why `xhigh`:** each failure is ruled as a reader field, an `equal.ts` rule or a gap's reading, and a wrong `equal.ts` rule hides a real difference from every check. It runs on `fable`, as the epic's other `xhigh` stories do.

**Design authority:** what each failure's ruling names, on its row: a reader field (with its `interpreter.md` sentence), an `equal.ts` rule with a cited grammar sentence, or a gap's reading. `docs/meta/realizer.md` (*Gaps*, *Variants*, *Canonical choices*), `docs/meta/interpreter.md#equal-readings`, `src/realize/`, `src/round-trip/`.

## The work

The round trip is meant to show that a reading keeps every distinction the grammar makes, so every failure ends fixed in the reader, as a stated equivalence in `equal.ts`, or as a grammar gap settled on its row. Work in residue units, as phases 12 to 22 of plan `reading-realizer.md` ran them: start from `npm run round-trip -- --all-gaps` (`--variants --all-gaps` for the variants), take a key's trips with `--tally` and `--detail`, size a unit at about 40 calls on one set of pages, and triage each failure per `docs/meta/realizer.md`: a reader field (with its `interpreter.md` sentence) before the realizer rule that needs it, an `equal.ts` rule only with a cited grammar sentence, a *Gaps* entry where the page is silent. Under this epic a gap is not left logged: each gap the story finds is ruled with its recommendation adopted, on its row, by the audited-runs rules (`idea-rulings.md#how-a-ruling-lands`), and one with no recommendation is ruled `no-reading` or by the cheapest option to reverse.

The owner measures afresh at the start; the counts below are the stored ratchet's on 2026-12-17, for comparison in the handoff.

**Its keys** (`src/round-trip/variant-ratchet.json`): `claim` 34, `overlay:evidential:th` 22, `overlay:clause_hinge:th` 18, `overlay:clause_hinge:*:after` 2, `shared:ordinary` 10, `shared:scale` 8, `shared:distribute` 6, `shared:equative` 2, `overlay:plan:th` 3, `slot:grounds` 1 (106 trips): claims, the knowing and intention frames, hinges and the shared readings (`clause.md`, `knowing.md` and its pages, `intention.md`, `causation.md`, `joins.md`, `comparatives.md`). A trip is this story's when the key it is filed under is one of these at the story's start.

It also takes every key that none of the other three `rulings-realizer-variants-*` stories names, so it runs after them. A `--variants --check` run on 2026-12-15 showed such keys rising or new: `lexReading:sake`, `wordFamily:say`, `xFamily:holder`, `slot:th`, `overlay:want:th`, `overlay:former_climate:h`, `overlay:ability:h`, `overlay:notional:th`.

**Left to the cause stories.** Since 2026-12-17 the variants' failures are worked by cause first (`idea-rulings.md#realizer-causes`). A failure under this story's keys whose cause that section gives to another story is that story's, not this one's, and this story runs after this epic's three cause stories. On 2026-12-17, the failures under its keys that no cause story takes were seven: a likeness or say word on a rank-join list that is not a plain content word (`gap:noRule`, *overlay:likeness:h that is not a plain content word*), as in `zazozon zalazun zol hewem vowurol.`, `zazozon zalazun zoel hewem bladozal vowurol.` and `zazozon vezuyol bahelan balazun baol hwubar.`.

## Definition of Done

- Every failure `npm run round-trip -- --variants --all-gaps` lists at the story's start under this story's keys, except those whose cause `idea-rulings.md#realizer-causes` gives to another story, ends fixed in the reader, as an `equal.ts` rule citing a grammar sentence, or as a gap ruled on its row.
- No entry this story adds under `realizer.md#gaps` is left open: each is ruled on its row, with the page and the engine changed to match, and its entry says how.
- Each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- Each new reader field has its `interpreter.md` sentence, and each new `equal.ts` rule its cited grammar sentence.
- The handoff gives the counts of this story's keys in both runs (`--all-gaps` and `--variants --all-gaps`), before and after.
- `npm run round-trip -- --variants --check` passes, each key it lowers or raises named in the handoff.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
