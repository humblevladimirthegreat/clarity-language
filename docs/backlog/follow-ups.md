# Follow-ups

Small fixes someone noticed and left alone: a dead link, a stale name, a page that disagrees with the code, a file past its size limit, a tooling bug with an obvious fix. The `follow-ups.md` standing epic reads this file: when it has a priority and nothing ready, its refill groups similar items into stories and removes the items it wrote ([standing epics](../meta/procedures/backlog.md#follow-ups)).

An item belongs here when it needs no design decision and about one phase of work at most. A design question goes to an epic's **Open decisions** or an idea ([ideas.md](../meta/procedures/ideas.md)); a waste of tokens or time goes to a phase report's *Inefficient* line, or to the retro.

Add an item as one bullet at the end of `## Items`: the date, where it was found in parentheses (a plan and phase, a retro, or *user*), then what is wrong and where, with file and line when known. Git merges this file by keeping both sides' lines (`.gitattributes`).

## Items

- 2026-12-14 (`follow-ups-refill-2026-12-14`, area 1 checker): `npm run round-trip -- --variants --check` exits 1 on `main` with variant-ratchet rises (for example `overlay:evidential:th` 35 → 83); sort the rises (coverage or regression) and lower or fix the variant ratchet.
- 2026-12-14 (`verify-and-test-tooling-fixes`, session build, leaf L4): in `--summaries` mode `scripts/outline.ts` (about line 516) calls `outlineCode(file, …)` for each code file and drops the lines it returns, so a code file prints nothing there; print them or stop computing them.
- 2026-12-14 (`verify-and-test-tooling-fixes`, session build, leaf L7): the main checkout's `tmp/logs/test-times-1..4.json` from the last full run are 0 bytes (written 11:47–11:48), so `npm run test-times` skips them as cut by a second writer and has no measured run; find which writer truncates them (`scripts/lib/test-times-reporter.mjs`, `scripts/test.mjs`), then run Part 7 step 1 of `verify-and-test-tooling-fixes.md` (old vs new rows' predicted packs) on a whole run.
- 2026-12-14 (`story-effort-required`, phase 1, leaf C1): five story files hold `effort` as their last frontmatter key, not in `FRONT_KEYS` order (after `from`, before `size`): `backlog-and-tool-cli-fixes.md`, `engine-follow-ups-2026-12-14.md`, `grammar-and-procedure-wording.md`, `recall-baseline.md`, `runner-tests-and-test-helpers.md` in `docs/backlog/stories/`; rewrite each in the canonical shape (`storyFileText`), and find which writer put it last.
- 2026-12-15 (`story-effort-required`, phase 3): `npm run -s test-doc-reads` lists seven test files with no current record that no story under way edits: `scripts/hooks/deny-run-queue.test.ts`, `scripts/hooks/inject-run-story-session.test.ts`, `scripts/lib/backlog-queue.test.ts`, `scripts/lib/run-queue-slots.test.ts`, `scripts/optimize.test.ts`, `scripts/run-queue-parallel.test.ts`, `src/interpret/translate.test.ts`; record them with `npm run test-doc-reads -- --write FILE…`, so the result cache can skip them.
