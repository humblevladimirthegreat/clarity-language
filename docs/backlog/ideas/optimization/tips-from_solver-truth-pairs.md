# Tips from solver-truth-pairs

**Status:** IDEA, 2026-12-25 (retro of `solver-truth-pairs.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [the truth check](../../../meta/solver.md#truth-check), [conducting.md](../../../meta/procedures/conducting.md)

Three phases, no subagents: 3.8M weighted tokens, $11.69, 89 minutes, all on the critical path (P1 `aff29e04`, P2 `a363cf88`, P3 `ac29f129`). The effort (`high`) fitted: no phase was redone and no full `verify` failed. Savings are estimates.

## Problem

Tokens:

1. **A third phase for one epic paragraph and the landing: about 200k weighted and 16 critical-path minutes avoidable** (medium confidence).
   - P1's map made C4 a cluster of its own, holding only the epic's text, the last checks and the landing. P2 passed the context threshold as C3 ended (09:43:59, 306k), and the warning allows no new cluster, so it handed C4 on.
   - P3 cost 202k. Its 16 minutes were a wait for the start baseline (5.6), a lint round (1.2), a truth check (2.8) and a full `verify` (5.2), for an edit of 3 added lines.
   - P2 also wrote and corrected a handoff for it (calls 64 and 66, 85k). The epic's paragraph and the landing in P2, before the full `verify` it ran anyway, would have cost about 90k.
2. **Solver functions read in wide slices** (P2, calls 13, 15 to 18, 20 and 22): 204k of carry, **about 90k avoidable** (low confidence on the share needed). Call 15 printed 409 lines of `translate-links.ts` and call 16 four slices of two files. An outline and the named functions would have cost about 110k.
3. **Page summaries printed whole to find a few sections** (P1, calls 20, 22 and 23): 78k of carry, **about 55k avoidable** (medium confidence). The owner wanted the sections on what covers what, and dumped the summaries of the word-reach, join, list, universals and restrictor pages. The few sections would have cost about 20k.

Time:

4. **The last cluster checked twice: about 9 critical-path minutes** (high confidence). `phase-owner.md` says that a last cluster whose next check is the full `verify` takes no `--changed`.
   - P2 ran `verify -- --changed` (call 62, 5.0 min) 5 seconds after the context warning, then committed and ran the full `verify` (call 63, 5.2 min).
   - P1 ran it (call 54, 2.8 min) at 277k of context, then committed and ran the full `verify` (call 56). It ran `--changed --lints` on the handoff too (call 61, 1.3 min).
   - Every one of these runs passed.
5. **The truth check runs in one process: about 7 critical-path minutes, and 2 more in P3** (high confidence). A change to the solver, or a rebase that changes the parser, asks all 26,736 questions again.
   - It held the owner up in P1 (call 50, 3.3 min), P2 (call 44, 3.7 min, and call 60, 2.8 min) and P3 (call 12, 2.8 min). P2's first run (call 25) went in the background beside other work.
   - P1's scratch driver `tmp/scratch/pairs2.ts` asked the pairs' questions in four processes and took 40 seconds; the machine has 12 cores. Four processes would take the whole check to about a minute.
6. **The full `verify` waited for another story's build: 5.4 critical-path minutes** (P1, call 56; high confidence). `forms-trade-ending-tests` had asked for the heavy slot 10 seconds earlier. The wait also took the call past its 600 s timeout.

## Sketch

1. **For finding 1:** in *Choosing your work* of `.claude/agents/phase-owner.md`, where it groups items into clusters, one sentence: the landing and the story's closing text (an epic's line or paragraph) are never a cluster of their own but the end of the last cluster that builds something, so that an owner past the context warning still finishes them.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: report /only the landing/i`
2. **For finding 1, when such a phase runs anyway:** `conducting.md#quiet-verification` lets a phase whose clusters left change only Markdown outside `docs/grammar/` start no baseline, as a docs-only story does. That would have saved P3 5.6 minutes.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds a phase with only docs edits left that waited on its start baseline`
   - **Probe:** `phase-owner: report /only the landing/i`
3. **For finding 2:** no new fix.
   - **Confidence:** low
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 90k weighted tokens per run`
4. **For finding 3:** `scripts/outline.ts` takes `--grep REGEX` with `--summaries` too, as it does with `--prose`: it prints only the headings whose summary matches, each with its summary.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another agent that dumped the summaries of three or more pages to find a few sections`
   - **Probe:** `phase-owner: bash /outline -- --summaries/`
5. **For finding 4:** the warning in `scripts/hooks/context-threshold.mjs` (`warning`) also says: this cluster is the phase's last, so skip `verify -- --changed` and go to the full `verify`, unless an `engine-diff` or a drill runs first. The rule in `phase-owner.md` was missed here and in `solver-wrong-answers`; the warning came 5 seconds before P2's scoped check. It would not have reached P1, which was under the threshold. The cause is the ledger's `scoped-verify-before-full-verify`, whose story has landed.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `hook context-threshold`
6. **For finding 5:** a `--jobs N` flag on `scripts/truth-check.ts`: it splits the statements among N processes, each with its own solver, then merges their answers and findings in the order of one process, so the log and the kept answers stay the same. `docs/meta/solver.md#truth-check` then names `npm run truth-check -- --jobs 4`. A test holds that one job and two give the same result on a few rules.
   - **Confidence:** high on the gain, medium on the size (about 80 lines)
   - **Tier:** `unattended`
   - **Probe:** `bash /npm run (?:-s )?truth-check/`
7. **For finding 6:** no new fix.
   - **Confidence:** high
   - **Tier:** `opportunity: heavy-slot-wait, 5.4 critical-path minutes per run`

## Open questions

1. **How should the truth check get faster after a solver change?** (a) Split it among processes. (b) Keep each answer under the program the solver is given, not under the solver's code, so that a change asks again only where the program changed. (b) may save more on a small change, but it still has to translate every statement and question, and nobody has measured that share. **Recommendation:** (a) (**medium** confidence).

## Ledger watch

- OPT-051: helped, 1 `deny-stdin-read` fire in P1 (call 15) on a `cat > FILE` with nothing feeding it, which would have hung, and the next call wrote the file with Write; 1 `diagnose-background` fire on P1's full `verify` (call 56), after which the owner ran no `ps` and no second copy
- OPT-101: not exercised, no phase parked; the probe matched a `git log` in P1's preflight call 26
- OPT-152: not exercised, no *Machine stops* section, and both lock waits of P1 (7.7 and 5.4 min) match builds of `forms-trade-ending-tests` in `heavy-runs.jsonl`
- OPT-154: harm, by its **Harm:** line: `--changed --lints` in P1 (call 61, 79 s, after the full `verify`) and P3 (call 11, 74 s, right before it) caught nothing; C1, which added files, ran its scoped check with no lint round first, and it passed
- OPT-161: not exercised, trigger not met: no full `verify` failed
- OPT-190: not exercised, trigger not met: no owner timed solver code on growing sizes
- OPT-193: helped, P1 took what it needed of five sections with `--prose … --grep` in one call (call 40, 2k tokens), after printing six sections whole (call 28, 3k)
- OPT-195: not exercised, trigger not met: the lists P1 and P2 sorted were the solver's own answers
- OPT-210: no effect, P3 blocked 5.6 min in `verify -- --wait` (call 11) and only then ran its truth check (call 12, 2.8 min), which needs no baseline; P1 worked through its 8 min baseline
- OPT-211: helped, all scoped checks (P1 calls 54 and 61, P2 call 62, P3 call 11) ran in the foreground in one call each, and none was polled
- OPT-212: helped, P2's one sweep diff (call 55) ran in the background beside two calls of reads, then 2.4 min of `sweep -- --wait`; it compared with the fork, which hid nothing, since P1 changed no engine file
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-065: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-071: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-085: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing
- OPT-121: not exercised, probe matched nothing
- OPT-123: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-130: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-132: not exercised, probe matched nothing
- OPT-136: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-150: not exercised, probe matched nothing
- OPT-151: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-169: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-174: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-184: not exercised, probe matched nothing
- OPT-185: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-189: not exercised, probe matched nothing
- OPT-196: not exercised, probe matched nothing
- OPT-197: not exercised, probe matched nothing
- OPT-198: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-202: not exercised, probe matched nothing
- OPT-203: not exercised, probe matched nothing
- OPT-205: not exercised, probe matched nothing
- OPT-206: not exercised, probe matched nothing
- OPT-207: not exercised, probe matched nothing
- OPT-208: not exercised, probe matched nothing
- OPT-209: not exercised, probe matched nothing
- OPT-213: not exercised, probe matched nothing
