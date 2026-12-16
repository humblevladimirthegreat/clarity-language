---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 5,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle where the pages and the realizer disagree on a canonical form, then bring every round-trip failure to an end. From the ideas `realizer-reads-rows-rulings.md` (2026-12-07) and `reading-realizer.md` (2026-12-02). Settle the canonical places first, since they change what the realizer writes and so which trips fail.

**Why `xhigh`:** items 1 to 6 decide which place a page teaches as canonical, and each round-trip failure is ruled as a reader field, an `equal.ts` rule or a gap's reading, where a wrong `equal.ts` rule hides a real difference from every check.

## The canonical places

Settle the six places where a grammar page and the realizer disagree on a canonical form, logged when the realizer started reading its rows' `prefer`. From the idea `realizer-reads-rows-rulings.md` (2026-12-07), written at the end of plan `realizer-reads-rows.md`.

**Design authority:** the canonical place of each form below, on its row's `prefer` or `preferSlot` and on its page; `docs/meta/realizer.md` (*Canonical choices*, *Round trip*); `grammar-tables-leftovers.md` (the choices that stay code).

#### Problem

A batch changes no output, so where a grammar page and the realizer disagreed on the canonical form, the row was written to state what the realizer does, and the disagreement was logged, not settled. Each leaves a page example the realizer writes back in another form, or a canonical choice no reading reaches. A learner who copies the page's form and a learner who copies the realizer's output see two shapes, and the page does not say which is the house form. Reproductions, as found on the tree of 2026-12-07:

1. **A locative relation's place** (`locative-relations.md#locative-relations`; rows in `src/grammar/relations/of-and-locative.ts`). The page's `/h/` examples put the relation word after the verb; the realizer writes it before the verb, with the other hosted relations. `npm run -s round-trip -- --prefer relations/of-and-locative.ts`: `zalazun vehohel hedam bledavol blezahol bal.` → `zalazun hedam bledavol blezahol bal vehohel.` (all seven witnesses alike). The page states no preference.
2. **A loan adverb's place** (`spans.md#pos`). The page writes it before the verb (`zazozon h<allegro> vowurol.`); the realizer writes it after, in `restrictors`. `npm run -s realize -- view 'zazozon h<allegro> vowurol.'` → `zazozon vowurol h<allegro>.`
3. **A one-word `/h/` aside's place** (`spans.md#asides-th`). The page writes it after the verb (`zazozon vowurol h(hugowul).`); the realizer writes it before. `npm run -s realize -- view 'zazozon vowurol h(hugowul).'` → `zazozon h(hugowul) vowurol.`
4. **A fill-ask's `/b/` blank** (`questions.md#fill-ask`). The page puts the blank first; the realizer leaves a `/b/` blank after the verb (`claim.ts`, `bodyPieces`: `blankRole` skips role `b`). `npm run -s realize -- view 'yel bar zahelan vowurol. bazozon.'` → `yel zahelan vowurol bar.`
5. **A blank joined to a noun** (`questions.md#fill-ask`). It stays in its role's place, not first: the term is a `list`, not a `blank`, so `blankRole` misses it. `npm run -s realize -- view 'yel dodozel dar zazozon vayebel.'` → `yel zazozon vayebel dodozel dar.`
6. **A topic word after a sentence linker** (`topic.md#topic`). `xavedam xodozel …` does not read: the sentence takes one `/x/` word. `npm run -s realize -- view 'zazozon vowurol. xavedam xodozel zalen vowurol.'` → `does not read: found \`xodozel\` after \`xavedam\` …` (also with `xahom`, `xevewom`). The realizer's `topic` position after `linker` (`OPENING_ORDER`) is reached by no reading.

#### Rulings

- **Items 1 to 5** follow settling rule 9: where the page teaches one place as the one to use and the row's `prefer` names another, `prefer` (or `preferSlot`) changes to the page's place and the realizer follows with no code edit; where the page states no preference, `prefer` stays and the page gains a line naming the realizer's place as the house form. Both places stay `accept` witnesses either way. The owner reads each page's teaching against the clause's order rules to tell which case it is; items 4 and 5 are ruled together. A `prefer` change changes realized text, so the round-trip ratchets move with it, each move one this story names. The idea gave no recommendation here (low), so each ruling is *flagged*.
- **Item 6** takes the idea's recommendation (b, low, so *flagged*): drop the `topic` position after `linker` from `OPENING_ORDER`, since no page teaches the form and a reading for it would be new learning. The option not taken: give the sentence a reading for a linker followed by a topic word.

