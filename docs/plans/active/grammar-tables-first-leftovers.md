# Grammar tables: what the first families left

**Status:** IN PROGRESS, 2026-12-04; P1 done 2026-12-04 (F1, R1, R2, E1 merged; verify PASS, 0 new; `engine-diff` 0, `sweep` unchanged); next P2. Settled in P1, autonomous with no ledger line: Open decision 1 (a), the field is `slotsList: "allowed" | "rejected"`, required; 4 (a); 9 (a) for R1's and R2's keys. Drift from `main`: `scripts/optimization-ledger.test.ts` (*passes --check on the live empty ledger*) failed before P1 and still does; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`).
**Proposal:** `grammar-tables-later-batches.md`, the part *what the first families left* (its list *Left by the first families* under Design): the three joins rows that give another result than the code, the hooks rules left in code, the keys whose row anchor differs from the hand entry's and the keys with no family row (the `binder` family row), the advice for the numeric reservations, and the field of decision 4 (which way a word row's slots read). The list's *Fields the joins engines need* and *Unprobed* are not in this part; they stay in the proposal for the batch whose family needs them ([batch phases](../../meta/grammar-tables.md#batch-phases), *Fields*).
**Related:** [grammar tables](../../meta/grammar-tables.md), [`types.ts`](../../../src/grammar/types.ts), [`check.ts`](../../../src/grammar/check.ts), [`enforce-rows.ts`](../../../src/parse/enforce-rows.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`enforce.ts`](../../../src/parse/enforce.ts), [`mark-context.ts`](../../../src/parse/mark-context.ts), [`scope.ts`](../../../src/parse/scope.ts), [`scope-profiles.ts`](../../../src/parse/scope-profiles.ts), [`classes.ts`](../../../src/interpret/classes.ts), [interpreter.md](../../meta/interpreter.md#classification-table).
**Depends on:** none. **Order:** the first ticket of the queue `grammar-tables.json`; the batches after it use the fields it adds.
**Decisions:** *audited*

## Implementation plan

A [migration batch](../../meta/grammar-tables.md#batch-template) with no survey phase: the ticket names its rules, and the findings below were measured when this plan was written. Five phases; each adds rows or fields first and moves an engine onto them in a later phase, so a field, the row that uses it and the engine that reads it never share a phase. Nothing changes what the parser, the reader or the solver give: every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged. No sentence on a grammar page is edited; pages and `unassigned-reserved.md` change only through the generated blocks.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Each unit writes what later phases need to `docs/plans/run-state/grammar-tables-first-leftovers/<unit-id>.md`: what it changed, each difference between a page and an engine (with its reproduction line and what printed), and under **Fields** each rule it left in code and the field it would need. Later units are briefed from their item text, these files and the conductor's notes, never from another unit's report or diff. Before a unit launches, the conductor writes its notes (`--notes`) with probe output for each engine site its rows must match (the parser output of the rows' witnesses and of the code's own cases), so no row unit surveys engine code first (the fix the retro of `grammar-tables-knowing-frames.md` named).

### Findings

Measured 2026-12-04 on this worktree.

| Rule or key | Code today | Row today | What is off |
|---|---|---|---|
| `stackedJoinResume` | `enforceStackedJoinR` (`enforce-word.ts`, letters of `STACKED_JOIN_R_POS`); `/th/` outside a question in `pushGap` (`resolve.ts`) | `joins/verbs.ts`, six slots on `z d b v x g h th` | the slots pick `thaer`, which the row's own accept witness `yel thaer zazozon vowurol.` needs |
| `clauseSingleItem` | `enforce-structure.ts`, the `clauseCoord` case, raised on the join word | `joins/clauses.ts`, slot on the `/x/` join, `at: ["afterListJoin"]` | `afterListJoin` is what follows the join, not the join |
| `stackedHookResume` | `enforceStackedHookR` (`enforce-word.ts`, called from the token walk in `enforce.ts`) | `hooks/in-clause.ts`, `skip: ["w"]` on both sides | the code passes over `/w/` before the hook only |
| `hookStandIn` | `enforceHookStandIn` (`enforce-structure.ts`) | `hooks/core.ts`, `predicate: "enforceHookStandIn"`, `scope: "unitList"` | no field for the `ul` + series-`a` exception |
| `stackedPointBackBeforeVerb` | `stackedPointBackBeforeVerb` (`enforce-structure.ts`) | `hooks/in-clause.ts`, `at: ["beforeVerb"]` | `beforeVerb` is not in `SITED_POSITIONS`; no field for *the unit before is not a hook or a linker*; `placedRow` refuses `atOnly` |
| `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinClause` | `enforceHookedJoinLandmark` (`enforce-structure.ts`: the `word`, `join` and `hUnit` sites), and `enforceLocks` (`enforce-word.ts`) for `hookedJoinClause` | `hooks/joined.ts`, slots `seam: "x"` and `"mx"` | `slotMatches` reads `seam: "x"` as the holder seam, so the `-l` slot never picks a hooked join |
| `HookHosting` retype | `hostsAhead` in `mark-context.ts` (a `/b/` token next, or after `uom` a stance word) | none (a comment on `token.hook`, `hooks/core.ts`) | no row |
| `anaphor:tag` | `tag-pronouns.md#naming-with-a-tag` | `joins/universals.ts` `resolve.tag.each`: `universals-domains.md#bound-tags` | anchors differ |
| `anaphor:landmark` | `hooked-joins.md#hooked-joins` | `hooks/joined.ts` `resolve.landmark.bound`: `hooked-joins.md#hooked-joins-point-back` | anchors differ |
| `joinSeries:ua`, `:uo`, `:u:kind`, `slot:newMember`, pair `binder×binder` | `scope.ts` `FRAME_KEYS` (lines 108 to 111) and the `binder` profile in `scope-profiles.ts` by hand | no `binder` family row | `npm run grammar-rows -- --page joins.md` → `named by no row: pair binder×binder` |
| `numeric.seamNxRx`, `numeric.oneVowelStem`, `numeric.nesting`, `numeric.joinAfterSeam` | no word (`noWord`) | `numeric-prefixes.ts` | no `advice` |

