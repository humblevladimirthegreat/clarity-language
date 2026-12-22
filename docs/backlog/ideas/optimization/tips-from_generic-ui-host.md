# Tips from generic-ui-host

**Status:** IDEA, 2026-12-22 (retro of `generic-ui-host.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), `scripts/verify.ts`

One phase, one phase owner (`f552ff9f`), no subagents: 51 tool calls, 33 API calls, 1.61M weighted, $5.13, 32 min. The heavy lock was waited on for 0.3 min.

## Problem

1. **Code files read whole while mapping** (tokens). P1, calls 9-16: before its first edit the owner's context went from 26k to 202k. Most of that was needed: `run.ts` and `src/interpret/host.ts` were edited in C1, and the permissions check and `actions.ts` are what the new host calls. Three reads were wider than their use:
   - `src/interpret/evaluate.ts` whole (call 14, 8k tokens, 37k carry), for `plan`, `joinMembers`, `joinReadings` and `PlanNode`; the story never edited it.
   - `src/game/host.ts`, 330 lines (call 15, 24k carry), for a model and a 4-line edit.
   - `src/interpret/standing-orders.ts` whole, with `kinds.ts` (call 13, 26k carry together), for a one-line edit.

   Together about 87k of carry, where an outline and the named ranges would have cost about 30k: **about 57k weighted avoidable** (an estimate from the carry). `phase-owner.md` already says to read no file whole until it is edited.
2. **Scoped verifies that failed on lint, then ran every test anyway** (time). P1, calls 34 (C1, 191 s), 45 (C2, 126 s) and 46 (C2, 95 s): each `verify --changed` failed only on lint jobs (`lint anchors` and `lint meta docs`; `lint fallbacks` and `page readers`; `lint fallbacks` again) and still ran its 35 to 43 test files after them, so the owner fixed the lint and paid for the whole check again. That is 6.9 min on the critical path. Three of the four failing lints (`lint:anchors`, `lint:meta-docs`, `lint:fallbacks`), run side by side in this retro, took 26 s, so three lint-only rounds should cost about 1.3 min: **about 5.5 min avoidable**.

## Sketch

1. Record the cause; add no text. The rule is in `phase-owner.md` (*Choosing your work*), and the nudge tried for a near cause (OPT-109, `size-before-reading`) was reverted for no effect, so another sentence or nudge is unlikely to help. A fix would need another shape, such as a read hook that answers a whole read of a long code file with its outline. Confidence: medium on the cause, low on the fix. **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 57k weighted tokens per run`
2. Add a `--lints` flag to `verify --changed` in `scripts/verify.ts` (with a test in `scripts/verify.test.ts`). It runs the lint jobs `runChanged` already splits from its test job, and leaves the tests out. Its summary line starts `verify --changed --lints:` and ends `tests not run`, so it cannot be read as the cluster's check, and output without the flag does not change. In `.claude/agents/phase-owner.md`, *Check a cluster scoped*, add: "When the cluster adds a file or edits docs, run `verify -- --changed --lints` until it passes, then the scoped check once." Confidence: medium. The time of the whole lint step was not measured, only that of three of its jobs. **Tier:** `unattended`. **Probe:** `phase-owner: bash /verify -- --changed/`

## Open questions

1. Where should the lint-first order live?
   - (a) a `--lints` flag the owner runs first
   - (b) `verify --changed` stops before its tests when a lint fails

   (b) needs no new habit, but it hides test failures until the lint is fixed and skips part of a check, which is the user's to decide. **Recommendation:** (a), medium.

## Ledger watch

OPT-051: not exercised, 21 heredoc calls by the owner, none ran to its timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-101: not exercised, the matched `git log` (call 18) was in a preflight that did not park; no parked handoff was written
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing

## Sizes

No story was resized. `generic-ui-host` counts as far under its size only because its first estimate, 4, still held the work later split into `generic-ui-resolution` and `generic-ui-two-applications`. Against its size after the split, 2, it ran one phase and ended at 283k of a 300k context threshold. `size-estimate-across-splits.md` already holds the fix for that measure.

- `generic-ui-mcp`: left at 2. It is other work (a new dependency, a stub server over the game engine, timeouts, nine end-to-end cases), and a phase as full as this one gives no reason to cut it.
- `generic-ui-resolution`, `generic-ui-two-applications`, `generic-ui-filesystem`: left at 1, which is also their ratio size.
- The open stories outside the epic: left alone. None builds a host over the interpreter, and the overestimate came from the split, not from a kind of work they share.
