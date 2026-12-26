# Tips from parser-gloss-follow-ups-2026-12-24

**Status:** IDEA, 2026-12-26 (retro of `parser-gloss-follow-ups-2026-12-24.md`).
**Related:** [the handoff](../../../meta/procedures/conducting.md#phase-end)

Two phases, no subagents: 6.3M weighted tokens, $18.60, 101 minutes in the phases. Calls are the numbers `token-report --show` gives. Savings are estimates.

## Problem

Tokens:

1. **P2 read the code of a case it then put off, and read it again** (P2, `8250a92c`): **about 145k avoidable** (medium confidence).
   - While C2 held cases 1, 2 and 4, calls 35, 36, 37 (about half), 40 and 41 read slices for case 3 (`mark-context.ts`, `package-rules.ts`, `tokens.ts`, `read-terms.ts`, `ast-walk.ts`), about 160k of carry. The context warning came at about 300k, so case 3 became C4, and after a compaction calls 109 to 114 read much the same ranges again.
   - Settling the case's rule and naming its files needed greps and an outline, about 15k. `phase-owner.md` already says to read a cluster's bodies only when it starts.
2. **Wide listings printed while mapping** (P1, `1f2be548`, calls 11, 14 and 22; P2, call 16): **about 140k avoidable** (low confidence on the amount).
   - They carried about 190k: two outlines with two folder listings (51k), a listing of the grammar folders (13k), the rows of `endings.ts` with every hook row id (34k), and 200 lines of a saved output (92k). Narrower patterns would have cost about 50k.
3. **A message reworded without a search for tests that quote it** (P1, calls 78 to 80): **about 64k and 1 minute avoidable** (high confidence on the cause).
   - C3 changed the text of `pointerNewSpecial`. `src/parse/resolve.test.ts` matched the old words, and only the phase's full `verify` found it. The fix then took two calls at 285k of context and a scoped check (49 s).
   - One grep for the old words before the edit would have cost almost nothing. `phase-owner.md` asks for that grep only when a cluster changes *a spelling or a form*.

Time:

4. **`test-doc-reads -- --write` run with no file, which records every test** (P2, call 143): **about 10 critical-path minutes and 108k avoidable** (high confidence on the cause).
   - Only the changed tests needed recording. The recording ran into the call's 600 s timeout (12:58:46 to 13:09:41), went on in the background, and was stopped after four calls (154 to 157: 28k, 28k, 26k, 26k). `--since main --write` later recorded the four changed files in one step of call 163.
   - It is the third run to lose time this way, after `forms-number-shapes` (OPT-125) and `summaries-sound-lexicon`.
   - At the end of C2 the same owner named its files (call 82). The context was compacted at 12:48, and the warning that prints `--write FILE…`, shown at 12:36, was not shown again.

Not findings:

- The work past the context warning (P2 calls 82 to 104) finished the open cluster, as the rules ask.
- The handoff drafted in call 103 cost about 35k more than the turn it took anyway, and nobody could foresee the compaction.
- The scoped check of call 165 failed on lint jobs alone, 2.7 minutes, under the bar.

## Sketch

1. **For finding 1:** no new rule, since the one it broke is in `.claude/agents/phase-owner.md`.
   - **Confidence:** medium
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, 145k weighted tokens`
2. **For finding 2:** as the open opportunity says, a search that groups hits by file with counts.
   - **Confidence:** low
   - **Tier:** `opportunity: wide-greps-while-mapping, 140k weighted tokens`
3. **For finding 3:** in `.claude/agents/phase-owner.md`, *Choosing your work*, the sentence *A cluster that changes a spelling or a form also edits every file that holds the old one* becomes *A cluster that changes a spelling, a form or a message's wording also edits every file that holds the old one*. The `grep -rlE` it goes on to name already covers tests. Say there that a test may quote only a few words of a message, so the grep takes a short piece of it.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: edit src/parse/enforce*.ts` or `phase-owner: bash /message:/`
4. **For finding 4:** apply sketch 2 of `tips-from_summaries-sound-lexicon.md`: `scripts/test-doc-reads.ts` refuses a `--write` with no FILE, no `--since` and no new `--all`, and step 1 of *At the phase's end* in `docs/meta/procedures/conducting.md` names `--write --since main`. This run is its second case since OPT-125 tried wording, about 10 minutes each time.
   - **Confidence:** high on the cause, medium-high on the fix
   - **Tier:** `needs-user: it makes a command that works today refuse, which is not on the unattended list`
   - **Probe:** `bash /test-doc-reads -- --write\s*(2>|\||&|;|$)/`
5. **Also for finding 4:** `scripts/hooks/procedure-at-edit.mjs` shows its sections and warnings again after a compaction, which drops them from the context.
   - **Confidence:** low: one run, and the owner may have forgotten the files for another reason
   - **Tier:** `deferred: a later retro finds an owner that, after a compaction, does what a warning shown before it told it not to do`

## Open questions

1. **What should a bare `--write` do?** (a) Refuse and name the choices. (b) Record only the tests changed since `main`. **Recommendation:** (a), medium confidence, as in `tips-from_summaries-sound-lexicon.md`: it costs one quick retry and never does something other than what was asked.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire (P2, after call 143) named `test-doc-reads --write` as the process still running; the owner read the output file once (call 145), went on with other work, and stopped the job itself later; 0 `deny-stdin-read` fires
OPT-060: not exercised, no follow-ups refill: the owners only read the file, added an item and removed a settled one
OPT-065: helped, 2 fires in P2 (12:39 and 13:28); no chain of three or more one-lookup turns came after either
OPT-071: helped, the second fire came at 13:28, more than 15 calls after the first, and the lookups after it (calls 180 and 181) came batched, with no further chain
OPT-101: not exercised, no parked handoff; the match is P2 call 180, a look back at the phase 1 handoff before landing
OPT-123: not exercised, trigger not met: past 150k most lookup turns chained several searches, with no 10 one-search turns
OPT-125: not exercised, no test file was deleted; the bare `--write` of P2 call 143 had another cause (finding 4)
OPT-152: not exercised, no *Machine stops* section, and the lock waits were 1.0 and 2.1 min
OPT-153: not exercised, no foreign-word fence was written
OPT-154: no effect, P2 call 165 ran the full scoped check on a page edit with no `--lints` before it, and it failed only on lint jobs (164 s); P1 committed C3 on `--lints` (51 s) with the full `verify` next, as the rules allow for a last cluster
OPT-161: not exercised, trigger not met: the test that failed P1's full `verify` had not been recorded before it
OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted by hand
OPT-207: no effect, the warning came in P2 at 12:36, and call 143 still followed `grammar-rows -- --check` with `;`: the check failed, and the 10-minute recording ran on after it
OPT-218: not exercised, trigger not met: P1 call 21 printed three pages' summaries (23k of carry) to read what the hooks mean, not to find a few sections
OPT-228: not exercised, trigger not met: C2 was sized at 308k (P2 call 6), so it never fitted the room left
OPT-232: no effect, P2 changed `differ` pairs in both clusters (calls 80 and 139) and never ran `solver-laws`
OPT-235: helped, `grammar-rows -- --check --render` ran after the row edits of each cluster before the next verify, and neither full `verify` that failed did so on a stale stamp
OPT-238: helped, P2 ran the `translate*` and `read*` tests before its first verify (12:34), and all of `src/interpret/` again in C4 (13:11); no full `verify` failed on one of them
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
