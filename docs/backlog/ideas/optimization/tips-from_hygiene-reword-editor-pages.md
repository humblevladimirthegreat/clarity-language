# Tips from hygiene-reword-editor-pages

**Status:** IDEA, 2026-12-26 (retro of `hygiene-reword-editor-pages.md`).
**Related:** [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [`scripts/lib/node-modules-sync.ts`](../../../../scripts/lib/node-modules-sync.ts)

One phase, one owner (`fd9a7598`), no subagents: 240k weighted tokens, $0.83, 6 minutes. The effort (`medium`) fitted: each item named its line, and a check decided each one.

## Problem

1. **The worktree started without a package its lockfile names** (P1 calls 11 to 15): **about 55k weighted avoidable, and under 1 critical-path minute** (high confidence on the cause, medium on the amount). It should have cost the owner nothing.
   - The cause is finding 1 of `tips-from_hygiene-dead-exports-2.md`: `lockDrift` trusts the hidden lockfile, which lists `xstate`, while the main checkout has no such folder. It still had none when this retro ran.
   - `lint:meta-docs` (in call 10) failed on `plan-executor.md`, a page the story does not touch, since `npm run plan` could not load. Calls 11 to 14 looked for the reason and the remedy, and call 15 installed the packages (about 17 s with the lint after it) and ran the lint again. The five calls cost 61k, of which call 15 also held a wanted look at the diff.
   - A docs-only story runs no start baseline, so neither the hint of `OPT-252` nor the nudge of `OPT-251` could reach this owner. Only the repair of the cause covers such a run.

Below the threshold: `hygiene --check meta-content` ran twice before the edits (calls 5 and 7), the owner's own *Inefficient* line. Call 5 filtered output that shows only a check's first five findings; its last line names the log that holds them all. Call 7's turn cost 29k, most of it for context the turn also used for other reads.

## Sketch

1. **For finding 1:** sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which has `lockDrift` look for each package's folder. This is one more run that paid for it, and no second fix is needed. Until it lands, `node scripts/npm-ci.mjs` in the main checkout, with no slot busy, stops the cost (already an urgent item in `docs/backlog/follow-ups.md`).
   - **Confidence:** high
   - **Tier:** `needs-user: it changes the check the runner installs packages by, and the sketch already waits in that file`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`

## Open questions

None: the fix has one shape, and it waits in the other file.
