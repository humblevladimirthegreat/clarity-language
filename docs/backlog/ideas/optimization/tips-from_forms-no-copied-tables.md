# Tips from forms-no-copied-tables

**Status:** IDEA, 2026-12-23 (retro of `forms-no-copied-tables.md`).
**Related:** [verify.ts](../../../../scripts/verify.ts)

One phase, one phase owner (`4f44dabd`), no subagents: 57 tool calls, 29 API calls, 1.01M weighted, $3.17, 37 min. The story's effort (`high`) fitted: the design was settled, and the owner chose how to build it.

## Problem

Time:

2. **A scoped check ran although the full `verify` before it had already failed** (P1, call 51): **159 s on the critical path.**
   - Call 51 read the failed full `verify`'s log and, after a `;`, ran `verify -- --since main --reuse`. A failed run has nothing to reuse (`no reuse: the full run of 876947502e6a has 125 key(s) new against the baseline; running the scoped check`), so it ran the scoped check for 159 s. It printed PASS on the commit the full run had just failed.
   - It should have cost nothing.

## Sketch

3. **Let `verify --since REV --reuse` fail at once on a failed full run of the same commit.** In `reuseSince` (`scripts/verify.ts`), when the record serves `HEAD` and its keys hold some new against the baseline, print them and exit 1, in place of running a scoped check that can pass on a commit known to fail. Add a test. Confidence: medium; the runner's gate reads this mode too, so check what it does with the exit first.
   **Tier:** `needs-user: it changes what an existing verify mode does by default, which no unattended kind covers`
   **Probe:** `phase-owner: bash /verify -- --since \S+ --reuse/`
