# Grammar tables: what the first families left

**Status:** IN PROGRESS, 2026-12-04; P1 done 2026-12-04 (F1, R1, R2, E1 merged; verify PASS, 0 new; `engine-diff` 0, `sweep` unchanged); P2 done 2026-12-04 (F2, R3, R4, R5 merged; verify PASS, 0 new; `engine-diff` 0, `sweep` unchanged); P3 done 2026-12-04 (F3, E3, R6, R7 merged; verify PASS, 0 new; `engine-diff` 0, `sweep` unchanged); P4 done 2026-12-04 (R8, E4, E5, E6 merged; verify PASS, 0 new; `engine-diff` 0, `sweep` unchanged; no decision met); next P5. Settled, autonomous with no ledger line: in P1, Open decision 1 (a), the field is `slotsList: "allowed" | "rejected"`, required; 4 (a); 9 (a) for R1's and R2's keys. In P2, 3 (a); 5 (a), 6 (a), 7 (a) as F2's fields `skipSide`, `except` and `lx`; 9 (a) for `anaphor:tag` and `anaphor:landmark`; 11 (a); 2 (b), not (a): with no `at`, the row's `scope: "clause"` partner runs over the sited `clause` scope, which reads a partner only as forbidden, and every parse fails (the tripwire of trying it), so `clauseSingleItem` keeps `at: ["afterListJoin"]` and R3's run-state file logs it under **Fields**. In P3, 8 (a), F3's `notKind` with the `linker` kind; 10 (a) for the `/b/` half of the retype (R6's row `token.hookHosting`), (b) for the zone half (`uom` + a stance), which no slot names and which stays in `hostsAhead`. Drift from `main`: `scripts/optimization-ledger.test.ts` (*passes --check on the live empty ledger*) failed before P1 and still does; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`).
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

| Rule or key | Code after P4 | Row after P4 | What is left |
|---|---|---|---|
| `stackedHookResume` | `enforceStackedHookR` (`enforce-word.ts`, called from the token walk in `enforce.ts`) | `hooks/in-clause.ts`, `skip: ["w"]`, `skipSide: "before"` (R7); run alone it gives the code's verdicts | the token walk still calls the code (E7) |
| `hookStandIn` | the site in `enforceUnitList` (`enforce-structure.ts`) runs `enforceAfterRow("hookStandIn", …)` on the head `bPhraseHead` finds, under `!unit.zone` (E5) | `hooks/core.ts` (R6) | nothing |
| `stackedPointBackBeforeVerb` | `stackedPointBackBeforeVerb` (`enforce-structure.ts`) | `hooks/in-clause.ts`, `at: ["beforeVerb"]` and `atOnly.beforeVerb.when` (adjacent required partner before, `notKind: ["hook", "linker"]`) (R8); new accept witness `zazozon ul aer grazal vayebel.`; dormant, since `readPlacedRow` refuses an unsited position; R8 ran it moved to `clauseEnd` and it gave the code's verdicts on 8 cases | the site: `beforeVerb` is not in `SITED_POSITIONS`, and the *no verb before, one after* half is the site's (E8) |
| `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinClause` | `hookedJoinPointBackLandmark` and `hookedJoinClause` run through `enforceAfterRow` at the `join` and `hUnit` sites (E5) and in `enforceLocks(tokens, tables)` (E4); `enforceHookedJoinLandmark` (`enforce-structure.ts`) holds only `hookedJoinLandmark` | `hooks/joined.ts`, seams `lx`/`mx`; `sentence.npJoinClose.joinLandmark` takes `lx` too (R8) | `hookedJoinLandmark` stays code: its partner slot is `{}`, so run alone it accepts its reject witness `zexual vezuvel.`; it needs a slot field for a hosted `bl-` word (R7's and E5's **Fields**) |
| `HookHosting` retype | `hostsAhead` (`mark-context.ts`) asks `partnerHolds("token.hookHosting", …)` (`enforce-rows.ts`, E6) for the `/b/` half; read lazily, so no load-time read crosses the `mark-context` ↔ `enforce` cycle | `token.hookHosting` in `hooks/core.ts` (R6) | the zone half (`uom` + a stance) has no slot and stays code (R6's and E6's **Fields**) |

### Phases

- **P5 The token walk and `beforeVerb`, and the end.** Units: E7, E8. E7 edits `enforce.ts` and `enforce-word.ts`; E8 `enforce-rows.ts` and `enforce-structure.ts`. Then the conductor's end work (below). This is the last phase.

### Units

**E7 Engine: `stackedHookResume` in the token walk.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In the token walk of `src/parse/enforce.ts`, replace `enforceStackedHookR(payload, tokens, i)` with `enforceSidesRow("stackedHookResume", { word: payload }, sides)`, the sides being the words before the token, nearest first, and the words after it; the row's slots and its one-side skip (R7) state the rest. Delete `enforceStackedHookR` from `src/parse/enforce-word.ts`. E4 (P4) already moved `enforceStackedJoinR` onto `enforceWordRow("stackedJoinResume", …)` and gave `enforceLocks` a `tables` argument, passed from `enforce.ts`. Check: the engine checks of the digest.
**May edit:** `src/parse/enforce.ts`, `src/parse/enforce-word.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/E7.md`.

**E8 Engine: the `beforeVerb` site.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) Add `beforeVerb` to `SITED_POSITIONS` (`src/parse/enforce-rows.ts`), and in `src/parse/enforce-structure.ts` call `enforceAt("beforeVerb", { word, job, before }, tables)` on each hook with no verb before it and one after it (the predicate, in a clause with no verb), `before` being the last word of the unit before; delete `stackedPointBackBeforeVerb`. R8's row tests the word before (`Placed.before`) with `notKind: ["hook", "linker"]`, where the code tests the unit before; with no word before, the required `when` fails and the row does not run, as the code returns false (R8's run-state file has the probe). E5 (P4) reshaped this file: `bPhraseHead`, and `enforceHookedJoinLandmark` now holds only `hookedJoinLandmark`. Only `stackedPointBackBeforeVerb` names `at: ["beforeVerb"]` today; a row that starts to run there and changes a result stops the item. Check: the engine checks of the digest.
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

