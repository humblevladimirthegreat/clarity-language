# Tips from the run of forms-by-id

**Status:** IDEA, 2026-12-17.

The run used nine phases, $49.15, 17.1M weighted tokens and about 185 min of phase time. The user's decision to split the story took the 46.8 min between P8 and P9. Phase 2 was the longest at 56 min, held up by its C6 worker (48 min). About 12 min of that, and similar stretches in C3 and C5, went to putting the leaf's edits aside so it could save an `engine-diff` record. The parent's record was a stale copy of another commit. `engine-diff-base-on-demand` C2 (`1b880ea93`, landed after this phase) makes `--diff` find or compute its base record, so this is not proposed again. P2 also waited 10.9 min on the heavy lock over 12 runs, mostly behind another queue's `engine-diff` in the one machine slot. Effort `high` fitted: the design was settled, and no phase was redone.

## Problem

1. **A phase owner's first read overflows into a saved output** (token, about 90k weighted). Phases P2 through P9 each began with one Bash command (call 2) that chained `npm run -s procedure -- conducting own-phase` (about 20.9k characters on its own) with `cat docs/plans/active/forms-by-id.md` (18k to 29k characters) and `git log`. That passes the inline output cap, so the whole result was saved to a file and only a 2k-character preview came back.
   - Each owner then spent one to three more turns getting the content back:
     - P2 and P4 tried a whole Read of the saved output, which `guard-long-read` refused, and then read it with `limit` 228 or 234 (calls 3-4).
     - P5 and P8 ran `own-phase` and the plan again in separate commands (calls 3-4).
     - P6 and P7 read the first 22,000 characters of the saved output and then the plan again (calls 3-4).
     - P9 sent `own-phase` to a scratch file, `cat` it, then Read the plan (calls 3-5).
   - Waste per owner: the preview carried for the rest of the session plus the extra API calls, about 7k to 13k. That is about 90k over 8 owners.
   - It should have cost nothing extra. P1 ran `own-phase` with only the story (23.8k characters, call 2), stayed under the cap, and read it in one turn.
   - Earlier retros found the same cause in one-owner runs (`tips-from_backlog-cli-split.md`, about 33k; `tips-from_verify-records-and-move-decl-fixes.md`, about 13k), each under the 50k bar. Over a run of many phases it adds up past it.

## Sketch

1. In `.claude/agents/phase-owner.md`, *Stages*, tighten the first bullet to: "At the start: `npm run -s procedure -- conducting own-phase`, in a Bash call of its own; read the story and the handoff in parallel calls beside it. Chained into one command, their output passes the inline cap and is saved to a file you must read back." A sentence carries this rather than a nudge: an after-the-fact `additionalContext` would arrive only once the output was already saved, and a deny is `needs-user`. Confidence: high.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /conducting own-phase[^|]*(&&|;)[^|]*cat docs\/plans/`

## Open questions

1. Should `procedure` print a shorter `own-phase` instead, so it never overflows, whatever it is chained with? Options:
   - (a) the agent-file sentence above
   - (b) trim the `own-phase` section below about 15k characters
   - (c) both

   **Recommendation:** (a) now; (b) only if a later retro finds the overflow again with the sentence in place. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in any owner or worker; the probe matched `$w`/`$n` loops and heredoc edit scripts
OPT-051: helped, diagnose-background fired 12 times (8 on owners' start baselines, 4 on workers' scoped verifies); the workers waited with one `until grep` loop and handed back (C3b calls 60-62, C5b 41-42), and the owners went on mapping; 0 deny-stdin-read fires, no heredoc call ran to a timeout
OPT-059: helped, P6's scoped verify failed a `lint meta docs` key on `docs/meta/realizer.md`; the owner fixed it and reran only `npm run -s lint:meta-docs -- docs/meta/realizer.md`, not the scoped verify
OPT-065: no effect, lookup-chain fired once per owner, early (P1 after call 8, P3 after 12, P4 after 9, P7 after 14); one-lookup chains still came after it: P3 calls 40-51 (about 138k), P7 44-47 (61k), P4 52-55 (52k), P1 34-36 (41k), much of it dependent regression hunting
OPT-068: helped, the workers' `until grep -qE "verify[^:]*: (PASS|FAIL)"` loops (C3, C3b, C5b) each ended within a poll of the verify line, and the worker read the verdict and went on
OPT-071: promote, after its lookup-chain fire, P3's one-lookup chains (calls 40-51) cost about 138k and P7's (calls 44-47) 61k, over the 50k trigger
OPT-085: not exercised, P2 and P3 each started their three workers in one message, within the leaf cap; no nudge-leaf-cap fire
OPT-092: helped, one clean-tree `verify --changed` FAIL (P3 call 58); the owner neither reran it nor read it as a broken change, and went on to the drill and its hand-off
OPT-094: harm, guard-long-read refused the P2 and P4 owners' whole Read of their saved `own-phase`-plus-plan output (call 3 each). Both needed all of it and read it whole with `limit` 228 and 234 on the next turn, so each refusal cost one extra turn (about 5k) and saved nothing, as in `tips-from_verify-records-and-move-decl-fixes.md`
OPT-097: not exercised, the only leaves (P2's C3, C5 and C6; P3's C3b, C5b and C6b) each started in one wave
OPT-105: no effect, mean ratio 6.29 over 12 spans in 8 phases beside 3.25. Without P2's leaf span (C3+C5+C6, 34.3, the leaves' reading outside the owner) the owners' spans average about 3.75 over 11. P4 and P5 each ran to 198k context, and C4b went on across P5-P7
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
