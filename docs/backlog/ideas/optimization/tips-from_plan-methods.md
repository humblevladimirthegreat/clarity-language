# Tips from the run of `plan-methods.md`

**Status:** IDEA, 2026-12-24
**Related:** `.claude/agents/phase-owner.md`, `docs/meta/procedures/conducting.md`

One phase, 1.23M weighted tokens ($4.01), 28 minutes, no subagents. No time finding: the 9.1 minutes of heavy-lock waits stood behind another story's builds. The owner worked through the first (4.1 min), and the two at the end (2.2 and 2.8 min) together had under 5 minutes to save.

## Problem

1. **Code read whole while mapping** (P1 calls 12, 14, 17, 19 and 20): about 60k weighted tokens avoidable (medium confidence on the cause, low on the amount). Before its first edit the owner printed, by `cat` and long `sed -n` slices in Bash, 330 lines of `evaluate.ts` (21k of carry), all of `rule-map.ts` (11k), most of `cli-view.ts` with pack listings (14k), `hash.ts`, `stored-hashes.ts`, `store.ts` and two tests (24k), and `read-plan.ts` with `read-gloss.ts` (19k): about 89k of carry, where outlines and the named declarations would have cost about 30k. Of these the change edited only `evaluate.ts` (3 lines) and `read-plan.ts` (15 lines). The context stood at 187k when the first edit began.
2. **The preflight handoff written twice** (P1 calls 29 and 30): about 55k weighted tokens, where it should have cost nothing. No other story had a handoff open, and git keeps no empty folder, so `docs/plans/active/` was missing in the worktree. The heredoc of call 29 failed with *no such file or directory*, and call 30 wrote the whole handoff again in an API call of its own (56k, at 187k of context).

## Sketch

1. **Hold back long code reads while mapping.** The cause has an open ledger opportunity, whose fix (a read hook that answers a long read of a code file before the preflight commit with its outline) is for the user. This run adds to its count. Confidence: low on the hook's shape.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 60k weighted tokens per run`
2. **Say that the handoff's folder may be missing.** In `.claude/agents/phase-owner.md`, *Preflight, parking and the handoff*, after its first sentence: "Git keeps no empty folder, so `docs/plans/active/` may be missing: put `mkdir -p docs/plans/active` before the command that first writes the handoff." Confidence: high on the cause, medium on the carrier.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /cat > docs\/plans\/active\//` or `phase-owner: edit docs/plans/active/*.md`

## Open questions

- **What makes the folder?** A sentence in the agent file, a tracked `.gitkeep` in `docs/plans/active/`, or the runner making the folder when it makes the worktree. The last two need no agent to remember anything, but the runner's machinery is for the user, and a tracked file may trip checks that list the folder's handoffs (not checked). **Recommendation:** the sentence now, and the runner's `mkdir` if a later run still writes a handoff twice (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; at least 14 matched heredoc Bash calls by the phase owner, and the pack flags no timeout
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the 9.1 min of lock waits (245 s, 131 s and 170 s, beside builds of `kin-numbers-closeness`)
OPT-154: no effect, the change added files and edited docs, but the owner never ran `--changed --lints`; it ran `lint:meta-docs` by name (calls 37 and 42), and both scoped checks passed first time (calls 37 and 43, 77 s and 44 s)
OPT-161: not exercised, trigger not met: the recording step of call 40 named `stored-hashes.test.ts` as failing, before the pack's hashes were written in the same call; it was recorded again in call 42, and the one full `verify` passed (365 s)
OPT-175: not exercised, the matched grep (call 15) mapped uses of `method` and `how`; no row id was removed or renamed and no file was added under `src/grammar/`
OPT-178: helped, the owner mapped, built C1 and ran its tests while the baseline waited and built (10.9 min), then blocked in `--wait` for under 2.6 min (call 36), and its next call was the first scoped check (call 37)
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
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-168: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-177: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
