# Tips from the grammar-wording run

**Status:** IDEA, 2026-12-12. Written by the retro after `npm run run-queue` ran `grammar-wording.md` in one phase, with one phase owner (15:05 to 15:36 UTC). The run cost $8.69, about 3.0M weighted tokens: the owner about $3.45, five workers $4.64 and one style-editor $0.60. The critical path was 30 min: the owner's own 13 min plus C4's 17 min. No cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the ledger watch. These causes stayed under that bar:
- **Wrong story line numbers in the briefs.** The owner took them from the saved output of `procedure own-phase; cat` the story, where the procedure text came first. Each of the five workers spent about 2 extra turns to find its section (about 20k in all).
- **One-lookup chains in subagents.** The `lookup-chain` nudge does not reach subagents. Chains were flagged in C4 (calls 8 to 13, 85 to 88), C3 (four chains) and C2 (calls 11 to 13), 131k flagged in all. Many of the lookups depended on the one before, so batching would have saved about 40k. OPT-065, the nudge for phase owners, regressed with no effect.
- **The shared `node_modules` was missing for about 3 minutes.** C4's first scoped verify failed on it (about 2 min), and C4 then waited about 1.7 min with `sleep` and an until-loop. The cause is outside this run.

**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Ledger watch

- OPT-025: not exercised. C4's 5 `verify-last.log` reads looked into a missing `node_modules`, the new-since-baseline list and a section stamp. None looked for a `no verdict` sentence. C4 got its no-verdict count in one `grammar-rows --prose` call (call 83).
- OPT-026: not exercised. This was a run-queue run, so the story had no runner session transcript.
- OPT-046: not exercised. The start baseline reached every job (18 keys, and the final verify reported only `lint ageben` as baseline-only). C4's log searches (calls 76 to 77, 85 to 86) were about the missing `node_modules` and a section stamp, not about keys of unbaselined jobs.
- OPT-051: helped. The pack showed no fires, but the run worktree's `tmp/state/hook-fires.jsonl` has two `diagnose-background` fires, both in the owner: 15:06:34 on the start baseline (call 3) and 15:31:00 on the full verify (call 52). Both diagnoses were right (a CPU-busy `verify`). After each, the owner went on working and then waited once (call 20 `tail`, call 56 `verify -- --wait`), with no poll and no rerun. There were 0 `deny-stdin-read` fires. C6's heredoc ran with no timeout.
- OPT-076: not exercised. The phase ended DONE with no handoff, so there was no gate.
- OPT-077: helped. The owner's first grammar edit was a Bash `sed -i` on two cheat sheets (15:11:29). The `grammar-markdown` warning reached it 2 s later, and the owner ran `lint:ageben` on those pages (call 31) before committing. All six subagents got the warning from their first Edit, before their scoped verify.
- OPT-078: helped. 6 of 7 sessions ran `lint:ageben` on their pages before their scoped verify or commit, and 4 of 6 clusters passed on one scoped verify. C2 ran `lint:ageben` only after its first verify failed on a link-text rule, which cost one extra verify of about 4 min, off the critical path. C4's two extra verifies came from the missing `node_modules` and a section stamp.
- OPT-011: not exercised, probe matched nothing
- OPT-024: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-061: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-064: not exercised, probe matched nothing
- OPT-065: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-070: not exercised, probe matched nothing
- OPT-071: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
