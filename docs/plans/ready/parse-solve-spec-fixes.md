# Small parser and solver fixes, and the Ageben spec leftovers

**Status:** READY, 2026-12-08, planned by the run queue.

**Epic:** `follow-ups.md`, story `parse-solve-spec-fixes.md` (both parts: 1. parse-solve-small-fixes; 2. ageben-spec-followups)

**Related:** [ageben-spec.md](../../meta/ageben-spec.md), [retie.md](../../meta/procedures/retie.md), `src/interpret/solve-questions.ts`, `src/parse/word-shape-rows.ts`, `src/interpret/cli.ts`, `src/spec/`.

## Implementation plan

The story's body is the design: its quoted items, *The change* of each part and each part's **Definition of Done**. The story file sits under `docs/backlog/stories/`, outside the cite path of an **Epic:** plan, so the units below state what they need from it; the line numbers here were checked against the tree on 2026-12-08. The story's step on the `bl-` error is out (the epic's user decision of 2026-12-08, written up as the idea `bl-span-body.md`). The two parts share no file and no item reads another's output, so the story's part order needs no cut: one phase.

At the end of the phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### Phases

- **Phase 1, all eight items.** Units: S1, W1, L1, C1, T1, R1. Then the steps in [after the merge](#after-the-merge).
  - Ownership: S1 holds the solver's `solve-questions.ts` and `solve.ts`; W1 the parser's `word-shape-rows.ts`, its test and `word.ts`; L1 the lending fixture and `retie.md`; C1 `src/interpret/cli.ts` and its test; T1 the spec IR's topic (`types.ts`, `ir.ts`, `render.ts` and their tests, and `prompt.test.ts`, which asserts the topic's shape); R1 `readback.ts`, its test and its new fixtures. No file sits on two lists.
  - None needs another's output: T1 and R1 do not read `lending.spec.ab` (only `src/spec/check.test.ts` does, and it asserts no sentence of it), and C1's change is to `conversationLog`, which no `src/spec/` file calls.

### Units

**S1 Name the solver's frame filter for what it keeps, and unlink a moved constant** (phase 1).
Agent `worker`, `model: sonnet`, effort `medium`. No procedure.
(1) The solver's `isQuestionForce` (`src/interpret/solve-questions.ts` line 17, exported) returns a reading's frames that are neither force frames nor question MAYs, the opposite of what its name says. Rename it `framesBesideAsk` and update its two callers: `solve-questions.ts` line 86 and `src/interpret/solve.ts` (the import on line 30 and the call on line 300). Leave the parser's `isQuestionForce` (`src/parse/resolve.ts` line 194), its import and registration in `src/interpret/predicate-fns.ts` (lines 37 and 80) and the `predicate: "isQuestionForce"` in `src/grammar/speech/more-turns.ts` alone: they name the parser's function. Afterwards `grep -rn 'isQuestionForce' src/interpret` prints only `predicate-fns.ts` lines; report it.
(2) `src/interpret/solve.ts` line 41, the doc comment of `maxBytes` in `SolveOptions`: replace `{@link MAX_PROGRAM_BYTES}` with `` `MAX_PROGRAM_BYTES` (`solve-clingo.ts`) ``, plain text, so `solve.ts` gains no import for a comment. Run `npm test -- src/interpret/solve.test.ts`.
**May edit:** `src/interpret/solve-questions.ts`, `src/interpret/solve.ts`.

