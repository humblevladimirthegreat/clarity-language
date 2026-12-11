# simplify-joins-endings-arity

**Status:** IN PROGRESS, 2026-12-11, phase 1 done (C1, and C2's joins.md part). *Decided by agent:* 6 (`zuem` named on set-joins, not in the Beginner box).

## Work map

| Item | Done item | Cluster | State |
|------|-----------|---------|-------|
| D1 | joins.md *Endings on a join* box (traits as glosses, worked cells, `zem` / `zuem` named) | C2 | holds on joins.md; `zuem` and the `zoem` worked cell go on set-joins / rank-joins in C2b (decision 6) |
| D2 | "unsure → `-m`" and "`-r` one vowel only" lines become links | C2b (rank-joins, set-joins, join-limits), C4 (universals-domains, verb-and-stance-joins) | open |
| D3 | `-n` stated once on `join-limits#allowed-joins-by-pos`; four pages keep a one-line gloss and a link | C2b (join-limits), C3 (the four pages) | open |
| D4 | arity rule on `joins#standalone-phrase`; cells from one source, per-page slices, whole grid on join-limits | C1, C2 done; C2b (set-joins, rank-joins, join-limits blocks) | partly |
| D5 | no join page restates the ending grades, `-n` or an arity table outside its slice | C2b, C3, C4 | joins.md holds |
| D6 | the generated grid equals today's cells | C1 | holds (cells copied from today's set-joins and rank-joins tables) |
| D7 | `npm run realizer-tables -- --write` run, realizer output for the join rows checked | C5 | open |
| D8 | `npm run verify -- --changed` passes | every cluster | holds through C2 |
| D9 | `npm run build` clean | C5 | open |

## Done items that hold

- D6: `src/grammar/joins/arity.ts` holds every cell of today's set-joins (16 one-item, 18 none) and rank-joins (11, 11) tables, word for word; `src/grammar/joins/arity.test.ts` checks series and uniqueness (phase 1).
- D1 on joins.md, D4's source and renderer, D5 on joins.md: phase 1, full verify 0 new.

## Closed files

- `src/grammar/joins/arity.ts`, `src/grammar/joins/arity.test.ts`
- `src/grammar/types.ts` (only the appended `ArityCell` type)
- `scripts/cheat-sheet-blocks.ts`, `scripts/lint-cheat-sheets.ts`
- `docs/grammar/beginner/joins.md`

## Clusters left

1. **C2b, set and rank slices, join-limits** (~25k): `intermediate/set-joins.md` (92-217), `intermediate/rank-joins.md` (39-300; unsure lines 69, 149, 204, 223), `advanced/join-limits.md` (34-105: `-n` statement, `-r` lines 52-57, 63, 90; 211-240: whole grid), and the cites quoting changed prose in `src/grammar/joins/structure.ts` (457-473) and `universals.ts` (277). Settles D2, D3 (join-limits), D4, D5 there.
2. **C3, `-n` glosses** (~35k): `beginner/clause-sequence.md` (23-114), `intermediate/list-verbs.md` (27-158), `intermediate/join-relations.md` (22-194), `advanced/named-phrases.md` (25-48), cites in `src/grammar/joins/list-verbs.ts`, `relations.ts`, `clauses.ts` (273-338), `universals.ts` (332). Run after C2b, which may edit `universals.ts`. Settles D3, D5 there.
3. **C4, links** (~21k): `intermediate/universals-domains.md` (181), `intermediate/verb-and-stance-joins.md` (137, 476-478), `cheat-sheets/consonants.md` (60-94: a link from the `zem` / `zuem` exception rows or the traits table to `/joins#join-endings`, kept small). Shares no file with C3, so the two can be leaves. Settles D2, D5 there.
4. **C5, close-out**: `npm run verify -- --changed` on the last cluster (D8), `npm run realizer-tables -- --write` and the join rows' realizer output (D7; `realizer-tables` scans only `src/realize/` and `src/parse/gloss-leaf*`, so expect no change), `npm run build` (D9), the full verify.

## Open files

None.

## Facts

