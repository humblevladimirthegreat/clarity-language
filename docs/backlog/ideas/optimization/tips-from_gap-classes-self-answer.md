# Tips from the run of gap-classes-self-answer.md

**Status:** IDEA, 2026-12-17

**Related:** `scripts/sweep.ts`, `scripts/lib/sweep.ts`, `src/interpret/self-answer.ts`, [solver.md](../../../meta/solver.md)

One phase, one phase owner (27abc4a5), 24 min, 923k weighted tokens, $2.71, no subagents.

## Problem

**Time: the sweep's self-answer pass ran on each `npm run sweep` call, `--texts` included (about 6.5 min on the critical path, and about 60k weighted tokens of waiting turns).** This story added the self-answer pass to `npm run sweep`. It asks the solver about every doc example, and that took a full sweep from about 13 s to 70–90 s. The phase owner then ran the sweep seven times, all in P1:

- Call 43 waited 100 s on a background sweep of code that call 42 had already changed. Call 44 ran it again (1.9 + 1.6 min).
- Call 45 put two `--texts` runs in one shell call. Each ran the whole self-answer pass, and together they passed the 120 s Bash timeout. Calls 46–48 polled the saved output with sleeps of 45, 30 and 60 s (4.9 min in all).
- Call 49 ran `--texts denied:left` (1.6 min).

At the old cost of about 13 s a run, calls 45–49 would have taken under a minute. The avoidable part is about 5.5 min from calls 45–49, plus about 1 min from call 43's stale run. The waiting turns (43, 46–48) cost about 56k weighted tokens. The owner fixed the `--texts` half during the run: `scripts/sweep.ts` now sends only the examples a named key could match through the solver (`selfKeyNamed`, commit `db95959fb`).

The full sweep is still 70–90 s. Every later phase owner of `engine-gap-classes.md` that runs `npm run sweep` or `--diff` pays that on its critical path. The snapshot's `sweep --save` pays it too, but it runs beside the baseline and stays off the critical path.

## Sketch

**A. Make the full self-answer pass cheaper.** Possible ways: cache each example's self-answer verdict, keyed by its text and the engine inputs the snapshot already hashes, so `--diff` re-solves only the examples whose inputs changed; or have `--diff` and plain runs ask only about the examples the change touched. This means changing `src/interpret/self-answer.ts` and `scripts/lib/sweep.ts`.
Confidence: medium.
**Tier:** opportunity: sweep-self-answer-pass-slow, about 1.3 critical-path min per full `npm run sweep` call (about 2–4 min a run for a gap-classes story)

## Open questions

- **Cache or narrow?** A verdict cache keeps the counts whole and exact, but it needs a key that changes whenever the engine changes. Narrowing to changed examples is simpler, but `--diff` would then compare partial counts. **Recommendation:** the cache, keyed like the engine-diff record. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no empty-variable hang; call 45 hit the timeout on a slow sweep, not on stdin
OPT-051: helped, 2 diagnose-background fires; after call 45 moved to the background, the owner read its saved output (calls 46–48) and did not rerun it; no deny-stdin-read fire
OPT-065: no effect, 1 lookup-chain fire around calls 6–9 (29k); the owner chained one-lookup turns again at calls 14–16 (about 26k)
OPT-071: no effect, 1 lookup-chain fire; the later one-lookup chain (calls 14–16) cost about 26k, under the 50k trigger
OPT-092: not exercised, `verify -- --changed` ran twice (calls 54, 60), both on a dirty tree before the commit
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
OPT-080: not exercised, probe matched nothing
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-105: not exercised, probe matched nothing
