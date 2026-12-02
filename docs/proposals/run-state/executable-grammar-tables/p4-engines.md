# P4: what the engine and block units reported

Input for the sitting after P4 (open decisions 2 to 4 of `executable-grammar-tables.md`). Each engine unit left every output as it was: on the merged wave, `npm run engine-diff -- --diff` gives 0 differences, `npm run sweep -- --diff` no change, and the full verify passes with 0 new errors. Commits `434202ee` (E1), `4c7e465c` (E2), `bd150b44` (E3), `9cb10df8` (B1).

## Counts for decision 4

| Engine | Worklist rules | Moved to rows | Kept as code or not moved | Lines deleted / added |
|---|---|---|---|---|
| Parser (E1) | 5 rejection rules | 3: `holderSeamW`, `hookDiscourseStack`, `sameRoleSides` in the discourse slot | `holderSeamSpeaker`, the holder's `pluralOnPos` exception (no field) | about 7 / 83 (`enforce-rows.ts`) plus its test |
| Scope and reader (E2) | 6 class keys, 2 token keys, the holder profile, 43 pair rows, 7 boundary cells | 3 class rows, 2 token keys, `xFamily:holder`, the holder profile (so all 43 holder pair rows derive from it) | `edge:hook`, `hookJob:discourse`; the 25 seam-word cases stay in the stance and notional profiles; 7 boundary cells (no field) | 16 / 35 plus about 140 new (`scope-rows.ts`, `read-rows.ts`) |
| Solver (E3) | main 37, 41, 42; holder rows (Holders 1 to 5, main 18, 45, Because 10, 14, MAY 15, 16) | hook sets for 37, 41, 42 from the `hook.*` rows' `solve`; the holder's view wrap and the MAY pair exception; `GENERIC`'s two view clashes as every-program rows wrapped by the holder family | the pair guards (`Translator.reading`) and `wrapOf`; the view `rebut` lines in `solve.ts`; no code reads `composesWith` or the `noRow` pair exceptions | 20 / 10 plus 108 new (`translate-rows.ts`) |

Composed wraps against the pair rows: the only pair probed through the rows, holder and MAY both ways, gave exactly today's rules (`{ holds(view(H,T)) }` with `holds(may(view(H,T)))` for MAY as the seam word; `holds(view(H,may(T)))` for the holder over MAY). Every other pair is still decided by the guards, so the wider question is untested.

Each loader fails at load when a row is missing or two rows disagree (E1 also on a field it cannot read), so a row cannot silently drop a rule.

## Named functions kept (decision 2)

- Parser: `isHolderSeamW` (`classify.ts`), registered under `holderSeamW` in `enforce-rows.ts`: it looks up the lexicon on each cut of the root.
- Solver: `holderOf` (the `H` placeholder), `zoneOf`, `excepted`, and `wrapOf` (finds the holder, a carried holder or NOTIONAL, and the channel's `via`).

## Fields the units needed (decision 2)

- **Parser:** the `hookDiscourseStack` row is `placement` with no placement template, so nothing in it says *discourse slot* (the call site names the row); the `sameRoleSides` row's partner `slot: {}` cannot say *a phrase of the same role*; no field for the holder stem's root (`holderSeamSpeaker`); no `WordRule` with a `RuleException` for the holder's plural.
- **Scope and reader:** boundary cells on the family row (`FamilyRow.boundaryColumn` names a column but holds no cells); a class-table anchor apart from the row's `cite` (the discourse-hook rows cite `discourse-hooks.md`, the class table `hooks.md#discourse-hooks`).
- **Solver:** a trace id on `SolverRule` (to build the `fired` / `used` twins from rows); an every-program row for the attack relation (the view `rebut` lines); a family row for `say` (`premises: bare`); a `PairException` side that names an *or* list; a way to map a frame to its `FrameRef`, so the pair guards can read `composesWith` and the `noRow` exceptions.
- **Blocks:** English for parser-set members (`HOLDER_HOST_KINDS` lists kinds, not the host forms `theyom`, `thebam`, `thomam`); more than one gloss per sense form; where a `g` / `h` detail attaches; a vocabulary for `preferSlot`; an `implied` value for the `yal` a hook implies; a row for the hook before a linker; a cue column for the vowel cues.

## Differences (decision 3)

New in P4, each left as the engine has it:

1. `sentence.hookUnit.Hook` has `reads.classKey: "hookJob:discourse"`, while `constructionKey` maps it to `unit:hook`.
2. The `hook.*` rows have `reads.classKey: "edge:hook"`, while `constructionKey("hook.*")` gives `wordFamily:hook`; the `edge:hook` rows also disagree with each other, which is why E2 did not move that class row.
3. `solver.md` row 16 still differs from the engine (`p3-rows.md` holder difference 5).
4. The `hookDiscourseStack` message is still stale (`p3-rows.md` discourse-hooks difference 7); E1 kept it byte-identical.

## Blocks (decision 4)

`npm run grammar-rows -- --render PAGE` (`src/grammar/render.ts`) writes the blocks to `tmp/logs/grammar-rows-render.md`; the three pages' blocks, each beside its summary, are in `b1-blocks.md`. 7 headings have a block (join-relations 1; discourse-hooks 3 plus one for `sameRoleSides` on `same-role-words.md#before-and-after`; holder 3 plus one for the notional pair on `notional.md#follow-up-endings-notional`). 68 facts in the summaries are not in a block (what stays hand-written); 37 facts in the blocks are not in a summary.

## Meta sentences made stale

- `interpreter.md:927`, old: *Each family that pairs has a profile in `src/parse/scope-profiles.ts`, and the [pair table](#pair-table) is derived from the profiles.* New: *Each family that pairs has a profile in `src/parse/scope-profiles.ts`, or, for a family with a row in `src/grammar/` (`holder`), its family row, joined in by `src/parse/scope-rows.ts`; the [pair table](#pair-table) is derived from the profiles.*
- None from E1, E3 or B1.

## Follow-ups the units named

- Make the solver's pair guards read the `noRow` pair exceptions and `composesWith` (needs a frame's `FrameRef`).
- Build the `fired` / `used` twins and the view attack lines from rows once their fields exist.
- `src/interpret/read.test.ts` is still 1512 lines, past the ceiling (no unit added to it).
