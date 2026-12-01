# Realizer tables

**Status:** READY 2026-12-01.  
**Related:** [realizer.md](../../meta/realizer.md), [code-layout.md](../../meta/code-layout.md), [proposals.md](../../meta/procedures/proposals.md#running-with-subagents) (waves, [commits](../../meta/procedures/proposals.md#commits), [rebase before the final check](../../meta/procedures/proposals.md#rebase-before-the-final-check)), [`frames.ts`](../../../src/realize/frames.ts), [`details.ts`](../../../src/realize/details.ts), [`terms.ts`](../../../src/realize/terms.ts), [`claim.ts`](../../../src/realize/claim.ts), [`gloss-leaf.ts`](../../../src/parse/gloss-leaf.ts), [`scripts/build.mjs`](../../../scripts/build.mjs), [`scripts/verify.ts`](../../../scripts/verify.ts), [`scripts/unit-worktree.ts`](../../../scripts/unit-worktree.ts)  
**Depends on:** none.  
**Order:** runs before phase 12 of `reading-realizer.md`; its last unit rewrites that plan.  
**Design authority:** *none*. No form, reading or realized line changes: the round trip's counts are the same before and after every unit.

## Problem

`reading-realizer.md` runs its remaining phases as waves of up to four units that work at the same time, each in its own worktree. Units in a wave may share no file ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). Most realizer families can already be added as a new file: `FRAME_REALIZERS`, `DETAIL_REALIZERS` and `LEAF_FAMILIES` each take a family's realizer from its own file. But each of those tables is a hand-written list in a shared file, and two other places every family reaches are not tables at all:

- **`terms.ts`** writes every role term through one `switch` on the term kind (`list`, `thing`, `speaker`, `listener`, `we`, `pronoun`, `number`, `blank`), beside the helpers for pronouns, bars, role words, blanks, verbs and predicates. Pronouns, literals, quotes, clauses, topics and resumes all land here.
- **`claim.ts`**'s `bodyPieces` (about 110 lines) builds every piece of a clause and then orders them in two long array literals, one for statement order and one for verb-first order. Dependents, stand-ins, carried frames, resumes and new hooks all land here.
- **`placeDetails`** in `details.ts` handles most details in an `if` chain on the detail's key, before and after its `DETAIL_REALIZERS` lookup.

So the rewritten `reading-realizer.md` names an owner for each shared file in each wave, and every other unit's change there is a *dispatch line*: hand-copied old and new text that the orchestrator applies after the merge. That is the plan's most fragile part. The owners are guesses, a family that needs more than one line in a file it does not own waits a phase, and the orchestrator edits code by hand.

## Goals

- Every realizer family a later unit adds is **new files only**: a frame, a detail, a term kind, a body piece or a spelling leaf family.
- The tables that collect them are **generated** from those files by a script, so no unit edits a shared list.
- The generated tables cannot drift: the build fails when they are stale, and a test fails when an entry is not in them.
- Waves stay mergeable: units never commit a generated table, so cherry-picks never conflict on one.
- `reading-realizer.md` is rewritten to use the new tables, without its *Owns* lines and dispatch lines.

## Non-goals

- Splitting the reader (`src/interpret/read.ts`, `read-context.ts`, `types.ts`) or `src/realize/meaning.ts`. They stay shared, and `reading-realizer.md` keeps its core lane for them.
- Generating `realizer.md`'s *Canonical choices* table from the family files. The same generator could do it later; it is its own idea.
- Splitting the clause order itself. Where roles, the verb and the predicate go, act order, fill-ask order and attached hooks are one grammar rule ([clause.md](../../grammar/beginner/clause.md)) and stay in one place.
- Any change to what the realizer writes.

## Design

### Entries

A family file declares what it realizes as an **entry**: an exported constant built by an entry helper, which tags the value with its table.

```ts
// src/realize/frames-stance.ts
export const STANCE_FRAMES = frameEntry(["stance", "phase", "residue", "notional", "mirative", "sake", "intention", "ability"], stanceFrame);

// src/realize/terms-pronoun.ts
export const PRONOUN_TERMS = termEntry(["pronoun"], pronounRoleWord);

// src/parse/gloss-leaf-sake.ts
export const SAKE_LEAVES = leafEntry(110, ofCore(sakeCandidates));
```

