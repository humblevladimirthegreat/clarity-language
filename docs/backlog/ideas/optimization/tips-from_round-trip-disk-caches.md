# Tips from the run of round-trip-disk-caches

**Status:** IDEA, 2026-12-18.

The run had four phases, $15.87, 5.3M weighted tokens and 71 min across the phase owners. The only cause over 50k weighted is phase owners reading code files whole to map a cluster. No cause reaches 5 critical-path minutes. The rework the phase reports name was small: P1's before timing ran three times, P3's first timed run failed for want of `/usr/bin/time` and `bc`, and P4's first page-edit run (37 s) and one warm `--check` were redone. The 18.6 min between P3 and the merger was the queue waiting for `forms-by-id` to land on `main` (merged 02:13 UTC, the rebase ran right after it), which is outside this run's control.

## Problem

1. **Phase owners read code files whole to map a cluster** (about 240k weighted avoidable). `phase-owner.md` *Choosing your work* says "read no file whole until you edit it", but nothing reminds an owner of that when it opens a code file. The `guard-long-read` owner nudge (OPT-100) covers only pages under `docs/`.
   - P2 (af573a29) mapped C2 with whole Reads of `src/round-trip/round-trip.ts` (414 lines, carry 46k), `variants.ts` (19k), `corpus.ts` (13k), `scripts/round-trip.ts` (418 lines, 43k), `scripts/lib/build-job-cache.ts` (25k) and `scripts/lib/test-cache.ts` lines 1-265 (26k), plus `cat scripts/lib/page-cache.ts` (14k), in calls 6-17: about 186k of carry. The C2 measurement then turned up C1's state-number bug, and fixing it filled the context (the threshold fired at call 63). C2 was handed off with none of those bodies used.
   - P3 (a38a669c) read the same four round-trip files whole again (calls 7-10, 111k carry). That reread was needed, because P3 edited them. It also read `test-cache.ts`, `page-cache.ts` and `build-job-cache.ts` whole (calls 11-13, 74k carry) as patterns to copy, and it edited none of the three.
   - P1 (a067bf26) read `corpus.ts` whole (call 13, 13k) and `cat` `dfa.ts` and `sentence-parser.ts` (call 6, 15k) while it mapped. Its report says these preflight reads left no room for C2 in phase 1.
   - Mapping with `outline` and ranged slices would have cost about 30k in P2 and about 20k for P3's pattern files, so about 240k was avoidable. Cluster growth agrees: the mean ratio was 3.73 against `CLUSTER_FACTOR` 3.25, and C0 was at 5.5.

## Sketch

1. Widen the phase-owner advice in `scripts/hooks/guard-long-read.mjs` (`ownerAdvice`) to cover a Read of a `.ts`, `.mjs` or `.js` file under `src/` or `scripts/` that has more than `LIMIT` (150) lines and passes no `limit`, or a `limit` over `LIMIT`. The advice would read: "`<rel>` has N lines. To map work, list its declarations (`npm run -s outline -- <rel>`) and Read only the ranges you will change; read a file whole only when you edit most of it." The rest stays as OPT-100 has it: it fires once per agent, with a key of its own under `tmp/cache/long-read-nudge/` so that a docs fire does not use up the code fire, it is logged as kind `nudge`, and it never denies. Add a case to `scripts/hooks/guard-long-read.test.ts` that uses P2's call 6 path. This extends OPT-100 and leaves the docs part as it is. Confidence medium: P2 issued its four Reads in one message, so the nudge would have reached it with the first of them. Its effect is on the reads that come after, as OPT-100's runs show.
   **Tier:** unattended
   **Probe:** `phase-owner: hook guard-long-read`

## Open questions

1. Should the code nudge share OPT-100's once-per-agent key? **Recommendation:** no, give it a key of its own. Owners often read a long docs page early, and a shared key would stop the code nudge from ever firing. Confidence medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched only heredoc scratch scripts that set their variables in the same command, and no `tail -f` or kill ran
OPT-051: helped, diagnose-background fired 5 times (P1, P2 twice, P3, P4), mostly on the start baseline `verify` moved to the background; each owner went on working and read the task's output or used `verify --wait` (P2 calls 69-70), with no kill or rerun; 0 deny-stdin-read fires
OPT-059: helped, P3's scoped `verify --changed` (call 46) was fixed with a `realizer.md` edit, re-checked with one `lint:meta-docs` run on the named files (call 51, 25k), and passed the next scoped verify (call 52), with no second fail round
OPT-065: no effect, lookup-chain fired once in each owner, early (P3 at 01:43 UTC, about call 8); one-lookup chains of three turns still followed (P3 calls 17-19, 104k; P4 calls 25-27, 36k)
OPT-071: promote, after P3's lookup-chain fire its one-lookup chain at calls 17-19 cost 104k weighted, over the 50k trigger
OPT-083: helped, mem-guard stopped P2's old-code run of `lookahead-cache.test.ts` at 18.8 GB, a real runaway (the bug the new test catches); the owner did not raise a limit or set `MEM_GUARD=0`, and it did not run the old code again
OPT-089: not exercised, no leaf was merged; P4 only removed its page-edit measurement worktree (`unit-worktree remove pageedit`)
OPT-092: not exercised, every `verify -- --changed` (P1 call 61, P3 calls 46 and 52) ran on a dirty tree before its commit
OPT-105: no effect, mean cluster-growth ratio 3.73 over 5 spans in 4 phases, above 3.25 (C0 5.5); P2's C2 hand-off came from an unplanned C1 fix, not from sizing, and no owner split a cluster that would have fit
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
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