1. [Grammar tables](../../meta/grammar-tables.md): the Status line, *Positions and scopes* (`beforeVerb` sited, `atOnly.when` read at a sited position), the fields added (decision 4's `slotsList`, F2's `skipSide`, `except` and `lx` seam, the slot that is not a kind) where *What a row holds* and *Positions and scopes* name fields, and *Sizing* with this batch's costs.
2. The batch's numbers in the proposal's *Left by the first families*: what moved, what stayed code (each unit's **Fields**), each unit's tokens from `npm run token-report -- --agent <ID>`; the items done leave the list, and *Fields the joins engines need* and *Unprobed* stay.
3. The rulings idea `grammar-tables-first-leftovers-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, each with its reproduction line; none is settled.
4. `TODO.md`, where it names these rules.
5. The row comments that name deleted code (E4's and E5's run-state files, *Stale comments*): `src/grammar/joins/verbs.ts` above `stackedJoinResume` (`enforceStackedJoinR`), `src/grammar/hooks/core.ts` above `hookStandIn` (`enforceHookStandIn`), `src/grammar/hooks/joined.ts` above `hookedJoinClause` (the site now runs the row), and any E7 and E8 add; comments only, no row field.

### Commits

One per unit after its scoped check, `grammar-tables-first-leftovers <unit-id>: <what> [skip-cd]`; the conductor's notes and run-state setup before the units, in one; after the merge, `grammar-rows -- --render --write`, `unassigned-rows -- --write` and any `grammar-sets -- --write` each alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)); the end work of P5 in one, `grammar-tables-first-leftovers: end [skip-cd]`.

## Open decisions

Of the conductor's classes; the fields are optional fields, autonomous under [audited runs](../../meta/procedures/conducting.md#audited-runs), and the rest is how the parser and the rows carry out what the pages already say.

1. *Settled in P1:* (a), `slotsList` (Status line).
2. *Settled in P2:* (b), see the Status line.
3. *Settled in P2:* (a) (Status line).
4. *Settled in P1:* (a) (Status line).
5. *Settled in P2:* (a) (Status line).
6. *Settled in P2:* (a) (Status line).
7. *Settled in P2:* (a) (Status line).
8. *Settled in P3:* (a) (Status line).
9. *Settled in P1 and P2:* (a) for every key (Status line).
10. *Settled in P3:* (a) for the `/b/` half, (b) for the zone half (Status line).
11. *Settled in P2:* (a) (Status line).
