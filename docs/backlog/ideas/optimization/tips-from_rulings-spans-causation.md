# Tips from the run of rulings-spans-causation

**Status:** IDEA, 2026-12-16.

The run had five phases, six phase-owner sessions (phase 1 parked at preflight on the capitals decision, then ran again) and no subagents: $38.87, 7.0M weighted tokens, 95 min of phases, no wait on the heavy lock. Its nine gaps over 2 min each followed a check's result and had no background work running except P5's own `verify --wait`; none reaches 5 avoidable critical-path minutes, so there is no time finding. Cluster growth averaged 6.21 over 6 spans in 5 phases, against `CLUSTER_FACTOR` 2.5. *File closure* came to 8 calls, 7k.

## Problem

1. **One small lookup per turn, at 140k to 170k of context.** P4 (a558d654) made nine one-lookup turns in a row at calls 27 to 35 (greps, `sed -n` slices of `translate.ts` and `spans/core.ts`, a `procedure` section, a `reading.mjs` probe; results 2.4k to 7.4k chars, each under the hook's 8,000-char `SMALL_RESULT`), about 276k weighted. The `lookup-chain` nudge did not fire in that run of turns; it fired near call 40, after it. The P1 preflight (a87837ee, calls 32 to 34, 47k) and P2 (aeeb1e0a, calls 53 to 55, 48k) made chains of three after their fires. That is about 370k in all. Batched into two or three turns, they would have cost about 120k, so about **250k** could have been saved. A nudge that comes after the chain it should catch cannot cut the chain short.
2. **Mapping by reading `src/` files whole, for clusters the reader did not edit.** The P1 preflight read `causation/because.ts`, `spans/islands.ts`, `spans/core.ts` and `causation/core.ts` whole (calls 12 to 15, 116k carry). It then parked, so it edited none of them. P2 read `spans/core.ts` 1-345, `islands.ts` and `words.ts` whole and six more slices to map all of C2 (calls 21 to 30, about 157k carry). It then sized C2 against the context it had left, did only C2a, and P3 read `core.ts` again (call 10, 41k carry). That is about 270k of mapping reads. `grep` plus `outline` (which lists a `.ts` file's declarations) would have cost about 60k, so about **200k** could have been saved. *Choosing your work* in `.claude/agents/phase-owner.md` already says to read no file whole until you edit it, and to size a cluster you may not finish from `grep` and `outline --cluster` alone. The owner nudge in `scripts/hooks/guard-long-read.mjs` (OPT-100) covers only pages under `docs/`, so none of these `src/` reads drew it. It did fire on `because-and-iff.md` in the P1 resume (call 21), and the owner read lines 1 to 345 anyway, where the handoff gave `:43-169` and `:202-340`.

## Sketch

1. **Find why `lookup-chain` misses a chain in a phase-owner subagent** (`scripts/hooks/context-threshold.mjs`, `lookupChain` and `chainDue`). Two leads. First, the current call's size is `JSON.stringify(tool_response).length`, which escapes and wraps the output, so it can pass 8,000 where the transcript's text would not. Second, the subagent transcript's tail may not yet hold the earlier results, so `size` is missing and the count breaks. Replay P4's transcript (`agent-a558d654…jsonl`, calls 27 to 35) through `lookupChain` in a test to find which one it is, then fix that. Confidence: medium that it misses, low on which lead. **Tier:** `needs-user: changes a hook's detection logic, which is not a threshold, a flag or a nudge's wording; the cause needs a replay first` **Probe:** `phase-owner: hook lookup-chain`
2. **Widen the phase-owner nudge in `scripts/hooks/guard-long-read.mjs` (`ownerAdvice`) to source files.** It would cover a Read of a file under `src/` or `scripts/` over `LIMIT` lines with no `limit` (or one over `LIMIT`), as well as `docs/`. The text names `npm run -s outline -- <file>` for the declarations, and `grep -n` for the lines a cluster edits. It still fires once per agent and never denies. Add a case to `scripts/hooks/guard-long-read.test.ts` that uses `src/grammar/spans/core.ts` (361 lines). Confidence: medium. **Tier:** `unattended` **Probe:** `phase-owner: hook guard-long-read`

## Open questions

- Should fix 2's nudge fire once for each path family (`docs/`, then `src/`) and not once per agent? In this run it would have fired in the preflight at call 12, and in P2 at call 21, which had no earlier fire. Two fires per agent are outside the *Unattended* envelope. **Recommendation:** keep it once per agent for now (medium).

## Ledger watch

OPT-011: not exercised, no phase-owner Bash call ran to its timeout; the probe matched `$f` loops and heredoc scripts that set their variables in the same command
OPT-051: no effect, 6 diagnose-background fires, one per owner on its intended background baseline verify; no heredoc ran to its timeout and no `deny-stdin-read` fired
OPT-065: no effect, lookup-chain fired once in each of the 6 owners, yet chains of three came after the fire in the P1 preflight (calls 32-34, 47k) and P2 (calls 53-55, 48k), and P4's nine-turn run (calls 27-35, about 276k) came before its late fire
OPT-071: no effect, trigger not met: the one-lookup chains after a fire cost 47k (P1 preflight) and 48k (P2), each under 50k
OPT-092: not exercised, every `verify -- --changed` in the 6 owners ran on uncommitted edits; none hit the clean-tree FAIL
OPT-094: not exercised, the 2 `guard-long-read` fires were OPT-100's owner page nudge (`because-and-iff.md` in the P1 resume, the handoff in P5), not a refused saved tool output
OPT-098: not exercised, no phase started a leaf
OPT-102: no effect, the P1 resume (a094cbea) ran `reading.mjs --help` at call 24, before its first probe, and the P1 preflight ran `find.mjs --help` and `reading.mjs --help` at call 19 (35k)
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
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