### Phases

- **P2 The partner and seam fields, the joins rows, the binder row, the advice.** Units: F2, R3, R4, R5. F2 edits the field files only; R3 `joins/verbs.ts` and `joins/clauses.ts`; R4 `joins/universals.ts`; R5 `numeric-prefixes.ts` and `hooks/joined.ts`. None reads another's output; R3 uses F1's field `slotsList` (merged in P1; `stackedJoinResume` reads `"rejected"`). Cut: the rows of P3 need F2's fields, and E3 needs every anchor change of P1 and P2.
- **P3 The position field, the tables from rows, the hooks rows.** Units: F3, E3, R6, R7. F3 edits the field files; E3 `classes.ts`, `scope.ts`, `scope-profiles.ts` and their tests; R6 `hooks/core.ts`; R7 `hooks/in-clause.ts` and `hooks/joined.ts`. R6 and R7 use F2's fields, merged in P2; none needs another unit of this phase. Cut: P4's engines read R6's and R7's rows, and R8 needs F3.
- **P4 The word and structure sites.** Units: R8, E4, E5, E6. R8 edits `hooks/in-clause.ts`; E4 `enforce-word.ts`, `series.ts`, `enforce.ts`; E5 `enforce-structure.ts`; E6 `mark-context.ts` and `enforce-rows.ts`. E4 and E5 both read `hookedJoinClause` (changed in P3) at different sites and edit different files. When R6's run-state file says the `HookHosting` retype stayed code, E6 is left out. Cut: E7 and E8 need R8's row and edit E4's and E5's files.
- **P5 The token walk and `beforeVerb`, and the end.** Units: E7, E8. E7 edits `enforce.ts` and `enforce-word.ts`; E8 `enforce-rows.ts` and `enforce-structure.ts`. Then the conductor's end work (below). This is the last phase.

### Units

