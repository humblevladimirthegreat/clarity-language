# Grammar tables: what the first families left

**Status:** IN PROGRESS, 2026-12-04; P1 done 2026-12-04 (F1, R1, R2, E1 merged; verify PASS, 0 new; `engine-diff` 0, `sweep` unchanged); P2 done 2026-12-04 (F2, R3, R4, R5 merged; verify PASS, 0 new; `engine-diff` 0, `sweep` unchanged); P3 done 2026-12-04 (F3, E3, R6, R7 merged; verify PASS, 0 new; `engine-diff` 0, `sweep` unchanged); next P4. Settled, autonomous with no ledger line: in P1, Open decision 1 (a), the field is `slotsList: "allowed" | "rejected"`, required; 4 (a); 9 (a) for R1's and R2's keys. In P2, 3 (a); 5 (a), 6 (a), 7 (a) as F2's fields `skipSide`, `except` and `lx`; 9 (a) for `anaphor:tag` and `anaphor:landmark`; 11 (a); 2 (b), not (a): with no `at`, the row's `scope: "clause"` partner runs over the sited `clause` scope, which reads a partner only as forbidden, and every parse fails (the tripwire of trying it), so `clauseSingleItem` keeps `at: ["afterListJoin"]` and R3's run-state file logs it under **Fields**. In P3, 8 (a), F3's `notKind` with the `linker` kind; 10 (a) for the `/b/` half of the retype (R6's row `token.hookHosting`), (b) for the zone half (`uom` + a stance), which no slot names and which stays in `hostsAhead`. Drift from `main`: `scripts/optimization-ledger.test.ts` (*passes --check on the live empty ledger*) failed before P1 and still does; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`).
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

| Rule or key | Code today | Row after P3 | What is left |
|---|---|---|---|
| `stackedHookResume` | `enforceStackedHookR` (`enforce-word.ts`, called from the token walk in `enforce.ts`) | `hooks/in-clause.ts`, `skip: ["w"]`, `skipSide: "before"` (R7); run alone it gives the code's verdicts | the token walk still calls the code (E7) |
| `hookStandIn` | `enforceHookStandIn` (`enforce-structure.ts`) | `hooks/core.ts`, an adjacent forbidden stand-in after the hook, `except` `ul` + series `a` (R6); no predicate, no scope; run alone it gives the code's verdicts | the site still reads the next unit (E5) |
| `stackedPointBackBeforeVerb` | `stackedPointBackBeforeVerb` (`enforce-structure.ts`) | `hooks/in-clause.ts`, `at: ["beforeVerb"]` | the condition *the unit before is not a hook or a linker* (R8, with F3's fields); `beforeVerb` is not in `SITED_POSITIONS` (E8) |
| `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinClause` | `enforceHookedJoinLandmark` (`enforce-structure.ts`: the `word`, `join` and `hUnit` sites), and `enforceLocks` (`enforce-word.ts`) for `hookedJoinClause` | `hooks/joined.ts`, slots `seam: "lx"` and `"mx"` (R7); `hookedJoinClause` run alone gives the code's verdicts | `hookedJoinLandmark`'s partner slot is `{}`, so run alone it accepts its own reject witness `zexual vezuvel.`: it needs a slot field for a hosted `bl-` word (R7's **Fields**), and stays code |
| `HookHosting` retype | `hostsAhead` in `mark-context.ts` (a `/b/` token next, or after `uom` a stance word) | `token.hookHosting` in `hooks/core.ts` (R6): a hook with an adjacent required `{ letters: ["b"] }` after it, no `reads`; over the 2131 doc examples letter `b` matched the tokens `B`, `JoinB`, `OdoB`, `TagB`, `WritingSpanB` exactly | the zone half (`uom` + a stance) has no slot and stays code (R6's **Fields**) |

### Phases

- **P4 The word and structure sites.** Units: R8, E4, E5, E6. R8 edits `hooks/in-clause.ts`; E4 `enforce-word.ts`, `series.ts`, `enforce.ts`; E5 `enforce-structure.ts`; E6 `mark-context.ts` and `enforce-rows.ts`. R8 also edits `hooks/joined.ts` (item 2). E4 and E5 both read `hookedJoinClause` (changed in P3) at different sites and edit different files. E6 runs: R6 moved the `/b/` half of the retype to a row. Cut: E7 and E8 need R8's row and edit E4's and E5's files.
- **P5 The token walk and `beforeVerb`, and the end.** Units: E7, E8. E7 edits `enforce.ts` and `enforce-word.ts`; E8 `enforce-rows.ts` and `enforce-structure.ts`. Then the conductor's end work (below). This is the last phase.

### Units

**R8 Row: `stackedPointBackBeforeVerb`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) `stackedPointBackBeforeVerb` in `src/grammar/hooks/in-clause.ts` (`grammar-tables-later-batches.md#design`, *Hooks rules left in code*) says `at: ["beforeVerb"]` but not *right after a phrase*: `stackedPointBackBeforeVerb` (`src/parse/enforce-structure.ts`) rejects only when a unit stands before the hook and it is not a hook or a linker. Add the condition with F3's fields: `atOnly: { beforeVerb: { when: { side: "before", need: "required", adjacent: true, slot: { notKind: ["hook", "linker"] } } } }`. F3 built them: `placedRow` (`src/parse/enforce-rows.ts`, `placedWhen`, `runAt`) reads `atOnly[<position>].when` at a sited position only, an adjacent partner before the word, required or forbidden, tested by its slot on `Placed.before`; `run`, a position the row's `at` lacks or the parser has no site for, and any other shape are build errors, but a row whose `at` names only unsited positions is not dispatched, so the row stays dormant until E8 sites `beforeVerb`. `Slot.notKind?: WordKind[]` (`WORD_KINDS` now holds `linker`, matched by `isLinkerWord`); `readPlacedRow` runs a row given whole at one position, for a probe. The site that finds the verb, or the predicate in a clause with no verb, is E8's. Check: `npm run grammar-rows -- --check hooks/in-clause.ts`.
(2) The `reads` row `sentence.npJoinClose.joinLandmark` (`src/grammar/hooks/joined.ts`) still names the `-l` hooked join as `seam: "x"`, the holder seam, so its first slot picks no hooked join (R7's run-state file, *Left*); make it `seam: "lx"`, as R7 did for `hookedJoinLandmark`. A reads row reaches the reader: check `npm run grammar-rows -- --check hooks/joined.ts`, then `npm run engine-diff -- --diff` at 0; a difference reverts the item and goes under **Differences**.
**May edit:** `src/grammar/hooks/in-clause.ts`, `src/grammar/hooks/joined.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/R8.md`.

**E4 Engine: `stackedJoinResume` and `hookedJoinClause` at the word sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-word.ts`, replace `enforceStackedJoinR` with `enforceWordRow("stackedJoinResume", word, tables)`, which now reads the row's slots as rejected words (F1; R3 dropped `th` from its slots, so they pick the letters of `STACKED_JOIN_R_POS` and the `/th/` half stays in `pushGap`, `src/parse/resolve.ts`), and delete `enforceStackedJoinR`. `STACKED_JOIN_R_POS` and `STACKED_R_EXEMPT_VOWELS` stay in `src/parse/series.ts`, since `sets.generated.ts` lists them.
(2) In `enforceLocks`, the `hookedJoinClause` check (a `bl-` stand-in after a hooked join that took no host) becomes `enforceAfterRow("hookedJoinClause", { word: before, after: word }, tables)`, passing `tables` from `src/parse/enforce.ts`. Check: the engine checks of the digest.
**May edit:** `src/parse/enforce-word.ts`, `src/parse/series.ts`, `src/parse/enforce.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/E4.md`.

**E5 Engine: `hookStandIn` and the hooked-join landmark sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-structure.ts`, the hook site calls `enforceAfterRow("hookStandIn", { word: unit.word, job: unit.job, after: head }, tables)` with the stand-in head of the `/b/` phrase after the hook (as `enforceHookStandIn` finds it) and keeps `!unit.zone`; delete `enforceHookStandIn`.
R6's row: the partner is an adjacent forbidden stand-in after the hook with `except: [{ host: { kind: "hook", vowels: ["u"], endings: ["l"] }, partner: { kind: "standIn", root: "a" } }]`, no predicate and no scope; run alone through `enforceAfterRow` on its witnesses and the probes, it gave the code's key and text.
(2) The three sites of `enforceHookedJoinLandmark` (`word`, `join`, `hUnit` in `structureVisitor`) call `enforceAfterRow` for `hookedJoinPointBackLandmark` and `hookedJoinClause`, in the code's order, with the landmark as `after` (none at the `word` site). `hookedJoinLandmark` stays code: its partner slot is `{}`, so run alone it accepts `zexual vezuvel.`, which the parser rejects (R7's **Fields**: it needs a slot field for a hosted `bl-` word); keep that check, in the order the code has it, as a smaller function, and log it under **Fields**. Delete what the rows then state. Check: the engine checks of the digest.
**May edit:** `src/parse/enforce-structure.ts`, `docs/plans/run-state/grammar-tables-first-leftovers/E5.md`.

**E6 Engine: the `HookHosting` retype from its row.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code layout](../../meta/code-layout.md#splitting-a-file).
(1) In `src/parse/mark-context.ts`, `hostedType` decides a hook's retype from R6's row or rows, through a test exported from `src/parse/enforce-rows.ts` that says whether a partner row holds for a word and the word after it (no error raised); R6's row is `token.hookHosting` (`src/grammar/hooks/core.ts`): `slots: [{ kind: "hook" }]`, partner `{ side: "after", need: "required", adjacent: true, slot: { letters: ["b"] } }`, no `rejection`, no `reads`; it states the `/b/` half (the tokens `B`, `JoinB`, `OdoB`, `TagB`, `WritingSpanB`). The zone half, `isZoneHook(hook) && isStanceWord(next)`, has no row and stays in `mark-context.ts` (R6's **Fields**). Run `npm run -s deps -- --importers src/parse/enforce-rows.ts` first: a load-time read across a cycle with `mark-context.ts` is not allowed. Check: the engine checks of the digest.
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

1. [Grammar tables](../../meta/grammar-tables.md): the Status line, *Positions and scopes* (`beforeVerb` sited, `atOnly.when` read at a sited position), the fields added (decision 4's `slotsList`, F2's `skipSide`, `except` and `lx` seam, the slot that is not a kind) where *What a row holds* and *Positions and scopes* name fields, and *Sizing* with this batch's costs.
2. The batch's numbers in the proposal's *Left by the first families*: what moved, what stayed code (each unit's **Fields**), each unit's tokens from `npm run token-report -- --agent <ID>`; the items done leave the list, and *Fields the joins engines need* and *Unprobed* stay.
3. The rulings idea `grammar-tables-first-leftovers-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, each with its reproduction line; none is settled.
4. `TODO.md`, where it names these rules.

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
