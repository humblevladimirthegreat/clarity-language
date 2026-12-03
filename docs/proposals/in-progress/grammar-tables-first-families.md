# Grammar tables: positions and the first families

**Status:** IN PROGRESS, 2026-12-03 (planned at the user's request). **P1 to P8 done 2026-12-03; the run stops here for the user's sitting** ([for the sitting](#for-the-sitting)); nothing else is planned. P1 the surveys, P2 the fields, P3 the parser's positions, P4 the hooks rows, P5 the hooks engines, P6 and P7 the joins rows (git log, and the run-state folder). **P8 done 2026-12-03** (E9, E10, T1, T1 finished by T1b; E11 not launched: no joins row written in P6 or P7 has a `solve` field, only the pilot's `relations.ts` rows, with `noRule`; full verify PASS, 0 new; engine-diff 0, sweep unchanged; round-trip held at 2324; `grammar-rows --check` 17 files, 342 rows, 0 findings). **Decided by agent:** 2026-12-03, `hook-jobs.ts` reads the hook positions from `at` and `atOnly` on `sentence.hookUnit.Hook` (HK1 writes them, E6 reads them), medium, not flagged, commit a4629881. **Blocking:** the holder-host guard, the status of a rule's rejection, and pairs named by a family row's `textCites` ([open decisions](#open-decisions)). **Decided by the user 2026-12-03, on the agent's recommendations** ([decided](#decided)): (1) the first families are the hooks and the joins; (2) a prose verdict lives in the row files; (4) the class keys renamed here; (5) `uor` keeps the engine's id, `stackedHookResume`. **Decision 3 settled by the orchestrator 2026-12-03 (autonomous, a code shape; medium): two lists,** `POSITIONS` for where a rule runs and `PREFER_SLOTS` unchanged. The pilot's record is `executable-grammar-tables.md`; what the rows are and how to change them is now [grammar-tables.md](../../meta/grammar-tables.md).

**Related:** `src/grammar/` (`types.ts`, `expand.ts`, `check.ts`, `render.ts`, `render-reserved.ts`, `index.ts`, the row files), `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-holder.ts`, `src/parse/scope-rows.ts`, `src/interpret/read-rows.ts`, `src/interpret/classes.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-pairs.ts`, `src/lint/grammar-absolutes.ts`, `src/lint/grammar-literals.ts`, `scripts/grammar-rows.ts`, `scripts/unassigned-rows.ts`, [unassigned-reserved.md](../../meta/unassigned-reserved.md), [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [realizer.md](../../meta/realizer.md), [drill-generation.md](../../meta/procedures/drill-generation.md); the hooks pages ([hooks.md](../../grammar/beginner/hooks.md), [extra-noun-hooks.md](../../grammar/beginner/extra-noun-hooks.md), [here-there.md](../../grammar/beginner/here-there.md), [in-clause-hooks.md](../../grammar/intermediate/in-clause-hooks.md), [ranges.md](../../grammar/intermediate/ranges.md), [abstract-landmarks.md](../../grammar/intermediate/abstract-landmarks.md), [discourse-hooks.md](../../grammar/intermediate/discourse-hooks.md), [hook-compounds.md](../../grammar/advanced/hook-compounds.md), [hooked-joins.md](../../grammar/advanced/hooked-joins.md)) and the joins pages ([joins.md](../../grammar/beginner/joins.md), [clause-sequence.md](../../grammar/beginner/clause-sequence.md), [list-structure.md](../../grammar/intermediate/list-structure.md), [rank-joins.md](../../grammar/intermediate/rank-joins.md), [set-joins.md](../../grammar/intermediate/set-joins.md), [universals-domains.md](../../grammar/intermediate/universals-domains.md), [verb-and-stance-joins.md](../../grammar/intermediate/verb-and-stance-joins.md), [list-verbs.md](../../grammar/intermediate/list-verbs.md), [join-relations.md](../../grammar/intermediate/join-relations.md), [join-limits.md](../../grammar/advanced/join-limits.md), [named-phrases.md](../../grammar/advanced/named-phrases.md)); the pilot's evidence under `docs/proposals/run-state/executable-grammar-tables/` (`p5-gate.md`, `p5b-rows.md`, `p3-rows.md`, `p4-engines.md`, `l1-prose.md`, `u1-unassigned.md`, `u2-unassigned.md`, the surveys `m1-parser.md` to `m5-numeric-prefixes.md`).

**Depends on:** none. The pilot finished 2026-12-03 and its code is on `main`.

**Order:** before `pilot-ruling-leftovers.md`, whose two hook rejections test the position field as row diffs, and before `grammar-tables-later-batches.md`, which is sized from this plan's three numbers. The whole order is in `TODO.md`.

**Design authority:** *none*. No form is newly accepted or rejected and no reading changes: every phase holds `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged (the key rename of [decision 4](#decided) aside, which changes no reading). No sentence on a grammar page is edited. Pages gain only generated row blocks, and `unassigned-reserved.md` gains generated entries in place of hand-written ones.

## For the sitting
<a id="for-the-sitting"></a>

- **The three numbers,** in `docs/proposals/run-state/grammar-tables-first-families/gate.md`: (1) 5 of the 8 rulings of `p5-gate.md` § 4 are a table diff alone; (2) the hooks 70 rows written, 84 expanded; the joins 129 written, 147 expanded; agent spend per launch; (3) 28 differences, page against engine (hooks 9 over 6 H3s, joins 19 over 12, holder 0), each kept as the engine has it, listed by H3 with the run-state file that reproduces it.
- **What the engines read from the rows now.** Parser: the hooks rows of P5, and four joins word rows (E9): `sequenceSeries` and `stanceJoinNamed` through a new `enforceWordRejects` (their slots name the words rejected), `joinPlural` and `retiredSomeone` through `enforceWordRow` with their predicates in `PREDICATES`; `slotMatches` reads a join's series as its `root`, and `parser.JOIN_SERIES` is in `SET_PARTS`. The other 16 joins rules stay in code, each reason in `e9.md`. Scope stage and reader (E10): 24 joins keys come from the rows (the `polarity` profile, so `PAIR_ROWS` too; 3 frame keys; 17 classes; 2 token keys); the rest stay by hand, each reason in `e10.md`. Solver: no joins row has a `solve` field.
- **Left for a later batch** (`grammar-tables-later-batches.md`):
  - Three joins rows give another result than the code, so a row change comes first: `stackedJoinResume` (its slots list `/th/`, but the code accepts `yel thaer zazozon vowurol.`, the row's own accept witness), `clauseSingleItem` (its slot is the join, while `at: afterListJoin` names what follows it), `unpickedJoin` (its partner slot's `endings: ["m"]` would raise `unpickedJoin` where the code raises `unpickedEnding`).
  - Fields E9 needed: a field saying which way a word row's slots read (the hooks rows name what the word may be, the joins rows the words they reject; the call site picks `enforceWordRow` or `enforceWordRejects` today; E9 recommends the field, medium); a predicate kind over a list or tree, for the 7 structural predicates kept (`enforceLeadingFence`, `enforceOnePerRole`, `enforceRespectively`, `enforceShared`, `enforceFenceTag`, `enforceBindings`, `doubledVerbSlot`), after which `afterListJoin` and `listFirst` get sites; a `count` and a reach dispatcher (`joinlessRun`, `verbSharedOwn`, `tagBoundExpired`, `tagBoundRebind`).
  - E10's keys whose row anchor differs from the hand entry's (`unit:gCoord`, `lexReading:join`, `slot:adj`, `joinSeries:oe`, `anaphor:tag`) move once one side changes: a row's first cite takes the hand anchor, or the classification table takes the row's. Keys with no family row: the 9 `joinSeries:*:standalone` stance keys (no `stance` row), `joinSeries:ua`, `:uo`, `:u:kind`, `slot:newMember` (no `binder` row).
  - From the hooks (P5): `rangeEndpointKind` (`enforceSpanEnds`): the row now has `skip: ["w"]` like `edgeWord` (orchestrator, P5), so the move is one `enforceSidesRow("rangeEndpointKind", …)` call at the span site plus deleting `enforceSpanEnds`, with engine-diff at 0; `stackedHookResume` (`enforceStackedHookR`): the code skips `/w/` only before the hook, and no field gives `skip` per side; `hookStandIn`: the `ul` + series-`a` exception has no field; `stackedPointBackBeforeVerb`: no `beforeVerb` site, no field for *the unit before is not a hook or linker*; `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinClause`: `seam: "x"` means a holder to the parser, but these rows use it for a hooked join on an `-l` hook (they need their own seam spelling, such as `"lx"`, or a slot `kind`), and their partner sites (`word`, `join`, `hUnit`) are not built; the token-level `HookHosting` retype: no field. `hookJob`'s first-match order stays a predicate. `STACKED_R_EXEMPT_VOWELS` stays in `series.ts`.
  - **Left for a later batch (numeric and class keys, not these families):** advice on the reservations `seamNxRx`, `oneVowelStem`, `nesting` and `joinAfterSeam` of `numeric-prefixes.ts` (the hand entries gave no replacement form); `word.xFamily.numeric` has row key `lexReading:number` while `constructionKey` gives `xFamily:numeric`. Both go to `grammar-tables-later-batches.md`. So do the three hooks class keys E7 kept for their anchors, and the hooks rules left in code (above), unless E9 meets them.
  - **Joins fields missing (M7a, M7b § *Fields missing*, and `jn1.md` to `jn4.md` § Fields):** no unit adds them; `jn5.md` and `jn6.md` § Fields add theirs (JN6: none; JN5: per-form short-reply drop for polarity, beside M7c's fields 1 and 3 to 8). Among them: per-member `reads` on a set row (a `{member}` form for `classKey`), a cite anchor per member, a slot for plural `-x`, a count of a list part's items, a position *between two clauses*.
- **Findings.** `scripts/build.mjs` runs the `grammar rows` job as `--check --render`, without `--prose`; only `npm run verify -- --changed` adds `--prose` (`scripts/lib/changed-scope.ts:56`), so the full build does not fail on a judged page's sentence with no verdict. Every judged page passes `--prose` today. Adding it to the build tightens a check and is left to the sitting. T1 restated on `interpreter.md` (the link values) that the point-back hook carries its vowels as `series`, its `ending` and its landmark job's `gloss`; that matches `read-context.ts` but was not probed.
- **Engine harness:** `npm run engine-diff -- --save` and `sweep -- --save` were taken at the start of P8; both diffs were 0 and unchanged after the merge.

## Open decisions
<a id="open-decisions"></a>

### Holder-host guard (blocking)

X1 (P3) skipped widening `holderHostForms` and `holderGrades` (`src/root-tails.ts:195`, `src/lexicon-place.ts:199`) to every `/th/` overlay form: the wider guard fails `src/root-tails.test.ts` (*clear of the holder check*) on 22 published roots that start with a non-host `/th/` overlay form: agora agoro agoru ahuma ahura ebela ebemo ememu enamo ezeme ezemo ezemu odema ogela ogele ogemu ogera ohele ohemu ovamu owema unomu. The collision exists today: `thogemuzozol` and `thagoruzozol` (unlisted compounds on `ogemu` and `agoru`) fail as `holderHost`. Blocking: (a) respells published roots (orthography, and outside this plan's scope of unchanged engine output); (b) changes what the parser accepts. No later phase builds on it.

- (a) Respell the 22 roots (`convert-word`, then `retie-docs`), then widen the guard.
- (b) `isNonHostSeam` skips a cut that is a published five-letter root; widen with an exemption for those roots.
- (c) Widen only to the overlay kinds with no published clash (notional, phasal, want, cause).

**Recommendation:** (medium) (a): it alone leaves no root whose compounds are rejected (X1's recommendation, unchanged by the orchestrator).

### Status of a rule's rejection (blocking)

The family items of the HK and JN units asked that every rejection id on a page be named by a row that gives it a status. Four rows that state a rule the page teaches have status `allowed` and a `rejection`, which `--statuses` counts as no status: `hookBeforeJoin` (`hooks/discourse.ts`, from the pilot), and `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinUnbound` (`hooks/joined.ts`, HK4). `sameRoleSides`, `holderTwice` and four others outside these families are the same. P6 added ten joins rows of the same kind: `leftFence`, `joinlessRun` (`joins/lists.ts`), `joinDetail`, `unpickedJoin`, `respectivePartner` (`joins/structure.ts`), `pluralKindAfterUniversal`, `tagConstantBound`, `tagNegatedEvery`, `tagBoundExpired`, `tagBoundRebind` (`joins/universals.ts`). Blocking: (a) puts new closed spellings in `unassigned-reserved.md`; (b) loosens a check.

- (a) `closed` with a `design-decisions.md` anchor (`#hooked-joins` for the three hooked-join ids; none exists for `hookBeforeJoin`, which `pilot-ruling-leftovers.md` changes anyway).
- (b) `--statuses` counts a cited `allowed` row that enforces a rejection as ruled: the rejection is the rule, not an unassigned spelling.
- (c) Leave them listed.

**Recommendation:** (medium) (b): these rejections are taught rules, not spellings waiting for a reading, so an entry in `unassigned-reserved.md` would mislead (HK1 recommended (b); HK4 recommended (a) for its three).

### Pairs named by a family row's `textCites` (blocking)

`npm run grammar-rows -- --page` counts a pair id as named only by a pair exception or a pair row, not by a family row's `textCites`, so the 12 `polarity×…` pairs of verb-and-stance-joins.md stay unnamed though the `polarity` family row (`joins/verbs.ts`) states each through its `textCites`; P6's `binder×binder` (text order with itself) is the same (`jn2.md` § Fields). Blocking: (a) changes what the coverage check counts (a weaker check, if it counts too much); (b) states a reading the solver does not apply.

- (a) `namedIds` (`src/grammar/check.ts`) counts `textCites`: each `with` family, and every family outside `except`.
- (b) A `composesWith` line or a pair exception per pair.
- (c) Leave the 13 pairs unnamed.

**Recommendation:** (medium) (a): the `textCites` already are the rule the scope stage applies; (b) misstates the solver, since `composesWith` claims a wrap and a pair exception a `pairRule` result that neither happens (JN5).

### Decided
<a id="decided"></a>

Decided by the user 2026-12-03, on the agent's recommendations, kept here because later units cite them; 2, 4 and 5 are carried out (P3, P4), 1 runs through P8. The numbers are the ones the units cite.

1. **Which families first: the hooks and the joins,** the families the pilot started. Their sets already live in inventories, 54 of their 248 ids already have rows, and they are where position rules are densest, so they test the new field hardest. Not chosen: adding the knowing frames (mostly pair rows, which the pilot already measured); the Beginner pages in reading order.
2. **Where a verdict lives: in the row files** ([verdicts](../../meta/grammar-tables.md#verdicts)). *Backed* is a row's cite, and each family file lists its noise and pending quotes. A verdict then breaks with the same cite check when its sentence is reworded, pages stay free of markers, and no new data format appears. Not chosen: a new file in `data/`; a marker in the page.
4. **The class keys: renamed here** (K1), as a rename that lands alone with its `sweep` diff, so later families start from the right keys. Where the rows and `constructionKey` disagree, the pilot's decision 3 says the rows win; the rename changes no reading. Not chosen: in `pilot-ruling-leftovers.md`.
5. **`uor`: the row and the unassigned entry take the engine's id,** `stackedHookResume` (HK1). The engine's message names what `uor` is and what it lacks (*stacked range hook -r … needs same-role words on both sides*). Not chosen: the engine raising the page's `hookDiscourseStack`, which changes a rejection id, an engine output this plan leaves alone.

## Background

### Problem

The pilot put four page families into rows (168 rows in 8 files) that the parser, the scope stage, the reader and the solver read. It answered its questions: composition holds, most rules fit a row, and the rows can state rules inside a word. One answer was *partly*: only two of eight rulings landed as a table diff alone.

- **No field says where a slot rule runs.** The left edge, after a join, after a linker and the end of a clause are each written as engine code, and nothing reads across a clause. So the same rule is enforced at one position and missed at the next: a `-r` hook with a noun is rejected at the front and accepted after a join.
- **The prose check cannot gate.** Of 42 absolutes on four pages, 25 were noise and 8 were real (2 disagreements, 6 missing rows).
- **Generated unassigned entries lose the advice** the hand entries gave (*Resume the person instead*).
- **The cost of a family is unknown.** The pilot's pages were chosen to stress the fields, not to be typical, so the rest of the migration cannot be sized.

### Goals

- A closed list of positions, taken from the code, and a field that says where a slot rule runs and whether it reads across a clause.
- The pilot rows refit to that field, with the engine lines they replace deleted, and a count of how many of the six rulings that needed engine code are now rows alone.
- The hooks and the joins in rows, in family files: every construction id, rejection id, classification row and pair row anchored on their 20 pages named by a row (248 ids, 194 with no row on 2026-12-03), their unassigned entries as reservation rows, and the four engines reading them.
- A prose check that can gate: each absolute on a migrated page judged once, and the build failing on an absolute with no verdict.
- Three numbers for the sitting that ends the plan: the share of the eight rulings that are now a table diff, the rows and agent time per family, and the differences per teaching H3.

### Non-goals

- Any change to what a sentence parses as or answers. Those are `pilot-ruling-leftovers.md` and `numeric-prefix-bodies.md`. A difference between a page and an engine is logged for the sitting and never acted on, the two position bugs included ([positions](../../meta/grammar-tables.md#positions)).
- The other families (`grammar-tables-later-batches.md`), the realizer reading the rows (`grammar-tables-realizer.md`) and the word grammar (`word-grammar-from-rows.md`).
- Moving the classification table and the translation table out of `interpreter.md` and `solver.md`. That waits for the later batches.
- Editing teaching prose. A page sentence the engine disagrees with gets a *pending* verdict, not a rewrite.
