# Tips from the run of follow-ups-refill-2026-12-17

**Status:** IDEA, 2026-12-18.

The run used one phase, $30.33, 11.0M weighted tokens and 43 minutes: the owner (about 1.2M) split 144 items into areas, ran six checkers at once in unit worktrees (each 1.3M to 2M) and then one synthesizer. Critical path 36 minutes (owner 11, checker W1 25), no heavy-lock wait. No time cause reaches 5 critical-path minutes. The checkers' closing `verify --changed` (226 s to 317 s each, a 1-minute memory wait among them) repeats the owner's closing `verify --since main`, but it held W1 up about 4 minutes. Shared reads (482k carry) are mostly the epic slices the brief asked each checker to read, which would carry the same if pasted into the brief. Effort high fitted: each item is a judgment against today's code, and no phase was redone.

## Problem

1. **Workers' one-lookup chains** (`worker-lookup-chains`). The pack flags 40 chains of three to seven one-lookup turns, all of them in subagents: W1 (13 chains, about 500k, calls 6-8, 9-15, 50-55, 114-117 among them), W2c (6, about 217k), W2b (8, about 255k), W2a (5, about 168k), W3+W5 (8, about 223k), W4 (2, about 96k) and the synthesizer (calls 16-22, 151k), about 1.6M weighted in all. The lookups in each chain were independent greps and `sed -n` slices at 50k to 180k of context, so each extra turn re-read the whole context. Batched two to four to a turn they would have cost about 0.6M, so about **1.0M avoidable**. The brief said "one batched probe per tool", but that is about Ageben forms. The `lookup-chain` nudge (`chainDue`) fires only for phase owners and main sessions, so it never reached these workers.
2. **The owner wrote its own area split** for the area rule. P1 calls 14-17 and 23 wrote `areas.mjs`, patched it twice with `python3` heredocs, then wrote `assign.py` with 19 hand overrides. That cost about 145k plus 49k of carry, at 99k to 135k of context. The rule is mechanical for every item that names a path ("the area of the first file path it names", `follow-ups.md` *The areas*), and only the items with no path need judgment. A listing of each item's path-derived area would have cost about 25k, so about **120k avoidable**. Every refill of the standing epic does this step.
3. **The idea folder was missing from `ideas write-idea`** (*Procedure misses*). Four checkers (W4 call 15, W2c 20, W2b 7, W3+W5 67) ran `procedure ideas#folder-and-links` right after `write-idea`, looking for which folder an idea goes in. That section holds only the documents' lifecycle, and the folder table is `conducting.md#folder-and-links`, so each of them then ran `ls` over the idea folders. The extra turns cost about 80k with their carry, against about 10k had `write-idea` named the folder.

## Sketch

1. Re-arm the existing opportunity: `chainDue` in `scripts/hooks/context-threshold.mjs` fires once per worker transcript as well, keyed by agent id. This run is a fourth retro at about 1.0M, after `decision-records`, `prose-in-step-judge-intermediate-1` and `runner-ui-done-panel`. Confidence medium.
   **Tier:** opportunity: worker-lookup-chains, about 1.0M weighted tokens per run with six or more checking leaves
2. Add a `--areas` flag to `npm run backlog -- follow-ups-prune` (`scripts/lib/backlog-standing.ts`). It prints one line per item of `## Items`: item number, line range, the first path it names, and its area by the area rule's path table. It prints `?` when the item names no path, which leaves only those for the owner. One sentence in `follow-ups.md` *The checkers* would name the flag beside `--stale`. Confidence medium-low: the path table would copy the epic's prose into code, and the two could drift.
   **Tier:** deferred: a later follow-ups refill's owner again writes its own area-split script (over 80k weighted)
   **Probe:** `phase-owner: bash /areas\.mjs|assign\.py|area rule/`
3. Tag `ideas.md#folder-and-links` with `task=write-idea` in its `when:` line, and add one sentence to it: an idea an agent writes goes in `docs/backlog/ideas/agent-created/`, a root-cause idea in `docs/backlog/ideas/root-cause/`, and the full table is `conducting.md#folder-and-links`. Then `procedure ideas write-idea` delivers it. Confidence medium.
   **Tier:** unattended
   **Probe:** `bash /procedure -- '?ideas#folder-and-links/`

## Open questions

- Finding 2: the flag could live on `follow-ups-prune` or in a new `follow-ups-areas` command. It could also reuse `AREA_PATTERNS` in `scripts/lib/story-areas.ts`, but those areas are not the epic's five. **Recommendation:** a flag on `follow-ups-prune`, with its own five-area table and a test that runs it against the epic's examples (low confidence).

## Ledger watch

OPT-051: helped, diagnose-background fired 6 times (each checker's closing `verify --changed`, moved to the background at 175 s); each worker then waited with one `until grep` loop and handed back with no rerun or kill; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-065: helped, lookup-chain fired once in P1 after the one-lookup calls 7-9; later lookups came batched (calls 10-12, 32, 39-40, 46), and the pack flags no owner chain
OPT-071: no effect, trigger not met: 0 tokens of owner one-lookup chains after P1's single fire (the 1.6M of chains were workers', which the hook does not reach)
OPT-068: helped, 6 workers waited on their backgrounded scoped verify with the `until grep` loop; each loop ended on the `verify --changed: PASS` line (W2b's after 2.2 min, the rest within about a minute), none ran the full 170 s
OPT-060: no effect, P1 ran `follow-ups-prune --stale` (call 10, about 13k) and it listed 0 items, so nothing was marked and no checker spent a call on a mark
OPT-011: not exercised, no Bash call ran to its timeout and the owner exited right after its report (call 54); the probe matched only `$var` uses
OPT-080: not exercised, nobody ran `english-helper-recall`; the probe matched W4's greps of its source
OPT-085: not exercised, the six checkers ran no tests (0 test files in each scoped verify), so the nudge had nothing to count
OPT-093: not exercised, P1 grepped the main checkout's `full-runs.jsonl` for the last refill's sessions, with no correction or `token-report --story` from the worktree
OPT-094: not exercised, guard-long-read's deny (synthesizer, `W1.md` of 232 lines) and nudge (P1, `follow-ups.md`) were on repo files, not saved tool outputs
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
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-109: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-113: not exercised, probe matched nothing
