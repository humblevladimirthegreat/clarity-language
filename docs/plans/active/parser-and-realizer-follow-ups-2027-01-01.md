# Parser and realizer follow-ups: handoff

**Status:** IN PROGRESS, 2027-01-02, phase 1 done; one cluster is left.
**Landable cut:** C3: D1, D2, D3, D4, D7, D8, D9 and D10 hold through it, and D5 and D6 but for C6.

## Work map

- D1, D2, D3 (Part 1): done in C1, C2, C3.
- D4 (`npm run claims`), D7 (round-trip), D8 (`engine-diff`), D9 (build and tests), D10 (`verify -- --changed`): hold at the end of phase 1; C6 runs them again after its change.
- D5 (every Part 2 item fixed or dropped): C4, C5 and C7 are done and the round-trip record is dropped as already current; C6 (D5c) is open.
- D6 (the realizer writes each sentence back): C4, C5 and C7 are done; C6 (D6c) is open.

Clusters:

- C1 (D1a, D2a, D3): landable. Done.
- C2 (D1b, D2b): landable. Done.
- C4 (D5a, D6a): landable. Done.
- C5 (D5b, D6b): landable. Done.
- C7 (D5d, D6d): landable. Done.
- C3 (D1c, D2c, D4, D5e, D7, D8, D9, D10): landable. Done.
- C6 (D5c, D6c, and the landing): landable. A hook that opens a stand-in's sentence (`zalazun varn ul vehohel.`).

## Done items that hold

- D1: phase 1. Item 1 is dropped, the rest of Part 1 is fixed.
- D2: phase 1 (`src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/morph-gloss.test.ts`, the claims, `docs/meta/unassigned-reserved.md`).
- D3: phase 1 (the row `hostedJob`, its claims on both letters, D-103).
- D4: phase 1, run whole, parser and solver.
- D7: phase 1, `npm run round-trip -- --lower` had nothing to lower.
- D8: phase 1.
- D9: phase 1, by the full `verify`.
- D10: phase 1, by the full `verify`.

## Closed files

- `src/grammar/roles/core.ts`, `src/grammar/residue/core.ts`, `src/grammar/knowing/core.ts`, `src/grammar/compounds.ts`, `src/grammar/spans/core.ts`, `src/grammar/spans/islands.ts`
- `src/parse/enforce.ts`, `src/parse/enforce-failure.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/gloss-structure.ts`
- `src/realize/lists.ts`, `src/realize/terms-list.ts`, `src/realize/frames-binder.ts`, `src/realize/terms.ts`, `src/realize/terms-literal.ts`, `src/realize/details-g-span.ts`
- `docs/grammar/intermediate/viewpoint.md`, `docs/grammar/advanced/span-nesting.md`, `docs/meta/design-decisions.md`

## Clusters left

1. C6 (D5c, D6c, then D4, D7, D8, D9 and D10 again, and the landing): `src/parse/hook-jobs.ts`, `src/parse/mark-context.ts`, `src/grammar/hooks/core.ts`, the reader's discourse link (`src/interpret/`, found by `edge:hook`), `src/realize/claim.ts`, `src/realize/body-stand-in.test.ts`, `docs/grammar/intermediate/discourse-hooks.md`, `docs/grammar/advanced/stand-in-roles.md`.

## Open files

None.

## Facts

- C6, what is wrong: the realizer is right to have no rule. In `zalazun varn ul vehohel.` the parser gives `ul`, the first word of the sentence `varn` opens, the job `clause` (an *A HOOK B* pair) with no A before it. `assignHookJobs` (`src/parse/hook-jobs.ts`) marks a clause's opening only after a clause join (`afterJoin`) or a linker (`afterLinker`), so a hook first in a stand-in's sentence falls to `hookJob`'s last line. `hookSameRole` does not refuse it, since its row skips the test when a side is missing (`src/grammar/hooks/core.ts`).
- C6, the pages: `hooks.md#closed-open` says that A is the phrase right before the hook. `stand-in-roles.md#speech-act-verbs` says that the stand-in's sentence "opens with any word a sentence opens with, except a plain `/b/` word or, as after `darl`, a `/y/` or `/x/` word", and a discourse hook opens a sentence (`discourse-hooks.md`). So by the pages the hook there is a discourse hook.
- C6, what already reads so: `zalazun varn. ul vehohel.` (claim `vehohel`, `link discourse edge:hook job:except "ul"`), and a quote, `zazozon vezuyol d[ul zahelan vehohel].`, whose sentence carries the same link with no earlier sentence in the quote.
- C6, the same fault: `… varn al / el / ol / ul / un vehohel.`, `vern / vorn / vurn`, a verb list after the hook, a noun after it (`zalazun varn ul zahelan vehohel.`, `… ul dodozel vehohel.`), and `darl` (`zalazun vayebel darl ul vehohel.`, `… darl ul zahelan vehohel.`). These stay as they are, since the hook has its A: `zalazun varn vowurol ul vehohel.`, `zalazun varn zahelan vowurol ul vehohel.`.
- C6, the realizer: `bodyPieces` (`src/realize/claim.ts`) raises the gap inside the stand-in's sentence, which `src/realize/body-stand-in.ts` writes through `claimGloss`. It then needs to write a discourse link there, as it does on a sentence of its own.
- C6, no page example holds such a sentence (a grep of `docs/grammar/` and `src/game/`).
- A claim a story adds or changes is compared by a second reader before its stamp (`npm run grammar-rows -- --claims --brief DIR`, then `--confirm-claims --brief DIR`).

## Decisions settled

- User, 2027-01-02 (the story's decision 1): (a), a side word refuses an offset and a date on `/ɡ/` too. Side words alone; what other relation words take stays in `offset-after-a-relation-word.md`.
- Autonomous (Following the design): the `/ɡ/` refusal is the row `hostedJob`, as on `/h/`, and its message links `viewpoint.md#landmark-facing`.
- Autonomous (Following the design): C2 refuses a stray `}` in a cite as well as an open `{`, each by the rejection that fault has in a sentence. `|` closes an island still open at the cite's end.
- Autonomous (Following the design): the realizer items are built one at a time, since they raise in functions that share no code.
- Autonomous (Following the design): C7 carries a `/w/` quote's words in its reading, since the reading dropped them. A quoted sentence there, and a quote on `/ɡ/` and `/h/`, went to `docs/backlog/follow-ups.md`.
- Open for C6, to settle there: the hook is a discourse hook (recommended, by the two pages above), or the parser refuses it. Settle first what the hook links to inside a stand-in's sentence, with the quote as the model. A new meaning is *review later* (Meanings), with its ledger line.