**F2 Fields: a skip on one side, a partner exception, the `lx` seam.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [positions and scopes](../../meta/grammar-tables.md#positions).
(1) Two optional `Partner` fields in `src/grammar/types.ts`, as Open decisions 5 and 6 settle them: a skip that holds on one side only (for `stackedHookResume`, whose code passes over `/w/` before the hook only), read by `enforceSidesRow`; and the host and partner pairs a partner rule does not hold for (for `hookStandIn`'s `ul` + `barl`), read by `enforceAfterRow` (`src/parse/enforce-rows.ts`). `src/grammar/check.ts` accepts each only where the parser reads it. Tests in `src/parse/enforce-rows.test.ts` and `src/grammar/check.test.ts`.
(2) The slot seam `lx` (Open decision 7): `joinSeam` returns `lx` for a hooked join on an `-l` hook, and `slotMatches` reads `seam: "lx"`; `seam: "x"` keeps meaning the holder seam. A test for each seam. Check: `npm run grammar-rows -- --check` at 0, then `npm run engine-diff -- --diff` at 0 (no row uses the fields yet).
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/F2.md`.

**R3 Rows: `stackedJoinResume` and `clauseSingleItem`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) `stackedJoinResume` in `src/grammar/joins/verbs.ts` gives another result than the code (`grammar-tables-later-batches.md#design`, *Left by the first families*): `node scripts/parse.mjs 'yel thaer zazozon vowurol.'` → `y-question | th-how-to-take-it | z-Azozon | v-walk`, accepted, while the row's slot `{ letters: [… "th"], set: "parser.JOIN_SERIES", root: "ae", endings: ["r"] }` picks `thaer`, and F1 set the row to read its slots as rejected words. Per Open decision 3, drop `th` from the letters of the six slots, so they pick what `enforceStackedJoinR` rejects; the comment names `pushGap` (`src/parse/resolve.ts`) for `/th/` outside a question, which stays code, and the run-state file lists it under **Fields** (no scope says *under a question*). The witnesses stay as they are.
(2) `clauseSingleItem` in `src/grammar/joins/clauses.ts`: `node scripts/parse.mjs 'zazozon vowurol xul.'` → `ERROR xul: a clause join goes between two clauses …`, raised on the join word, while the row's slot is the join and its `at: ["afterListJoin"]` names what follows the join. Per Open decision 2, drop the `at`; the row's partner (after, required, adjacent, scope `clause`) states the rule, and the code in the `clauseCoord` case of `enforce-structure.ts` stays until the `afterListJoin` site comes (*Fields the joins engines need*). Check: `npm run grammar-rows -- --check joins/verbs.ts joins/clauses.ts`, `--page joins.md`, then `npm run round-trip -- --check`.
**May edit:** `src/grammar/joins/verbs.ts`, `src/grammar/joins/clauses.ts`, `src/realize/clause-join.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/R3.md`.

**R4 Rows: the `binder` family row and `anaphor:tag`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [families with rows](../../meta/grammar-tables.md#families), [tools](../../meta/grammar-tables.md#tools).
(1) No family row states the binder (`grammar-tables-later-batches.md#design`, *Keys with no family row*): `npm run grammar-rows -- --page joins.md` → `named by no row: pair binder×binder`. Write the `binder` family row in `src/grammar/joins/universals.ts` (Open decision 11): what the hand `binder` profile in `src/parse/scope-profiles.ts` holds (`seat: "body"`, `order: "text"`, `self: true`), `textCites` with a quote from `joins.md#everything-ua` and `with: ["binder"]`, so the pair is named; `forms` with the four keys `FRAME_KEYS` (`src/parse/scope.ts`, lines 108 to 111) holds by hand, `joinSeries:ua` and `slot:newMember` on `joins.md#everything-ua`, `joinSeries:uo` on `rank-joins.md#invert-u-stacks`, `joinSeries:u:kind` on `universals-domains.md#universals-domains-generics`, each `reach: "clause"`; `boundaryColumn`, `inShortReply` and any other required field as the notes' probe shows the engines treat the binder today. When a test refuses the row beside the hand profile, stop and report it, so the conductor moves the row to E3's phase.
(2) `resolve.tag.each`, the row whose `classKey` is `anaphor:tag`, cites `universals-domains.md#bound-tags` first, while the table's hand anchor is `tag-pronouns.md#naming-with-a-tag` (`npm run -s class-row -- anaphor:tag`). Per Open decision 9, a new first cite there, the old one kept after it, or the run-state file when that section has no sentence for it. Check: `npm run grammar-rows -- --check joins/universals.ts`, `--page joins.md`, `--page tag-pronouns.md`, then `npm run round-trip -- --check`.
**May edit:** `src/grammar/joins/universals.ts`, `src/realize/lists.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/R4.md`.

**R5 Rows: the numeric advice and `anaphor:landmark`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [statuses](../../meta/grammar-tables.md#statuses).
(1) Four reservation rows of `src/grammar/numeric-prefixes.ts` have no `advice` (`grammar-tables-later-batches.md#design`, *Numeric reservations*): `numeric.seamNxRx`, `numeric.oneVowelStem`, `numeric.nesting` and `numeric.joinAfterSeam`. Write one sentence each on what to write instead, with the form in backticks, taken from what [numeric-derivation](../../grammar/advanced/numeric-derivation.md) and [more numeric prefixes](../../grammar/advanced/more-numeric-prefixes.md) teach; check every form in one `node scripts/parse.mjs --check-lexicon` call. For `numeric.nesting`, one sentence covers its five shapes. Check: `npm run grammar-rows -- --check numeric-prefixes.ts`.
(2) `resolve.landmark.bound` in `src/grammar/hooks/joined.ts`, the row whose `classKey` is `anaphor:landmark`, cites `hooked-joins.md#hooked-joins-point-back` first, while the table's hand anchor is `hooked-joins.md#hooked-joins` (`npm run -s class-row -- anaphor:landmark`). Per Open decision 9, a new first cite there, the old one kept after it, or the run-state file when that section has no sentence for it. Check: `npm run grammar-rows -- --check hooks/joined.ts`, `--page hooked-joins.md`.
**May edit:** `src/grammar/numeric-prefixes.ts`, `src/grammar/hooks/joined.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/R5.md`.

**F3 Field: a condition at a sited position, and a slot that is not a kind.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) `placedRow` (`src/parse/enforce-rows.ts`) refuses `atOnly` today. Let the dispatcher by position read `atOnly[<position>].when` at a sited position: the row runs there only when the partner test holds on the word before (`Placed.before`), as `openingAt` reads it for the opening hooks; `notAt`, `count` and `atOnly.run` stay refused. `src/grammar/check.ts` and a test in `src/parse/enforce-rows.test.ts` with a fixture row.
(2) A slot that picks a word that is not of some kinds, as Open decision 8 settles it (for *the unit before is not a hook or a linker* of `stackedPointBackBeforeVerb`): the type in `src/grammar/types.ts`, `slotMatches`, the check, and a test. Check: `npm run grammar-rows -- --check` at 0, `npm run engine-diff -- --diff` at 0.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/tokens.ts` (to export `isLinkerWord` only), `docs/plans/run-state/grammar-tables-first-leftovers/F3.md`.

**E3 Engine: the reader's and the scope stage's tables from rows.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [interpreter.md, classification table](../../meta/interpreter.md#classification-table).
(1) In `src/interpret/classes.ts`, each of `unit:gCoord`, `lexReading:join`, `slot:adj`, `anaphor:tag`, `edge:hook`, `hookJob:discourse` and `anaphor:landmark` whose rows R1, R2, R4 and R5 gave the hand anchor (R1 and R2 gave all five of theirs; R4's and R5's run-state files name any key left by hand) becomes `FROM_ROWS`. Check: `npm test -- src/interpret/classes.test.ts`.
(2) In `src/parse/scope.ts`, the nine `joinSeries:<series>:standalone` stance entries and `joinSeries:ua`, `joinSeries:uo`, `joinSeries:u:kind`, `slot:newMember` of `FRAME_KEYS` become `FROM_ROWS` (R2's and R4's forms), and the hand `binder` profile in `src/parse/scope-profiles.ts` becomes `{ fromRows: "binder" }`. Check: `npm test -- src/parse/scope-rows.test.ts`, `npm run grammar-rows -- --page joins.md` names every id, then the engine checks of the digest.
**May edit:** `src/interpret/classes.ts`, `src/interpret/classes.test.ts`, `src/parse/scope.ts`, `src/parse/scope-profiles.ts`, `src/parse/scope-rows.test.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/E3.md`.

**R6 Rows: `hookStandIn` and the `HookHosting` retype.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows).
(1) `hookStandIn` in `src/grammar/hooks/core.ts` (`grammar-tables-later-batches.md#design`, *Hooks rules left in code*): state the `ul` + series-`a` exception with F2's partner exception (host `{ kind: "hook", vowels: ["u"], endings: ["l"] }`, partner `{ kind: "standIn", root: "a" }`), and drop `predicate: "enforceHookStandIn"` and the partner's `scope: "unitList"`, since `enforceAfterRow` reads an adjacent partner with no scope. The zone case (`uom` with a stance) stays the site's choice (`!unit.zone`). Check: `npm run grammar-rows -- --check hooks/core.ts`.
(2) The token-level `HookHosting` retype (`hostsAhead`, `src/parse/mark-context.ts`) has no row. Per Open decision 10, write the row or rows beside `token.hook` that state when a hook becomes `HookHosting`: a `/b/` word right after it (the tokens `B`, `JoinB`, `OdoB`, `TagB`, `WritingSpanB`), or, after the zone hook `uom`, a stance word. Give it no `reads` that would change the class of a hook token (`rowTokenKeys`, `src/interpret/read-rows.ts`). A part no field states stays code, and the run-state file says so under **Fields**, with *retype stays code* when no part moves. Check: `npm run grammar-rows -- --check hooks/core.ts` and `--page hooks.md`.
**May edit:** `src/grammar/hooks/core.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/R6.md`.

**R7 Rows: `stackedHookResume` and the hooked-join seams.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows).
(1) `stackedHookResume` in `src/grammar/hooks/in-clause.ts` passes over `/w/` on both sides, while `enforceStackedHookR` (`src/parse/enforce-word.ts`) passes over it before the hook only. Use F2's one-side skip, so the row skips `/w/` before the hook only; the notes carry the probe of a `/w/` word after the hook.
(2) `hookedJoinLandmark` and `hookedJoinClause` in `src/grammar/hooks/joined.ts` name the `-l` hooked join as `seam: "x"`, which `slotMatches` reads as the holder seam (`grammar-tables-later-batches.md#design`, *Hooks rules left in code*). Change those slots to F2's `seam: "lx"`. Check: `npm run grammar-rows -- --check hooks/in-clause.ts hooks/joined.ts`.
**May edit:** `src/grammar/hooks/in-clause.ts`, `src/grammar/hooks/joined.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/R7.md`.

**R8 Row: `stackedPointBackBeforeVerb`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) `stackedPointBackBeforeVerb` in `src/grammar/hooks/in-clause.ts` (`grammar-tables-later-batches.md#design`, *Hooks rules left in code*) says `at: ["beforeVerb"]` but not *right after a phrase*: `stackedPointBackBeforeVerb` (`src/parse/enforce-structure.ts`) rejects only when a unit stands before the hook and it is not a hook or a linker. Add the condition with F3's fields: `atOnly.beforeVerb.when`, a required adjacent partner before the hook that is not a hook or a linker. The site that finds the verb, or the predicate in a clause with no verb, is E8's. Check: `npm run grammar-rows -- --check hooks/in-clause.ts`.
**May edit:** `src/grammar/hooks/in-clause.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/R8.md`.

**E4 Engine: `stackedJoinResume` and `hookedJoinClause` at the word sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-word.ts`, replace `enforceStackedJoinR` with `enforceWordRow("stackedJoinResume", word, tables)`, which now reads the row's slots as rejected words (F1, R3), and delete `enforceStackedJoinR`. `STACKED_JOIN_R_POS` and `STACKED_R_EXEMPT_VOWELS` stay in `src/parse/series.ts`, since `sets.generated.ts` lists them.
(2) In `enforceLocks`, the `hookedJoinClause` check (a `bl-` stand-in after a hooked join that took no host) becomes `enforceAfterRow("hookedJoinClause", { word: before, after: word }, tables)`, passing `tables` from `src/parse/enforce.ts`. Check: the engine checks of the digest.
**May edit:** `src/parse/enforce-word.ts`, `src/parse/series.ts`, `src/parse/enforce.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/E4.md`.

**E5 Engine: `hookStandIn` and the hooked-join landmark sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-structure.ts`, the hook site calls `enforceAfterRow("hookStandIn", { word: unit.word, job: unit.job, after: head }, tables)` with the stand-in head of the `/b/` phrase after the hook (as `enforceHookStandIn` finds it) and keeps `!unit.zone`; delete `enforceHookStandIn`.
(2) The three sites of `enforceHookedJoinLandmark` (`word`, `join`, `hUnit` in `structureVisitor`) call `enforceAfterRow` for `hookedJoinPointBackLandmark`, `hookedJoinLandmark` and `hookedJoinClause`, in that order, with the landmark as `after` (none at the `word` site); delete `enforceHookedJoinLandmark`. Check: the engine checks of the digest.
**May edit:** `src/parse/enforce-structure.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/E5.md`.

**E6 Engine: the `HookHosting` retype from its row.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code layout](../../meta/code-layout.md#splitting-a-file).
(1) In `src/parse/mark-context.ts`, `hostedType` decides a hook's retype from R6's row or rows, through a test exported from `src/parse/enforce-rows.ts` that says whether a partner row holds for a word and the word after it (no error raised); delete `hostsAhead` when the rows state all of it, else keep the part R6's run-state file names. Run `npm run -s deps -- --importers src/parse/enforce-rows.ts` first: a load-time read across a cycle with `mark-context.ts` is not allowed. Check: the engine checks of the digest.
**May edit:** `src/parse/mark-context.ts`, `src/parse/enforce-rows.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/E6.md`.

**E7 Engine: `stackedHookResume` in the token walk.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In the token walk of `src/parse/enforce.ts`, replace `enforceStackedHookR(payload, tokens, i)` with `enforceSidesRow("stackedHookResume", { word: payload }, sides)`, the sides being the words before the token, nearest first, and the words after it; the row's slots and its one-side skip (R7) state the rest. Delete `enforceStackedHookR` from `src/parse/enforce-word.ts`. Check: the engine checks of the digest.
**May edit:** `src/parse/enforce.ts`, `src/parse/enforce-word.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/E7.md`.

**E8 Engine: the `beforeVerb` site.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) Add `beforeVerb` to `SITED_POSITIONS` (`src/parse/enforce-rows.ts`), and in `src/parse/enforce-structure.ts` call `enforceAt("beforeVerb", { word, job, before }, tables)` on each hook with no verb before it and one after it (the predicate, in a clause with no verb), `before` being the last word of the unit before; delete `stackedPointBackBeforeVerb`. Only `stackedPointBackBeforeVerb` names `at: ["beforeVerb"]` today; a row that starts to run there and changes a result stops the item. Check: the engine checks of the digest.
**May edit:** `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/E8.md`.