**W1 Memoize the word-shape hit, cleared when a test swaps the rows** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/grammar-tables.md` (only if you need what a shape row holds).
(1) `parseWord` (`src/parse/word.ts` lines 45-67) calls `wordShapeHit(surface)` on every failed call, since `wordMemo` caches the Peggy error, not the `WordParseError`. In `src/parse/word-shape-rows.ts`, memoize `wordShapeHit` (line 62, `(text, options: { miss?: boolean } = {})`) by `text` and the `miss` option, caching a miss (`undefined`) as well as a hit, with a size cap the way `wordMemo` has one (`WORD_MEMO_CAP` in `word.ts`). Clear the memo whenever `withWordShapeRows` (line 47) sets its `override` (line 49) and when it restores it in its `finally` (line 53), so a test's swapped rows are never answered from the memo. `parseWord` keeps calling `wordShapeHit`; rewrite its comment at `word.ts` line 61 (*The rows are not memoized here: …*) to say the hit is memoized in `word-shape-rows.ts` and cleared when `withWordShapeRows` swaps the rows.
(2) Add a case to `src/parse/word-shape-rows.test.ts`, in the `describe("wordShapeHit")` block (line 88): a word that hits a fixture row inside `withWordShapeRows`, asked again after it returns, gets the grammar's answer (for example `geaxavuvul` hits `fixture.twoHookVowels` inside and not after), and the reverse, a word asked before the swap and again inside it gets the fixture's row. Run `npm test -- src/parse/word-shape-rows.test.ts src/parse/word.test.ts`.
**May edit:** `src/parse/word-shape-rows.ts`, `src/parse/word-shape-rows.test.ts`, `src/parse/word.ts`.

**L1 The lending fixture's spelling slips, and retie's note on spec fixtures** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/read-ageben.md` (*Parsing*, *Translating*); `docs/meta/ageben-spec.md` (the `*.spec.ab` format).
(1) `src/spec/fixtures/lending.spec.ab`: respell the sentences the audit in `src/spec/fixtures/lending.findings.md` found slips in, with the fixes it gives. R10 (`@ R10`, line 151): with resumes, `zunoxemunan danaxageran vayebel xan zunoxemunar demunal varuyol xan zunoxemunar dwuder voboham.` (findings line 39). L9 (line 52), D7 (line 75) and R6 (line 139): the forms the findings tables give (findings lines 50, 51 and 56): `harum` is the hinge *until*, so D7 and R6 take *on the due date* `herom blarum` or *by the due date* `habam blarum` as their English says. F12 (line 119): the published root `aboro` for *computes*. G1 (line 5): `analohaha` for *library* (findings line 103); the glossary's name and every later use of it stay consistent, so check whether G1's name word changes and, if it does, every line that uses it. Read the findings in slices (`npm run -s outline -- FILE` first). Check every new line in one batched `node scripts/parse.mjs --check-lexicon` call, and each changed sentence against its `= English` line in one `--llm-prompt` call; fix the `= English` line only where it no longer matches what the sentence says. Then check every sentence of the file: `grep -v -E '^(#|@|=|$)' src/spec/fixtures/lending.spec.ab | tr '\n' '\0' | xargs -0 node scripts/parse.mjs --check-lexicon` exits 0; report its last line. Run `npm test -- src/spec/check.test.ts` (the one test that reads the fixture). In `lending.findings.md`, leave the audit as it is.
(2) `docs/meta/procedures/retie.md` *Tests* (line 57): after the sentence ending *rebuilds the `solve-*.lp` golden of each one it changes.*, add word for word: "Spec fixtures (`src/spec/fixtures/*.spec.ab`) are retied the same way; they have no golden."
**May edit:** `src/spec/fixtures/lending.spec.ab`, `docs/meta/procedures/retie.md`.

**C1 `reading clashes` skips a spec file's id and English lines** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/interpreter.md` (only the CLI section, if needed).
(1) Reproduction: `node scripts/reading.mjs clashes src/spec/fixtures/check-solve-clash.spec.ab` → a `skipped: Expected …` line on stderr for each `@ id` line and each `= English` line. `conversationLog` (`src/interpret/cli.ts` line 292) reads the file through `parseConversation` (line 266), which takes every line that is not blank or `#` as a turn. Make `parseConversation` skip lines that start with `@` and with `=`, as the probe reader does (`src/interpret/probe.ts` lines 94-96: `=` skipped, `@` read as a tag), keeping each turn's file line number (`line: i + 1`) as now. Check first that no other caller of `parseConversation` (`grep -rn parseConversation src scripts`) feeds it a text whose turns start with `@` or `=`; if one does, skip the lines in `conversationLog` instead and report why.
(2) Add a test in `src/interpret/cli.test.ts`, beside the `conversationLog` cases (lines 92-101): a conversation text with `@ id` and `= English` lines gives only the Ageben turns, each with its own file line. After it, the reproduction prints no `skipped:` line; report its output's line count. Run `npm test -- src/interpret/cli.test.ts`.
**May edit:** `src/interpret/cli.ts`, `src/interpret/cli.test.ts`.

