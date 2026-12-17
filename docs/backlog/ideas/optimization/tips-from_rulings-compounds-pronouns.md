# Tips from the run of rulings-compounds-pronouns

**Status:** IDEA, 2026-12-16.

The run used five phases, each a lone phase owner with no subagents, launched by the driver session: $40.85, 7.5M weighted tokens, 93 min. Every owner ended at or past 190k of context. The mean cluster ratio was 2.69 over 6 spans (`CLUSTER_FACTOR` 2.5), and file closure held: 7 reads, 3k.

## Problem

**Tokens**

1. **Every phase owner loaded `AGENTS.md` a second time (about 180k weighted).** The owners run as subagents of the driver session, whose cwd is the main checkout, so they start with the main checkout's `AGENTS.md` (7.4k tokens). The first Read tool call on a file under `.claude/worktrees/rulings-compounds-pronouns/` then loads that worktree's own `AGENTS.md` as nested memory: a `hook_additional_context` attachment of kind `AgentsFileText`, 7.3k tokens, with the same text. This happened in P1 after call 33, P2 after call 75, P3 after call 21, P4 after call 25 and P5 after call 33. Each copy is written to cache once (about 15k weighted) and then carried for the rest of the phase (about 6k to 33k weighted). That is about 180k across the run. The copy should cost nothing. It also takes 7k of each owner's 200k budget for clusters, which P1 and P3 both named in their *Inefficient* lines.
2. **P1's preflight read whole files and page sections for clusters it did not start (about 100k avoidable).** Before its first edit, P1 read `src/grammar/plurality.ts` (#23) and `src/grammar/pronouns/resume.ts` (#34) whole. It also read four grammar-page sections (#26-29), interpreter slices (#25, #30-32), and `grammar-tables.md` lines 7-137 (#9). None of these were for C5, the only cluster P1 did. Together they carried about 130k, and context reached 157k before the first edit. `phase-owner.md` already says "read no file whole until you edit it". The guard-long-read owner nudge covers only pages under `docs/`. Later phases read the same files again: `plurality.ts` was read whole by P3 (#11) and P4 (#13). A map from `grep`, `outline --cluster` and the line ranges in *Clusters left* would have cost about 30k.

**Time**

3. **A full `verify` failed on something a scoped step would have caught (about 7 critical-path minutes).** This is the cause of the open opportunity `scoped-verify-before-full-verify`, seen again:
   - P1 #63: the full `verify` failed after 1.8 min on a stale read-by block. `verify --changed` at #61 had passed. Then came `--last`, `page-readers --write` and another `verify --changed` (#64-66, about 1.2 min).
   - P5 #57: the full `verify` failed after 3.5 min on a stale read-by block. Then came `page-readers --write` (#58) and `verify --since main` (#60).
   - P2 #78: the full `verify` failed after 1.1 min on `solve-fns.test.ts`, whose table row count the new row changed. That test was never run on its own.

   Running each `--write` the change touches, and the tests that count rows, before the one full `verify` would have made each full run the last one.

## Sketch

1. **Stop the worktree's `AGENTS.md` from loading again in driver-launched owners.** Two options: (a) add a `claudeMdExcludes` pattern for `.claude/worktrees/*/AGENTS.md` to `.claude/settings.json`, after checking that a `claude -p` process started inside a worktree still loads its own copy; or (b) launch phase owners in driver mode so that their instructions come from the worktree alone (`scripts/lib/launch-requests.ts`). Confidence: high on the cause, low on which fix shape works.
   **Tier:** needs-user: runner machinery, or `AGENTS.md` loading and settings.
   No probe: the injection appears in no hook, Bash command or report line that a probe reads.
2. **Widen guard-long-read's phase-owner nudge to `src/`.** In `scripts/hooks/guard-long-read.mjs`, a `phase-owner` Read of a file under `src/` that is longer than `LIMIT` lines and has no `limit` gets one line of context, once per agent: "Map with `grep` and `npm run -s outline -- --cluster`; read a file whole only for the cluster you are editing now (`phase-owner.md`, *Choosing your work*)." Key it apart from the docs-page nudge, so each can fire once. Add a test in `guard-long-read.test.ts` that uses P1's call #23 (`Read src/grammar/plurality.ts` with no `limit`). Confidence: medium.
   **Tier:** unattended. **Probe:** `phase-owner: hook guard-long-read`
3. **Run every `--write` and the row-count tests before the full `verify`.** This is the open opportunity's own fix: in `conducting.md#quiet-verification`, the owner runs `page-readers --write` (and any other `--write` its change touches) before the phase's full `verify`. Or `verify --changed` could check read-by blocks on pages whose readers the change touched.
   **Tier:** opportunity: scoped-verify-before-full-verify, about 7 critical-path minutes per run.

## Open questions

- Sketch 1, settings exclude or launch change? The exclude is one line, but it might also drop the worktree's `AGENTS.md` for a `claude -p` owner that starts in the worktree. The launch change avoids that risk but touches runner machinery. **Recommendation:** test the exclude first, with one `claude -p` session in a worktree, and confirm its instructions still hold `AGENTS.md`. Confidence: low.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `f=…` variables set in the same command and heredoc edit scripts
OPT-051: harm, deny-stdin-read fired once on P1 (call after #67): `f=docs/plans/active/rulings-compounds-pronouns.md && grep … $f`, where `$f` is set earlier in the same command, so the grep could not read stdin; the owner retried at about 198k of context with the path written out (about 2 extra calls, about 45k weighted); diagnose-background fired 5 times, once per owner on its own start baseline, and caused no kill, rerun or poll
OPT-065: helped, lookup-chain fired once on each of the 5 owners (P1 #39, P2 about #43, P3 #29, P4 #51, P5 #23); P1, P3, P4 and P5 had no flagged one-lookup chain after it; P2 had one (#63-66, 63k)
OPT-071: promote, P2's one-lookup chain at calls 63-66 (4 turns at 194k of context, 63k weighted) came after its lookup-chain fire at about call 43, which meets the 50k trigger
OPT-080: not exercised, no `english-helper-recall` run; the probe matched a `git grep` path filter in P5
OPT-092: helped, P5's `verify --changed` on a clean tree printed the FAIL line at once (no jobs run); the owner went on without rerunning it and checked with `verify --since main` at #60
OPT-094: not exercised, guard-long-read fired once, the phase-owner nudge on a grammar page in P4 (#16), not a refusal of a saved tool output
OPT-102: no effect, P1 ran `reading.mjs --help` (#35) before its first probe file (#36), and `find.mjs --help` ran in P1 (#38) and in two other owners
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
