# Tips from the run of `pair-truth-by-reach.md`

**Status:** IDEA, 2026-12-30 (retro of `pair-truth-by-reach.md`).

Two phases, no subagents: 5.2M weighted tokens, $16.20, 104 minutes of phases. P1 is the first phase, P2 the second. Savings are estimates.

## Problem

Token findings:

2. **P2's first full `verify` failed only on the golden of `src/grammar/expand-rows.test.ts`** (call 90, 313 s), stale since P2 changed a rule's truth in `src/grammar/sakes/stances.ts` (high confidence on the cause).
   - The `grammar-row-edit` warning names that golden and is given once per agent. It came at 09:36 with call 28, which edited no row: its script only named `src/grammar/cites.ts`.
   - P2 was compacted after call 41, at 365k. The first row edit came after that, and the warning did not come again, since the hook's record of what it gave outlives the compaction.
   - The golden's update, a scoped check and a full `npm test` followed (calls 91 to 93). About 74k and 2.3 minutes avoidable; updating it with the row edit takes under a minute.

Not findings:

- **P1's verdict matrix** (calls 28 to 30, about 49k of carry): the owner used it to find the rule the draft works by, and under 50k was avoidable.
- **P2's whole claims in the foreground** (171 s): under 5 minutes; see OPT-308 in the ledger.
- **P2 reading `pairs.ts`, `world.ts` and their tests whole**, as P1 had: C2 rewrote them.

## Sketch

7. **For finding 2, the lost warning:** `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs` forgets what it gave a context once that context is compacted, so its warnings come again when they next apply. Its state file is keyed by session and agent (`stateFile`), so a compaction has only to clear that file. First find out in a trial which hook event or input shows a compaction inside a subagent. Its test: a warning given, then a compaction, then a row edit gets the warning again. Confidence: medium.
   - **Tier:** needs-user: it changes a hook of the runner, whose files are an installed package that nobody edits here (`AGENTS.md`); make it in the runner's own repository, then run `npm run update`
   - **Probe:** `phase-owner: edit src/grammar/**/*.ts`

## Open questions

1. **What should the hook give again after a compaction?** Everything it had given, or only the short warnings, with each procedure section named by its id and its command. **Recommendation:** only the warnings, since the sections are long and most were for work already done. Confidence: low.
