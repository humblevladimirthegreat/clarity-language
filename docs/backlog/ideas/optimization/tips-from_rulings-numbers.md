# Tips from rulings-numbers

**Status:** IDEA, 2026-12-16 (retro of `rulings-numbers.md`, a `run-queue` run: a preflight owner `892075f7` that parked for the user's decisions, then three phase owners as driver subagents, `a4d7f3de` P1, `a398ca3d` P2, `a73cd53d` P3, each alone on its critical path)

**Related:** `scripts/hooks/context-threshold.mjs` (`lookupChain`, `SMALL_RESULT`, `chainDue`), `docs/meta/optimization-ledger.md` (OPT-065, OPT-071)

The run: about 4.0M weighted tokens, $22.66, phases of 25, 15 and 9 minutes, no heavy-lock wait. No time finding: the one long gap inside a phase is 2.1 minutes, and the 13.5 minutes between the failed P1 launch and its relaunch came from a missing driver heartbeat that `861a2bcb7` (*a missing driver session stops the runner, never a story*) already fixed.

## Problem

1. **Phase owners mapped their cluster's engine sites one small lookup per turn, at 80k to 180k context, and the `lookup-chain` nudge saw few of those turns** (about 730k weighted tokens in 29 turns; batched into about 10 turns, about 300k to 350k).
   - P1 (`a4d7f3de`): calls 14 to 18 (133k), 24 to 27 (88k) and, after the nudge at call 19, 40 to 43 (121k), at 85k to 147k context.
   - P2 (`a398ca3d`): calls 16 to 18 (71k), 22 to 26 (100k) and 31 to 38 (218k), at 79k to 150k context. Its report names this as its waste: "about ten small lookups of the row types and engine sites went one per turn before the first edit".
   - Why the nudge came late: `lookupChain` counts a turn only when its one call got back under `SMALL_RESULT` (8000 characters). P2's chain broke at call 18 (8,134 characters), call 23 (8,044) and call 25 (8,504), all just over the limit. So the nudge fired at about call 33, after some 17 lookup turns. Each nudge fires once per owner (OPT-065), and both owners went on with more chains afterwards (OPT-071's trigger).
   - The preflight handoff already gave C2's engine sites with line numbers (`mark-context.ts` 494 and 573, `enforce-word.ts`, `measures.ts:149`), so most of P2's lookups did not depend on one another and could have gone in two or three turns.

## Sketch

1. **Count a lookup turn up to 12000 characters**, `SMALL_RESULT` in `scripts/hooks/context-threshold.mjs` from 8000 to 12000 (a 50% move), with its test on P2's calls 16 to 18. The nudge would then have fired at P2's call 18 instead of about call 33. Together with OPT-071's re-arm (promoted below), it covers both the late first chain and the later chains. Confidence: medium.
   **Tier:** needs-user: OPT-065, whose threshold this is, has status `regressed` and waits on the user, and OPT-071's re-arm is needs-user too. Both changes belong to the user's decision on that entry.
   **Probe:** `hook lookup-chain`

## Open questions

- **Threshold, re-arm, or both?** Raising `SMALL_RESULT` catches a first chain sooner. OPT-071's second fire catches the chains after the nudge, which cost 226k here (P1 calls 40 to 43, P2 calls 33 to 36 and on). **Recommendation:** both, since each covers chains the other misses. Confidence: medium.
