# Build the md-balance lint's editor without a DOM mount

**Status:** READY, 2026-12-08; planned by the run queue.
**Epic:** `optimization.md`, the story `md-balance-headless-editor.md` (all of it): build the TipTap editor of `scripts/lint-md-balance.mjs` with `element: null`, so `setContent` no longer renders each page into happy-dom. Kind `script-speed`, output byte-identical (`optimization.md#charter`). Nothing is handed back.
**Related:** `scripts/lint-md-balance.mjs`.
**Depends on:** none.

## Implementation plan

One phase of one unit: a three-line change to one script, with its before-and-after output proof. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`00cd0a621`), 2026-12-08. `scripts/lint-md-balance.mjs` is 477 lines. `installDom()` is lines 145-165 and is called on line 390, the first line of `main()` (line 389). Lines 407-408 are `const mount = document.createElement("div");` and `document.body.appendChild(mount);`; line 410 is `element: mount,` inside `new Editor({ … })` (lines 409-414). Line 422 is the `setContent` call and line 423 reads `editor.getJSON()`. The `finally` block calls `editor.destroy()` (about line 462), which stays. No comment in the file says the editor is mounted (`grep -n -i mount` finds only lines 407, 408 and 410), so no comment changes unless the edit itself leaves one stale. No test file imports or runs the script.

### Phases

- **P1 The headless editor.** Units: H1. It is the only phase and the only unit, so no file is shared. Before launching H1, the conductor runs `npm run verify -- --baseline --reuse` in its own checkout (the pre-change tree), in the foreground. After the merge, the conductor runs [the checks](#checks) in order. This is the last phase.

### Units

**H1 Build the editor with `element: null`.**
Agent `worker`, `model: sonnet`, effort `medium`. No procedure. Design: `optimization.md#charter` (output never changes), `optimization.md#kinds` (`script-speed`), `md-balance-headless-editor.md` (the story's body: the change and its Definition of Done).
(1) Before any edit, in your unit worktree: write the fixture `tmp/scratch/md-balance-fx/dup.md` with six paragraphs, separated by blank lines, that make TipTap give duplicate marks: `_*z*_`, `*_w_*`, `***x***`, `**_y_**`, `_**v**_` and `*a*/*b*` (use the Write tool). Then run, each in its own Bash call in the foreground: `node scripts/lint-md-balance.mjs > tmp/scratch/mb-before.txt 2>&1; echo $? >> tmp/scratch/mb-before.txt` and `node scripts/lint-md-balance.mjs tmp/scratch/md-balance-fx > tmp/scratch/mb-fx-before.txt 2>&1; echo $? >> tmp/scratch/mb-fx-before.txt`. Check with `grep -c` that `tmp/scratch/mb-fx-before.txt` holds at least one finding line; if it holds none, add paragraphs of nested emphasis to the fixture and rerun its command until it does. Read only the counts and the last line of each file, never the whole repo output. Then, not as a check, run `time node scripts/lint-md-balance.mjs > /dev/null` twice and note the times.
(2) Read `scripts/lint-md-balance.mjs` lines 385-432 with the Read tool, then by Edit calls: delete lines 407-408 (the `mount` div and its `appendChild`), change line 410's `element: mount,` to `element: null,`, and keep `installDom()` on line 390: TipTap's parse of HTML tokens inside Markdown (`generateJSON`) still uses the DOM. If a comment you touch or that sits beside the editor says it is mounted, update it; change no other line. Read `git diff` once: one file, two lines removed, one changed. Then run the two commands of item (1) again, writing `tmp/scratch/mb-after.txt` and `tmp/scratch/mb-fx-after.txt`, then `cmp tmp/scratch/mb-before.txt tmp/scratch/mb-after.txt` and `cmp tmp/scratch/mb-fx-before.txt tmp/scratch/mb-fx-after.txt`: both print nothing. A difference is a stop: report the first differing line and revert your edit. Then, not as a check, time the changed script twice as in item (1); expect about 3.3 s before to 1.9 s after. Last, run `npm run verify -- --changed` in the foreground, and report; the conductor commits.
**May edit:** `scripts/lint-md-balance.mjs`, `tmp/scratch/md-balance-fx/dup.md`.

### Rule digest

> Story `md-balance-headless-editor` (epic `optimization.md`): build the TipTap editor of `scripts/lint-md-balance.mjs` with `element: null` instead of a mounted `div`, so `setContent` stops rendering each page into happy-dom. The script's output does not change.
>
> - Output never changes: the script's output and exit code on the repo, and on the duplicate-marks fixture, are byte-identical before and after (`cmp` prints nothing). A difference is a stop, not something to fix by changing the lint.
> - Keep `installDom()`: TipTap's Markdown parse of HTML tokens still needs the DOM. Change only the editor's mount; touch no check logic.
> - The scratch files (`tmp/scratch/md-balance-fx/`, `tmp/scratch/mb-*.txt`) are not committed.
> - Only the conductor commits; a worker never does.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read a slice with the Read tool before you Edit it: an Edit on an unread file fails. Match the surrounding code's formatting by hand; no prettier. Edits by Edit calls, never a heredoc, `sed -i` or `-e`. Never use `git stash`.
> - Read slices, not whole files. Run each long command (`npm run verify`, each lint run) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 80 words): done: one line | files: count, with lines changed | check: the fixture's finding count, both `cmp` results, the two timings before and after, the `verify --changed` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`md-balance-headless-editor.md`), run as below, each command in its own Bash call in the foreground.

- **Before H1's launch** (the conductor, pre-change tree): `npm run verify -- --baseline --reuse`.
- **H1:** the fixture and the two before runs, the edit, the two after runs and both `cmp` (nothing printed), then its scoped `npm run verify -- --changed`, per its items.
- **After the merge** (the conductor):
  1. `git diff --stat` against the commit before H1's: `scripts/lint-md-balance.mjs` only.
  2. `node scripts/lint-md-balance.mjs`: prints `lint-md-balance: ok (N file(s))` and exits 0.
  3. One full `npm run verify` against the phase's baseline. It runs the build (with its `lint md balance` job) and `npm test` (the story's last proof command), so it is the final check; don't run `npm test` or `npm run build` before or after it.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. H1's commit, made by the conductor: `md-balance-headless-editor H1: build the md-balance lint's editor without a DOM mount [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.
