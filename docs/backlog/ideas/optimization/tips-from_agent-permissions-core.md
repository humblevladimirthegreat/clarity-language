# Tips from the run of agent-permissions-core

**Status:** IDEA, 2026-12-18.

The run used one phase, $5.38, 1.95M weighted tokens and 26 min, with no subagents. Its two long gaps are the C1 `verify --changed` (call 72, 2.4 min) and the closing full `verify` (call 82, 5.4 min), both needed, so no time cause reaches 5 critical-path minutes. The one-lookup chains after the `lookup-chain` fire (calls 16-18, 37-39, 63-65, 74-77: 213k weighted, about 130k of it avoidable) meet OPT-071's trigger; that is the `promote` line below, not a separate finding.

## Problem

1. **A scratch harness for `sayStands` verdicts, written again probe by probe, one probe per turn.** In preflight the phase owner (P1, a265ccca) wrote `tmp/scratch/perm/entry.ts`, `bundle.ts`, `bundle2.ts` (calls 25-27), then `probe1.ts` to `probe4.ts` (calls 30-32, 34). Each probe repeated the same setup (`createClassifyTables`, `buildLog`, `sayStands` over a few sentences) and ran in its own turn at 108k to 127k context. Together they cost about 144k weighted tokens. Two batched turns over one shared harness would have cost about 50k, so about 90k was avoidable. No script prints the permission verdict for a sentence: `npm run parse` stops at the parse, and `solve-rows` prints the translation table. Its own report also names a correctness cost: the hand-written bundle probe read `refused` as `none` and passed. So the clingo web-build failure under Node only showed up at call 62 (`bundle3.ts`), after C1's code was written.

## Sketch

1. Add a mode to the parse CLI (`src/parse/cli.ts`, through `scripts/parse.mjs`), or a small `scripts/say-stands.ts`, that takes sentences (and optionally a log of earlier turns), runs them through `buildLog` and `sayStands`, and prints each verdict by name. Add a `--bundled` switch that runs them through `scripts/lib/agent-bundle.ts`'s bundle under Node, so a probe exercises the code path the agent ships. Confidence: medium. A shared tool removes the repeated harness and the misread verdict, and it lets one call check a batch of sentences. Whether later stories in `agent-tool-permissions.md` (`agent-permissions-sets`, `agent-permissions-readback`) will probe verdicts the same way is likely but not yet shown.
   **Tier:** opportunity: scratch-say-stands-harness, about 90k weighted tokens per run that probes permission verdicts

## Open questions

1. Where should the verdict mode live: a flag on the parse CLI, or a script of its own? A flag keeps a single entry point for sentence checks, but it puts solver imports into the parser's CLI. A script of its own keeps `parse` light. **Recommendation:** a script of its own beside `solve-rows`, with `--bundled`. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `${...}` template strings in heredoc probe scripts, and the owner exited right after its report (call 88)
OPT-051: not exercised, 0 deny-stdin-read and 0 diagnose-background fires; none of the owner's 20 heredoc calls ran to a timeout or moved to the background
OPT-065: no effect, lookup-chain fired once on the P1 owner after call 11; four one-lookup chains still followed (calls 16-18, 37-39, 63-65, 74-77, 213k weighted)
OPT-071: promote, after the P1 owner's lookup-chain fire (call 11) its one-lookup chains of three or more turns cost 213k weighted (calls 16-18 33k, 37-39 47k, 63-65 62k, 74-77 71k), over the 50k trigger
OPT-094: not exercised, guard-long-read's one fire was at the P1 owner's Read of the epic (call 5), not at a subagent's read of a saved tool output
OPT-109: no effect, size-before-reading fired on the P1 owner after call 20; it ran `outline --cluster` only at call 42, after 2 more code reads (calls 33, 36), and kept both clusters with no leaves (C1 ratio 1.0, C2 6.2)
OPT-113: no effect, the P1 owner ran `verify --changed` at call 80 (about 1.5 min), then committed and ran the full `verify` (call 82) with no edit between; the full verify failed only on an unrelated timing test, not a stale block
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
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