### Rule digest

> **The batch.** This plan moves rules the first families left in code onto rows with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)). Rows state what the engines do today; where a page and an engine differ, the row follows the engine and you log the difference in your run-state file, under the H3 that teaches it, with a reproduction line and what printed. Nothing is settled here.
>
> - A row unit never edits an engine, and an engine unit never edits a row. A field unit edits the type, the check, the reader and its tests. A row that gives another result than the code stops that rule: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Never pick a status the brief does not give; report the id.
> - A rule no field holds stays code or a named predicate; list it under **Fields** in your run-state file: the rule, its row, and the field it would need.
> - Build and check one item before reading for the next. Your notes carry probe output for the engine sites your rows must match; do not survey engine code first.
> - Row items: `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, `--page PAGE` for each page your rows cite. Then `npm run verify -- --changed`, and `npm run round-trip -- --check` when your list names a `src/realize/` file.
> - Engine items, and field items that touch `src/parse/`: `npm run engine-diff -- --save --reuse` before the first one; after the work, `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0), `npm run sweep -- --diff` (unchanged) and `npm run round-trip -- --check`, each in the foreground, never in the background with a wait loop.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write` or `grammar-sets -- --write`: the scoped check counts a stale block as expected, and the conductor regenerates after the merge.
> - Check Ageben forms in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` call.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)). Measure with `npm run deps` before moving code.
> - Your run-state file, `docs/plans/run-state/grammar-tables-first-leftovers/<unit-id>.md`: what you changed (rows, fields, predicates deleted or kept), **Differences**, **Fields**.
> - Report in at most 15 lines: done, files touched, `engine-diff` and `sweep` results, the run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts` (but for a field unit), `src/grammar/render-reserved.ts`, every `*.generated.ts`, `src/parse/constructions.ts`, `src/grammar/agent-rulings.tsv`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `.claude/`, `docs/meta/`, every page under `docs/grammar/`.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its items name.
- **Phase**, after the merge and the regenerations (`npm run grammar-rows -- --render --write`, then `npm run unassigned-rows -- --write`, each alone in a commit): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, `npm run engine-diff -- --diff --save` at 0, `npm run sweep -- --diff` unchanged, then one `npm test` and one full `npm run verify` against the phase's baseline. P5's full verify is the final check.
- **None of:** a style tail, the recall check, checkpoint work: no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.

### The end (P5, conductor)

After P5's units merge and before its full verify:

1. [Grammar tables](../../meta/grammar-tables.md): the Status line, *Positions and scopes* (`beforeVerb` sited, `atOnly.when` read at a sited position), the fields added (decision 4's `slotsList`, the one-side skip, the partner exception, the `lx` seam, the slot that is not a kind) where *What a row holds* and *Positions and scopes* name fields, and *Sizing* with this batch's costs.
2. The batch's numbers in the proposal's *Left by the first families*: what moved, what stayed code (each unit's **Fields**), each unit's tokens from `npm run token-report -- --agent <ID>`; the items done leave the list, and *Fields the joins engines need* and *Unprobed* stay.
3. The rulings idea `grammar-tables-first-leftovers-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, each with its reproduction line; none is settled.
4. `TODO.md`, where it names these rules.

