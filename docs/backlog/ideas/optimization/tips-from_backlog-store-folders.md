# Tips from the backlog-store-folders run

**Status:** IDEA, 2026-12-10. Written by the retro after `npm run run-queue` ran `backlog-store-folders.md`: phase 1 (C1, C3, then a hand-off) and phase 2 (C2), $7.90, 2.7M weighted tokens, about 32 minutes. Measured with `--session`, because `token-report --story` and `optimization-ledger --triage` stop on the store-version mismatch (already in `follow-ups.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [conducting.md](../../../meta/procedures/conducting.md)

## Problem

**Token findings**

1. **Phase 1 mapped the bodies of a cluster that it then handed off.** In its preflight, the phase 1 owner (7acb1807) read slices of the store-upgrade code to map C2: calls 13 to 18 read `backlog-store.ts` 40-135 and 520-580, `backlog-store-startup.ts` whole, `main-commit.ts` 1-60, `backlog-migrate.ts` 255-300 and `backlog.ts` 1005-1040. These were about 9k tokens of results, and they were carried for 66 more calls, about 76k carry. At call 78 the owner judged that C2 would not fit and handed it off. The phase 2 owner (a8965d99) read the same files again to edit them (calls 5 to 7: `backlog-store-startup.ts` 1-160, `backlog-migrate.ts` 250-420, `main-commit.ts` 1-107). Phase 1's reads only helped size the cluster and write the *Facts*, so about **80k weighted** was avoidable. The phase report's *Inefficient* line notes the same cost (~100k of context before the first edit). The sizing needed only what calls 13, 23 and 24 already gave (grep for the callers, then `outline --cluster` with the line ranges), about 10k. The rule in `phase-owner.md` says to read no file *whole* until you edit it. The owner kept to that rule by reading slices, but the slices added up, and nothing tells an owner to put off reading the bodies of a cluster it may not reach.

No time cause reached 5 minutes. Phase 2's second full verify (the store-importers scan test runs only in the full suite) cost about 2.7 minutes. Phase 1's wait on its test leaf (5.7 minutes) was work the task needed: 12 test files wrote epics with no **Status:** keyword.

## Sketch

1. In `.claude/agents/phase-owner.md`, *Choosing your work*, add after "Give each cluster its size with `npm run -s outline -- --cluster …`": "Size a cluster you may not finish this phase from `grep` and `outline --cluster` alone. Read its bodies only when you start it: a slice read only to map is carried to the hand-off, and the next owner reads it again." This tightens the existing "read no file whole" line to cover slices of a cluster that may go to a later phase. Confidence **medium**: it costs nothing when the owner does take the cluster, since the reads then happen at its start.
   **Tier:** unattended
   **Probe:** `phase-owner: report /(preflight|work map|map).{0,60}(read|slices|context)/i`

## Open questions

1. Should the edit-time hook or `outline --cluster` say this instead, for example a line in the `--cluster` output ("read these ranges when you start the cluster")? That output prints after the reads in question, so it would come too late for this run. **Recommendation:** the agent-file sentence, confidence **medium**.

## Ledger watch

- OPT-026: not exercised, no runner transcript among the run's sessions
- OPT-045: not exercised, no `lint:cheat-sheet-print` call
- OPT-046: not exercised, no search of `verify-last.log` and no unbaselined note
- OPT-050: helped, 3 `npm test | tail` runs (phase 2 call 31, leaf adcc7c7e calls 25 and 43), each failure fixed in one round, with no rerun to see a cut-off failure
- OPT-051: helped, 4 `diagnose-background` fires (2 per phase owner, on verify calls moved to the background), each followed by a single `verify -- --wait` with no rerun or timeout; 0 `deny-stdin-read` fires; every heredoc call (the python edits and scratch scripts of both owners and the leaf) ran without a hang
- OPT-055: not exercised, `backlog-schemas.ts` not edited (the version raise came from a new checkout step)
- OPT-058: helped, each wait was one `verify -- --wait` call (phase 1 call 82, phase 2 calls 28 and 43), with one extra `tail` of the task output (phase 2 call 27, ~12k) and no `ps` or `flock`
- OPT-059: not exercised, no meta-docs key failed
- OPT-060: not exercised, no follow-ups refill
