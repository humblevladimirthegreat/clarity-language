# Tips from backlog-store-field-raises

**Status:** IDEA, 2026-12-23 (retro of `backlog-store-field-raises.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, one phase owner (`5301cb90`), no subagents: 52 tool calls, 29 API calls, 1.03M weighted, $3.26, 21 min, no wait on the heavy lock. The story's effort (`high`) fitted: the user had settled the design, and the owner chose how to build it.

## Problem

Tokens:

1. **The owner read code in slices wider than their use while mapping** (P1, calls 6, 7, 13, 14, 18, 20 to 24, 29 and 31): about 145k of carry, where about 85k would have done, so **about 60k weighted avoidable** (medium confidence on the cause, low on the figure).
   - Most of these files were edited later, so most of the reading was needed. What was not: `scripts/lib/git-scene.ts` to line 400 (call 20, 12k), `scripts/lib/backlog-snapshot.ts` to line 120 (call 7, 8k), 75 lines of `scripts/lib/backlog-store-scan.test.ts` (in call 29), and the scenes `push-main` (in call 18) and `run-story-launch` (in call 24), none of them edited in C1. An outline and the named declarations would have answered.
   - Call 24 alone read six ranges of four files and a grep in one command (7k tokens, 27k of carry).
   - Beside it, four wide greps (calls 8, 11, 16, 19) carried about 59k, where counting hits per file first would have cost about 25k. That is the open opportunity `wide-greps-while-mapping`, too small in this run to count alone.
2. **A change to what a shared helper gives reached the scoped verify before its test callers were found** (P1, calls 37 to 41): **about 55k weighted** (medium confidence) and about 2.5 minutes, under the time bar.
   - C1 fixed the version that `seedRoot`'s dump holds and gave `recordOfBranchFile` a version. `verify -- --changed` (call 37, 144 s) then failed with 14 new failures: two scene modules passed a seeded dump to `createStore` without its version, and two test files read a branch file at the code's version.
   - The raise check beside it (call 36) crashed on the same cause and ran again as call 42.
   - Finding and fixing it took calls 38 to 41, about 84k at 190k to 196k of context. The same edits inside C1's scripts (calls 32 to 34) would have cost about 30k.
   - The map had searched for these names, but left the tests out: call 19's grep for `recordOfBranchFile` and others ended in `grep -vE "\.test\.ts|import "`, and call 27 kept only the test lines with `dump()` that also held *version*. Call 40's grep over the tests found four of the sites at once.

## Sketch

1. **Answer a long mapping read with an outline.** The cause is the open opportunity's, and its fix (a read hook, by Read, `cat` or `sed -n`, before the preflight commit) is recorded there. This run adds that a hook must take each range of a command: call 24 named four files. Confidence: low.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 60k weighted tokens per run`
2. **Let the caller grep cover a changed helper, tests included.** In `.claude/agents/phase-owner.md`, *Choosing your work*, the sentence "A cluster that changes a spelling or a form also edits every file that holds the old one: list them with one `grep -rlE` …, tests and fixtures included" covers only spellings. Add after it: "Do the same for the callers of a shared function whose arguments, default or returned value the cluster changes, and never filter `.test.ts` out of that grep: a test or scene it misses fails the scoped verify, at full context." No hook can carry it, since no command shows that a helper's result changed. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /grep -v\S* .{0,20}\.test/`

## Open questions

None.

## Ledger watch

OPT-051: not exercised, the owner's heredoc calls ran with no hang or timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-110: not exercised, the only raise was a throwaway proof (calls 15, 36, 42, 47), and the `store` warning did not fire; this story removed the entry's cause, since a raise now changes no recording, and `8a145b10f` replaced the warning's sentence, so the entry has nothing left to watch
OPT-127: helped, P1 checked C1 and C2 with `verify -- --changed` before their commits (calls 37 and 45); the one full `verify` (call 48) came at the phase's end and passed first time, and `--since main` (call 49) came right after it with `--reuse`, in seconds
OPT-148: not exercised, no test run hung; the one run of several test files (call 41, 6 files) carried `timeout 300` and `--test-timeout=20000` and passed, its slowest shard in 2.4 s
OPT-152: not exercised, the pack has no *Machine stops* section, and the phase waited 0.0 min on the heavy lock
OPT-154: not exercised, C1 and C2 added no file and edited no docs; the one failed scoped check (call 37) failed only on tests, so `--lints` would have caught nothing
OPT-155: helped, the owner typechecked its scripted edits (calls 34 and 41) before each scoped verify (calls 37 and 45), and neither ended on a `tsc` error
OPT-161: not exercised, trigger not met: the recording step (call 45) named no failing test, and the full `verify` passed
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
OPT-149: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