- **Block syntax.** `<!-- generated: join-arity [series=a|e|…] [items=0|1] [stage=B] [layout=grid] -->`, a line `<!-- /generated -->`, then `npm run cheat-sheet-blocks -- --write`, committed alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)). One `items=` value renders `Ageben | Use | English` (the cell's use); none renders `Ageben | Items | English`; `layout=grid` renders `Ageben | One item | No items`, one row per join word, `—` for a missing cell and ` (idiom)` after the four idiom cells (`zan`, `zael`, `zaol`, `zun` with no items). A cell's SHARED reading follows as `; + SHARED …` except under `stage=B`. Forms render as `/z/` words (`` `zal` ``), not `…al`. Blocks for C2b: set-joins `series=a|e|ua|ue|ae|u items=1` and `items=0`; rank-joins `series=o|oe|ao|uo items=1` and `items=0`; join-limits `layout=grid`.
- **Cheat-sheet marker.** `<!-- cheat-sheet: ID -->` may sit right before a block's opening line; the lint reads the table after it.
- **The box.** `joins.md#join-endings` (link it as `/joins#join-endings`), a `::: tip Endings on a join` box: pinned `-l` exact and complete; open `-m` exactness or completeness dropped, *(and possibly more)*, the one to say when unsure (links `knowing.md#when-unsure`), worked cells `zom` and standalone `zam`; displaced `-r` one unnamed member, on a join with one vowel (`a`, `o`, `e`, `u`), `-rx` a group; designated `-n` the join as one fixed unit; exception: plain `zem` *optional*. joins.md's `-r` teaching line in #unspecified-member-r-phrase stays (a cite in `clauses.ts` quotes it).
- **joins.md#standalone-phrase** states the rule as two bullets: *One item:* the join sets that item against the unlisted rest by its vowel's job; *With none:* its vowel's job on an empty list. Its three-row table is gone; the Beginner cells render in #unspecified-member-r-phrase under the `joins-hooks` marker (`stage=B`).
- **Cites to keep or update with the prose** (row file: quote): `structure.ts` 457-473 quote rank-joins#rank-single-standalone and set-joins#set-joins-with-one-item-or-none sentences, among them "Open `-m` adds *as far as I know* in every group but `ue`, where `zuem` is *anything offered*.", "`zul` alone is *no*.", "Clause `/x/` joins have standalone and stand-in readings but no single-item one ([clause joins](/joins#clause-joins)).", "`zon` is *no favorite* as a fixed phrase, and `zor` is *whatever's most important*."; `universals.ts` 277 quotes join-limits#constraints "Some standalone joins are fixed phrases: `zael` *all set*, `zaol` *any order*, `zun` *No*, `zan` *null* …".
- **Prose judge.** After rewording a judged page run `npm run -s grammar-rows -- --prose <page>`; a new sentence with *only*, *no*, *every*, *always* or *never* needs a cite or rewording (joins.md's box was reworded to avoid them).
- **Grammar folder literals.** A file under `src/grammar/<family>/` may hold only type imports and `export const NAME = <literal> satisfies <Type>`; types go in `src/grammar/types.ts` (`grammar-literals` test).
- Epic decisions that bind: 2 (a) plain `zem` and standalone `zuem` stay the two named `-m` exceptions; 10 (a) this story runs as written.
- `-n` statement for join-limits (epic `simplify-joins.md#endings`): *`-n` turns the join into a fixed unit of its letter's kind*: a name for the package (`z d b`, `zan`), a verb that performs the operation (`v`, `van`), a relation word (`ɡ h`, `gan`); `x` + `-n` sequence on five vowels (`xan xen xun xaen xuon`) the one override; `th` takes none. The standalone `on` / `oen` are the designated twins of `zol` *no favorite* / `zoel` *a draw*.

## Decisions settled

1. **Where the cells live** (autonomous, code shape): `JOIN_ARITY` in `src/grammar/joins/arity.ts`, one literal per vowel × ending × item count, its type `ArityCell` in `src/grammar/types.ts`; not a field on `RegistryEntry`, which every family shares.
2. **The renderer** (autonomous, code shape): `scripts/cheat-sheet-blocks.ts` has a `join-arity` source and refreshes blocks on the stage pages too, so the build's existing check holds them; no parallel script.
3. **joins.md's slice** (autonomous, writing): the Beginner cells render where the `joins-hooks` table was, under its marker; #standalone-phrase states the rule in place of its three-row table.
4. **join-limits' near forms** (autonomous, writing): the four near-form rows stay as a hand table under the generated grid; they compare forms, not cells.
5. **Stance and clause standalone readings** (autonomous, writing): the `/th/` standalone table on verb-and-stance-joins and the `/x/` stand-in clauses are their letters' own readings, not the phrase grid, and stay.
6. **`zuem` out of the Beginner box** (review later, writing): standalone `zuem` is taught on set-joins (Intermediate), so naming it in joins.md's box would preview a later form ([teach now](../../meta/grammar-docs.md#teach-now-dont-preview-later)). The box names plain `zem`; set-joins names `zuem` as the box's second exception, with a link to `/joins#join-endings`, and rank-joins carries the `zoem` worked cell the same way.
7. **Idioms marked in the grid only** (autonomous, writing): ` (idiom)` shows in join-limits' grid, so the set and rank slices keep today's cells word for word.
8. **The cheat-sheet lint reads a table after a block's opener** (autonomous, code shape): it still requires every form of the marked table on the sheet; nothing is loosened.
