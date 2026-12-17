---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-realizer-doc-residue",
    "engine-follow-ups-2026-12-16",
    "forms-by-id",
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
Bring the variant corpus's round-trip failures under the list-member, number and stand-in keys to an end. One of the seven stories split from `rulings-realizer` on 2026-12-17; the four `rulings-realizer-variants-*` stories each own a set of keys, grouped by the pages and engine code they share, so no two read the same files twice. They wait on `rulings-realizer-doc-residue`, and on `engine-follow-ups-2026-12-16` and `forms-by-id`, which edit the same `src/realize/` and `src/interpret/` files and are smaller, so they land first and these stories build on their code.

**Why `xhigh`:** each failure is ruled as a reader field, an `equal.ts` rule or a gap's reading, and a wrong `equal.ts` rule hides a real difference from every check. It runs on `fable`, as the epic's other `xhigh` stories do.

**Design authority:** what each failure's ruling names, on its row: a reader field (with its `interpreter.md` sentence), an `equal.ts` rule with a cited grammar sentence, or a gap's reading. `docs/meta/realizer.md` (*Gaps*, *Variants*, *Canonical choices*), `docs/meta/interpreter.md#equal-readings`, `src/realize/`, `src/round-trip/`.

## The work

The round trip is meant to show that a reading keeps every distinction the grammar makes, so every failure ends fixed in the reader, as a stated equivalence in `equal.ts`, or as a grammar gap settled on its row. Work in residue units, as phases 12 to 22 of plan `reading-realizer.md` ran them: start from `npm run round-trip -- --all-gaps` (`--variants --all-gaps` for the variants), take a key's trips with `--tally` and `--detail`, size a unit at about 40 calls on one set of pages, and triage each failure per `docs/meta/realizer.md`: a reader field (with its `interpreter.md` sentence) before the realizer rule that needs it, an `equal.ts` rule only with a cited grammar sentence, a *Gaps* entry where the page is silent. Under this epic a gap is not left logged: each gap the story finds is ruled with its recommendation adopted, on its row, by the audited-runs rules (`idea-rulings.md#how-a-ruling-lands`), and one with no recommendation is ruled `no-reading` or by the cheapest option to reverse.

The owner measures afresh at the start; the counts below are the stored ratchet's on 2026-12-17, for comparison in the handoff.

**Its keys** (`src/round-trip/variant-ratchet.json`): `slot:newMember` 84, `lexReading:number:th` 29, `lexReading:number` 6, `lexReading:standIn` 10, `anaphor:content` 8, `lexReading:restrictor` 8 (145 trips): new list members and collectives, numbers, stand-in vowels and restrictors (`plurality.md`, `collectives.md`, `numbers.md` and its pages, `stand-in-vowels.md`, `restrictors.md`). A trip is this story's when the key it is filed under is one of these at the story's start.

Two reader notes that need no realizer work yet, kept from the idea `reading-realizer.md`: a plain `/w/` resume the resolver binds hosts its pronoun term (`zazozon welazem gugowul. zalazun welazer gerulol.`, `resume-sense.md` line 48), and the trip is `ok` from `values.root`, so the pronoun path is optional; number details `+-`, `#-`, `h+e-` carry `values.marker` apart from `values.number`, and no trip reaches them yet.

**Left to the cause stories.** Since 2026-12-17 the variants' failures are worked by cause first (`idea-rulings.md#realizer-causes`). A failure under this story's keys whose cause that section gives to another story is that story's, not this one's, and this story runs after this epic's three cause stories. On 2026-12-17, the failures under its keys that no cause story takes were two: `zazozon vowurol halam blozulul. zawan vebal herxal.` and its `hurxual` variant (`gap:noRule`, *a restrictor whose hook and landmark do not match*).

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
