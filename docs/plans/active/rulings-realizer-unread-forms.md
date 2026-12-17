# Handoff: rulings-realizer-unread-forms

**Status:** IN PROGRESS, 2026-12-17, phase 2 done (C2, C3); the next phase takes C4.

Story: `rulings-realizer-unread-forms.md`. Epic: `idea-rulings.md` (**Decisions:** audited).

## Work map

Measured at the start (`npm run round-trip -- --variants --all-gaps`, 2026-12-17, after `rulings-realizer-doc-residue` landed): *frame slot:newMember* 17 trips, *a pronoun with no antecedent* 6 trips, *an empty claim* 12 trips (every one a lone `yal.`).

| Item | What it needs | Cluster | State |
|------|---------------|---------|-------|
| D1 | items 1 to 3 ruled on their rows, page and engine to match, a ledger line per ruling | C1, C2, C3 | holds |
| D2 | each rejected combination has its rejection id and its reservation row | C1 | holds |
| D3 | each combination given a reading has a teaching witness that trips `ok` | C2, C3 | holds |
| D4 | `round-trip -- --variants --all-gaps` lists none of the three reasons | C4 | open (not run since C1) |
| D5 | `engine-diff -- --diff` shows only the story's differences | C4 | open |
| D6 | `grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings` | C4 | open (all three passed at the end of phase 2; confirm after the ratchets) |
| D7 | `round-trip -- --lower` and `--variants --lower`, both `--check` pass, moved keys named here | C4 | open |
| D8 | `npm run build` clean, broken stamps confirmed | C4 | open (phase 2 confirmed `pronouns.md#resume-r` and `joins.md#everything-ua`; the full verify passed) |
| D9 | `npm run verify -- --changed` passes | C4 | open |

## Done items that hold

- D1: items 1 and 2 ruled `rule-covers` (C3 on `slot.newMember`, C2 on `resolve.content.unbound`), item 3 `no-reading` (C1, `actNoBody`); the three ledger lines are in `src/grammar/agent-rulings.tsv` and `grammar-rows -- --rulings` reads them (65 rulings, 0 problems).
- D2: `node scripts/parse.mjs --rejections 'yal.' 'yol.' 'yul.' 'yam.' 'yalazun yol.'` prints `[actNoBody]` for each; its reservation row is in `docs/meta/unassigned-reserved.md` (phase 1).
- D3: `npm run realize -- view` trips `ok` on `zuoxuvuvur vezuvel.` (accept witness of `resolve.content.unbound`, whose teaching witness `zodozer vowurol.` trips `ok`) and on `zazozon dar vayebel.` (new teaching witness of `slot.newMember`), `yal ?zar vowurol.`, `yal yal ?zar vegemal.`, `yal ?!dar zawan vayebel.`, `zodozel om blar vowurol.`, `zal gwozeduyol veduyol xam zazozon gwozeduyol.`, `zar vowurol xam zazozon vezuvel.`; `src/round-trip/round-trip.test.ts` holds four of them. Phase 2's full `verify` passed.

## Closed files

- `src/parse/enforce.ts`
- `src/grammar/speech/turns.ts`
- `src/grammar/ids.generated.ts`
- `docs/meta/unassigned-reserved.md`
- `docs/grammar/beginner/questions.md`
- `docs/grammar/beginner/speech-moves.md`
- `src/interpret/read-terms.ts`
- `src/interpret/read-context.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/morph-gloss.test.ts`
- `src/realize/terms-pronoun.ts`
- `src/realize/frames-binder.ts`
- `src/realize/lists.ts`
- `src/round-trip/round-trip.test.ts`
- `src/grammar/pronouns/resume.ts`
- `src/grammar/joins/clauses.ts`
- `docs/meta/glosses.md`
- `docs/grammar/beginner/pronouns.md`
- `docs/grammar/beginner/joins.md`

## Clusters left

1. **C4, checks and ratchets.** Settles D4, D5, D6, D7, D8, D9.
   - `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, their notes files: `npm run round-trip -- --lower`, `npm run round-trip -- --variants --lower`, then both `--check`; name each key that moved here. C1 took the lone-act variants out of the corpus and changed `questions.md:698`; C2 and C3 should drop every *frame slot:newMember* and *a pronoun with no antecedent* trip, and C2 changes the parser's gloss of each unbound hook-prefix `-r`.
   - `npm run round-trip -- --variants --all-gaps`: grep its log for the three reasons (D4).
   - `npm run engine-diff -- --diff`: the start record was saved by phase 1's baseline (`--harness`; phase 2's baseline ran with `--harness` too). Expected differences: the rejection `actNoBody` and the rewritten doc example (C1); the gloss `z-←…` and the reading's new `root` value of an unbound hook-prefix `-r` (C2); realized trips of the C3 shapes, with no reading change.
   - `npm run build`, then `npm run verify -- --changed` for the ratchet files, and the phase's full `verify`.
   - this handoff, then the landing (`conducting.md#a-plan-that-lands`).

