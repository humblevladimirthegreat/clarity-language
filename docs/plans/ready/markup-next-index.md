# Keep each markup key's next position in `transformMarkdown`

**Status:** READY, 2026-12-08; planned by the run queue.
**Epic:** `optimization.md`, the story `markup-next-index.md` (all of it): `transformMarkdown` keeps each Markdown markup key's next position in a local array, so `nextMarkup` stops rescanning the page for every key at every step, and a new `src/retie/tokens.test.ts` proves the walk finds the same spans. Kind `lookup`, output byte-identical (`optimization.md#charter`). Nothing is handed back.
**Related:** `src/retie/tokens.ts`, `src/lint/ageben-docs.ts`, `src/lint/agent-summaries.ts`, `src/retie/markdown.ts`.
**Depends on:** none.

## Implementation plan

One phase of two units: M1 adds a local cache to one function of one file, and T1 writes the new test file, which compares the walk with a frozen copy of the old one and so passes on the tree before M1 and after it. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`24ef0945b`), 2026-12-08. `src/retie/tokens.ts` is 357 lines. `transformMarkdown` is lines 103-217; its loop calls `const next = nextMarkup(input, i);` on line 211, and it calls itself on line 131 (a summary comment's body, with `options`), line 183 (a backtick span of a longer run that holds backticks) and line 198 (a link or image label). `i` only grows inside one call, so a cached position at or after `from` is still the first one. `forEachMarkdownCodeSpan` is lines 228-239 and passes no options. The private helpers are `parseInlineLink` (262-288), `atLineStart` (290-294), `backtickRun` (296-300), `closingBacktickRun` (302-311) and `nextMarkup` (313-323, the six keys on line 314); `SUMMARY_LABEL_RE` is line 101. Callers: `src/lint/ageben-docs.ts` line 495 and `src/lint/agent-summaries.ts` line 186 (`forEachMarkdownCodeSpan`), `src/retie/markdown.ts` lines 269 and 273 (`transformMarkdown` with `{ summaries: true }`). `src/retie/retie-tokens.test.ts` (859 lines) exists but never calls `transformMarkdown` or `forEachMarkdownCodeSpan`, and there is no `src/retie/tokens.test.ts`. `docs/` holds 522 tracked `.md` files and none under a `.vitepress/` folder. Neither `scripts/lint-ageben-docs.ts` nor `scripts/lint-agent-summaries.ts` prints a timing, so their before and after output can be compared with `cmp`.

### Phases

- **P1 One scan per key.** Units: M1, T1. M1 edits only `src/retie/tokens.ts` and T1 only creates `src/retie/tokens.test.ts`, so they share no file; T1's reference walk is a copy of the fork commit's code and its test holds on either side of M1's change, so neither needs the other's output. Before launching them, the conductor runs `npm run verify -- --baseline --reuse` in its own checkout (the pre-change tree), in the foreground. After the merge, the conductor runs [the checks](#checks) in order. This is the last phase.

### Units

**M1 Cache the next position of each markup key.**
Agent `worker`, `model: sonnet`, effort `medium`. No procedure. Design: `optimization.md#charter` (output never changes), `optimization.md#kinds`, `markup-next-index.md` (the story's body: the change, its steps 1-4 and its Definition of Done). The new test is T1's, not yours.
(1) Before any edit, in your unit worktree, each command in its own Bash call in the foreground: `npm run engine-diff -- --save --reuse`; `npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache > tmp/scratch/markup-lint-before.txt 2>&1`; `npx --no-install tsx scripts/lint-agent-summaries.ts > tmp/scratch/markup-summaries-before.txt 2>&1`. Check with `wc -c` that both files are not empty; never read them whole. Then, not as a check, run `time (npx --no-install tsx scripts/lint-ageben-docs.ts --no-cache > /dev/null 2>&1)` once and note the time.
(2) Read `src/retie/tokens.ts` lines 103-110, 205-217 and 313-323 with the Read tool, then make the change as the story's steps 1-4 say: `transformMarkdown` declares `const nextAt: number[] = [];` before its loop and passes it on line 211 as `nextMarkup(input, i, nextAt)`; `nextMarkup` rescans key *k* with `input.indexOf(key, from)` only when `nextAt[k]` is `undefined`, or is at least 0 and below `from`, stores the result, keeps -1 as absent, and returns what it returns today (`from + 1` when the nearest key sits at `from`). Each recursive call (lines 131, 183, 198) is a new call of `transformMarkdown`, so it gets its own array with no further change. No module-level state. Keep the six keys in their order; a one-line doc comment on `nextMarkup` names the cache. Read `git diff src/retie/tokens.ts` once: one file, under 20 lines changed.
(3) Each command in its own Bash call in the foreground: the two lint commands of item (1) to `tmp/scratch/markup-lint-after.txt` and `tmp/scratch/markup-summaries-after.txt`, then `cmp tmp/scratch/markup-lint-before.txt tmp/scratch/markup-lint-after.txt` and `cmp tmp/scratch/markup-summaries-before.txt tmp/scratch/markup-summaries-after.txt`: each prints nothing. A difference is a stop: report the first differing line (`cmp` gives its byte offset; show that one line with `sed -n`) and revert your edit. Time the lint once as in item (1), not as a check; expect about 1 s less. Last, each in its own Bash call in the foreground: `npm run verify -- --changed`, then `npm run engine-diff -- --diff` (no difference), then `npm run round-trip -- --check` (no change to the ratchet). Report; the conductor commits.
**May edit:** `src/retie/tokens.ts`.

**T1 Test the markup walk against the old one.**
Agent `worker`, `model: sonnet`, effort `high`. No procedure. Design: `markup-next-index.md` (the story's body, its step 5). You write the test only; M1 changes `tokens.ts` beside you, and your test must pass on either version.
(1) Read `src/retie/tokens.ts` lines 76-323 with the Read tool, then write `src/retie/tokens.test.ts`. It holds a reference walk: a verbatim, frozen copy of the pre-change `transformMarkdown` (lines 103-217) with the private pieces it needs, `SUMMARY_LABEL_RE` (101), `parseInlineLink`, `atLineStart`, `backtickRun`, `closingBacktickRun` and the old `nextMarkup` (262-323), renamed with a `reference` prefix where they would clash, and a `referenceSpans(input)` that collects spans as `forEachMarkdownCodeSpan` does (lines 228-239). Import the types `CodeSpanMeta`, `TransformMarkdownOptions` and `MarkdownCodeSpan` from `./tokens.js` rather than copying them, and export no new name from `tokens.ts` for the test. Inside one `describe`, two tests compare the spans of `forEachMarkdownCodeSpan` with `referenceSpans` (each span's `index`, `kind`, `info`, `marker` and `text`): one on every `.md` file under `docs/` (read with `readdirSync(…, { recursive: true })` from the repo root, skipping `node_modules`; assert the count is above 400 rather than an exact number), the other on a fixture string with a ``` fence and a `~~~` fence (one with an info string and a comment marker before it, one unclosed at the end), an HTML comment, an inline span, a double-backtick span that holds a backtick, a `[label](url)` link with code in its label, an `![alt](src)` image, a lone `[` and a lone backtick with no close, and a key at the very first character. On a mismatch, assert on the first differing span only (its position in the list and both values), never on the whole arrays, so a failure does not print the corpus. Add a third test that runs `transformMarkdown` with `{ summaries: true }` and identity callbacks on the fixture plus a summary comment (`<!-- Agent summary: … -->` with a code span inside) and compares every code callback's `(text, index, meta)` with the reference's.
(2) Run `npm test -- src/retie/tokens.test.ts`: it passes on the unchanged code (a failure there is a bug in your copy, not in `tokens.ts`). Then, to show the test can fail, change one character of your copy's `referenceNextMarkup` (for example drop `"["` from its keys), run the test again and see it fail with one short message naming the first differing span, then undo that change and run it once more: it passes. Last, `npm run verify -- --changed` in the foreground. Report; the conductor commits.
**May edit:** `src/retie/tokens.test.ts`.

### Rule digest

> Story `markup-next-index` (epic `optimization.md`): in `transformMarkdown` (`src/retie/tokens.ts`), keep a local `nextAt` array, one entry per markup key, and pass it to `nextMarkup`, which rescans a key only when its cached position is unset or behind `from`; add `src/retie/tokens.test.ts`, which compares the walk's spans with a frozen copy of the old walk.
>
> - Output never changes: every span the walk finds is the same before and after, the two lint outputs are byte-identical (`cmp` prints nothing), `npm run engine-diff -- --diff` shows no difference, and `npm run round-trip -- --check` shows no change. A difference is a stop, not something to fix by changing the walk elsewhere.
> - Engine item: `npm run engine-diff -- --save --reuse` before the edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `verify -- --changed`, never in the background with a wait loop.
> - No module-level cache: browser entries reach `tokens.ts` ([browser entries](../../meta/code-layout.md#browser-entries)). Each call of `transformMarkdown`, recursive ones included, has its own array. Touch nothing in `tokens.ts` outside `transformMarkdown`'s loop and `nextMarkup`.
> - Test hooks (`beforeEach` / `afterEach`) only inside a `describe`, never at a test file's top level. A failing assertion names the first differing span, never the whole span list or a page's text.
> - The scratch files (`tmp/scratch/markup-*.txt`) are not committed. Never read them whole; use `wc -c`, `cmp` and `sed -n` on one line.
> - Only the conductor commits; a worker never does. `scripts/lib/test-doc-reads.json` is the conductor's: never run `test-doc-reads --write`.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read a slice with the Read tool before you Edit it: an Edit on an unread file fails. Match the surrounding code's formatting by hand; no prettier. Edits by Edit or Write calls, never a heredoc, `sed -i` or `-e`. Never use `git stash`. Run a `.ts` script with `npx --no-install tsx`, never plain `node`.
> - Read slices, not whole files. Run each long command (`npm run verify`, `engine-diff`, `round-trip`, each lint) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, `scripts/lib/test-doc-reads.json`, and every file not on your **May edit** line.
>
> *Report* (about 80 words): done: one line | files: count, with lines changed | check: M1: the two `cmp` results, the lint timings before and after, the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line; T1: the test's three runs (pass, the deliberate failure's message, pass), its line count, the `verify --changed` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`markup-next-index.md`), run as below, each command in its own Bash call in the foreground.

- **Before the launch** (the conductor, pre-change tree): `npm run verify -- --baseline --reuse`.
- **M1:** `engine-diff --save --reuse` and the two lint outputs before the edit, the edit, the two lint outputs after and their `cmp` (nothing printed), its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), per its three items.
- **T1:** the new test passing on the unchanged code, failing once on a broken copy and passing again, and its scoped `npm run verify -- --changed`.
- **After the merge** (the conductor):
  1. `git diff --stat` against the commit before the units': `src/retie/tokens.ts` and `src/retie/tokens.test.ts` only.
  2. `npm run test-doc-reads -- --write src/retie/tokens.test.ts`, which records the docs the new test reads; its output is its own commit.
  3. One full `npm run verify` against the phase's baseline. It runs the build and `npm test` (the story's last proof command), and so runs T1's test on M1's change for the first time: a failure there is M1's walk differing from the old one, a stop to report, not a test to loosen. It is the final check; don't run `npm test` or `npm run build` before or after it.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. M1's commit, made by the conductor: `markup-next-index M1: cache each markup key's next position in transformMarkdown [skip-cd]`.
2. T1's commit: `markup-next-index T1: test the markup walk against the old one [skip-cd]`.
3. The test record: `markup-next-index: record tokens.test.ts doc reads [skip-cd]` (`scripts/lib/test-doc-reads.json` alone).
4. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 4.
