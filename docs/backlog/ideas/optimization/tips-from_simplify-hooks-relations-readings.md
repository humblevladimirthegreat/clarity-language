# Tips from the simplify-hooks-relations-readings run

**Status:** IDEA, 2026-12-11. Written by the retro of `simplify-hooks-relations-readings.md`, which `npm run run-queue` ran in one phase (00:55 to 01:38 UTC, $13.04, 4.80M weighted tokens, 43 min). The phase owner did the mapping, the C3 cluster, the merge and the landing. Two `worker` leaves did C1 (hook time and the as-of carry) and C2 (likeness `-l`), and one `style-editor` did the style tail. The pack's *Hook fires* said *none*, but the run worktree's `tmp/state/hook-fires.jsonl` logged 29 fires for this session. That is the bug already in `follow-ups.md` (retro of `interactive-claims.md`). So the `hook lookup-chain` entries below are judged from that log, not copied from the triage.
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [context-threshold.mjs](../../../../scripts/hooks/context-threshold.mjs), [verify.ts](../../../../scripts/verify.ts)

## Problem

Token findings:

1. **The phase owner read code bodies to map work it then handed to leaves.** P1 owner, calls 9 to 37: 29 calls of `grep -n`, `sed -n` slices and outlines over `src/parse/resolve.ts`, `src/parse/discourse-slots.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/hooks/core.ts`, `src/parse/enforce-binding.ts` and `src/parse/types.ts`. Its context grew from 45k to 109k, and it was 134k at the first `Agent` call (46). The first `context-threshold` note fired at 01:01:25, seven seconds after C1 started, so the owner spent its whole budget on the map. It then carried that context through 32 more calls (47 to 82, 677k, about 21k each at 146k to 180k). Both of these leaves read the same files again: the pack's *Shared reads* gives 8 files first read by the owner, with 235k of carry in the leaves. The cost was 465k for the mapping calls and about 6k a call of extra carry afterwards. About **400k weighted** was avoidable. A map from `grep -l`, `outline --cluster` and agent summaries, with the line ranges taken from `outline`, would have cost about 150k and reached the first `Agent` call near 70k. The rule is already in `phase-owner.md` (*Hand off leaves*: "Decide which clusters go to leaves from the map … before you read any of their bodies, since a leaf reads its files again"). The owner's *Inefficient* line names the cause ("I read too many code sites by grep before delegating"), so the sentence alone does not hold. Four one-lookup chains in this mapping (calls 11 to 13, 28 to 30, 31 to 34 and 35 to 37, 166k) came after the owner's `lookup-chain` fire. They are part of this cost and are judged under OPT-065 and OPT-071 below.
2. **Leaves searched the verify log for the test files their scoped verify ran or left out.** In C1 (calls 113 to 115, about 61k at 186k of context) and C2 (calls 100 and 101, about 33k at 145k), each grepped `tmp/logs/verify-last.log` for `test files`, `left to` or `deferred` and found nothing usable. C1 then listed the importers itself with `grep -rlE` (115). The summary line says only `N test files, …, doc-reading tests left to the full verify`. The log's first line lists the tests that ran, but as `$ verify --changed: <pages>; <tests>` with no label, so a grep for `test files` misses it. The total is about **94k weighted** over 2 leaves, and it should have cost 0: one labelled line in the log would answer the question.

Below the bar: the owner's generator loop (call 57) passed `-- --write` as one zsh word, so the generators ran again (calls 58 and 59, about 41k, the second line of the report's *Inefficient*). The time is spent on the checks the story needed: leaf `verify -- --changed` runs of 144 to 282 s, the owner's one full verify and a 5.4-minute style tail. No avoidable cost reaches 5 critical-path minutes.

## Sketch

1. **Nudge a phase owner that maps into bodies before it decides its leaves.** `scripts/hooks/context-threshold.mjs`: in a phase owner's session (`PHASE_OWNER_CONTEXT` set), add a nudge. It fires the first time the context passes 80k while the session has made no `Agent` call and no edit outside `docs/plans/`. It tells the owner to decide now, from `grep -l` and `outline --cluster`, which clusters go to leaves, and to leave their bodies to the leaves. It logs the fire as `map-before-leaves`, fires once per session (with a marker like `lookup-chain`'s) and never denies. It adds a test in `scripts/hooks/context-threshold.test.ts`. In this run it would have fired near call 25 (83k), before the `discourse-slots.ts` and `as-of.ts` slices and the four chains. Confidence **medium**: an owner that keeps a cluster for itself still needs its bodies, so the nudge names the leaf decision rather than banning the reads.
   **Tier:** unattended
   **Probe:** `hook map-before-leaves`
2. **Label the scoped verify's test lists in its log.** `scripts/verify.ts` (`--changed`, around the `writeFileSync(LAST_LOG, …)` at line 349): write the tests that ran as `test files run: <list>`. When unit worktrees exist, add `test files left to the full verify: doc-reading tests` and the hub importers' test files by name (`importerTestsOf` already has `hubs`). Repeat both lines after the new keys at the log's end, so `verify -- --last` prints them. No code reads the log's first line (`grep` over `scripts` and `src`). Confidence **medium**.
   **Tier:** unattended
   **Probe:** `worker: bash /verify-last\.log.*(test files|left to|deferred)/`

## Open questions

1. Should the trigger in sketch 1 be the context (80k with no `Agent` call or edit) or a count of `sed -n` and offset `Read` slices of `src/` files? The context is simpler and already measured by the hook. A slice count would also catch an owner that maps cheaply but slices many files. **Recommendation:** the context, **medium**.

## Ledger watch

OPT-024: no effect, C2 edited `data/lexicon-overlays.csv` (×2) and ran no `grep -rl` for its tests; the owner's full verify (call 69) then failed in `src/parse/llm-prompt.test.ts`, which reads the overlays only through `loadDefaultTables`, so the prescribed grep would have missed it too; owner calls 70 to 76, about 125k
OPT-025: not exercised, no `no verdict` search; the 6 matched leaf calls (C1 113, 114; C2 83, 100, 101) looked for which test files the scoped verify ran or left out
OPT-026: not exercised, a queue run with no runner session
OPT-046: not exercised, the 4 matched calls (C1 113, 114; C2 100, 101) searched for left-out test files, not for whether keys predated the leaf
OPT-051: no effect, 1 `diagnose-background` fire on the owner's baseline verify (call 4, 00:55:17, in the run worktree's fire log) with normal calls after; 0 `deny-stdin-read` fires; about 33 heredoc calls in C1, C2 and the owner, none ran to its timeout
OPT-065: no effect, `lookup-chain` fired once for the P1 owner at 00:55:58 (after call 7; run worktree's fire log, which the pack missed); its later one-lookup chains still cost 166k (calls 11 to 13, 28 to 30, 31 to 34, 35 to 37)
OPT-067: not exercised, no interactive session; the one `lookup-chain` fire was a phase owner's
OPT-071: promote, the P1 owner's one-lookup chains after its 00:55:58 `lookup-chain` fire cost 166k weighted (calls 11 to 13, 28 to 30, 31 to 34, 35 to 37), over the 50k trigger
OPT-076: not exercised, the one phase ended `DONE` with no handoff gate
OPT-011: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
