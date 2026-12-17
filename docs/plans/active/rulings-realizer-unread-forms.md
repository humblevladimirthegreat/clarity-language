# Handoff: rulings-realizer-unread-forms

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C1, item 3); phase 2 takes C2, C3 and C4.

Story: `rulings-realizer-unread-forms.md`. Epic: `idea-rulings.md` (**Decisions:** audited).

## Work map

Measured at the start (`npm run round-trip -- --variants --all-gaps`, 2026-12-17, after `rulings-realizer-doc-residue` landed): *frame slot:newMember* 17 trips, *a pronoun with no antecedent* 6 trips, *an empty claim* 12 trips (every one a lone `yal.`).

| Item | What it needs | Cluster | State |
|------|---------------|---------|-------|
| D1 | items 1 to 3 ruled on their rows, page and engine to match, a ledger line per ruling | C1 (item 3), C2 (item 2), C3 (item 1) | item 3 done; items 1 and 2 open |
| D2 | each rejected combination has its rejection id and its reservation row | C1 | holds |
| D3 | each combination given a reading has a teaching witness that trips `ok` | C2, C3 | open |
| D4 | `round-trip -- --variants --all-gaps` lists none of the three reasons | C2, C3; checked in C4 | open (*an empty claim* should be gone after C1; not run again) |
| D5 | `engine-diff -- --diff` shows only the story's differences | C4 | open |
| D6 | `grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings` | C4 | open |
| D7 | `round-trip -- --lower` and `--variants --lower`, both `--check` pass, moved keys named here | C4 | open |
| D8 | `npm run build` clean, broken stamps confirmed | C4 | open |
| D9 | `npm run verify -- --changed` passes | C4 | open |

## Done items that hold

- D2: `actNoBody` is the only rejection of the story (items 1 and 2 get readings). `node scripts/parse.mjs --rejections 'yal.' 'yol.' 'yul.' 'yam.' 'yalazun yol.'` prints `[actNoBody]` for each; its reservation row is in `docs/meta/unassigned-reserved.md` (`unassigned-rows -- --write`, phase 1). Phase 1's full `verify` passed.

## Closed files

- `src/parse/enforce.ts`
- `src/grammar/speech/turns.ts`
- `src/grammar/ids.generated.ts`
- `docs/meta/unassigned-reserved.md`
- `docs/grammar/beginner/questions.md`
- `docs/grammar/beginner/speech-moves.md`

## Clusters left

1. **C2, item 2: the realizer writes an unbound resume of a hook-prefix compound.** Settles D1 (item 2), D3, part of D4. About 4k by `outline --cluster`.
   - `src/realize/terms-pronoun.ts:80-100` (`pronounLeaf`: the unbound branch at lines 84 to 91 needs `values.root`; line 98 throws *a pronoun with no antecedent*)
   - `src/realize/meaning.ts:405-425` (line 416 reads a hook-prefix stem: `family.xFamily === "hookPrefix" && family.stemHook && family.rightRoots?.length === 1`), `src/realize/built.ts:60-85` (`case "hookPrefix"`)
   - `src/grammar/pronouns/resume.ts:68-91` (`resolve.content.unbound`: add the accept witness `zuoxuvuvur vezuvel.`)
   - the realizer test that holds unbound resumes (`grep -l '←' src/realize/*.test.ts`)
   - `src/grammar/agent-rulings.tsv` (one line, below)
