---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "split",
  "audit": "auto"
}
---
Split the two hand-written test files over the 1500-line ceiling, `scripts/runner-ui.test.ts` and `scripts/backlog.test.ts`, at clean points, by [splitting a file](../../meta/code-layout.md#splitting-a-file).

**Findings:**

- `source-size: scripts/runner-ui.test.ts:1501: 1531 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`
- `source-size: scripts/backlog.test.ts:1501: 1501 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

**The change.** Every test keeps its name and its assertions; only its file changes.

1. `scripts/runner-ui.test.ts` (1531 lines) has five top-level `describe` blocks: *runner-ui server* (140), *runner-ui server, on recorded git* (740), *what a long-lived process does about a store at another version* (913), *runner-ui page* (1008-1520) and *runner-ui arguments* (1522). Move *runner-ui page* whole, about 510 lines, to a new `scripts/runner-ui-page.test.ts`: it tests the page's pure view functions and uses none of the file's server state (`root`, `ui`, `launches` and the rest, 49-78) nor `setUp` / `tearDown`.
2. `scripts/backlog.test.ts` (1501 lines) has eight banner groups. Move the last, *Done and removed stories* (the banner at 1192 to the end: the `describe` blocks *backlog: done*, *cut*, *pause*, *abort* and *remove*, about 310 lines), to a new `scripts/backlog-done.test.ts`, its banner moved by hand.
3. That group uses `checkout`, `cli`, `agentCli`, `refused`, `liveRunner` and `cleanup` (29-64), which the other groups use too, and `cloudRefusal` and `sessionRefusal` (51-52), which only it uses. Move the last two with it. Move the shared ones, with the `root` they close over and `NO_GIT`, to one helper module under `scripts/lib/` that both files import, never copied. The file is marked `// test-process: own` (27), so each file runs in a process of its own and the module's `root` is never shared; mark the new file the same way.
4. `describe` blocks are no declarations, so `move-decl` moves only the helpers. Move the blocks by the fallback of [splitting a file](../../meta/code-layout.md#splitting-a-file), step 3: a script under `tmp/scratch/` that copies line ranges and asserts where each starts and ends, then imports fixed from the `tsc` errors. Check each move with `npm run -s deps -- --check-move REV:FILE NEWFILES…`.
5. Each file has a row of 1 in `scripts/lib/test-processes.tsv`. Run `npm run test-processes -- FILE` on the four files: the test that starts the process keeps its count, in the file it now sits in, and the total does not rise (`--write FILE` for a row that moves). Record the changed and new test files with `npm run test-doc-reads -- --write FILE…`.

**Files:** `scripts/runner-ui.test.ts`, `scripts/runner-ui-page.test.ts`, `scripts/backlog.test.ts`, `scripts/backlog-done.test.ts`, the helper module of step 3, `scripts/lib/test-processes.tsv`, `scripts/lib/test-doc-reads.json`

## Definition of Done

- `npm run -s hygiene -- --check source-size` lists none of the story's files.
- `npm run -s deps -- --check-move` passes for both splits, and the two files run the same tests, by name and count, as the two before them.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
