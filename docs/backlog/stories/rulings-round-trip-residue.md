---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-realizer-places"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Bring every round-trip failure to an end: fixed in the reader, a stated equivalence in `equal.ts`, or a grammar gap settled on its row. From the idea `reading-realizer.md` (2026-12-02), the rest of the plan `reading-realizer.md` (phases 1 to 23, 2026-11-25 to 2026-12-02), which shipped the meaning view, the realizer, the round trip over doc examples and variants, and equal readings compared on the meaning view; `docs/meta/realizer.md` owns them, with `interpreter.md#equal-readings`. Runs after `rulings-realizer-places`, whose canonical places change what the realizer writes.

**Design authority:** what each failure's ruling names, on its row: a reader field (with its `interpreter.md` sentence), an `equal.ts` rule with a cited grammar sentence, or a gap's reading. `docs/meta/realizer.md` (*Gaps*, *Variants*, *Canonical choices*), `docs/meta/interpreter.md#equal-readings`, `src/realize/`, `src/round-trip/`.

**Why `xhigh`:** an `equal.ts` rule or a reader field stated wrong hides a distinction from every check, and the gaps' rulings land on rows as the rest of the epic's do.

## Problem

The round trip is meant to show that a reading keeps every distinction the grammar makes: every failure should end fixed in the reader, as a stated equivalence in `equal.ts`, or as a logged grammar gap. At the plan's end (2026-12-02) some failures still ended nowhere:

- **Doc examples** (after `realizer-gaps.md`): 2170 `ok` of 2201. `gap:noRule` 19 (`claim` 4; `lexReading:restrictor`, `overlay:clause_hinge:th`, `unit:h` 3 each; `edge:force` 2; `hookJob:clause`, `overlay:likeness:h`, `slot:newMember`, `unit:linker` 1 each), `gap:noSpell` 6 (`edge:vocative` 3, `hookJob:span` 2, `unit:writingSpan` 1), `skipped:unread` 6.
- **Variants:** 5690 `ok` of 6219. `gap:noRule` 439, `gap:noSpell` 73, `different` 17 (triaged in `realizer.md#variants`).
- **Grammar gaps:** the 21 entries under `realizer.md#gaps` were decided by the user on 2026-12-02 and carried out by `realizer-gaps.md`, which left some entries open there, each with a recommendation.

The owner measures afresh at the start; these counts are the idea's, for comparison in the handoff.

## The work

Residue units, as the plan's phases 12 to 22 ran them: start from `npm run round-trip -- --all-gaps` (and `--variants --all-gaps`), size a unit at about 40 calls on one set of pages, and triage each failure per `docs/meta/realizer.md`: a reader field (with its `interpreter.md` sentence) before the realizer rule that needs it, an `equal.ts` rule only with a cited grammar sentence, a *Gaps* entry where the page is silent. Under this epic a gap is not left logged: each open *Gaps* entry, old or new, is ruled with its recommendation adopted, on its row, by the audited-runs rules (`idea-rulings.md#how-a-ruling-lands`), and a gap whose entry has no recommendation is ruled `no-reading` or by the cheapest option to reverse.

Two reader notes that need no realizer work yet, kept from the idea: a plain `/w/` resume the resolver binds hosts its pronoun term (`zazozon welazem gugowul. zalazun welazer gerulol.`, `resume-sense.md` line 48), and the trip is `ok` from `values.root`, so the pronoun path is optional; number details `+-`, `#-`, `h+e-` carry `values.marker` apart from `values.number`, and no trip reaches them yet.

The idea's open question on reading the preference fields is settled: the realizer reads its rows' `prefer` since plan `realizer-reads-rows.md`. Its question on moving `reply.ts`, the solver or the wizard onto the realizer stays the user's (`idea-rulings.md#non-goals`).

## Definition of Done

- Every failure `npm run round-trip -- --all-gaps` lists at the story's start ends fixed in the reader, as an `equal.ts` rule citing a grammar sentence, or as a gap ruled on its row.
- Every failure `npm run round-trip -- --variants --all-gaps` lists at the story's start ends the same way.
- No entry under `realizer.md#gaps` is left open: each is ruled on its row, and its entry says how.
- Each new reader field has its `interpreter.md` sentence, and each new `equal.ts` rule its cited grammar sentence.
- The handoff gives the counts of both runs before and after.
- Each ruling is a line of `src/grammar/agent-rulings.tsv`.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
