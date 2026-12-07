# `parse.mjs --rejections`: print a failed parse's rejection id

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `optimization.md`, the story `parse-cli-rejection-id.md` (all of it): a flag `--rejections` on `node scripts/parse.mjs` that puts a failed parse's rejection id on its error line and in its `--json` error object, so survey and rows units stop writing a scratch script to find it. Without the flag, output is byte-identical (`optimization.md#charter`; the story's settled decision 1). Nothing is handed back.
**Related:** `src/parse/cli-args.ts`, `src/parse/cli-report.ts`, `src/parse/cli.ts`, `docs/meta/grammar-tables.md`.
**Depends on:** none.

## Implementation plan

One phase of one worker unit: three small code files, their two tests and one sentence of an editor note, too small to pay two cold starts. The three code files stay in one unit because `cli.ts` reads the new names of the other two, so a split would leave a worktree that fails `tsc`. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`9174aae`), 2026-12-07:

- `src/parse/enforce.ts` lines 76-88: `class ConstructionError extends SentenceParseError` has `readonly rejection: RejectionId` (set from its first constructor argument) and a message `${detail}: ${summary} — ${anchor}`. No other parse error class carries a rejection id; `WordParseError` (`src/parse/word.ts`) does not.
- `src/parse/cli-args.ts` (74 lines): `PARSE_FLAGS` lines 3-12, `ParseCliOptions` lines 14-26, defaults lines 31-41, the boolean flags lines 52-59, the combination checks lines 64-72.
- `src/parse/cli-report.ts` (60 lines): `ReportOptions` lines 13-17; `describeError` lines 32-36 (`ERROR word "<w>": <message>` for a `WordParseError` with a word, else `ERROR <first line of message>`, each through `withShape`); `reportInput` lines 38-60 calls it at line 44 (the failed parse) and line 52 (the `no gloss:` line, which strips `ERROR `). The one other caller of `reportInput` is `src/agent/ageben.ts` line 54, which passes `{ checkAmbiguity, constructions, checkLexicon }` and must not need an edit.
- `src/parse/cli.ts` (139 lines): `USAGE` lines 16-31; the options destructured on line 44; the gloss report calls `reportInput` on line 87; single-input `--json` prints `describeError(error)` to stderr on line 115; several inputs with `--json` push `{ input, error: <message> }` on line 134.
- `docs/meta/grammar-tables.md` line 277 is the **Survey** step of the batch template (the story's *about line 148* is stale). `rejection probe` appears nowhere under `docs/meta/` or `.claude/agents/`, so no paragraph is dropped unless the worker's grep finds one.
- A rejected input whose error is a `ConstructionError`: `node scripts/parse.mjs 'hanurul.'` prints `  ERROR hanurul: a body with no verb and no subject + predicate is a short reply, … — fill-ask-jobs.md#short-replies` and exits 1; `hanurul.` is a `reject` of a `shortReplyNoSentence` row in `src/grammar/fill-ask.ts` (line 122). A word-level error: `zahelan howr voguvol.` (`ERROR word "howr": …`).

### Phases

- **P1 The flag.** Units: R1. It is the only phase and the only unit, so no file is shared and nothing waits on another unit's output. Before launching R1, the conductor runs, in its own checkout (the pre-change tree), each in its own Bash call in the foreground: `npm run verify -- --baseline --reuse` (it falls back to a full baseline when it cannot reuse), then `npm run engine-diff -- --save --reuse`, then saves the flagless outputs of [the byte check](#checks). After the merge, it runs [the checks](#checks) in order. This is the last phase.

### Units

**R1 Add `--rejections` to `parse.mjs`.**
Agent `worker`, `model: sonnet`, effort `medium`. No procedure. Design: `optimization.md#charter` (output never changes without the flag).
(1) Before any edit, in your unit worktree: `npm run engine-diff -- --save --reuse`. Then save the flagless outputs, each with its exit code: `node scripts/parse.mjs 'hanurul.' 'zahelan howr voguvol.' 'zahelan howar voguvol.' > tmp/scratch/rej-before-report.txt 2>&1; echo "exit $?" >> tmp/scratch/rej-before-report.txt`, the same with `--json 'hanurul.'` into `rej-before-json1.txt`, and with `--json 'hanurul.' 'zahelan howr voguvol.'` into `rej-before-json2.txt`. Then make the change, by Edit calls after reading each slice: in `src/parse/cli-args.ts`, add `"--rejections"` to `PARSE_FLAGS`, a `rejections: boolean` field with a doc comment (*Print a failed parse's rejection id*), default `false`, set by the flag; after the existing combination checks, leaving their messages as they are, throw `--rejections goes with the gloss report or --json, not --llm-prompt` when both are set. In `src/parse/cli-report.ts`, export `rejectionOf(error: unknown): string | undefined` (the `rejection` of a `ConstructionError`, imported from `./enforce.js`, else `undefined`); give `describeError` a second parameter `options: { rejections?: boolean } = {}`, and when `options.rejections` and `rejectionOf(error)` is defined, write `ERROR [<id>] <first line of message>` in place of `ERROR <first line of message>`, still through `withShape`; an error with no id keeps its line as it is. Add an optional `rejections?: boolean` to `ReportOptions`, and pass it to `describeError` at the failed-parse line only (line 44); the `no gloss:` line stays as it is. In `src/parse/cli.ts`, destructure `rejections`, pass it to `reportInput` (line 87) and to `describeError` (line 115), and in the several-input `--json` branch (line 134) add `rejection: <id>` after `error` only when the flag is set and the error has an id. In `USAGE`, add `[--rejections]` after `[--json]` on line 17, and after the `--json` line a line in the same column: `  --rejections       print a failed parse's rejection id: ERROR [<id>] <message>; with --json, "rejection" beside "error"`. Do not touch `src/agent/ageben.ts`. Tests: in `src/parse/cli-args.test.ts`, `--rejections` reads `true`, its absence `false`, and it throws `/goes with the gloss report/` with `--llm-prompt`. In `src/parse/cli-report.test.ts`, `reportInput("hanurul.", tables, { ...plain, rejections: true }).lines[1]` matches `/^ {2}ERROR \[shortReplyNoSentence\] hanurul: /`, and the line without the flag equals it with `[shortReplyNoSentence] ` removed; the word error `zahelan howr voguvol.` with the flag still matches `/^ {2}ERROR word "howr": /`; `describeError(new ConstructionError("shortReplyNoSentence", "x"), { rejections: true })` starts `ERROR [shortReplyNoSentence] x: `. If `hanurul.` prints another id, use the id it prints and say so in the report.
(2) In `docs/meta/grammar-tables.md`, at the end of the **Survey** step (line 277), add one sentence: a probe sample of a rejected sentence runs `node scripts/parse.mjs --rejections`, whose error line reads `ERROR [<id>] <message>` and whose `--json` error object gains `rejection`, so no unit writes a script of its own to find the id. Run `git grep -n -i "rejection probe" -- docs/meta .claude/agents`: a hit under `docs/meta/` that tells conductors to write a *rejection probe* paragraph into briefs is deleted if it is in `docs/meta/grammar-tables.md`, and any other hit is reported as exact old and new text (none is expected). Then rerun the three commands of item 1 without the flag into `rej-after-*.txt` and `cmp` each pair: all three identical. Then run them once with `--rejections` and paste the `hanurul.` lines in the report (the report line, the single `--json` stderr line, and the batch's `hanurul.` object). Then `npm test -- src/parse/cli-args.test.ts`, `npm test -- src/parse/cli-report.test.ts`, `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), each in the foreground in its own Bash call. Then report; the conductor commits.
**May edit:** `src/parse/cli-args.ts`, `src/parse/cli-args.test.ts`, `src/parse/cli-report.ts`, `src/parse/cli-report.test.ts`, `src/parse/cli.ts`, `docs/meta/grammar-tables.md`.

### Rule digest

> Story `parse-cli-rejection-id` (epic `optimization.md`): add `--rejections` to `node scripts/parse.mjs`, so a failed parse's error line reads `ERROR [<rejection id>] <message>` and a `--json` error object gains `rejection`. The id is `ConstructionError.rejection` (`src/parse/enforce.ts`).
>
> - Output never changes without the flag: every `parse.mjs` invocation that does not pass `--rejections` prints the same bytes and exits with the same code as before, including the existing usage-error messages. Only the usage text gains the flag's lines. An error with no rejection id prints as before even with the flag.
> - Engine checks: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Then `npm run round-trip -- --check`, which says whether the change raised the ratchet and writes nothing.
> - Only the conductor commits; a worker never does.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read a slice with the Read tool before you Edit it: an Edit on an unread file fails. Match the surrounding code's formatting by hand; no prettier. Edits by Edit calls, never a heredoc, `sed -i` or `-e`. Run `.ts` probes with `npx --no-install tsx`, never plain `node`; tests with `npm test -- FILE`, never a bare `tsx --test`.
> - Read slices, not whole files. Run each long command (`npm run verify`, `npm run engine-diff`, `npm run round-trip`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, `src/agent/ageben.ts`, and every file not on your **May edit** line.
>
> *Report* (about 120 words): done: one line | files: count, with lines added and removed in each | byte check: the three `cmp` results | flagged output: the three `hanurul.` lines | check: the two `npm test` lines, the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | the `rejection probe` grep result | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`parse-cli-rejection-id.md`), run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before R1's launch** (the pre-change tree): `npm run verify -- --baseline --reuse`, then `npm run engine-diff -- --save --reuse`, then the byte check's flagless outputs: the three commands of R1's item 1, into `tmp/scratch/rej-conductor-before-*.txt`.
- **R1:** its byte check, two `npm test -- FILE` runs, scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, per its items.
- **After the merge:**
  1. `git diff --stat` against the commit before R1's: the six files of R1's **May edit** line at most.
  2. The byte check: the same three commands into `tmp/scratch/rej-conductor-after-*.txt`, and `cmp` each pair: identical.
  3. `npm run engine-diff -- --diff`: no difference.
  4. `npm run round-trip -- --check`: no change.
  5. One full `npm run verify` against the phase's baseline. It runs the build and `npm test`, which covers the two test files and the story's `verify -- --changed`, so it is the final check; don't run `npm test` or `npm run build` before or after it.

### Commits

Two commits: R1's change, `parse.mjs --rejections: print a failed parse's rejection id`, and the phase-end consolidation of this plan and the epic's Status line ([consolidate](../../meta/procedures/conducting.md#consolidate)).

## Open decisions

None open. Settled in this plan, autonomous: `--rejections` with `--llm-prompt` is a usage error, checked after the existing combinations so their messages stay; an error with no rejection id keeps its plain line under the flag; the `no gloss:` line takes no id.
