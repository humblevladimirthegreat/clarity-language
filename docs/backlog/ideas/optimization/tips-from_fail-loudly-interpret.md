# Tips from the fail-loudly-interpret run

**Status:** IDEA, 2026-12-12. Written by the retro after `npm run run-queue` ran `fail-loudly-interpret.md` in two phases, one phase owner each (2026-12-11 23:45 to 2026-12-12 00:27 UTC). The run cost $8.87, about 3.1M weighted tokens: P1 $5.46 (18 min, two workers C4 and C5), P2 $3.41 (19 min). No cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the ledger watch. Below that bar: P2's second full verify (about 2.8 min) after a realizer bug that `verify --changed` could not catch, since the round-trip ratchet test imports `src/interpret/` only indirectly (now an item in `follow-ups.md`), and the gate's full `npm test` after P1 (3m26s), which OPT-076 now covers.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Ledger watch

- OPT-025: not exercised, the one matched call (C4 call 42) grepped `verify-last.log` for its own `fallbacks` lint counts, not for a `no verdict` sentence.
- OPT-026: not exercised, this was a run-queue run, so no runner session transcript was in the story.
- OPT-046: not exercised, C4's single `verify-last.log` grep (call 42, 8k) checked the lint counts it had lowered, not baseline keys of unbaselined jobs. No other worker searched the log.
- OPT-051: no effect, `diagnose-background` fired twice in the run worktree's hook log, once per owner (P1 23:45:57, P2 00:08:53). Each fire was on the start baseline (`verify -- --baseline --reuse --snapshot`, call 2), which the owner had put in the background on purpose. No poll or rerun followed. 0 `deny-stdin-read` fires. The heredoc calls (C5 10, plus C4 and both owners) all ran with no timeout.
- OPT-065: no effect, the triage ruled this entry out, but the run worktree's `tmp/state/hook-fires.jsonl` logged `lookup-chain` once in each owner (P1 23:46:15, P2 00:09:08, both near call 8). This is the hook-fires gap already listed in `follow-ups.md`. After the fires, the owners' lookups mostly came as chained commands. Even so, 3-to-4-turn chains still cost 85k in P1 (calls 24 to 27, 38 to 40) and 70k in P2 (calls 24 to 26, 32 to 34, 67 to 69). Most of these were narrowing searches that each depended on the result before.
- OPT-076: not exercised, the gate after P1's handoff began at 19:04 ET on runner code older than `dba457ad9` (committed at 19:07). It ran the full `npm test` (3m26s, including a wait for a heavy-build slot) and then `verify --since main` with no `--reuse` (1m09s), so it never reached the reuse decision.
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
- OPT-066: not exercised, probe matched nothing
- OPT-067: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-070: not exercised, probe matched nothing
- OPT-071: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