2. **C3, item 1: the realizer writes a join `-r` outside a question where it now stops.** Settles D1 (item 1), D3, part of D4. About 7k by `outline --cluster`.
   - `src/realize/frames-binder.ts` (whole, 161 lines; lines 18, 31, 83 and 148 refuse a `slot:newMember` frame with `frame.inner?.length || frame.details?.length`)
   - `src/realize/details.ts:160-190` (line 176 already matches an inner `slot:newMember` whose `hosted` is the detail's), `src/realize/claim.ts:180-260` (`clauseFrames`, line 201, calls `writeFrame`)
   - the predicate writer that turns `gar` into `var` (`yal gar zodozel.` realizes as `zodozel var.`, verdict `different`, path `0.claim.predicate.0`)
   - the row of the unspecified member under `joins.md#unspecified-member-r-phrase` (`grep -n 'unspecified-member-r-phrase' src/grammar/joins/*.ts`; `join.plural` at `src/grammar/joins/clauses.ts:111` is the `-x` row, not it): accept witnesses for the three shapes
   - the realizer tests of binder frames
   - `src/grammar/agent-rulings.tsv` (one line, below)
3. **C4, checks and ratchets.** Settles D4, D5, D6, D7, D8, D9.
   - `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, their notes files (`round-trip -- --lower`, `round-trip -- --variants --lower`; C1 took the lone-act variants out of the corpus and changed one doc example, `questions.md:698`)
   - the generated row blocks and stamps of the pages C2 and C3 touch (`grammar-rows -- --render --write`, `--confirm`, then `page-readers -- --write` when a read-by block goes stale)
   - `npm run engine-diff -- --diff`: the start record was saved by phase 1's baseline (`--harness`); the differences C1 names are the new rejection `actNoBody` and the one rewritten doc example
   - this handoff

## Open files

None.

## Facts

- **Item 1's premise is false.** `questions.md#fill-ask` says: "In a statement, a join word in `-r` stands for one member you aren't naming, as *someone* does." The reader agrees: under `yal`, `yol` or `yul` the word is a binder frame `slot:newMember` hosting `list zar()`, not a `blank`. `zar vowurol.`, `yal zar vowurol.` and `yol zar vowurol.` already trip `ok`. The realizer stops on three shapes only, all with *frame slot:newMember* at `writeFrame` (`src/realize/frames.ts:87`):
  - a tone mark on the join word (`?zar vowurol.`, `yal ?zar vowurol.`, `yal yal ?zar vegemal.`, `yal ?!dar zawan vayebel.`): the frame has `inner: [{ family: "attitude", key: "edge:tone", values: { mark: "?", names: "unsure", scope: "word" } }]`, and the hosted list has the same frame under `frames`;
  - a join word inside a hook phrase of a noun (`zodozel om blar vowurol.`): two `slot:newMember` frames, the first hosting the noun (`values: { ending: "l" }`, its `details` a `hookJob:genitive` relation hosting the list), the second hosting that list, which is in no role;
  - a join word in one clause of a clause join (`zal gwozeduyol veduyol xam zazozon gwozeduyol.`, key `claim`; `evidentiality.md:741`, `:749`, `:771` variants `zual` → `zal`). The same trips then stop on `noSpell x-and.open`, which is not this story's reason.
  - Inside a question each shape trips `ok` (`yel ?zar vowurol.`, `yel zodozel om blar vowurol.`), since there the word is a `blank`.
- **Item 2's premise is false.** `resolve.content.unbound` (`src/grammar/pronouns/resume.ts:71`) is `allowed`, cites `pronouns.md#resume-r` ("When nothing earlier matches, `-r` means the one you both already know"), and has the teaching witness `zodozer vowurol.`, which trips `ok` as `z-←Azozon`-style glosses do (`zazozor vowurol.` → `z-←Azozon | v-walk`). The six failing trips are all `hook-compounds.md:262` variants (`zaoxuvuvul vowurol. zuoxuvuvur vezuvel.`); `zuoxuvuvur vezuvel.` alone fails the same way. The pronoun's view is `{ kind: "pronoun", bind: "content", values: { built: "hookPrefix", hook: "uol", ending: "r" } }` with no `root`, and the parser glosses the word `z-against-x-fight`, with no `←`. A rejection would break 36 doc examples (`node scripts/find.mjs --construction resolve.content.unbound --count`).
- **Item 3, as built.** `enforceResult` (`src/parse/enforce.ts`) throws `actNoBody` for a turn with one act word of series `a`, `o` or `u`, no body and no polar word; a call before it changes nothing (`yalazun yol.`). The row `actNoBody` is in `src/grammar/speech/turns.ts` (`shape: "predicate"`, `predicate: "enforceResult"`, `status: "open"`, `site: "speech-moves.md#speech-act-statement-question-command"`). Still accepted: `yel.`, `yem.` (`reading.bareQuestion`), `yer.`, a check-back (`yal yaol.`), a one-citation turn (`yul azozon.`), and a pair of act words with no body (`yal yal.`, `yal yel.`), which the realizer writes back. Rejecting the pair broke 65 inline mentions (`find.mjs --from HEAD`: `more-turn-words.md` 43, `talking.md` 17), since the pages name each pair by itself and the docs lint parses a mention as a sentence.
- The Pick-one item 2 of `questions.md#practice` now contrasts `yuol` with `yaol`; a body after `yul` failed the practice lint (*the two forms use different content roots*).
- The ledger's cells: `date`, `plan`, `target`, `rule`, `confidence`, `marks`, `reviewed`, `note`, tab-separated; append with `printf` and check with `npm run -s grammar-rows -- --rulings`. Lines to append, each in its cluster's commit:
  - C2: `2026-12-17`, `rulings-realizer-unread-forms.md`, `resolve.content.unbound`, `rule-covers`, `high`, no mark, note: *item 2: not rejected as recommended, since pronouns.md#resume-r reads a resume with no earlier match as the one you both know and the row is allowed; the realizer gains the hook-prefix stem*.
  - C3: the same date and plan, target the unspecified member's row id, `rule-covers`, `medium`, no mark, note: *item 1: not rejected as recommended, since questions.md#fill-ask reads a join -r in a statement as someone / something, not a blank; the realizer gains the tone-marked, hook-hosted and clause-join shapes*.
- A new rejection id needs `npm run -s grammar-sets -- --write` (it writes `src/grammar/ids.generated.ts`) before the type check passes. C2 and C3 add none.
- `npm run verify -- --changed` reads uncommitted pages only; phase 1 checked its committed cluster with `npm run verify -- --since main`.
- The researcher's report on item 3 is `tmp/scratch/research/lone-act-word.md` in the run worktree (not tracked).

## Decisions settled

- **Item 1: `rule-covers`, not the recommended `no-reading` (medium).** Class: a ruling of the audited epic, logged because it departs from the recommendation. The probe and the page show the premise false (see Facts): the page reads a join `-r` in a statement as *someone* / *something*, and rejecting it under `yal` would reject `zar vowurol.` too, which `speech-moves.md` calls the same sentence. The realizer gains the three shapes; no parser change. Not yet carried out (C3).
- **Item 2: `rule-covers`, not the recommended `precedent` rejection (high).** Class: as item 1. The row is already `allowed` with four cites of `pronouns.md#resume-r`, and a rejection would go against the page and break 36 doc examples. The realizer gains the hook-prefix stem; no parser change. Not yet carried out (C2).
- **Item 3: `no-reading` (medium, flagged), carried out in C1.** Class: a ruling of the audited epic; its ledger line targets `actNoBody`. The story's own test, *whether a page reads a lone act word*, came out *no* for every act word but `yel` / `yem` (one `researcher`, as a low-confidence recommendation requires). The row is `open`, the cheaper status to reverse.
- **Item 3's edge: a bodiless pair and `yer.` stay accepted.** Class: autonomous (code shape of the ruling, no reading stated). The pair is how the pages cite a pair (65 mentions), and `yer.` is a question word, which the ruling does not reach. Both are a follow-up in `docs/backlog/follow-ups.md`.
- **The Pick-one option.** Class: autonomous (writing). The one doc example the rejection broke was rewritten by hand.

## Decisions for the user

None.
