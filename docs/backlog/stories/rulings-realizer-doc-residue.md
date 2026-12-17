---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-realizer-gaps"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Bring every round-trip failure on the doc examples to an end. The third of the seven stories split from `rulings-realizer` on 2026-12-17, run after `rulings-realizer-places` and `rulings-realizer-gaps`, whose rulings change which trips fail. It is the last of the three the waiting stories need: `prose-in-step-witness-examples`, `prose-in-step-judge-beginner`, `engine-follow-ups-2026-12-16` and `forms-by-id` wait on it, and the four `rulings-realizer-variants-*` stories come after them.

**Why `xhigh`:** each failure is ruled as a reader field, an `equal.ts` rule or a gap's reading, and a wrong `equal.ts` rule hides a real difference from every check. It runs on `fable`, as the epic's other `xhigh` stories do.

**Design authority:** what each failure's ruling names, on its row: a reader field (with its `interpreter.md` sentence), an `equal.ts` rule with a cited grammar sentence, or a gap's reading. `docs/meta/realizer.md` (*Gaps*, *Variants*, *Canonical choices*), `docs/meta/interpreter.md#equal-readings`, `src/realize/`, `src/round-trip/`.

## The work

The round trip is meant to show that a reading keeps every distinction the grammar makes, so every failure ends fixed in the reader, as a stated equivalence in `equal.ts`, or as a grammar gap settled on its row. Work in residue units, as phases 12 to 22 of plan `reading-realizer.md` ran them: start from `npm run round-trip -- --all-gaps` (`--variants --all-gaps` for the variants), take a key's trips with `--tally` and `--detail`, size a unit at about 40 calls on one set of pages, and triage each failure per `docs/meta/realizer.md`: a reader field (with its `interpreter.md` sentence) before the realizer rule that needs it, an `equal.ts` rule only with a cited grammar sentence, a *Gaps* entry where the page is silent. Under this epic a gap is not left logged: each gap the story finds is ruled with its recommendation adopted, on its row, by the audited-runs rules (`idea-rulings.md#how-a-ruling-lands`), and one with no recommendation is ruled `no-reading` or by the cheapest option to reverse.

The owner measures afresh at the start; the counts below are the stored ratchet's on 2026-12-17, for comparison in the handoff.

**Doc examples:** 26 failed trips under 17 keys: `overlay:clause_hinge:th` and `unit:h` 3 each; `edge:force`, `hookJob:span`, `lexReading:restrictor`, `lexReading:standIn` and `slot:listener` 2 each; `claim`, `hookJob:clause`, `lexReading:number`, `lexReading:number:th`, `overlay:clause_hinge:*:after`, `overlay:evidential:th`, `overlay:likeness:h`, `slot:newMember`, `unit:linker` and `unit:writingSpan` 1 each (`src/round-trip/round-trip-ratchet.json`). At the plan's end (2026-12-02) the idea `reading-realizer.md` also counted `gap:noSpell` 6 and `skipped:unread` 6.

## Definition of Done

- Every failure `npm run round-trip -- --all-gaps` lists at the story's start ends fixed in the reader, as an `equal.ts` rule citing a grammar sentence, or as a gap ruled on its row.
- No entry this story adds under `realizer.md#gaps` is left open: each is ruled on its row, with the page and the engine changed to match, and its entry says how.
- Each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- Each new reader field has its `interpreter.md` sentence, and each new `equal.ts` rule its cited grammar sentence.
- The handoff gives the run's counts before and after.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
