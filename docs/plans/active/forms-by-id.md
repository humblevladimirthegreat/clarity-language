# forms-by-id: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C1); phase 2 starts at C2.

Story `forms-by-id.md`; design `forms-from-rows.md#by-id` and `forms-from-rows.md#injectable`. Stories `rulings-realizer-doc-residue` and `engine-follow-ups-2026-12-16` have landed (both in `docs/backlog/done/`), so the premise holds.

## Work map

| Item | Done item (short) | Cluster | State |
|------|-------------------|---------|-------|
| D1 | one lookups module (form of a job, job of a form, members by job), throws on a miss, no Node API | C1 | holds |
| D2 | no engine file compares a word part with a closed spelling or lists closed spellings | C3, C5, C6, C7 | open |
| D3 | the build fails a spelling-set literal in engine code without `// form: <reason>` | C2 (script), C10 (in the build) | open |
| D4 | the lint's shortest checked length set from a measured false-match count, both in the handoff | C2 | open |
| D5 | parser, reader, solver and realizer run on a given inventory, the default when none | C1 (tables carry it), C3, C4, C5, C6 | open |
| D6 | no module computes a value from the default inventory at import | C4 | open |
| D7 | a test runs two inventories in one process, in turn and interleaved, the solver's calls included | C8 | open |
| D8 | `npm run forms -- --drill` reports every set of the two data files as row-driven | C3, C5, C6, C9 | open |
| D9 | `grammar-tables.md` states the by-id rule and the lint; `doc-style.md#what-the-build-checks` names the lint | C10 | open |
| D10 | `npm run engine-diff -- --diff` gives zero differences | C10 (checked after every cluster) | open |
| D11 | `npm run verify -- --changed` passes | C10 | open |

**Measured at preflight (2026-12-17, this branch):**

- String literals in engine code (`src/parse`, `src/interpret`, `src/realize`, `src/round-trip`, tests and generated files left out, comment lines skipped) that equal a member of a data-file set (`closed.*`, `overlay.*`): 73 in 23 files (by set: `closed.discourseHook` 36, `closed.turn` 21, `closed.stance` 4, `overlay.joinRelation` 4, `overlay.listVerb` 4, `closed.polar` 3, `closed.linker` 2, `closed.pronoun` 2, `closed.pointBackHook` 1). The story's 151 was counted another way; the drill, not the count, says when a set is done.
- Literals equal to a member of any spelling set (data-file sets plus every form table of `FORM_TABLES`, `src/forms/tables.ts`), by the member's length in characters: length ≥1 2,156 in 145 files; ≥2 419 in 68; ≥3 72 in 23; ≥4 4 in 2. Two-character matches by value: `th` 105, `ua` 38, `oe` 21, `ae` 20, `uo` 17, `ue` 17, `ln` 16, `ao` 15, `ru` 12, `rl` 11, `ra` 11, `or` 11, then 2 to 8 each. Some are false matches already seen: `"or"` as a solver clause job (`src/interpret/translate-links.ts:257`) and a CST rule name (`src/parse/sentence-grammar.ts:219`), `"on"` / `"an"` as English (`src/interpret/translate-helpers.ts:15`, `src/parse/resolve.ts:1449`). The scan script is `tmp/scratch/literal-scan.ts` (`npx --no-install tsx tmp/scratch/literal-scan.ts spell MINLEN`, `LINES=1` for each site); C2 turns it into the lint.
- Drill baseline (`src/forms/drill-baseline.json`): row-driven `overlay.attempt`, `overlay.decision`, `overlay.locative`, `overlay.mention`, `overlay.mirative`, `overlay.ofRelation`; no-trade (one member, or none a word spells) `overlay.ability`, `overlay.cause`, `overlay.exchange`, `overlay.formerClimate`, `overlay.identity`, `overlay.pairing`, `overlay.proxy`, `overlay.residue`, `overlay.sake`, `overlay.stimulus`, `overlay.unpicked`; differs (texts differing / using the set) `closed.discourseHook` 347/384, `closed.linker` 45/62, `closed.polar` 127/143, `closed.pronoun` 339/354, `closed.stance` 53/57, `closed.turn` 396/430, `overlay.clauseHinge` 138/421, `overlay.evidential` 32/369, `overlay.joinRelation` 70/80, `overlay.likeness` 18/84, `overlay.listVerb` 23/24, `overlay.may` 10/111, `overlay.notional` 1/34, `overlay.phasal` 3/65, `overlay.plan` 19/86, `overlay.want` 5/29. `closed.pointBackHook` is not in the baseline's list of differing sets; check it on the first drill run.

## Done items that hold

- D1: `src/forms/inventory.ts` (phase 1, C1), tested by `src/forms/inventory.test.ts`.

