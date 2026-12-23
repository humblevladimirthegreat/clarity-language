# Tips from solver-reading-rulings

**Status:** IDEA, 2026-12-23 (retro of `solver-reading-rulings.md`).
**Related:** `scripts/hooks/procedure-at-edit.mjs`

Three phases, each a phase owner alone (`8c5c95e6`, `adfbeca8`, `d43bc8c4`): 5.3M weighted, $16.02, 83 min, no wait on the heavy lock. Size 2. No time cause reached 5 minutes.

## Problem

1. **Engine files read in long slices, again in each phase: about 165k weighted tokens avoidable (an estimate, medium confidence on the cause, low on the amount).**
   - P1 mapped C2 and C5, which it did not build, by slices of `translate.ts`, `read-terms.ts`, `steps.ts` and `match.ts` (calls 7, 10 and 11, about 79k of carry; about 65k avoidable). Its own report names this.
   - P2 read `translate.ts` almost whole (calls 9, 10, 14 and 20, about 125k of carry) and 300 lines of `read-terms.ts` (call 7, 34k); about 70k avoidable.
   - P3 read the hosts and walkers of a term's fields to place one new field (calls 21, 27 and 29, about 63k of carry; about 30k avoidable).
   - Outlines and the functions the story and the handoffs name by line would have served most of it.
2. **P2's scoped verify ran before the round-trip tests: about 75k weighted tokens and 2.5 minutes.**
   - C2's new page example met a gap in the realizer. `verify -- --changed` found it after 149 s (call 42), then two greps of its log and a `round-trip -- --check` found which trip failed (calls 43 to 45). The four calls cost 118k at about 237k of context.
   - `round-trip -- --check` first would have named the trip in one call, about 40k. The `pinned-lines` warning, shown at 19:28:51, says *before the cluster's commit*, not before the scoped verify.
3. **Three test rounds in P2 on how a question asks with *we*: about 75k weighted tokens.**
   - C4's new test got *unknown* for *do we walk?* (call 60). The owner changed the asker, then the reader function, then the asker again (calls 61 to 63, 109k at about 297k of context). One round, about 36k, would have done.
   - A question's *we* is the log's only when `readQuestion` has the `speaker` and the solver gets `asker: { turn: N }`. A `reading.mjs probe` question has a speaker as its asker and no turn, so its *we* gives *unknown* even after plain `zayan` (call 55), which looked like a missing reading.

## Sketch

1. **Answer a long code read while mapping with an outline.** The ledger's open opportunity holds the shapes tried and proposed. This run adds one point: two of the three phases read the same ranges of `translate.ts` for clusters they or the next owner took.
   - **Confidence:** low on the fix.
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 165k weighted tokens per run`
2. **Have `pinned-lines` name the round trip before the scoped verify.** In `scripts/hooks/procedure-at-edit.mjs`, change *before the cluster's commit, run* to *before the cluster's first scoped verify, run*, and add: *When one fails, or the change adds a page example, `npm run round-trip -- --check` names each trip in its log; run `--lower` only when the ok list grew.* Its test in `scripts/hooks/procedure-at-edit.test.ts` matches the test command, which stays; add a match for the new words. This refines OPT-164.
   - **Confidence:** medium.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: edit src/realize/**` or `phase-owner: edit src/interpret/read*.ts` or `phase-owner: bash /round-trip -- --check/`
3. **Have `reading-probe` say how to ask with *we*.** In `scripts/hooks/procedure-at-edit.mjs`, add to that warning: *A question's *we* or *you* is the log's only when it is asked as a turn: in a test, `readQuestion(log, text, tables, { speaker })` with `asker: { turn: N }`. A probe question has no turn, so its *we* gives `unknown`, which shows nothing.* Add a match for it in `scripts/hooks/procedure-at-edit.test.ts`. The warning already comes at the first probe or edit under `src/interpret/`.
   - **Confidence:** medium.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /asker: \{ turn/`

## Open questions

1. **Where should the *we* rule sit?** (a) In the `reading-probe` warning: every owner that probes sees it, at about 60 tokens. (b) In `reading.mjs probe` itself, which could ask as the case's last turn: that removes the trap, but it changes engine code and maybe answers that fixtures pin. **Recommendation:** (a) now (confidence: medium).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the probe matched about 52 heredoc calls, and the pack flags no timeout
OPT-065: helped, 1 `lookup-chain` fire (P2, 19:35:37, after calls 43 to 45, about 77k); calls 46, 47 and 49 each held several lookups in one command
OPT-071: helped, the same fire; no chain of three or more one-lookup turns after it (calls 46 to 71)
OPT-107: not exercised, trigger not met: no wave of leaves; P2 and P3 each raised `TABLE_ROWS` once for their own rows
OPT-123: not exercised, trigger not met: P2's one chain past 150k was 3 turns and about 77k, under 10 turns and 200k
OPT-147: helped, the warning came with the first probe in each phase (18:51:52, 19:22:13, 19:52:19), and no probe call examined was rerun because of a name; one P2 batch misled for another reason, a question's *we* (finding 3)
OPT-152: not exercised, the pack names no machine stop, and the heavy lock was waited on for 0.0 min
OPT-154: harm, by its **Harm:** line: `--changed --lints` passed first time in P1 C1 (call 41, 73 s) and P3 C5 (call 51, 79 s), and the scoped checks after them passed at once (196 s and 206 s), so 152 s of lint rounds caught nothing; P1's C6 ran none, and its scoped check failed only on `page readers` (call 57)
OPT-161: not exercised, trigger not met: every full `verify` passed
OPT-164: helped, P2 and P3 ran both pinned tests before their clusters' commits (19:37:15 and 20:04:16), and neither failed later; but P2 ran them only after its scoped verify had failed on the round trip (finding 2), and P1 did not run them after its `src/parse/pronoun-parts.ts` edit, at no cost
OPT-168: not exercised, `outline --cluster` printed open follow-ups in P1 and P2 (`follow-ups.md` lines 15 and 31), none of which the clusters' changes fixed, and no owner met one later
OPT-170: helped, P3 joined C5's tests and its scoped `verify` with `&&` (call 52), and no `--since main --reuse` followed a failed full `verify`
OPT-171: not exercised, no script directly under `scripts/` was edited; the probe matched P3's own run of `lint:cli-entries` (1 s)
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
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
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
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
