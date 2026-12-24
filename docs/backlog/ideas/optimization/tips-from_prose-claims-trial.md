# Tips from prose-claims-trial

**Status:** IDEA, 2026-12-24 (retro of `prose-claims-trial.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md#quiet-verification), [test-caches.md](../../../meta/test-caches.md)

Four phases, one phase owner each, no subagents: 7.1M weighted tokens, $21.62, 128 min of phases. The effort (`xhigh`) fitted: a claim narrower than its sentence passes every check unseen, and phase 4 found two such false reasons.

## Problem

Tokens:

1. **A cache bug made a changed page look unchanged** (P4, calls 40 to 48): **about 190k weighted tokens avoidable**, and about 2.5 minutes (high confidence).
   - The owner timed `npm run build` after a one-line edit to `topic.md` (call 39). The build skipped `grammar rows` and `docs:publish` as cached, so the timing was void. A second try (call 43) was void too.
   - Calls 40 to 48 then found the cause, seven turns at 168k to 187k of context: `readTree` in `scripts/lib/test-cache.ts` reads `git status` through `git`, which trims its output, so the first changed path loses a letter and keeps its old hash.
   - Only the build of call 49 was needed. With a right cache, the other turns would have cost nothing.

## Sketch

1. **For finding 1:** read the status in `readTree` with `gitRaw`, with a test on one unstaged file. The phase owner already listed it as an urgent item in `docs/backlog/follow-ups.md`, with the cause and the fix, so it needs no second item (high confidence).
   - **Tier:** needs-user: a bug fix in the build and test caches is not one of the unattended kinds; the urgent follow-up holds it
