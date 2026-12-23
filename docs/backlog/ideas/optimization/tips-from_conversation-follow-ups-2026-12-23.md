# Tips from conversation-follow-ups-2026-12-23

**Status:** IDEA, 2026-12-23 (retro of `conversation-follow-ups-2026-12-23.md`).
**Related:** `scripts/verify.ts`, `scripts/lib/verify.ts`, [conducting.md](../../../meta/procedures/conducting.md#quiet-verification)

Two phases, each a phase owner alone (`57f8433a`, `9527a820`): 2.3M weighted, $7.84, 47 min. First estimate 1 phase.

## Problem

1. **Phase 1 read the last cluster's files while an earlier cluster was open, then handed that cluster off: about 100k weighted tokens avoidable.**
   - While C1's tests and scoped verify ran, P1 read C3's files: `run.ts` whole, `reply.ts`, `reply-record.ts`, `run-ask.test.ts`, parts of `evaluate.ts`, `generic-ui/host.ts` and `game/engine.ts`, and two wide greps (calls 17, 18, 19, 21, 23, 26 to 30 and 32). Their carry is about 131k weighted.
   - After C2 the context was 241k of 300k, so C3 went to P2, which read `run.ts`, `reply.ts`, `evaluate.ts` and `run-ask.test.ts` again (calls 6 to 11).
   - Part of the reading paid for itself: the handoff carried C3's design. About 100k is an estimate (medium confidence); reading only what C2 needed would have cost about 30k.
   - The preflight left little room for C3: `outline --cluster` gave 50k for C1 and 168k for C2 and C3, on a context already at 64k, about 282k against the 300k threshold. The handoff's forecast of 1 phase compares the clusters alone with the threshold.
   - The rule exists: `phase-owner.md`, *Choosing your work*, says to read a cluster's bodies only when you start it. The owner had it and did not follow it.
2. **`verify -- --wait` answers with the start baseline's line whatever the owner waits for: about 57k weighted tokens and 1 minute.**
   - P1 ran it for C1's scoped verify (calls 33 and 37). It returned in 2 s with `BASELINE saved …`, since a scoped check holds the checkout's lock shared, as `--wait` does. The owner then looked at `ps`, `ls` and the log in a turn of its own at 215k (call 35, 32k), and slept 60 s (call 38) for a check that had ended 82 s before the sleep began.
   - P2 ran it for the phase's full verify (call 37). It waited the full 6.4 minutes, then printed the baseline's line and not the result, so another turn read the result (call 38, 25k).
   - Each wait should have cost one call that ends with the result, or that says at once that it does not cover a scoped check.
3. **Phase 2 tried a suspected fault only after its full verify had passed: about 6.5 critical-path minutes and 30k weighted tokens.**
   - The owner waited 6.4 minutes for the full verify (call 37), then probed a fill question after a statement, *a suspected follow-up* (call 39). The probe showed a real fault, fixed in `67edb98b3`.
   - The fix then took a scoped verify (2 min), a second `engine-diff` and `round-trip` with a wait for the heavy slot (2.9 min) and a second full verify (1.9 min): calls 42 to 44.
   - The probe takes 7 s. Run before C3's commit (call 32), it would have put the fix under the checks C3 took anyway.

## Sketch

1. **Stop a read of a cluster not yet started** (confidence: low). The sentence is already there, so another sentence will not hold it. The open opportunity on reads while mapping covers this cause: its first run, `rulings-solver-terms`, also read a later cluster and handed it off. A hook that knows the handoff's *Clusters left* could name the cluster a read belongs to; it touches `scripts/hooks/` and is for the user.
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 100k weighted tokens`
2. **Have `verify -- --wait` say what it waited for** (confidence: medium). In `scripts/verify.ts` and `baselineLine`'s neighbours in `scripts/lib/verify.ts`, keep the baseline's line as it is and add at most one line after it:
   - when a full `verify` of this checkout finished during the wait, that run's own summary line (`verify: PASS, …`), as its log holds it;
   - otherwise, `a scoped check is not waited for: its result comes with its completion notice, or with one until loop on its output file`.

   `scripts/verify.test.ts` matches the first line alone, so it still holds; add a case for each new line. Only these two scripts and their tests use the line.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /verify -- --wait/`
3. **Settle a suspected fault before the full verify** (confidence: medium). `docs/backlog/follow-ups.md` already holds the fix, from `tips-from_wizard-place-query.md` sketch 2: decide which noticed faults to fix before the full `verify` starts, in `docs/meta/procedures/backlog.md` and `.claude/agents/phase-owner.md`. This run is a second case, so write no second fix; when that item is built, let its sentence also say *probe the ones you only suspect*.
   - **Tier:** `opportunity: noticed-fault-settled-after-full-verify, about 6.5 critical-path minutes and 30k weighted tokens`

## Open questions

1. **Should `--wait` also wait for a scoped check?** (a) No: it says so and names the wait that works. (b) Yes: it takes the lock exclusively, but then it also blocks new scoped checks and waits behind every leaf's. **Recommendation:** (a) (confidence: medium).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the probe matched heredoc calls (18 over both owners), none of which hung
OPT-148: helped, the two runs of several test files after the first edits (P1 call 39, 9 files; P2 call 40, 4 files) carried `timeout 300` and `--test-timeout=20000`; each shard took under 6 s, so no hang tested the bound
OPT-149: helped, P2 ran `verify -- --changed` (call 30, 67 s) before C3's commit and its `engine-diff` (call 33), and the full `verify` passed first time; the second `engine-diff` came from a fault the owner probed for afterwards, not from a failed verify
OPT-152: not exercised, no *Machine stops* section, and the one long slot wait P2 printed names another story's build as the holder
OPT-154: harm, by its **Harm:** line: C3 added a file and edited a page, `--changed --lints` passed first time (P2 call 29, 31 s) and the scoped check then passed at once (call 30, 67 s), so the lint round caught nothing; the cost is one turn at 213k of context and 31 s
OPT-156: not exercised, `guard-wait-loop` did not fire; the probe matched one `sleep 60` before a read of the task's output (P1 call 38)
OPT-159: helped, 1 `guard-long-output` fire (P1, on `cat src/interpret/run.ts`, call 8); the owner then read that file by ranges in parallel calls (17 to 19), and Bash saved no later output
OPT-161: not exercised, trigger not met: no full `verify` failed
OPT-166: helped, both owners ran the two halves in one turn (calls 1 and 2), 17.9k and 15.0k characters, both shown whole, with no saved file, Read or rerun
OPT-167: no effect, P1's caller grep for `readQuestion(` (call 15), which C1 changes, still left the tests out; it cost nothing, since C1's scoped verify passed first time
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
OPT-110: not exercised, probe matched nothing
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
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-164: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing

## Sizes

- `permissions-follow-ups-2026-12-23`: 2 to 3. The same kind of work: values threaded through engine call paths, with an `engine-diff` for its solver and reader parts. Its three parts sit in three subsystems, about 138k, 223k and up to 304k by `outline --cluster` on whole files; the ratio's 4 is too many, since the parts read some long files by ranges.
- `forms-follow-ups-2026-12-23`: left at 2. Its cost is respelled keys, rows and page tags, not call paths.
- `tooling-follow-ups-2026-12-23`: left at 1. Three small script and site fixes that share no engine code.
- Stories outside the epic: left alone, judged by their summary lines only; none is a bundle of engine follow-ups.