## Open files

None.

## Facts

- **C2, as built.** `buildPronounTerm` (`src/interpret/read-terms.ts`) records `root: stemOf(word)` (now exported from `src/interpret/read-context.ts`) for an unbound `-r` whose bind is `content` and whose word is built (`builtValues(word).built`). `resumePieces` (`src/parse/morph-gloss.ts`) keeps the arrow on a hook prefix with no antecedent: `zuoxuvuvur` → `z-←against-x-fight` (a row of the resume table in `docs/meta/glosses.md`). `pronounLeaf` (`src/realize/terms-pronoun.ts`) writes an unbound built word as `builtLeaf(values, pos, stemLabel(...))` behind `←`.
- **C3, as built.** In `src/realize/frames-binder.ts`, `unspecifiedMemberOf` takes an `inner` tone frame (`edge:tone`) the hosted list also carries, and finds a landmark among the details of each role's noun (`nounDetails`, recursive); `reachesOver` passes a later clause-join member's `slot:newMember` frame with no `hosted` and a `series` value. `listGloss` (`src/realize/lists.ts`) writes a word tone on a list with no items in front of its join word (`?z-something`).
- **Same fix again, to check.** `nounDetails` is the fourth place a new member's landmark is looked up (claim details, `stanceHostedDetails`, `listSharedDetails`, now `nounDetails`); phase 2 wrote no root-cause idea (`conducting.md#same-fix-again`), so the landing owner judges whether one is due.
- `npm run verify -- --changed` reads uncommitted pages only; check committed work with `npm run verify -- --since main`.
- A ledger line is appended with `printf` and checked with `npm run -s grammar-rows -- --rulings`; C4 adds none.

## Decisions settled

- **Item 1: `rule-covers`, not the recommended `no-reading` (medium).** Class: a ruling of the audited epic, logged because it departs from the recommendation. The probe and the page show the premise false (see Facts): the page reads a join `-r` in a statement as *someone* / *something*, and rejecting it under `yal` would reject `zar vowurol.` too, which `speech-moves.md` calls the same sentence. The realizer gains the three shapes; no parser change. Carried out in C3 on `slot.newMember`.
- **Item 2: `rule-covers`, not the recommended `precedent` rejection (high).** Class: as item 1. The row is already `allowed` with four cites of `pronouns.md#resume-r`, and a rejection would go against the page and break 36 doc examples. Carried out in C2: no parser change; the reader, the glosser and the realizer gain the hook-prefix stem (see Facts).
- **Item 3: `no-reading` (medium, flagged), carried out in C1.** Class: a ruling of the audited epic; its ledger line targets `actNoBody`. The story's own test, *whether a page reads a lone act word*, came out *no* for every act word but `yel` / `yem` (one `researcher`, as a low-confidence recommendation requires). The row is `open`, the cheaper status to reverse.
- **Item 3's edge: a bodiless pair and `yer.` stay accepted.** Class: autonomous (code shape of the ruling, no reading stated). The pair is how the pages cite a pair (65 mentions), and `yer.` is a question word, which the ruling does not reach. Both are a follow-up in `docs/backlog/follow-ups.md`.
- **The Pick-one option.** Class: autonomous (writing). The one doc example the rejection broke was rewritten by hand.

- **C2 reached the reader and the glosser.** Class: autonomous (following the grammar: `pronouns.md#resume-r` reads an unbound `-r` by its own stem, and `glosses.md` keeps the arrow on an unbound role compound). The realizer could not write the stem the view lacked, and the glosser wrote `z-against-x-fight` for `zuoxuvuvur`, the gloss of `zuoxuvuvul`, so no gloss spelled it.
- **C3's teaching witness.** Class: autonomous (writing). `slot.newMember` now cites `joins.md#unspecified-member-r-phrase` ("The join then stands for one member of its list that you aren't naming.") with the teaching witness `zazozon dar vayebel.`, an example of that section.

## Decisions for the user

None.