| Helper | Table it feeds | Keyed by | Consumer |
|--------|----------------|----------|----------|
| `frameEntry(families, realize)` | `FRAME_REALIZERS` | frame `family` | `writeFrame` in `frames.ts` |
| `detailEntry(kinds, realize)` | `DETAIL_REALIZERS` | detail `kind` | `placeDetails` in `details.ts` |
| `termEntry(kinds, realize)` | `TERM_REALIZERS` (new) | term `kind` | `roleWord` in `terms.ts` |
| `pieceEntry(position, write)` | `BODY_PIECES` (new) | body position | `bodyPieces` in `claim.ts` |
| `leafEntry(order, family)` | `LEAF_FAMILIES` | an order number | `leafCandidates` in `gloss-leaf.ts` |

The helpers live in `src/realize/entries.ts` and, for leaves, in `gloss-leaf.ts`. Each consumer builds its table from the generated list with `tableOf`, which throws at module load when two entries claim one key, naming both files. A clash between two units of one wave therefore fails the phase's full `verify` at once, not as a wrong reading.

**Leaf order is explicit.** `leafCandidates` keeps the families' order, and a family's `last` stops the ones after it, so order is behavior. Each leaf entry carries an order number. The migration numbers today's list 10, 20, … 160 in its current order, and a new family takes a free number between its neighbors. `tableOf` sorts by it and throws on a repeat.

**Body positions.** `src/realize/body-order.ts` holds the two orders `bodyPieces` writes today as lists of named positions (`early`, `askedFirst`, `lead`, `before`, `late`, `detailsBefore`, `verb`, `predicate`, `after`, `detailsAfter`, `restrictors`, `resumes`, `detailHinges`, `hinges`, `says`, `zones`, `stanceList`, …), each with the grammar anchor that places it. A position holds one piece entry (`tableOf` throws on a second). A piece is a function of a shared `BodyContext` (the slots, the link words, the placed details, the tone-mark recorder) that returns the position's pieces. The order core (roles, verb, predicate, act and fill-ask order, attached hooks) stays in `claim.ts` and fills its own positions. A new family that needs a position of its own adds it to `body-order.ts`, a hand edit to a shared file. That is a change to the clause order, which the grammar rarely makes, so a wave's plan names the one unit allowed to do it.

### The generator

`scripts/realizer-tables.ts`, run as `npm run realizer-tables -- --write` or `--check`:

1. **Finds entries by their helper call.** It scans `src/realize/*.ts` and `src/parse/gloss-leaf*.ts` (skipping `*.test.ts` and `*.generated.ts`) for lines of the form `export const NAME = <table>Entry(`. A text match is enough, because the entry helpers are the only way to make an entry. The check in step 4 catches an entry written any other way.
2. **Writes one file per package**, beside its consumers:
   - `src/realize/tables.generated.ts`: one `import { NAME as file_NAME } from "./file.js"` per entry, then `FRAME_ENTRIES`, `DETAIL_ENTRIES`, `TERM_ENTRIES` and `PIECE_ENTRIES` as arrays.
   - `src/parse/gloss-leaf-tables.generated.ts`: the same for `LEAF_ENTRIES`.

   Entries are sorted by file path, then by name, so the output depends only on the files. A header says the file is generated and names the command. The files sit beside their consumers, not in `src/generated/`, so the realizer's import allowlist (the test in `meaning.test.ts`) and `npm run deps` see ordinary local imports.
3. **`--check`** writes nothing. It exits non-zero with a one-line diff summary when a file would change. The build runs it as a job (`realizer tables`), and `verify --changed` runs it among its cheap whole-site lints.
4. **A test closes the gap the text match leaves.** `src/realize/tables.test.ts` imports every non-test module under `src/realize/` and every `gloss-leaf*.ts`, collects each exported value that carries an entry tag, and asserts that the generated lists hold exactly those. It also asserts that `tableOf` succeeds for every table.

**Why generate, not discover at run time.** Reading the directory and calling `import()` at load would need top-level `await` in every consumer. It would also hide the edges from `tsc`, `npm run deps` and the import allowlist. Generated static imports keep all three working, and a fresh checkout and the editor need no build step.

**Committed, but written only by the tool.** The generated files are tracked, so `tsc`, tests and the editor work on any checkout. They are treated like a cheat-sheet block or `test-doc-reads.json`:

- **In a wave**, a unit runs `--write` in its worktree so its own checks see its entries, and never stages the output. `unit-worktree merge` refuses a unit commit that touches a `*.generated.ts` file, so cherry-picks never conflict on one.
- **After the last merge**, the orchestrator runs `--write` and commits the output alone ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)).
- **In a rebase conflict**, take `main`'s side, rerun `--write` and commit the output alone, as [rebase before the final check](../../meta/procedures/proposals.md#rebase-before-the-final-check) does for other tool-written files.

