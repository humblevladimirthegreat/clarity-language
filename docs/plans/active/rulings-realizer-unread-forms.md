# Handoff: rulings-realizer-unread-forms

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight: the map and the rulings, no edit yet).

Story: `rulings-realizer-unread-forms.md`. Epic: `idea-rulings.md` (**Decisions:** audited).

## Work map

Measured at the start (`npm run round-trip -- --variants --all-gaps`, 2026-12-17, after `rulings-realizer-doc-residue` landed): *frame slot:newMember* 17 trips, *a pronoun with no antecedent* 6 trips, *an empty claim* 12 trips.

| Item | What it needs | Cluster | State |
|------|---------------|---------|-------|
| D1 | items 1 to 3 ruled on their rows, page and engine to match, a ledger line per ruling | C1 (item 3), C2 (item 2), C3 (item 1) | open |
| D2 | each rejected combination has its rejection id and its reservation row | C1 | open |
| D3 | each combination given a reading has a teaching witness that trips `ok` | C2, C3 | open |
| D4 | `round-trip -- --variants --all-gaps` lists none of the three reasons | C1, C2, C3; checked in C4 | open |
| D5 | `engine-diff -- --diff` shows only the story's differences | C4 | open |
| D6 | `grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings` | C4 | open |
| D7 | `round-trip -- --lower` and `--variants --lower`, both `--check` pass, moved keys named here | C4 | open |
| D8 | `npm run build` clean, broken stamps confirmed | C4 | open |
| D9 | `npm run verify -- --changed` passes | C4 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, item 3: a bodiless act word is rejected.** Settles D1 (item 3), D2, part of D4.
   - `src/grammar/speech/turns.ts:260-285` (a reservation row beside `sentence.leftEdge.Force`, modelled on `citationTurn`, `src/grammar/questions/core.ts:258-275`)
   - `src/parse/enforce.ts:208-236` (`enforceResult`, where `citationTurn` is raised)
   - `src/parse/invalid-forms.test.ts` (a case, if the rows check does not cover it)
   - `docs/grammar/beginner/questions.md:698` (the Pick-one option `yel zalazun venumul. yul.`, the one doc example the rejection breaks)
   - `docs/grammar/beginner/speech-moves.md` (the row's generated block, by `grammar-rows -- --render --write`)
   - `src/grammar/ids.generated.ts`, `docs/meta/unassigned-reserved.md` (generated)
   - `src/grammar/agent-rulings.tsv` (one line)
2. **C2, item 2: the realizer writes an unbound resume of a hook-prefix compound.** Settles D1 (item 2), D3, part of D4.
   - `src/realize/terms-pronoun.ts:80-100` (`pronounLeaf`: the unbound branch needs `values.root`)
   - `src/realize/meaning.ts:405-425` (the view of a hook-prefix stem), `src/realize/built.ts:60-85`
   - `src/grammar/pronouns/resume.ts:68-91` (`resolve.content.unbound`: an accept witness)
   - the realizer test that holds unbound resumes (found by `grep -l '←' src/realize/*.test.ts`)
   - `src/grammar/agent-rulings.tsv` (one line)
3. **C3, item 1: the realizer writes a join `-r` outside a question where it now stops.** Settles D1 (item 1), D3, part of D4.
   - `src/realize/frames-binder.ts` (whole; `newMemberOf` and the frame realizer refuse a frame with `inner` or `details`)
   - `src/realize/details.ts:160-190`, `src/realize/claim.ts:180-260`
   - the predicate writer that turns `gar` into `var` (`yal gar zodozel.` realizes as `zodozel var.`, verdict `different`)
   - the row of the unspecified member under `joins.md#unspecified-member-r-phrase` (`src/grammar/joins/clauses.ts` or `src/grammar/joins/verbs.ts`: accept witnesses)
   - the realizer tests of binder frames
   - `src/grammar/agent-rulings.tsv` (one line)
4. **C4, checks and ratchets.** Settles D4, D5, D6, D7, D8, D9.
   - `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, their notes files
   - the generated row blocks and stamps of the pages C1 to C3 touched
   - this handoff

## Open files

None.

## Facts

- **Item 1's premise is false.** `questions.md#fill-ask` says: "In a statement, a join word in `-r` stands for one member you aren't naming, as *someone* does." The reader agrees: under `yal`, `yol` or `yul` the word is a binder frame `slot:newMember` hosting `list zar()`, not a `blank`. `zar vowurol.`, `yal zar vowurol.` and `yol zar vowurol.` already trip `ok`. The realizer stops on three shapes only: the join word with a tone mark on it (`?zar vowurol.`, the frame has `inner`), a join word inside a hook phrase of a noun (`zodozel om blar vowurol.`, the frame's host is in a detail, not a role), and a join word in a clause of a clause join (`zal gwozeduyol veduyol xam zazozon gwozeduyol.`). All raise `frame slot:newMember` at `writeFrame` (`src/realize/frames.ts:87`).
- **Item 2's premise is false.** `resolve.content.unbound` (`src/grammar/pronouns/resume.ts:71`) is `allowed` and cites `pronouns.md#resume-r`: "When nothing earlier matches, `-r` means the one you both already know". `zazozor vowurol.` and `zodozer vowurol.` trip `ok`. The six failing trips are all `hook-compounds.md:262` variants (`zaoxuvuvul vowurol. zuoxuvuvur vezuvel.`): the pronoun's view has `values: { built: "hookPrefix", hook: "uol", ending: "r" }` and no `root`, so `pronounLeaf` falls through to `a pronoun with no antecedent` (`src/realize/terms-pronoun.ts:98`). `node scripts/find.mjs --construction resolve.content.unbound --count` gives 36 doc examples, which a rejection would break.
- **Item 3.** Only `yal.` fails (*an empty claim*, `toneMarked`, `src/realize/claim.ts:447`): the realizer drops an omissible `yal` and nothing is left. `yol.`, `yul.`, `yam.` and `yal yal.` realize unchanged. `yel.` and `yem.` are `reading.bareQuestion` (`src/grammar/questions/core.ts:87`) and stay. The researcher's report (`tmp/scratch/research/lone-act-word.md`, not tracked) found no page, design note or row that reads a lone `yal`, `yam`, `yar`, `yol`, `yom`, `yor`, `yul`, `yum` or `yur`, nor a bodiless pair; one doc example holds one, the Pick-one option at `questions.md:698`.
- A rejection row raised from `enforceResult` has `shape: "predicate"`, `predicate: "enforceResult"`, `rejection`, `status: "open"`, `note`, `advice`, `message`, `accept`, `reject` (`citationTurn` is the model).
- The ledger's cells: `date`, `plan`, `target`, `rule`, `confidence`, `marks`, `reviewed`, `note`, tab-separated; `plan` is `rulings-realizer-unread-forms.md`.
- The baseline and the `engine-diff` start record were saved at the phase's start (`npm run verify -- --baseline --reuse --snapshot --harness`).

## Decisions settled

- **Item 1: `rule-covers`, not the recommended `no-reading` (medium).** Class: a ruling of the audited epic, logged because it departs from the recommendation. The probe and the page show the premise false (see Facts): the page reads a join `-r` in a statement as *someone* / *something*, and rejecting it under `yal` would reject `zar vowurol.` too, which `speech-moves.md` calls the same sentence. The realizer gains the three shapes; no parser change.
- **Item 2: `rule-covers`, not the recommended `precedent` rejection (high).** Class: as item 1. The row is already `allowed` with four cites of `pronouns.md#resume-r`, and a rejection would go against the page and break 36 doc examples. The realizer gains the hook-prefix stem; no parser change.
- **Item 3: `no-reading` (medium, flagged).** Class: a ruling of the audited epic. The story's own test, *whether a page reads a lone act word*, came out *no* for every act word but `yel` / `yem`. A turn whose act word is a statement, command or prohibition word (any ending) with no body and no polar word is rejected under a new id, with a reservation row of status `open`. `yer.` is a question word, so it stays outside the rejection and is logged as a follow-up.

## Decisions for the user

None.
