# Tips from the runner-and-cloud-fixes build

**Status:** IDEA, 2026-12-11. Written by the retro after `runner-and-cloud-fixes.md` was built in one interactive session (`c7209097`) in its run worktree, with one worker leaf (L1). There are no phases and no retro pack. The ledger triage found no session for an interactive build (the follow-up for that is already listed), so the watch lines below judge each open entry against the session itself.
**Related:** [interactive-implementation.md](../../../meta/procedures/interactive-implementation.md), [conducting.md](../../../meta/procedures/conducting.md), [token-report.mjs](../../../../scripts/token-report.mjs), [context-threshold.mjs](../../../../scripts/hooks/context-threshold.mjs), [verify.ts](../../../../scripts/verify.ts), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The build cost $17.27 and 7.3M weighted tokens over about 70 minutes (14:02 to 15:12). The session spent 7.0M of that and L1 spent 0.27M. The session's context grew from 43k to 367k before an automatic compaction at call 242. The heavy lock held the session up for 13.1 minutes. There was one phase, so there is no file closure, and *Shared reads* is empty. *Cluster growth* has a mean ratio of 3.45 over 6 spans, against `CLUSTER_FACTOR` 2.5.

### Tokens

1. **The session built four clusters at a context of 230k to 367k** (about 1.2M weighted avoidable). The interactive procedure forbids a hand-off for context ([building](../../../meta/procedures/interactive-implementation.md#building), *No hand-off*), so every call after C2 paid for the whole context again. Calls 101 to 215 cost 3.7M at an average context of 285k. C4 cost 0.68M over 21 calls (average context 267k) and C6 cost 1.36M over 37 calls (average context 323k), so a lookup cost 25k to 45k where L1's cost 5k to 10k. L1 did a comparable cluster in 32 calls for 0.27M. If C4 and C6 had gone to worker leaves, one after the other once C3 was committed, they would have cost about 0.55M, plus about 0.3M of briefs and reviews in the session, against 2.05M.
2. **L1's static import broke `token-report.test.ts`, and its scoped check could not see it** (about 0.71M weighted and 11.0 critical-path minutes). L1 added a static import of `handoff-progress.ts` to `scripts/lib/handoff-check.ts`. `scripts/token-report.mjs` loads `token-report-closure.ts` statically, and through it `handoff-check.ts`, before it registers tsx (line 289), so the new import's `src/repo-paths.js` failed with `ERR_MODULE_NOT_FOUND`. L1's `verify -- --changed` printed PASS because `changed-scope` runs only the tests that import a changed source directly, and `token-report.test.ts` spawns the script rather than importing it. The session's first full verify (call 216, 14:47:52) found 31 new errors. Diagnosing and fixing them took calls 219 to 234 (633k at a context of 350k), including one 163 s wait for the `token-report` shard. The second full verify (call 234) waited 2.7 minutes on the heavy lock and ran 3.9 minutes (calls 238 and 239, 79k). Without the break, the first full verify would have been the pre-rebase one, so the cost was the stretch from 14:50:30 to 15:01:31.
3. **`move-decl` refused two moves** (about 65k weighted). These were call 131 (`copyTip`/`TipCopy`/`newLogLines`, at a context of 260k) and call 160 (`until`/`pending`, at 290k). Each was redone with a python line-range move (calls 136 and 162). The refused calls and their reading cost the waste, at this context. The session already added a follow-up for the two bugs.
4. **A lookup chain went un-nudged** (about 50k weighted). Calls 108 to 111 were four one-grep turns at a context of 235k (76k flagged), looking for how the code knows it runs in the cloud. Two turns would have cost about 26k. OPT-065's `lookup-chain` nudge cannot fire here: `chainDue` returns null unless the runner's threshold variable is set, and an interactive session has none.

### Time

5. **The start baseline waited 10.4 minutes on the heavy lock behind queue runs** (13.1 critical-path minutes with the second full verify's wait). `verify -- --baseline --reuse` asked at 14:03:49, waited 623 s while `simplify-clause-words-attachment` and `drift-guards` built, and ran 294 s. Under the no-edits-before-baseline rule, the session's `verify -- --wait` (call 44, 14:06:55) ran into the 600 s Bash cap, and editing began only at 14:19 (call 55). Without the lock wait, the baseline would have ended at 14:08:43. The fourth full verify's 2.7-minute wait (14:54:54) was the same contention. This is the open opportunity `heavy-lock-outside-queue` in the other direction: here the session outside the queue waited on queue runs.

## Sketch

1. **Hand later clusters to leaves past a context size.** In `docs/meta/procedures/interactive-implementation.md`, under *Building*, tighten the *No hand-off* bullet: past the phase owner's context threshold, the session does not stop. Instead it hands each remaining cluster to a worker leaf, one at a time after the previous cluster's commit, and reviews and merges it, keeping only clusters that share files with uncommitted work. Optionally, `scripts/hooks/context-threshold.mjs` could nudge a main session (no `agent_id`, no threshold variable) once at that size, naming the rule. Confidence medium: a leaf needs a brief the session must write, and C4's fake and C6's UI were self-contained here.
   **Tier:** needs-user: it changes how work is spent between the session and leaves, and the *No hand-off* rule. (No probe: no clause tells an interactive session from a runner's phase owner.)
2. **Load no `.ts` module before tsx in `token-report.mjs`.** In `scripts/token-report.mjs`, turn the static imports of lines 180 to 183 (`token-report-parse.ts`, `token-report-closure.ts`, `token-report-sections.ts`, `src/tmp-paths.ts`) into dynamic imports after the `register()` call at line 289, as the rest of its modules already are. Any module on that graph can then import a `.js` path, and the hazard goes away rather than being warned about. About 15 changed lines; the existing `token-report.test.ts` pins it. Confidence medium: the static imports may be there for start-up speed, which the `--help` path can keep by returning before the imports.
   **Tier:** needs-user: a code change to a script, which is not an unattended kind. **Probe:** `edit scripts/lib/handoff-check.ts` or `edit scripts/lib/token-report-*.ts` or `edit scripts/lib/ledger-probe.ts`
   - 2b. **`token-report.test.ts` takes about 163 s.** The session put this mostly down to cluster growth's `gitTextAt` (`scripts/lib/token-report-clusters.ts`, line 183), which runs `git log --all --numstat` on the real repository for every report a test spawns. One such log takes about 3.2 s here. Have the tests turn cluster growth off or give it a fixture repository. Confidence low: the shard was not profiled.
     **Tier:** deferred: a later retro finds the `token-report` shard on a critical path again. **Probe:** `bash /token-report\.test\.ts/`
3. **Fix `move-decl`'s two refused moves.** This is the item the session added to `docs/backlog/follow-ups.md` on 2026-12-11: it writes an import of a type into the file that declares it, and writes a default import as `import type`. Confidence high on the bugs.
   **Tier:** needs-user: a fix to `scripts/move-decl.ts`'s import rewriting, already queued as a follow-up. **Probe:** `bash /move-decl/`
4. **Let `lookup-chain` reach an interactive session.** In `scripts/hooks/context-threshold.mjs` `chainDue`, drop the `threshold(env) === null` gate for a main session (no `agent_id`). The nudge stays once per session and advisory. Confidence medium, but OPT-065 has no recorded run yet.
   **Tier:** deferred: a later retro of an interactive build finds another lookup chain of 50k weighted tokens or more, or OPT-065 is `kept`. (No probe: the hook does not fire where the cause is, and no clause matches a chain.)
5. **Take the start baseline from a snapshot.** `npm run verify -- --baseline --snapshot` would run the baseline in a detached worktree of `HEAD`, seeded as `unit-worktree` seeds one (linked `node_modules`), and save its keys to this checkout. The owner can then edit while the baseline waits for the lock or runs, and the rule against editing before the baseline ends would drop for that mode. In this run, editing would have started at about 14:07, not 14:19. Every phase owner whose baseline runs while `main` moves would gain the same. Confidence medium-low: generated files the build writes must land in the snapshot, not the checkout.
   **Tier:** opportunity: heavy-lock-outside-queue, about 13 critical-path minutes per run

## Open questions

1. **How to keep L1's break from recurring** (sketch 2). The options are: (a) move `token-report.mjs`'s imports after tsx registration; (b) a path warning in `scripts/hooks/procedure-at-edit.mjs` on the modules `token-report.mjs` loads before tsx ("this file loads before tsx: import only `.ts` paths"); (c) have `changed-scope` also run the tests of a plain-node `.mjs` entry point whose static graph reaches a changed file. **Recommendation:** (a). It removes the cause in one place. (b) is unattended but leaves a trap for any new module on the graph, and (c) widens every scoped check that touches `scripts/lib`. Confidence medium.
2. **Leaves or a fresh session for the late clusters** (sketch 1). The options are: (a) worker leaves, as sketched; (b) stop at a cluster boundary and resume in a new session from a short note, which *Resuming a build* half supports. **Recommendation:** (a). The session keeps its decisions and review, and a leaf of a disjoint cluster can run beside the session's own next cluster. Confidence medium.

## Ledger watch

OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-026: not exercised, an interactive build has no runner session
OPT-046: not exercised, L1's one scoped verify passed with 0 new keys and nobody searched `verify-last.log`
OPT-051: no effect, 12 `diagnose-background` fires (6 in the session, 6 in L1 on calls 22 to 33), 0 `ps`, but output-file reads still followed (L1 calls 25 and 34; session calls 219, 239, 249 and 250); 0 `deny-stdin-read` fires
OPT-055: not exercised, no edit of `scripts/lib/backlog-schemas.ts`
OPT-058: helped, each of the session's two baseline waits was one `verify -- --wait` (calls 44 and 54; 44 ran into the 600 s Bash cap behind a 10.4-minute lock wait, and the session read on until 54), with no `ps` or `flock`
OPT-059: not exercised, no scoped verify failed a meta-docs key (one direct `lint:meta-docs` call, 174)
OPT-060: not exercised, the build ran `follow-ups-prune --write` at take-up (call 13); it wrote no refill items and did not run `--stale`
OPT-061: not exercised, an interactive session sizes no cluster for a hand-off; L1 was chosen from greps (call 18) with no body read
OPT-062: not exercised, no type change was threaded across files
OPT-063: helped, the session briefed L1 from greps only (call 18, under 1k) and read none of its files' bodies; *Shared reads* is empty
OPT-064: no verdict, mean ratio 3.45 over 6 spans in 1 phase (C1 1.9, C2 3.2, C3 4.6, C4 7.3, C5 2.2, C6 1.5) against 2.5; one interactive session with no context threshold
OPT-065: not exercised, `lookup-chain` cannot fire without the runner's threshold variable; the session's 4-turn chain (calls 108 to 111, 76k) went un-nudged (finding 4)