### Commits

One per unit after its scoped check, `grammar-tables-first-leftovers <unit-id>: <what> [skip-cd]`; the conductor's notes and run-state setup before the units, in one; after the merge, `grammar-rows -- --render --write`, `unassigned-rows -- --write` and any `grammar-sets -- --write` each alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)); the end work of P5 in one, `grammar-tables-first-leftovers: end [skip-cd]`.

## Open decisions

Of the conductor's classes; the fields are optional fields, autonomous under [audited runs](../../meta/procedures/conducting.md#audited-runs), and the rest is how the parser and the rows carry out what the pages already say.

1. *Settled in P1:* (a), `slotsList` (Status line).
2. **`clauseSingleItem`'s `at`.** Options: (a) drop `at: ["afterListJoin"]`, the partner after the join stating the rule; (b) keep it and log the mismatch. **Recommendation: (medium)** (a): no position names the join word itself, and a wrong `at` would run the rule at the wrong site once `afterListJoin` is sited.
3. **`stackedJoinResume` on `/th/`.** Options: (a) drop `th` from the slots, the `/th/` rule outside a question staying in `pushGap`; (b) keep `th` and a field for *under a question*. **Recommendation: (medium)** (a): the row then gives the code's result everywhere it is read, and a scope for questions is a field of its own, logged under **Fields**.
4. *Settled in P1:* (a) (Status line).
5. **The one-side skip.** Options: (a) `skipSide: "before" | "after"` on `Partner`, with `side: "both"`; (b) a second list, `skipAfter`. **Recommendation: (medium)** (a): `skip` keeps one meaning, and no rule yet skips different letters on each side.
6. **The partner exception.** Options: (a) `except: { host: Slot; partner: Slot }[]` on `Partner`; (b) keep `enforceHookStandIn` as a named predicate. **Recommendation: (medium)** (a): the exception is a form and a partner, which slots already state; tripwire: more than one exception pair needs a field beyond it.
7. **The `-l` hooked join's seam.** Options: (a) `seam: "lx"`, with `joinSeam` giving it; (b) a word kind `hookedJoin`. **Recommendation: (high)** (a): it matches `rx` and `mx`, which the rows already use.
8. **A slot that is not a kind.** Options: (a) `notKind: WordKind[]` on `Slot`, with `linker` (`isLinkerWord`) added to `WORD_KINDS`; (b) keep *right after a phrase* as code at the site. **Recommendation: (medium)** (a): the rule is then the row's; tripwire: `engine-diff` not 0 on a sentence whose hook follows an adverb or a call.
9. **Which side takes the anchor of a class key.** Options: (a) the row's first cite takes the hand anchor; (b) the classification table takes the row's anchor. **Recommendation: (high)** (a): a reading carries its class's anchor (`read-context.ts`), so (b) changes the reader's output, which a batch never does; a key whose hand section has no sentence for it stays by hand and is logged.
10. **The `HookHosting` retype.** Options: (a) a row or rows beside `token.hook`, read by `mark-context.ts`; (b) keep `hostsAhead` and log it under **Fields**. **Recommendation: (medium)** (a) where today's fields state it, else (b) for the part they do not: the token pass then reads the same rows as the parser.
11. **Where the `binder` family row goes.** Options: (a) `joins/universals.ts`, beside the universals it binds; (b) `joins/lists.ts`. **Recommendation: (medium)** (a): its forms are the `ua` and `u` kinds that `universals-domains.md` teaches, and `lists.ts` is near 500 lines.
