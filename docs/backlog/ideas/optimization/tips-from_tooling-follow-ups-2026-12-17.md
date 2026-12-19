# Tips from the run of tooling-follow-ups-2026-12-17

**Status:** IDEA, 2026-12-18.

The run took one phase: $4.94, 1.9M weighted tokens, 33 min. The owner ran 4 leaves (C5, C6, C7 on sonnet, C10 on opus) at once, below the leaf cap of 8. It did its own six clusters (C1 to C4, C8, C9) only after all four leaves had reported. Its full `verify` failed twice (a tsc error in C1's scene, then stale git recordings) before it passed.

## Problem

1. **The owner waited idle on foreground leaves while its own clusters waited (time, and tokens).** The owner is a subagent of the driver session, so it starts its leaves in the foreground (`conducting.md#quiet-verification`) and can do nothing until the last one returns. It started C5, C6, C7 and C10 in one message (calls 18 to 21) and then sat for 13.6 min with no call of its own, until C10, the slowest leaf at 16 min, returned. Only then did it do its own six clusters, calls 27 to 70, about 6 min that came after the leaves instead of beside them. The cap had room for 4 more leaves. Each of those clusters shares no file with the rest except the three git recordings, which the owner rerecorded at the end anyway. Started as one or two more leaves in the same message, they would have finished inside C10's 16 min.
   - **Time:** about 6 critical-path minutes.
   - **Tokens:** the owner did that work at an 89k to 152k context, about 35 API calls at about 18k each, roughly 630k weighted. A leaf starting near 15k context would have spent roughly 250k to 300k on the same calls, saving about 300k (low confidence, since a leaf reads its files again).

## Sketch

1. **`.claude/agents/phase-owner.md`**, in *Hand off leaves*, one sentence naming the failure: an owner that waits on its leaves in the foreground (a driver-worktree subagent) gets no work done until the last leaf returns. So when the leaf cap has room, it starts each further cluster that shares no file with the rest as a leaf in the same message. It keeps for itself only the clusters that build on what the leaves change, and the shared generated files (recordings, `--write` outputs), which it settles after the merge. Confidence: medium.
   **Tier:** needs-user: spending (how many leaves a phase starts, against the owner's *You do the work*).
   **Probe:** `phase-owner: bash /unit-worktree -- add/`

## Open questions

1. Should more leaves be the fix, or a way for a subagent owner to work while its leaves run (start them with `run_in_background`, then block on a `unit-worktree -- wait <IDs>` that returns when their reports are in)? More leaves costs nothing new in tooling, but each leaf reads its files again. A wait command keeps the owner doing its own clusters, but it touches how the driver and its subagents wait, which is runner machinery and must not trip `guard-wait-loop`. **Recommendation:** more leaves, when the cap has room and the clusters are small and share no file. **Confidence:** medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in the owner (no `timeout` flag); the probe matched `$W`/`$f` variables set in the same command and a heredoc edit script
OPT-025: not exercised, the one worker that read `verify-last.log` (C7, call 11) spent one grep on it, for `rerun|FAIL`, not three calls on a `no verdict` sentence
OPT-046: not exercised, no unbaselined note came up; C7's one grep of `verify-last.log` (call 11) was after a scoped pass, and no worker set edits aside or reran to learn whose keys they were
OPT-051: helped, diagnose-background fired once on the owner (call 8, the start baseline `verify --baseline --reuse --snapshot` in the background); the owner went on mapping and did not kill, rerun or poll it; 0 deny-stdin-read fires; none of the 20+ heredoc calls (owner and C10) ran to a timeout
OPT-065: no effect, lookup-chain fired once on the owner (01:11, at the start of its own clusters, near call 27); its later one-lookup chains still ran 4 turns in C2 (calls 40 to 44, 72k) and 6 turns in C3 (calls 50 to 55, 97k)
OPT-071: promote, the owner's one-lookup chains of three or more turns after its lookup-chain fire cost about 169k weighted (C2 calls 40 to 44, 72k; C3 calls 50 to 55, 97k), over the 50k trigger
OPT-085: not exercised, the owner started 4 workers with a leaf cap of 8, so no worker started while the cap of others ran
OPT-090: not exercised, C10 edited `scripts/test.mjs` only to add the lookahead preload to the one-process shard's arguments, not the packer, and ran no full test run after it
OPT-093: not exercised, the probe matched C7's edits to `runner-ui` code naming `full-runs.jsonl`; no session ran `token-report --story` or the triage from a worktree after correcting a line
OPT-094: no effect, guard-long-read refused the owner's whole read of its saved output once (call 4, then a nudge); it grepped the headings (call 5) and then read the story whole (call 6, 7k) and the saved output's rest (call 7, 8k), about the whole file in two reads plus two calls of about 11k
OPT-097: not exercised, the owner started 4 test-running leaves with a leaf cap of 8, all in the first wave
OPT-109: helped, size-before-reading did not fire; the owner ran `outline --cluster` at call 9, before reading any code body, and started its 4 leaves at calls 18 to 21 with no read of a leaf's files in between
OPT-113: no effect, the owner ran no `verify --changed` on any of its six clusters, so no scoped run came before the full one; but the full `verify` failed twice (call 71, a tsc error C1 committed at call 36; call 74, stale recordings of three scenes, 2.9 min) before passing at call 77 (3.3 min), about 4 min of failed full runs against the 2 to 4 min a scoped run takes
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
