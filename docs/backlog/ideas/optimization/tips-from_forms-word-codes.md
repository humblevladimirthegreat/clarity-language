# Tips from forms-word-codes

**Status:** IDEA, 2026-12-18, retro of `forms-word-codes.md` (two phases, 7.2M weighted tokens, $19.41, 103 minutes)

**Related:** `scripts/hooks/count-calls.mjs`, `.claude/agents/worker.md`, `src/forms/drill.ts`, `scripts/forms.ts`

## Problem

### Token findings

1. **A leaf with one item kept going 80 calls past 200k of context.** P1's C3 leaf ("hooks and pronouns by code", `ad5a1c20`) cost 3.67M weighted over 152 API calls, which is about half the run. It went past 200k of context at call 99 and ended at 307k at call 179. Calls 99-179 were about 65 API calls at 23k to 64k each, roughly 2.1M weighted. Two things let it go on:
   - Its context warning (`count-calls`) uses the owner's launch `contextThreshold`, 300k in this run, so it fired only at 17:25:59, about three calls before the leaf's report.
   - The warning says *finish the item you are on*. C3 was a single item that ran through parse, classify, slot-match, realize and respell, so even a 200k warning would not have stopped it.

   The leaf then handed back partly done: `closed.pronoun` and `closed.discourseHook` still differed, and P2 finished them. If it had reported **left:** and **read:** near 200k, a fresh continuation would have done the same 65 calls at about 13k each, about 0.9M. About **1.2M weighted** was avoidable. The time cost is the same either way, since a continuation does the same work.

### Time findings

2. **A scratch script that listed every drill difference ran into its 400 s timeout (about 8 critical-path minutes).** `forms --drill` reports the count of differing texts and only the first three (`result.first.length < 3`, `src/forms/drill.ts:217`). To see all of them, C3 wrote `tmp/scratch/drill-all.ts` (call 15). The script ran past the 400 s Bash timeout and was moved to the background. The leaf then tried `pkill`, which was denied twice, found the pid, and wrote a second version (calls 16-20) that reran the drill, dropping each round's first three. It ran that version again at calls 121, 128 and 133. The 7.3-minute gap after call 15 sits on P1's critical path, because C3 was its slowest subagent (79 of 88 minutes). With a flag that writes every differing text of the named sets to the log, this would have been one drill of a few sets, under a minute.

## Sketch

1. **Give a leaf a context threshold of its own, and tell a one-item leaf to report.** In `scripts/hooks/count-calls.mjs`:
   - `workerThreshold` caps the threshold at `DEFAULT_THRESHOLD` (200k) when the owner's is higher.
   - `workerWarning` adds one clause for a worker: when the item you are on is your only one, or more than half of it is still ahead, stop at the next green point and report **left:** and **read:** instead of finishing it.

   Line 54 of `.claude/agents/worker.md` gets the same clause. Confidence: medium. A cap and a stop rule can start more continuations, and the runner's `contextThreshold` is a spending setting.
   **Tier:** needs-user: it overrides the runner's `contextThreshold` for leaves and changes when a leaf stops, which is spending.
   **Probe:** `hook count-calls`

2. **Add `--all` to `forms --drill`.** With `--drill SET… --all`, `tmp/logs/forms-drill.log` lists every differing text of each named set, not only the first three. The one-line summary stays as it is. The change is in `src/forms/drill.ts`, where `SetResult.first` is capped, and in the flag spec of `scripts/forms.ts`. Confidence: high.
   **Tier:** needs-user: the change is under `src/`.
   **Probe:** `worker: bash /drill-all|forms -- --drill .*--all/` or `phase-owner: bash /drill-all|forms -- --drill .*--all/`

## Open questions

- **For sketch 1: cap the threshold, or only change the wording?** Changing only the warning text keeps the user's 300k for leaves but does not move the warning earlier. A cap alone changes nothing for a one-item leaf. **Recommendation:** do both. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no phase owner Bash ran to its timeout; the probe matched heredocs with shell variables in P1 only
OPT-051: no effect, diagnose-background fired 5 times (P1 and P2 owners once each at start, C3 three times); C3's heredoc scratch drill (call 15) ran to its 400 s timeout, and after the diagnosis the leaf stopped it and rewrote it, but the 6.7-minute wait was the script's own runtime; no deny-stdin-read fire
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
OPT-065: no effect, lookup-chain fired for P1 at 16:13 and P2 at 17:43; afterwards P1 made one-lookup chains at calls 52-54, 98-100, 102-104 and 106-110 (214k weighted, the noSpell probe by hand among them) and P2 at calls 14-16 and 22-24 (38k)
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: promote, P1's one-lookup chains of three or more turns after its 16:13 lookup-chain fire cost 214k weighted (calls 52-54 38k, 98-100 43k, 102-104 41k, 106-110 92k), over the 50k trigger
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, P1 ran at most two leaves at once (C3 and C6), under the cap; no nudge was due
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: no effect, guard-long-read refused P1's (call 3) and P2's (call 3) whole read of the saved opening output, and each then reread it nearly whole with `limit` (P1 call 4, 10k result, 126k carry; P2 calls 4-5, 70k carry), one extra turn each
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-105: no effect, mean ratio 6.57 over 5 spans in 2 phases against 3.25 (C1 14.4 and C4 12.1 on 1-2k reads, C2 1.5, P2 C3 3.8, C5 1.1); no owner split a cluster that would have fit
OPT-106: helped, C3 wrapped no verify in a shell timeout and ran `engine-diff -- --diff` once, after its last edit (call 177); C1 and C6 ran none
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-109: no effect, size-before-reading fired for P2 at 17:44 (about call 8); P2 ran no `outline --cluster` after it and read code for its two clusters itself (calls 10-26), which fit (context 125k at its end)
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