## Closed files

- `src/forms/inventory.ts`
- `src/forms/inventory.test.ts`

## Clusters left

In order. Sizes from `npm run -s outline -- --cluster`.

1. **C2, the lint as a script, and its length** (D4, D3 script; not yet in the build). New `scripts/lint-form-literals.ts` (+ test) from `tmp/scratch/literal-scan.ts`, on the TypeScript AST (string and literal-type nodes), skipping inventories (`src/grammar/forms/`, the data files), generated files and tests, honouring `// form: <reason>` on the line. Measure the false matches per length and settle the length (decision below).
2. **C3, parser literals of the data-file sets** (D2, D5, D8 for `closed.*`). `src/parse/classify.ts:60-90` (the discourse hook table), `src/parse/discourse-slots.ts:74-76,190,271`, `src/parse/sentence-build.ts:298,952,969,990`, `src/parse/enforce-structure.ts:296,1015`, `src/parse/construction-trace.ts:543`, `src/parse/scope.ts:597`, `src/parse/types.ts:269`, `src/parse/hook-jobs.ts:177`, `src/parse/verb-items.ts:24`, `src/parse/sentence-grammar.ts:219` (a false match), `src/parse/morph-gloss-tables.ts:192`, `src/parse/resolve.ts:1449` (a false match). Also the closed roots the parser reads for closed words (`src/closed-roots.ts` `CLOSED`, e.g. pronoun and linker roots), wherever the drill shows them. Rerun `npm run forms -- --drill closed.discourseHook closed.linker closed.polar closed.pronoun closed.stance closed.turn closed.pointBackHook` after.
3. **C4, values computed at import** (D6, D5; ~144k read: split by family, series sets first). Each export built by `formsOf(...)` at module level becomes a per-inventory accessor (memoized per inventory, never at import), and its uses (about 500 in all) read it from the inventory they are given: `src/parse/series.ts:47-82`, `src/parse/construction-sets.ts:40-85`, `src/parse/morph-gloss-tables.ts:90,163,213,216`, `src/parse/hook-jobs.ts:65`, `src/parse/hook-compounds.ts:17`, `src/parse/gloss-numbers.ts:8`, `src/parse/gloss-inverse.ts:31`, `src/parse/linkers.ts:45`, `src/parse/enforce-structure.ts:199-203,788`, `src/parse/slot-match.ts:80`. Also `SAKE_ROOTS`, a module-level set that `finishTables` (`src/parse/classify.ts`) clears and refills on every tables build and `src/parse/index.ts` reads: a value swapped in a module-level variable, which leaks between two inventories; read `tables.sakeRoots` instead. `scripts/grammar-sets.ts` reads the `parser.*` exports to write `src/grammar/sets.generated.ts`; it must still write the same file. Uses by name, most first: `HOOK_EXTRA_NOUN` 103 in 14 files, `STAND_IN_CONSTRUCTIONS` 24, `ENDINGS` 24, `EXTRA_NOUN_HOOKS` 21, `RANK_SERIES` 19, `TIME_JOINS` 16, `KIND_SERIES` 15, `DIRECTIVE_ACTS` 15, the rest 7 to 14 each.
4. **C5, reader and solver literals** (D2, D5, D8). `src/interpret/actions.ts:115,209`, `in-force.ts:50,79`, `kinds.ts:77,89`, `predicate-fns.ts:71`, `read-reply.ts:551`, `read-terms.ts:337`, `self-answer.ts:60`, `standing.ts:138-141`, `translate-helpers.ts:15` (a false match), `translate-links.ts:257-616` (`"or"` there is a clause job, a false match). Rerun the drill for `closed.*` and the overlay sets that differ.
5. **C6, realizer literals** (D2, D5, D8). `src/realize/lists.ts:67,150` and whatever the drill names under `src/realize/` and `src/round-trip/`.
6. **C7, the other spelling-set literals at the lint's length** (D2): the sites `scripts/lint-form-literals.ts` lists once C3 to C6 are done, each a job, or `// form: <reason>` where a line must spell it (an IPA table, a message quoting a form).
7. **C8, the two-inventory test** (D7). New `src/forms/inventory-isolation.test.ts`: the default and a traded inventory, run one after the other and interleaved (parse, read, realize and `runProbeCase` with its awaits interleaved), each equal to its run alone.
8. **C9, the drill's verdict** (D8). Full `npm run forms -- --drill`; every data-file set row-driven (or no-trade, decision 1 below); `--save` the new `src/forms/drill-baseline.json`.
9. **C10, the lint in the build and the docs** (D3, D9, D10, D11). The lint in the build (`package.json` build chain, as `lint:fallbacks` is); `docs/meta/grammar-tables.md` gains the by-id rule and the lint; `docs/meta/doc-style.md#what-the-build-checks` names it; `npm run engine-diff -- --diff`; full verify.

