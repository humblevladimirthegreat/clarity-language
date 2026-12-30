# Tips from the run of `rulings-nouns-and-describing-words.md`

**Status:** IDEA, 2026-12-29

**Related:** [`edit-advice.mjs`](../../../../scripts/hooks/edit-advice.mjs), [`claims.ts`](../../../../scripts/claims.ts), [`verify.ts`](../../../../scripts/verify.ts)

The run took three phases: $17.65, 6.2M weighted tokens, 143 minutes in the phases and 20 in the gates between them. The effort was `xhigh` and fitted: the story changed parser refusals, solver encodings and grammar rows with their pages. Savings below are estimates.

## Problem

No cause was found that costs mostly tokens. Time findings:

1. **Two full `verify` runs failed, and neither ran again after the fix, so the gate checked everything itself: about 27 critical-path minutes after the failures, about 14 avoidable** (high confidence on the cause, medium on the amount).
   - P1 (call 81, 514 s) failed only on `page readers`, one stale read-by block. The owner wrote the block and ran `verify -- --since main --lints` (69 s). The gate then took 7.8 minutes for its scoped check and 2.2 for `npm test`.
   - P2 (call 76, 462 s) failed only on one claim (`topic.md#topic-pronoun`, the cause of OPT-306). Two scoped checks followed, 154 s for the fix (call 82) and 222 s for the handoff and a follow-up (call 86, 2 minutes of it a wait for memory). The gate then took 6.7 and 3.3 minutes.
   - A gate with a passing full `verify` to reuse mostly takes 5 to 22 seconds. One more full `verify` in each phase would have cost about 5 to 8 minutes, and P1's lint round, run before its full `verify`, about 1.
   - `.runner/rules/conducting.md`, on a phase's full `verify` that fails, tells the owner to check the fixes with `verify -- --changed`. It asks for a second full run only when stale blocks were the one fault and a Done item names `verify -- --since`. The agent file asks for one only after stale blocks too.
   - Finding 6 of `tips-from_parser-follow-ups-2026-12-28.md` is the same cause, in two phases of that run. Its sketch is not in the agent file or the ledger.

Not findings:

- **The length of the scoped checks** (469, 662 and 535 s): other stories' builds, or this phase's own sweep and claims, ran beside them. How much each added was not measured.
- **P3's second whole pass of the claims and the sweep:** the first found a real fault in a section the probes had not named, and the second ran beside the scoped check.
- **The two listings P3's report names** (calls 57 and 64): about 35k of carry together.

## Sketch

1. **For finding 1:** have the tool that fails say what to run next. When a full `npm run verify` fails, `scripts/verify.ts` ends with one line: fix it, run the named tests of the fix, commit everything (the handoff too), and run `npm run verify` again, not `--changed`, since the runner's gate reuses only a full run that passed. In the same change, the sentence in `.runner/rules/conducting.md` (*When the phase's full `verify` fails*) and the one in `.runner/agents/phase-owner.md` (*So when the full `verify` failed only on stale generated blocks*) say this for every failure. Check first that nothing parses the end of that output. Confidence: medium-high.
   - Sketch 6 of `tips-from_parser-follow-ups-2026-12-28.md` also asks for a lint round before the last full `verify`. It would have caught P1's stale block in about a minute, so apply the two together.
   - **Tier:** needs-user: it contradicts a standing rule. After a failed full `verify`, step 4 of the checks after the last merge in the runner's `docs/conducting.md` has the owner check the fixes with the named tests and the scoped check, and run the full one again only when a Done item needs a passing run or no later step runs one, since the runner's gate does. That page is the runner's repository's to change. The applier of `tips-from_parser-follow-ups-2026-12-28.md` found the same of its sketch 6, on a branch that has not landed.
   - **Probe:** `phase-owner: report /verify\W*: FAIL/`
