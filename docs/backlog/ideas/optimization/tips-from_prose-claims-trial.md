# Tips from prose-claims-trial

**Status:** IDEA, 2026-12-24 (retro of `prose-claims-trial.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md#quiet-verification), [test-caches.md](../../../meta/test-caches.md)

Four phases, one phase owner each, no subagents: 7.1M weighted tokens, $21.62, 128 min of phases. The effort (`xhigh`) fitted: a claim narrower than its sentence passes every check unseen, and phase 4 found two such false reasons.

## Problem

Tokens:

1. **A cache bug made a changed page look unchanged** (P4, calls 40 to 48): **about 190k weighted tokens avoidable**, and about 2.5 minutes (high confidence).
   - The owner timed `npm run build` after a one-line edit to `topic.md` (call 39). The build skipped `grammar rows` and `docs:publish` as cached, so the timing was void. A second try (call 43) was void too.
   - Calls 40 to 48 then found the cause, seven turns at 168k to 187k of context: `readTree` in `scripts/lib/test-cache.ts` reads `git status` through `git`, which trims its output, so the first changed path loses a letter and keeps its old hash.
   - Only the build of call 49 was needed. With a right cache, the other turns would have cost nothing.
2. **Code and meta pages read wide while mapping** (P1, calls 9, 12, 13, 26 and 27): **about 85k weighted tokens avoidable** (medium confidence).
   - The five calls carried about 135k: `test-caches.md` whole, the first 260 lines of `slot-match.ts`, two word types in full, and outlines of eight files. P1 later made one small edit in `slot-match.ts` and none in most of the outlined files.
   - Greps and the named declarations would have cost about 50k. The phase report names the same waste.

Time:

3. **The owner sat waiting for the start baseline with a whole cluster left to read** (P2, call 19): **about 6 critical-path minutes, about 5 of them avoidable** (medium confidence).
   - The baseline was asked for at 16:00:37, waited 4.3 min for the heavy slot (the baseline of `solver-interpreter-follow-ups-2026-12-24` held it), and ran 4.1 min. The owner finished C8's code at 16:02 and ran `verify -- --wait`, which returned at 16:09.
   - C4 came next. Its first work (calls 22 to 37, 16:10 to 16:14) only read pages and wrote drafts under `tmp/scratch/`, and more drafting rounds followed. All of that could have run during the wait.
   - *Quiet verification* allows the wait when "a scoped check is the next step", which was true here, and does not say to look at the next cluster first.

## Sketch

1. **For finding 1:** read the status in `readTree` with `gitRaw`, with a test on one unstaged file. The phase owner already listed it as an urgent item in `docs/backlog/follow-ups.md`, with the cause and the fix, so it needs no second item (high confidence).
   - **Tier:** needs-user: a bug fix in the build and test caches is not one of the unattended kinds; the urgent follow-up holds it
2. **For finding 2:** the open opportunity's fix, a read hook that answers a long read before the preflight commit with the file's outline (low confidence). This run adds that outlines of many files at once are a cost too: about 40k of the 135k.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 85k weighted tokens per run
3. **For finding 3:** in `docs/meta/procedures/conducting.md`, *Quiet verification*, replace the start of the sentence "Only when a scoped check is the next step does it run `npm run verify -- --wait` in the foreground" with: "When a scoped check is the next step and another cluster is left, the owner first reads for that cluster and drafts it under `tmp/scratch/`, leaving the tracked files as the check needs them; only with nothing left to read or draft does it run `npm run verify -- --wait` in the foreground". A hook cannot carry it: its text would arrive after the wait (medium confidence).
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /verify -- --wait/`

## Open questions

- **How should an owner use a long baseline wait?** Reading and drafting the next cluster keeps the commits in order, but brings that cluster's context in before the first is checked. Editing the next cluster's tracked files would save more, but mixes two clusters in one scoped check. **Recommendation:** reading and drafting only (medium confidence).

## Ledger watch

OPT-051: not exercised, the matched heredoc calls ran with no hang or timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-060: not exercised, no follow-ups refill; the probe matched one read of `follow-ups.md`
OPT-065: helped, 2 `lookup-chain` fires (P1 after call 63, P2 after call 36); no chain of three one-lookup turns followed in either phase
OPT-071: helped, the same 2 fires, one a phase; 0 weighted tokens in later chains of three or more turns
OPT-108: not exercised, trigger not met: no leaf ran; the probe matched the report's word "fixture"
OPT-123: not exercised, trigger not met: the chains at the two fires were 3 turns long (P1 calls 61 to 63, P2 calls 34 to 36), not 10
OPT-141: not exercised, no owner ran `grammar-rows -- --summary-only`, a flag since removed; P2's two `outline -- --prose` calls (27 and 32) read sections for claims
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the long lock waits (260 s behind `solver-interpreter-follow-ups-2026-12-24`; 151 s and 88 s behind `solver-word-test`)
OPT-154: harm, by its **Harm:** line: P2 committed C8 (call 21) on a `--changed --lints` pass alone (call 19, 30 s), with its own test run by name; the phase's full `verify` passed later, so nothing slipped through. In P1 the owner ran no `--lints` round on C2, which added files, and the full scoped check failed only on `lint meta docs` (call 54, 146 s); still `regressed`
OPT-161: not exercised, trigger not met: in P2 the recording step named `claims-solved.test.ts` as failed (call 54) and the scoped check sent in the same message failed on it (call 55, 137 s), but that was `--changed`, not a full verify
OPT-188: not exercised, the `reading.mjs probe` calls asked what the solver answers, to write claims; no owner fixed a solver answer
OPT-190: not exercised, trigger not met: the timed code was the claims' word pool and runner, not the solver; the slow first pool ran once (69 s) and was then rewritten
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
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
OPT-107: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
