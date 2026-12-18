---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-realizer-doc-residue",
    "engine-follow-ups-2026-12-16",
    "forms-by-id",
    "forms-word-codes",
    "rulings-realizer-labels",
    "rulings-realizer-unread-forms",
    "rulings-realizer-placement",
    "gap-classes-short-replies"
  ],
  "related": [],
  "effort": "xhigh",
  "model": "opus",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Bring the variant corpus's round-trip failures that no cause story takes to an end, under every key. One of the seven stories split from `rulings-realizer` on 2026-12-17; on the same day the variants' failures were given to stories by cause (`idea-rulings.md#realizer-causes`), and the four `rulings-realizer-variants-*` stories, one per set of keys, were merged into this one, since about 10 trips were left for all four. It waits on `rulings-realizer-doc-residue`, on `engine-follow-ups-2026-12-16`, `forms-by-id` and `forms-word-codes`, which edit the same `src/realize/` and `src/interpret/` files, and on the cause stories.

**Why `xhigh`:** each failure is ruled as a reader field, an `equal.ts` rule or a gap's reading, and a wrong `equal.ts` rule hides a real difference from every check. It runs on `opus`.

**Design authority:** what each failure's ruling names, on its row: a reader field (with its `interpreter.md` sentence), an `equal.ts` rule with a cited grammar sentence, or a gap's reading. `docs/meta/realizer.md` (*Gaps*, *Variants*, *Canonical choices*), `docs/meta/interpreter.md#equal-readings`, `src/realize/`, `src/round-trip/`.

## The work

The round trip is meant to show that a reading keeps every distinction the grammar makes, so every failure ends fixed in the reader, as a stated equivalence in `equal.ts`, or as a grammar gap settled on its row. Work in residue units, as phases 12 to 22 of plan `reading-realizer.md` ran them: start from `npm run round-trip -- --all-gaps` (`--variants --all-gaps` for the variants), take a key's trips with `--tally` and `--detail`, size a unit at about 40 calls on one set of pages, and triage each failure per `docs/meta/realizer.md`: a reader field (with its `interpreter.md` sentence) before the realizer rule that needs it, an `equal.ts` rule only with a cited grammar sentence, a *Gaps* entry where the page is silent. Under this epic a gap is not left logged: each gap the story finds is ruled with its recommendation adopted, on its row, by the audited-runs rules (`idea-rulings.md#how-a-ruling-lands`), and one with no recommendation is ruled `no-reading` or by the cheapest option to reverse.

The owner measures afresh at the start; the counts below are the stored ratchet's on 2026-12-17, for comparison in the handoff.

**Its keys:** every key of `src/round-trip/variant-ratchet.json`. On 2026-12-17 the stored counts were, by the four sets the merged stories held: speech and discourse (`edge:force` 53, `slot:listener` 18, `hookJob:clause` 18, `unit:linker` 10, `edge:polar` 2); hooks and spans (`hookJob:span` 41, `hookJob:extraNoun` 34, `unit:h` 13, `overlay:of_relation:h` 4, `overlay:likeness:h` 3, `hookJob:resume` 2); list members, numbers and stand-ins (`slot:newMember` 84, `lexReading:number:th` 29, `lexReading:number` 6, `lexReading:standIn` 10, `anaphor:content` 8, `lexReading:restrictor` 8); claims, frames and shared readings (`claim` 34, `overlay:evidential:th` 22, `overlay:clause_hinge:th` 18, `overlay:clause_hinge:*:after` 2, `shared:ordinary` 10, `shared:scale` 8, `shared:distribute` 6, `shared:equative` 2, `overlay:plan:th` 3, `slot:grounds` 1). A `--variants --check` run on 2026-12-15 also showed `lexReading:sake`, `wordFamily:say`, `xFamily:holder`, `slot:th`, `overlay:want:th`, `overlay:former_climate:h`, `overlay:ability:h` and `overlay:notional:th` rising or new.

**Left to the cause stories.** A failure whose cause `idea-rulings.md#realizer-causes` gives to another story is that story's, not this one's, and this story runs after this epic's three cause stories and `gap-classes-short-replies`; the nested-content failures are `gap-classes-realizer-writers`'s, which runs later. On 2026-12-17, the failures no cause story takes were ten:

- `yel thur zazozon vowurol.` (`gap:noParse`: the realized `yen zazozon vowurol thur` does not parse);
- `zazozon vowurol halam blozulul. zawan vebal herxal.` and its `hurxual` variant (`gap:noRule`, *a restrictor whose hook and landmark do not match*);
- seven trips with a likeness or say word on a rank-join list that is not a plain content word (`gap:noRule`, *overlay:likeness:h that is not a plain content word*), as in `zazozon zalazun zol hewem vowurol.`, `zazozon zalazun zoel hewem bladozal vowurol.` and `zazozon vezuyol bahelan balazun baol hwubar.`.

Two reader notes that need no realizer work yet, kept from the idea `reading-realizer.md`: a plain `/w/` resume the resolver binds hosts its pronoun term (`zazozon welazem gugowul. zalazun welazer gerulol.`, `resume-sense.md` line 48), and the trip is `ok` from `values.root`, so the pronoun path is optional; number details `+-`, `#-`, `h+e-` carry `values.marker` apart from `values.number`, and no trip reaches them yet.

## Definition of Done

- Every failure `npm run round-trip -- --variants --all-gaps` lists at the story's start, except those whose cause `idea-rulings.md#realizer-causes` gives to another story, ends fixed in the reader, as an `equal.ts` rule citing a grammar sentence, or as a gap ruled on its row.
- No entry this story adds under `realizer.md#gaps` is left open: each is ruled on its row, with the page and the engine changed to match, and its entry says how.
- Each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- Each new reader field has its `interpreter.md` sentence, and each new `equal.ts` rule its cited grammar sentence.
- The handoff gives the failure counts by key in both runs (`--all-gaps` and `--variants --all-gaps`), before and after.
- `npm run round-trip -- --variants --check` passes, each key it lowers or raises named in the handoff.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
