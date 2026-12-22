# Tips from generic-ui-async-host

**Status:** IDEA, 2026-12-22 (retro of `generic-ui-async-host.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [interpreter-hosts.md](../../../meta/interpreter-hosts.md)

One phase, one phase owner (`ae945b0c`), no subagents: 120 tool calls, 92 API calls, 2.33M weighted, $6.45, 27 min. The heavy lock was never waited on, and no gap ran with nothing going on (the 3.6 min gap was the phase's one full verify). No finding is on time.

## Problem

1. **Tests written before probing the shapes they check** (token). P1, calls 88-99: the new `run-ask.test.ts` failed on reply detection. Logged readings carry other ids than `readQuestion`'s, and a rebuilt short reply's source clause holds the verb. The owner then made 3 probe scripts (89, 95, 96), 4 lookups (90-93) and 2 rewrites of `run.ts` (94, 97) before the tests passed at call 100. About 290k weighted at 200-218k context. One probe of both shapes before writing the tests (call 27 already probed a short reply) would have cost about 60k. The two facts live nowhere an author of interpreter tests would read them.
2. **Procedure sections sent to a scratch file, then counted and read** (token). P1, calls 31/32 (`settle-decision`), 33-35 (`commit`, read in two slices), 113-115 (`land-story`). After `conducting own-phase` came back as a saved output (call 3, 33k chars) and `guard-long-read` refused the whole read, the owner sent each later section to `tmp/scratch/*.txt`, ran `wc -l` on it and then read it. Each section would have printed inline: 18k, 4.6k and under 10k chars. That added 4 API calls at 127-230k context, about 95k weighted, and printing each section straight would have cost no extra turn. `phase-owner.md` names the commands but does not say they print inline.
3. **A large Edit retyped from an old read** (token). P1, call 68: an Edit of `run.ts` with a 3.9k-char `old_string`, typed from the read at call 18, 50 calls earlier, found no match. Then came a typecheck, a `sed` lookup (71) and the same edit again (72). About 56k weighted at 180k context. An anchor of a few lines, re-read just before the edit, would have cost one small read.

## Sketch

1. Add a sentence on the facts to `docs/meta/interpreter-hosts.md`, in its short-reply / pending-question part: a logged reading's id is not `readQuestion`'s, and a rebuilt short reply's source clause holds the verb. Confidence: low (a one-story fact; the next story may never meet it). **Tier:** `deferred: a later retro finds a phase's interpreter tests failing on a reading's id or a short reply's clause shape`. **Probe:** `report /short reply|readQuestion/i`
2. Change the line above the `procedure` commands in `.claude/agents/phase-owner.md` (lines 24-27) to say: "Each prints inline: run it straight in the call, not into a file you then count and read; only `own-phase` is long enough to be saved." Confidence: medium. **Tier:** `unattended`. **Probe:** `phase-owner: bash /procedure -- conducting [a-z-]+.*> ?tmp\/scratch/`
3. Add a sentence to `.claude/agents/phase-owner.md`: anchor an Edit on a few lines, and re-read them just before the edit when the last read was many calls back; don't retype a block of several thousand chars from memory. Confidence: low (one miss in 30 edits). **Tier:** `deferred: a later retro finds an edit-fail no-match on an old_string over 2k chars in a phase owner again`

## Open questions

- Sketch 2 could instead go in `guard-long-read`'s saved-output refusal ("later `procedure` sections print inline"). The hook cannot tell which command produced the saved output, though, so the note would show for every saved output. **Recommendation:** the agent-file line, medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched a `${l}` loop and a heredoc edit that both returned at once
OPT-051: not exercised, 13 heredoc calls, no `deny-stdin-read` or `diagnose-background` fire, none ran to its timeout
OPT-065: no effect, 2 `lookup-chain` fires in preflight (16:19, 16:23); later one-lookup chains still ran 3 turns at calls 39-41 (94k) and 90-92 (84k, flagged), about 100k avoidable
OPT-071: no effect, 2 fires, and the later chains at calls 39-41 and 90-92 (178k together) got no re-armed fire
OPT-094: no effect, 1 fire on the 33k-char `own-phase` saved output; the owner ran `wc -l` and read all 180 lines with `limit` (9k, carried 99k), which it needed, so there was no harm
OPT-123: not exercised, trigger not met: past 150k context the longest one-search run was 3 turns (calls 90-92, 84k)
OPT-130: not exercised, its one `guard-long-read` fire was on a saved output, not a long page
OPT-024: not exercised, probe matched nothing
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
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