### What later units do

To add a family, a unit writes `src/realize/<family>.ts` (or `src/parse/gloss-leaf-<family>.ts`) with its entry and a test file of the same name, then runs `npm run realizer-tables -- --write`. It edits no shared file unless it adds a body position. `realizer.md` gains a *Code* section that says this, and [code layout](../../meta/code-layout.md) points to it.

## Implementation plan

Three phases, run through subagents, each one wave of two or three units in worktrees ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate) before the session ends. The proposal touches no prose under `docs/grammar/`, so it has no style gate and no recall gate.

**Gates.** No unit changes behavior. At each phase's start the orchestrator saves `npm run verify -- --baseline` and `npm run round-trip -- --save`, and notes the `npm run spell-docs` count. Each unit ends with `npm run verify -- --changed`, `npm test -- FILE` for each test file it moved or added, and `npm run round-trip -- --diff`, which must print no change. After the last merge, the orchestrator runs the steps under [commits](#commits), then one full `npm run verify` against the phase's baseline and `npm run round-trip -- --diff`, which must again print no change, with the `spell-docs` count unchanged. The final gate is a full `npm run verify` against an empty baseline at the end of phase 3.

**Stops.** A unit stops and reports when any round-trip count moves, a `src/game/` test, `run.test.ts` or a solver golden changes outcome, or a test needs a changed expectation rather than a moved import.

### Phase 1: the generator, and a map of the clause body

**Wave.** R3a and R3m. R3a edits the three existing tables, the build and the worktree tool. R3m only reads `claim.ts` and `details.ts` and writes a map, which phase 2 needs. Neither needs the other's output.

