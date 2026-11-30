# Parallel proposal units, one git worktree each

**Status:** IN PROGRESS, 2026-11-30. Phases 1 and 2 done; every planned unit has landed. Phase 1: U1 `74ac0c1`, U2 `497e624`, U3 `3ee3d5e`, O1 `8b2aaaa`, U4 `fa41dea`. Phase 2 (agent phase executor): U5 `1046949` (`npm run unit-worktree`), U6 `26f80c9` (`npm run verify -- --changed`), U7 `72f3596` (policy pages), O2 `68812c7` (agent files and `AGENTS.md`). Final gate: `verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 565s)` against the phase-start baseline of 0 error keys. Smoke wave O3, 2026-11-30, on a deleted `smoke/parallel` branch: three haiku workers in S1–S3 took 45 s, 72 s and 72 s (all done 1 min 35 s after `add`); `--changed` lines: S1 and S2 `PASS … (2 pages, 0 test files; 22s)`, each after one rerun for a stale cheat-sheet block, and S3 `PASS … (1 pages, 0 test files; 38s)`; `merge` picked one commit per unit with no conflict, and one `cheat-sheet-blocks --write` produced both adjacent rows; full verify `PASS, 0 new … (every job passed; 486s)`; peak memory 5.53 GB RSS (6.59 GB counting page cache); the lock waited: a `npm run build` started in S3 during the verify printed the waiting line, then passed. Left: the two open decisions below. When they are settled and applied, delete this proposal: the policy pages own the rules, and the memory figures are in `proposal-plans.md` § Where the tokens go.

**Related:** [running with subagents](../../meta/procedures/proposals.md#running-with-subagents); [phase executor](../../meta/procedures/full-execution.md#phase-executor); `.claude/agents/checkpoint-writer.md`, `.claude/agents/proposal-worker.md`; [verify.ts](../../../scripts/verify.ts), [changed-scope.ts](../../../scripts/lib/changed-scope.ts).

**Depends on:** none.

**Design authority:** none. Tooling and editor process only.

## Open decisions

Both are **blocking** (process: they change an agent file or procedure page in a way the plan does not spell out). No later phase builds on them.

**1. How does a checkpoint unit see its rows resolved?** O2 switched `checkpoint-writer.md`'s gate to `npm run verify -- --changed --allow-generate`, as policy item 8 said. But `--changed` runs no site build, so it cannot show the checkpoint rows' errors resolved, and the agent file's bullet *Decision-item lints … only show at build time: run `--fast` once after drafting decision items* has no scoped form, since `--changed` refuses `--fast`. That bullet was left as it was.
- (A) Checkpoint units run only as a tail unit, or in a phase of their own, with the orchestrator's full verify as their gate; the bullet then drops `--fast`.
- (B) A checkpoint-writer keeps one `npm run verify -- --fast --allow-generate`, which waits on the heavy lock when another build holds it.
- (C) `--changed` gains the checkpoint and decision-item checks for the changed pages, so the writer sees its rows without a site build.
**Recommendation:** (A) (medium, from U7's write-up): a wave's four scoped checks keep their memory margin, and checkpoint work already reads the merged pages it drills. (C) would be better if those checks can run without the site build; nobody has measured that.

**2. Generated cheat-sheet blocks inside a wave unit.** In the smoke wave, both workers that edited a `closed-words.csv` row failed their first `--changed` run on the stale generated block in `to-english.md`, ran `npm run cheat-sheet-blocks -- --write` themselves, and reran (one extra check each). The orchestrator staged only their **May edit** files, so the regenerated block died with the worktree, as policy item 4 intends.
- (A) Briefs for units that edit a data file behind a generated block say to run its `--write` before `--changed` and to leave the output uncommitted.
- (B) `--changed` with `--allow-generate` treats a stale generated block as expected when the unit's changed files include its source.
- (C) Leave it: one extra 22-second check per such unit.
**Recommendation:** (B) (medium): the worker cannot forget it, and the orchestrator regenerates after the merge anyway; (A) needs every brief writer to remember.

## Background

### Problem

Rule 9 used to forbid running two `proposal-worker`s at once because "parallel builds clash in `dist/`". The real limit was memory: two full verifies at once hit the cgroup limit and one reported false errors. This proposal cut one verify's peak (one test shard), added a lock so a second heavy run waits, gave workers a scoped check (`verify --changed`), and a worktree tool (`unit-worktree`), and rewrote the policy so a phase is one wave of up to four parallel units plus an optional tail.
