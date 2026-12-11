# simplify-joins-endings-arity

**Status:** IN PROGRESS, 2026-12-11, phase 1 preflight. *Decided by agent:* none.

## Work map

| Item | Done item | Cluster | State |
|------|-----------|---------|-------|
| D1 | joins.md *Endings on a join* box (traits as glosses, worked cells, `zem` / `zuem` named) | C2 | open |
| D2 | "unsure → `-m`" and "`-r` one vowel only" lines become links | C2 (joins, rank-joins, set-joins, join-limits), C4 (universals-domains, verb-and-stance-joins) | open |
| D3 | `-n` stated once on `join-limits#allowed-joins-by-pos`; four pages keep a one-line gloss and a link | C2 (join-limits), C3 (the four pages) | open |
| D4 | arity rule on `joins#standalone-phrase`; cells from one source, per-page slices, whole grid on join-limits | C1 (source, renderer), C2 (pages) | open |
| D5 | no join page restates the ending grades, `-n` or an arity table outside its slice | C2, C3, C4 | open |
| D6 | the generated grid equals today's cells | C1, C2 | open |
| D7 | `npm run realizer-tables -- --write` run, realizer output for the join rows checked | C5 | open |
| D8 | `npm run verify -- --changed` passes | every cluster | open |
| D9 | `npm run build` clean | C5 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, arity source and renderer** (~18k): new `src/grammar/joins/arity.ts` (the cells), `scripts/cheat-sheet-blocks.ts` (a `join-arity` source, and the refresh extended from `cheat-sheets/` to the stage pages), its test. Settles D4's source, D6.
2. **C2, arity and endings pages** (~32k): `docs/grammar/beginner/joins.md` (#standalone-phrase 355-434, #unspecified-member-r-phrase 681-835: the endings box, the rule, the beginner slice in place of the `joins-hooks` table), `intermediate/set-joins.md` (92-217), `intermediate/rank-joins.md` (39-300; unsure lines 69, 149, 204, 223), `advanced/join-limits.md` (34-105 `-n` statement and `-r` lines 52-63, 90; 211-240 whole grid), and the cites that quote changed prose in `src/grammar/joins/structure.ts` (457-473), `lists.ts` (67), `clauses.ts` (318-321). Settles D1, D2 and D5 on those pages, D3 on join-limits, D4.
3. **C3, `-n` glosses** (~35k): `beginner/clause-sequence.md` (23-114), `intermediate/list-verbs.md` (27-158), `intermediate/join-relations.md` (22-194), `advanced/named-phrases.md` (25-48), with cites in `src/grammar/joins/list-verbs.ts`, `relations.ts`, `clauses.ts` (273-338), `universals.ts` (332). Settles D3, D5 there.
4. **C4, links** (~21k): `intermediate/universals-domains.md` (181), `intermediate/verb-and-stance-joins.md` (137, 476-478), `cheat-sheets/consonants.md` (44-94, a link to the joins box). Settles D2, D5 there.
5. **C5, close-out**: `npm run realizer-tables -- --write` and the join rows' realizer output (D7), `npm run build` (D9), the full verify.

## Open files

None yet.

## Facts

- Dependencies landed: `ending-grades-principle.md` (the four traits and the exception list are on `docs/grammar/cheat-sheets/consonants.md#ending-traits` / `#ending-exceptions` and in `beginner/word-endings.md`) and `simplify-joins-one-join.md`.
- Epic decisions that bind this story: 2 (a) plain `zem` *optional* and standalone `zuem` *anything offered* stay the two named `-m` exceptions; 10 (a) stories 1 and 2 run as written.
- Today's arity tables: joins.md#unspecified-member-r-phrase (beginner cells, marked `<!-- cheat-sheet: joins-hooks -->`), set-joins#set-joins-with-one-item-or-none (16 single-item and 18 standalone rows), rank-joins#rank-single-standalone (11 and 11), join-limits#rare-arities-and-edge-readings (four arity rows and four near-form rows). joins#standalone-phrase holds a three-row List / Single-item / Standalone table.
- `realizer-tables` scans only `src/realize/*.ts` and `src/parse/gloss-leaf*.ts`; a new file in `src/grammar/joins/` is not picked up by it. `src/grammar/index.ts` imports each join file by name, and no test scans the folder.
- The morph gloss labels for standalone joins are `JOIN_JOB_STANDALONE` in `src/parse/morph-gloss-tables.ts`; they are glosses, not the grid, and stay.

## Decisions settled

1. **Where the cells live** (autonomous, code shape): a table `JOIN_ARITY` in a new `src/grammar/joins/arity.ts`, one cell per vowel × ending × item count, beside the rows, not a field on `RegistryEntry` (shared by every family). The story allows a field or a table.
2. **The renderer** (autonomous, code shape): `scripts/cheat-sheet-blocks.ts` gains a `join-arity` source and refreshes `<!-- generated: … -->` blocks on the stage pages too, so the build's existing check holds them; no parallel script.
3. **joins.md's slice** (autonomous, writing): the beginner cells render where today's `joins-hooks` table is, under the same marker; #standalone-phrase states the rule in place of its three-row table.
4. **join-limits' near forms** (autonomous, writing): the four near-form rows stay as a hand table under the generated whole grid; they compare forms, not cells.
5. **Stance and clause standalone readings** (autonomous, writing): the `/th/` standalone table on verb-and-stance-joins and the `/x/` stand-in clauses are their letters' own readings, not the phrase grid, and stay where they are.
