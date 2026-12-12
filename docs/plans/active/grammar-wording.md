**Status:** IN PROGRESS, 2026-12-12, phase 1 (preflight). *Decided by agent:* none yet.

## Work map

Every cluster but C7 shares no file with another and runs as a leaf in its own unit worktree; C7 holds the cheat-sheet registry edits and the merge, and is the owner's.

| Item | Cluster | State |
|------|---------|-------|
| D1 join-limits first two rows | none | holds: the tree already resolved it (no "first two rows" / "joins with no minimum" sentence left in `join-limits.md`; the `universals.ts` noise quote matches the current text) |
| D2 place-name-roots forms | C1 | open |
| D3 grep *only sounds unsure* / *joins with no minimum* | C1, C7 | open |
| D4 proper-names `gl-` adjective | C1 | open |
| D5 phonotactics / phonology word edges | C1 | open |
| D6 polar-inventory `yaal` near miss | C1 | open |
| D7 grammar-rows --prose, Part 1 pages | C1 | open |
| D8 lint:forward-links | C1 | open |
| D9 want-and-decide *every stance word* | C2 | open |
| D10 *a cheer* / *a list point* | C2, C7 | open |
| D11 terminology join / vowel series | C2 | open |
| D12 terminology *hang on* | C2 | open |
| D13 grammar-rows --prose, Part 2 pages | C2 | open |
| D14 command readings in summaries | C3 | open |
| D15 two ways to end a standing order | C3 | open |
| D16 `thebem blarl` vs `thohem blarl` on a command | C3 | open |
| D17 restrictors occasion in a plain word | C3 | open |
| D18 grammar-rows --prose / --check, Part 3 | C3 | open |
| D19 parse.mjs check, Part 3 sentences | C3 | open |
| D20 `blarth` hinge place | C4 | open |
| D21 *contrary to* off the text-order row | C4, C7 | open |
| D22 three row-quoted sentences | C4 | open |
| D23 more-turn-words lead style pass | C5 | open |
| D24 *smaller reach wins* | C4 | open |
| D25 stacked-markers digitless exponent, `pending` entry | C4 | open |
| D26 as-of style pass | C5 | open |
| D27 grammar-rows --prose / --check, Part 4 | C4, C5 | open |
| D28 `wuhuram` introduced once | C6 | open |
| D29 `wubugem` on english.md | C6 | open |
| D30 hooked-joins links `/joins#join-endings` | C6 | open |
| D31 grammar-rows --prose, Part 5 | C6 | open |
| D32 verify --changed | C7 | open |
| D33 npm run build | C7 | open |

## Done items that hold

- D1: phase 1 preflight; `grep -rn "no minimum\|first two rows" docs/grammar/advanced/join-limits.md src/grammar/joins/` prints nothing, and the section's only row quote (`universals.ts` line 324) quotes a sentence on the page.

## Closed files

none yet

## Clusters left

1. **C1** (leaf, ~16k): Part 1 steps 2 to 6. `docs/grammar/intermediate/place-name-roots.md`, `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/intermediate/proper-names.md`, `docs/grammar/intermediate/phonotactics.md`, `docs/grammar/beginner/phonology.md`, `docs/grammar/intermediate/polar-inventory.md`, `src/grammar/speech/tone.ts`, `src/grammar/endings.ts`. Settles D2, D4, D5, D6, D7, D8, its part of D3.
2. **C2** (leaf, ~10k): Part 2 minus the cheat sheet. `docs/grammar/intermediate/want-and-decide.md`, `src/grammar/intention/core.ts`, `docs/grammar/intermediate/number-roles.md`, `docs/grammar/terminology.md`. Settles D9, D11, D12, D13, its part of D10.
3. **C3** (leaf, ~53k): Part 3. `docs/grammar/beginner/causation.md`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/beginner/restrictors.md`, and the `src/grammar/` row file of any quoted sentence. Settles D14, D15, D16, D17, D18, D19.
4. **C4** (leaf, ~23k): Part 4 steps 1, 2, 3, 4 (word-reach summary only) and 5. `docs/grammar/intermediate/stand-in-vowels.md`, `scripts/cheat-sheet-blocks.ts` (and a test for it), `docs/grammar/intermediate/contrary-to.md`, `src/grammar/residue/contrary.ts`, `docs/grammar/intermediate/verb-and-stance-joins.md`, `src/grammar/joins/verbs.ts`, `docs/grammar/intermediate/word-reach.md`, `src/grammar/word-reach.ts`, `docs/grammar/advanced/stacked-markers.md`, `src/grammar/numbers/roles.ts`. Settles D20, D22, D24, D25, its parts of D21 and D27.
5. **C5** (`style-editor` leaf, ~48k): Part 4 step 4 (more-turn-words lead) and step 6 (as-of). `docs/grammar/intermediate/more-turn-words.md`, `docs/grammar/advanced/as-of.md`, `src/grammar/relations/as-of.ts`, `src/grammar/speech/more-turns.ts`. Settles D23, D26, its part of D27.
6. **C6** (leaf, ~7k): Part 5. `docs/grammar/beginner/relations.md`, `docs/grammar/english.md`, `docs/grammar/advanced/hooked-joins.md`, and the row file of any quoted sentence. Settles D28, D29, D30, D31.
7. **C7** (owner): `docs/grammar/cheat-sheets/talking.md` line 232 (link text *only sounds unsure* → *only raises the voice*), `docs/grammar/cheat-sheets/numbers.md` lines 185 and 186 (*a cheer* → *a shout*, *a list point* → *a list label*); after the leaves merge, the generators (`cheat-sheet-blocks --write` regenerates `docs/grammar/cheat-sheets/word-reach.md`), the full verify and the build. Settles D3, D10, D21, D32, D33.

## Open files

none

## Facts

- Line numbers have moved since the story's *State* notes: tone-marks 312 and 413 (quotes `tone.ts` 251, 255); place-name-roots summary 23 and line 29; proper-names 327 (quote `endings.ts` 347); phonotactics summary 25, table rows 37 and 66 to 70, line 57; phonology summary 117, lines 119 and 123; polar-inventory 55; want-and-decide 225 (quote `intention/core.ts` 223); number-roles 44 and 45; terminology `### Join series` 625, `### Scale` 963, `### Vowel series` 1155; causation `#only-if` 152 (summary 153, command line 201); joins `#clause-joins` 861; already-still-yet 164 to 166; restrictors 98 (circular clause), summary 48, 168 and 385; stand-in-vowels summary 261 and the section near 389; contrary-to 108 (quote `contrary.ts` 38 and 149); verb-and-stance-joins 290 (quote `verbs.ts` 253); word-reach summary 36, line 193 (quote `word-reach.ts` 23); stacked-markers 56 (`pending` quote `numbers/roles.ts` 342); as-of `#as-of` 30, `#stance-as-of` 400; relations checkpoint line 8, `#exactly-like` 207; english.md 213; hooked-joins summary 153, line 181.
- `scripts/cheat-sheet-blocks.test.ts` does not exist; `profileRows` is at `scripts/cheat-sheet-blocks.ts` line 270.
- The leaf cap is 16.

## Decisions settled

- D1 needs no edit (autonomous, *pages and tools in line*): the sentence the item names is gone from the page and its quote with it.

## Decisions for the user

none