**T1 A readable topic heading in the rendered spec** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/ageben-spec.md` (*The IR*, and the render section).
(1) `renderSpec` (`src/spec/render.ts` line 79) heads each topic group `Topic <code>odoze</code>, ending …`, the raw root, which a reviewer who reads no Ageben cannot read. Add `gloss: string` to `SpecTopic` (`src/spec/types.ts` line 39, now `{ root, ending }`) and fill it in `topicOf` (`src/spec/ir.ts` line 22) with the topic word's gloss, the English the morph gloss gives that word's root (as `glossOf` in `ir.ts` or the lexicon behind it reads it; a root with no gloss gets the root itself). `topicKey` (`render.ts` line 16) keeps grouping by root and ending. `src/spec/prompt.ts` line 28 copies the topic as it is, so the prompt gains the gloss; that is wanted.
(2) In `renderSpec`, show the gloss beside the root: `Topic <code lang="x-ageben">odoze</code> (gloss), ending …`, the gloss escaped like the root. Update the tests that assert the topic's shape: `src/spec/render.test.ts` (lines 55 and 84), `src/spec/ir.test.ts` (line 50) and `src/spec/prompt.test.ts` (line 57). If `docs/meta/ageben-spec.md` states the topic's fields, report the sentence as exact old and new text: the conductor edits it. Run `npm test -- src/spec/render.test.ts src/spec/ir.test.ts src/spec/prompt.test.ts`.
**May edit:** `src/spec/types.ts`, `src/spec/ir.ts`, `src/spec/render.ts`, `src/spec/render.test.ts`, `src/spec/ir.test.ts`, `src/spec/prompt.test.ts`.

**R1 The read-back pairs identical text first** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/ageben-spec.md` (the read-back section).
(1) `readback` (`src/spec/readback.ts` line 78) pairs each spec sentence with the first unused summary sentence whose claim matches, in one pass, so a spec sentence can take a later sentence's copy and that later sentence shows as missing (`lending.findings.md`, *Pilot run*: D1~s10, R2~s21, R3~s23, P4~s28, and D9, R6, R9, P5 missing). Pair in two passes: first each spec sentence with an unused summary sentence of identical text (trimmed) whose claim matches (`pairOf` non-null), then each still unpaired spec sentence with the first unused match, as now. Keep `pairs` in spec order, so the existing tests' expected order holds.
(2) Add a test in `src/spec/readback.test.ts`: a spec of two sentences whose claims both match one summary sentence's claim, and a summary that holds the second spec sentence word for word after a sentence that matches the first only by claim; the second spec sentence pairs with its identical copy, and nothing is missing. Add the two fixtures it reads as `src/spec/fixtures/readback-twin-spec.spec.ab` and `src/spec/fixtures/readback-twin.spec.ab` (the `read` helper reads `readback-<name>.spec.ab`, line 13), written like `readback-spec.spec.ab`; check each Ageben line with one batched `node scripts/parse.mjs --check-lexicon` call. Run `npm test -- src/spec/readback.test.ts`.
**May edit:** `src/spec/readback.ts`, `src/spec/readback.test.ts`, `src/spec/fixtures/readback-twin-spec.spec.ab`, `src/spec/fixtures/readback-twin.spec.ab`.

### After the merge

1. Apply any `docs/meta/ageben-spec.md` sentence T1 reports, and commit it alone.
2. The story's proofs: `npm test -- src/interpret/solve.test.ts src/parse/word.test.ts src/parse/word-shape-rows.test.ts src/interpret/cli.test.ts`; `npm test -- src/spec` (files: list them with `ls src/spec/*.test.ts`); `grep -rn 'isQuestionForce' src/interpret` prints only `src/interpret/predicate-fns.ts` lines; `node scripts/reading.mjs clashes src/spec/fixtures/check-solve-clash.spec.ab 2>&1 | grep -c 'skipped:'` prints 0; `grep -v -E '^(#|@|=|$)' src/spec/fixtures/lending.spec.ab | tr '\n' '\0' | xargs -0 node scripts/parse.mjs --check-lexicon` exits 0.
3. The one full `npm run verify` against the phase's baseline, with no `npm test` before it; its `rerun:` line names the files to check a fix with.

### Rule digest (pasted into every brief)

> - The design is the story's, `parse-solve-spec-fixes.md` (a story file under `docs/backlog/stories/`): its quoted items, *The change* of each part and each part's **Definition of Done**. This plan's items restate what each unit needs; where they differ from the story, the plan's line numbers are the checked ones.
> - A unit that needs to change a file beyond its **May edit** list stops and reports. Files under `.claude/` and `docs/meta/ageben-spec.md` are the conductor's: report each edit there as exact old and new text.
> - Never run `git stash`: the stash stack is shared by every checkout and worktree. To set changes aside, copy the files under `tmp/scratch/` and copy them back.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`). Batch Ageben probes: one `parse.mjs` call for every form a unit checks.
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for each test file you wrote or changed (files, never a directory); never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A new or edited test file is recorded with `npm run test-doc-reads -- --write FILE…` only when its check says it has no current record.
> - Stop and report, without working around, when: a premise here no longer holds (a line number has moved is not one: find the text); skipping would leave the tree broken; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports renamed or changed, with their signatures), **conductor edits** (exact old and new text, or none), **proofs** (the outputs your items ask you to report), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `docs/meta/ageben-spec.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

### Checks

- **At the start of the phase:** `npm run verify -- --baseline --reuse`, then `npm run unit-worktree -- add` for the wave.
- **Each unit:** its scoped check, `npm run verify -- --changed`, and `npm test -- FILE` for each test file its items name, before its commit.
- **After the merge:** the steps in [after the merge](#after-the-merge). The full verify against the phase's baseline is the final check: no `npm run build` or `npm test` after it.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. About eight: S1, W1, L1, C1, T1, R1, the `ageben-spec.md` edit if any, the test-doc-reads record if any, and the plan's removal as it lands. Messages start `parse-solve-spec-fixes S1:` and so on (`parse-solve-spec-fixes phase 1:` for the conductor's edits and the landing), then the co-author line.