## Open files

none.

## Facts

- **C1's exports** (`src/forms/inventory.ts`, no Node API): `type SetForms = Readonly<Record<job, form>>`; `type FormInventory = { name: string; sets: Readonly<Record<set, SetForms>> }`, holding every `closed.*` and `overlay.*` set (`DATA_FORMS`) and every form table by its name (`parser.*`, `form.*`, references resolved); `defaultFormInventory()` (built on first call, then kept); `membersByJob(inv, set)`; `formOfJob(inv, set, job)`; `formsOfJobs(inv, set, jobs)`; `jobOfForm(inv, set, form)` (throws on a non-member); `jobOfFormIn(inv, set, form)` (undefined on a non-member, throws on an unknown set); `perInventory(build)` (a derived value memoized per inventory in a `WeakMap`: what a module-level constant becomes); `movedFormInventory(inv, set, moves: Map<oldForm, newForm>, name)`. Every one throws on an unknown set.
- **The tables carry it.** `ClassifyTables.inventory: FormInventory` (`src/parse/classify.ts`); `createClassifyTables(published, overlay, compound, inventory = defaultFormInventory())` and `createClassifyTablesFromRows(…, inventory = defaultFormInventory())`. Engine code reads `tables.inventory`, never `defaultFormInventory()`.
- **The drill** (`src/forms/drill.ts` `tradedTables`) now runs a traded set's respelled texts under tables whose inventory has the set traded (`movedFormInventory`), for every set the inventory holds; an overlay set also trades its overlay rows, as before. So each engine cluster's fix shows in the drill at once. `npm run forms -- --drill SET…` on four sets takes about 15 s. After C1 (nothing in the engines reads the inventory yet): `closed.turn` 414 of 451 differ, `closed.pronoun` 373 of 392 (made of senses 8/8), `closed.pointBackHook` 25 of 31, `overlay.attempt` row-driven.
- `npm run engine-diff -- --diff` gave 0 differences at the end of phase 1.

- Every engine already takes a `ClassifyTables` (`src/parse/classify.ts:99`): `parseWithTables(text, tables)` (`src/parse/parse-core.ts`), `readText(text, tables)`, `project(readTurn(text, tables), tables)` with `realizeViews(…, tables, …)`, and `runProbeCase(probe, tables, {})` for the solver (as `src/forms/drill.ts:73-113` calls them). The given inventory rides on the tables, as the story says.
- `src/forms/tables.ts` already has `formOf(ref, data?, seen?, tables?)` (a `"<set>.<job>"` reference), `memberForm`, `formsOf`, `formsByJob`, `DataForms` (set → job → spelling) and `FORM_TABLES`; `DATA_FORMS` is `src/grammar/data-forms.generated.ts`. `src/forms/map.ts` has `SpellingInventory = { sets: Record<set, Record<job, spelling>>; overlays: OverlayRow[] }` (Node only: it reads revisions). `src/forms/respell.ts` exports `Inventory`, a respelling map (old → new by slot), not a spelling inventory; do not reuse the name.
- `membersOf(set)` (`src/grammar/sets.generated.ts`) throws on an unknown set name.
- Closed words are built from published roots: pronouns are a root plus `-n` (`uwen` on root `uwe`), linkers `x` + root + ending; `src/closed-roots.ts` names those roots by emoji (`CLOSED.microphone.root`) and is resynced by `retie-docs`.
- `src/parse/word.peggy:180-183` holds its own `EXTRA_NOUN_HOOKS` list, which lacks `ur` and `ar`/`er`/`or` (the drill holds back `ar`, `er`, `or`). Generating it is story `forms-word-grammar`'s; if the `closed.discourseHook` drill cannot be row-driven without it, that is a stop-and-alert finding.
- The baseline was saved with `--harness` at the start of phase 1, so `npm run engine-diff -- --diff` has its start record.

## Decisions settled

1. **A set with no trade.** The Done item says the drill reports every data-file set as row-driven, but 11 overlay sets have one member (or none a word spells), which the drill reports `no-trade`: no trade among their own members exists, and the epic's drill gives no member a new spelling. Class: blocking (Scope, the stricter class since the item's wording is at stake), recommendation (a) accepted at high confidence, flagged. (a) A `no-trade` set meets the item: the drill has nothing to measure on it, and the lint keeps its spellings (four letters and more) out of engine code. (b) The drill gains cross-set trades for lone members, which `forms-from-rows.md#drill` rules out (*trades only among members that differ in the one job*). Ledger line `forms-by-id-1`.