**R3a. Generator and the existing tables.**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
Write `src/realize/entries.ts` (`frameEntry`, `detailEntry`, `termEntry`, `pieceEntry`, `tableOf`) and `leafEntry` in `gloss-leaf.ts`, per [entries](#entries). Write `scripts/realizer-tables.ts` per [the generator](#the-generator), with `--write` and `--check` and a test of its output on a fixture directory, and add `"realizer-tables"` to `package.json`. Move `FRAME_REALIZERS`, `DETAIL_REALIZERS` and `LEAF_FAMILIES` onto entries: each family file exports its entry, the consumer builds its table with `tableOf` from the generated list, and the leaf families get orders 10 to 160 in today's order. Add `src/realize/tables.test.ts`. Add the `realizer tables` `--check` job to `scripts/build.mjs` and to the cheap lints of `verify --changed` in `scripts/verify.ts`. Make `npm run unit-worktree -- merge` refuse a unit commit that touches a `*.generated.ts` file, with a test. Run `--write` and leave its output unstaged.  
**May edit:** `src/realize/entries.ts`, `src/realize/frames.ts`, `src/realize/frames-*.ts`, `src/realize/details.ts` (the table only), `src/realize/details-*.ts`, `src/realize/tables.test.ts`, `src/parse/gloss-leaf.ts`, `src/parse/gloss-leaf-*.ts`, `src/parse/gloss-numbers.ts`, `src/parse/gloss-built.ts` (entries only), `scripts/realizer-tables.ts` and its test, `scripts/build.mjs`, `scripts/verify.ts`, `scripts/unit-worktree.ts`, `scripts/unit-worktree.test.ts`, `package.json` (the script line only).

**R3m. Map the clause body and the detail chain.**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
Read-only research; edit no code. For `bodyPieces` in `claim.ts`, list each piece array in the two body orders: what computes it, what state it shares with the others (`withAttached`, `carrying` and `restMarks`, `writers`, the stand-in words, the asked and blank-first order), and whether it can become a piece entry of its own or stays in the order core. Propose the `BodyContext` fields and the position names. Do the same for each branch of `placeDetails`'s `if` chain: the detail kinds it covers, and whether it can become a detail entry. Then, for each remaining unit of `reading-realizer.md` (phases 12 to 18, from its *Implementation plan*), name the table or tables its family will plug into. Write the map to `docs/proposals/run-state/realizer-tables/body-map.md`, at most about 120 lines; the report gives its path and a five-line summary.  
**May edit:** `docs/proposals/run-state/realizer-tables/body-map.md`.

### Phase 2: terms, the clause body and details onto entries

**Wave.** R3b, R3c and R3d, each briefed with R3m's map and R3a's helpers. Each owns one consumer file and the new files it splits out: `terms.ts`, `claim.ts` and `details.ts`. `claim.ts` calls `roleTerm`, `verbTerm`, `predicateTerm` and `plainWord` from `terms.ts`, and `placeDetails` from `details.ts`, so R3b and R3d keep those exports and their signatures. With the signatures fixed, no unit needs another's output.

**R3b. Terms onto entries.**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
Add `TERM_REALIZERS` and move each case of `roleWord`'s `switch` to a term entry in its own file (`terms-pronoun.ts`, `terms-special.ts`, `terms-blank.ts`, `terms-list.ts`, `terms-number.ts`, `terms-thing.ts`), with its helpers, using `npm run move-decl`. `roleWord` keeps the bar check, the own-frame skip and the tag wrap, then calls the table, or throws `noRule` for a kind with no entry. `terms.ts` keeps its exports and their signatures.  
**May edit:** `src/realize/terms.ts`, new `src/realize/terms-*.ts` files and their tests, `src/realize/numbers.ts` (moved imports only), `src/realize/lists.ts` (moved imports only), the `src/realize/*.test.ts` files that import a moved declaration (imports only).

**R3c. The clause body onto positions.**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
Per R3m's map: write `src/realize/body-order.ts` with the two orders as named positions, each with its anchor (the comments in `bodyPieces` give them), and a `BodyContext` type. Move each piece R3m marked separable into a piece entry in its own file (`body-*.ts`), using `npm run move-decl`. The stand-in words go in their own file, since `reading-realizer.md`'s stand-in unit extends them. `bodyPieces` keeps the order core, fills its own positions, runs the piece entries and joins the positions in the order `body-order.ts` gives. If R3m's map does not fit the code once the work starts, stop at the first item boundary and report what differs.  
**May edit:** `src/realize/claim.ts`, `src/realize/body-order.ts`, new `src/realize/body-*.ts` files and their tests, `src/realize/frames-hinge.ts`, `src/realize/frames-say.ts` and `src/realize/frames-occasion.ts` (the placement functions `bodyPieces` calls, moved or re-typed only).

**R3d. The detail chain onto entries.**  
Agent `proposal-worker`, `model: opus`, effort `medium`.  
Per R3m's map, move each branch of `placeDetails`'s `if` chain that keys on one detail kind into a detail entry in its own file (`details-*.ts`): the adverb, the hosted relation, the extra-noun hook, the range and in-clause hook. Keep a branch in place when it keys on more than the kind, and say why in its comment. `placeDetails` keeps its export and signature.  
**May edit:** `src/realize/details.ts`, new `src/realize/details-*.ts` files and their tests.

### Phase 3: notes and the reading-realizer plan

**Wave.** R3e and R3f. R3e writes the meta notes and procedure steps; R3f rewrites one proposal. They share no file, and both work from the merged code of phase 2.

**R3e. Notes and procedures.**  
Agent `proposal-worker`, `model: opus`, effort `medium`.  
In `realizer.md`, add a *Code* section: the five tables, the entry helpers, body positions and who may add one, leaf order numbers, and how to add a family (new file, entry, test, `npm run realizer-tables -- --write`). Point to it from [code layout](../../meta/code-layout.md). In `proposals.md`, add `npm run realizer-tables -- --write` to the steps after the last merge under [commits](../../meta/procedures/proposals.md#commits), and the `*.generated.ts` tables to the tool-written files of [rebase before the final check](../../meta/procedures/proposals.md#rebase-before-the-final-check). Report, as exact old and new text for the orchestrator: the line `.claude/agents/proposal-worker.md` needs (a wave unit runs `--write` and never stages a `*.generated.ts` file), and an `AGENTS.md` *Never by hand* clause for the realizer tables.  
**May edit:** `docs/meta/realizer.md` (a new *Code* section only), `docs/meta/code-layout.md`, `docs/meta/procedures/proposals.md`.

**R3f. Rewrite the reading-realizer plan.**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
Rewrite the *Implementation plan* of `docs/proposals/in-progress/reading-realizer.md` from phase 12 on, working from R3m's per-unit table map and the merged code. Read its headings first and only the ranges it rewrites.
- **Drop the dispatch lines:** a family unit now adds new files only, with entries.
- **Drop each *Owns* line** that only kept two units out of one file's switch or array.
- **Keep the registry file** for what is still shared: `realizer.md` rows and *Gaps*, *Core needs*, *Ratchet*, *Unblocked*, and a new body position (name the one unit per wave allowed to add one).
- **Keep the core lane** for the reader, `meaning.ts` and the shared spelling files.
- **Update the digest:** the new-file rule, entries, `realizer-tables -- --write` in the worktree, never staging a `*.generated.ts` file.
- **Update the commit steps:** add the fenced `realizer-tables --write` after the merge.

Where the tables free a file that kept two units apart, re-cut the phases so waves are fuller, keeping a phase at no more than four units. Do the same for any phase whose units now share no file. Keep every item's text, *Fields:* rows and **May edit** intent. Set its Status line: phase 12 is next, and the plan was rewritten on the tables of `realizer-tables.md`.  
**May edit:** `docs/proposals/in-progress/reading-realizer.md`.

**Phase 3 close.** *Orchestrator.* Apply R3e's `.claude/agents/proposal-worker.md` and `AGENTS.md` lines. Run the final gate. Then move this file per [folder and links](../../meta/procedures/proposals.md#folder-and-links) once `realizer.md` and `proposals.md` own the result.

### Rule digest (copied into every brief)

- **Worktree.** Your brief gives your worktree's absolute path `<wt>`. Start every Bash command with `cd <wt> && ` and give every Read, Edit and Write path as `<wt>/…`. Never run a full `npm run verify`, `npm run build` or a full `npm test`.
- **No behavior change.** Your worktree holds the round-trip counts the orchestrator saved; never run `--save`. `npm run round-trip -- --diff` must print no change, and `npm run spell-docs` must give the count your brief names. If either moves, undo the last step and find why before going on.
- **Move code with tools.** Move top-level declarations with `npm run move-decl` (`--method` for a class method), never by cutting and pasting. Measure first with `npm run deps` when a move crosses files.
- Keep every export another file imports, with its signature, unless your **May edit** list holds every importer (`npm run -s deps -- --importers FILE`).
- Before opening a realizer file, run `npm run -s outline -- src/realize --exports` for the code map; then read only the ranges you need.
- Keep files under the [code layout](../../meta/code-layout.md) soft target of 800 lines.
- Tests keep their expectations. A test may change only its imports, or move with the code it tests. A new test file covers each new entry file.
- After adding or moving an entry, run `npm run realizer-tables -- --write`; never stage its output (`*.generated.ts`).
- **Checks.** At the end of the unit run `npm run verify -- --changed`, `npm test -- FILE` for each test file you added or changed, and `npm run round-trip -- --diff`, each in its own Bash call. On a new error, read only that line of `tmp/logs/verify-last.log`.
- If a `run.test.ts`, `src/game/` test or solver golden changes outcome, stop and report.
- Do not commit. Do not edit `AGENTS.md` or files under `.claude/`; report each change they need as exact old and new text. Do not run `npm run test-doc-reads -- --write`; the orchestrator runs it after the merge.
- **Turn cap: 40 tool calls.** Count your tool calls. At the first item boundary after 40, stop even if items remain: leave the tree green, run `npm run verify -- --changed`, and report **left:** as steps for a fresh worker. Past 40, finish only an item that needs one or two more edits.
- **Report** (about 150 words): done (one line); the files added, as a count; the entries added per table; the `verify --changed` and `round-trip --diff` lines; `AGENTS.md` or `.claude/` lines; skips with reasons; **left:**; **inefficient:**.

### Commits

The orchestrator commits each unit in its worktree as its worker reports. It stages only the files on the unit's **May edit** list, never a `*.generated.ts` file, and names the commit `realizer-tables <ID>: <what it did> [skip-cd]` with the co-author line. Then it merges with `npm run unit-worktree -- merge <ID>`. After the last merge of a phase, in this order:

1. `npm run realizer-tables -- --write`, committed alone and named by its command (from phase 1 on: R3a's first output lands here too).
2. `npm run test-doc-reads -- --write` on the wave's new test files, committed alone.
3. The [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check), the full `verify`, and `round-trip --diff`.
4. The consolidated proposal, one commit.

Phase 3 adds one commit for the orchestrator's `AGENTS.md` and `.claude/` edits. Expected: 7 unit commits, 3 table commits, up to 3 test-doc-reads commits, 1 `AGENTS.md` and `.claude/` commit, and 3 consolidation commits.

## Open decisions

None open. Settled by the agent 2026-12-01 (code shape): the generated tables are committed but written only by the tool, they sit beside their consumers rather than in `src/generated/`, and leaf order is an explicit number on each entry; see [the generator](#the-generator).