## The round-trip residue

Bring every round-trip failure to an end: fixed in the reader, a stated equivalence in `equal.ts`, or a grammar gap settled on its row. From the idea `reading-realizer.md` (2026-12-02), the rest of the plan `reading-realizer.md` (phases 1 to 23, 2026-11-25 to 2026-12-02), which shipped the meaning view, the realizer, the round trip over doc examples and variants, and equal readings compared on the meaning view; `docs/meta/realizer.md` owns them, with `interpreter.md#equal-readings`.

**Design authority:** what each failure's ruling names, on its row: a reader field (with its `interpreter.md` sentence), an `equal.ts` rule with a cited grammar sentence, or a gap's reading. `docs/meta/realizer.md` (*Gaps*, *Variants*, *Canonical choices*), `docs/meta/interpreter.md#equal-readings`, `src/realize/`, `src/round-trip/`.

#### Problem

The round trip is meant to show that a reading keeps every distinction the grammar makes: every failure should end fixed in the reader, as a stated equivalence in `equal.ts`, or as a logged grammar gap. At the plan's end (2026-12-02) some failures still ended nowhere:

- **Doc examples** (after `realizer-gaps.md`): 2170 `ok` of 2201. `gap:noRule` 19 (`claim` 4; `lexReading:restrictor`, `overlay:clause_hinge:th`, `unit:h` 3 each; `edge:force` 2; `hookJob:clause`, `overlay:likeness:h`, `slot:newMember`, `unit:linker` 1 each), `gap:noSpell` 6 (`edge:vocative` 3, `hookJob:span` 2, `unit:writingSpan` 1), `skipped:unread` 6.
- **Variants:** 5690 `ok` of 6219. `gap:noRule` 439, `gap:noSpell` 73, `different` 17 (triaged in `realizer.md#variants`).
- **Grammar gaps:** the 21 entries under `realizer.md#gaps` were decided by the user on 2026-12-02 and carried out by `realizer-gaps.md`, which left some entries open there, each with a recommendation.

The owner measures afresh at the start; these counts are the idea's, for comparison in the handoff.

#### The work

Residue units, as the plan's phases 12 to 22 ran them: start from `npm run round-trip -- --all-gaps` (and `--variants --all-gaps`), size a unit at about 40 calls on one set of pages, and triage each failure per `docs/meta/realizer.md`: a reader field (with its `interpreter.md` sentence) before the realizer rule that needs it, an `equal.ts` rule only with a cited grammar sentence, a *Gaps* entry where the page is silent. Under this epic a gap is not left logged: each open *Gaps* entry, old or new, is ruled with its recommendation adopted, on its row, by the audited-runs rules (`idea-rulings.md#how-a-ruling-lands`), and a gap whose entry has no recommendation is ruled `no-reading` or by the cheapest option to reverse.

Two reader notes that need no realizer work yet, kept from the idea: a plain `/w/` resume the resolver binds hosts its pronoun term (`zazozon welazem gugowul. zalazun welazer gerulol.`, `resume-sense.md` line 48), and the trip is `ok` from `values.root`, so the pronoun path is optional; number details `+-`, `#-`, `h+e-` carry `values.marker` apart from `values.number`, and no trip reaches them yet.

The idea's open question on reading the preference fields is settled: the realizer reads its rows' `prefer` since plan `realizer-reads-rows.md`. Its question on moving `reply.ts`, the solver or the wizard onto the realizer stays the user's (`idea-rulings.md#non-goals`).

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- For each of items 1 to 5, either the row's `prefer` names the page's place and `npm run realize -- view` on its reproduction writes the page's form, or the page names the realizer's place as the house form beside its example; items 4 and 5 are ruled the same way.
- `OPENING_ORDER` has no `topic` position after `linker`.
- Every failure `npm run round-trip -- --all-gaps` lists at the story's start ends fixed in the reader, as an `equal.ts` rule citing a grammar sentence, or as a gap ruled on its row.
- Every failure `npm run round-trip -- --variants --all-gaps` lists at the story's start ends the same way.
- No entry under `realizer.md#gaps` is left open: each is ruled on its row, and its entry says how.
- Each new reader field has its `interpreter.md` sentence, and each new `equal.ts` rule its cited grammar sentence.
- The handoff gives the counts of both runs before and after.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
