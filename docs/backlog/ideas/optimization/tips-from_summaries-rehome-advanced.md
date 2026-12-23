# Tips from summaries-rehome-advanced

**Status:** IDEA, 2026-12-23 (retro of `summaries-rehome-advanced.md`).

One phase, one phase owner (`2f942d95`), no subagents: 41 tool calls, 29 API calls, 1.08M weighted, $3.43, 30 min. The story's size and effort (`xhigh`) fitted.

## Problem

2. **Two scoped verifies after the full one** (P1, calls 38 to 40): **6.6 critical-path minutes and about 55k weighted avoidable** (83k spent at about 228k context), where one call of a few seconds would do.
   - The full `verify` passed (call 37). The owner then ran the Done item as written, `verify -- --since origin/main`, with no `--reuse`: 183 s, FAIL. After a record commit it ran again: 178 s, PASS. In `summaries-rehome-intermediate-2` the same item with `--reuse` took 6 s.
   - A changed test on `main` with no doc-reads record caused the FAIL and about half of the cost (OPT-146); the missing `--reuse` caused the rest.

## Sketch

3. **Reuse the full verify for a `--since` Done item.** This is sketch 3 of `tips-from_summaries-rehome-beginner.md` and sketch 4 of `tips-from_summaries-rehome-intermediate-1.md`, now seen in three runs: have `reuseSince` (`scripts/verify.ts`) make the `unrecordedChanged` check first, then have `.claude/agents/phase-owner.md`, *Check a cluster scoped*, say that such a Done item is checked right after the full `verify` with `--reuse` added. Four other stories name the same item (`summaries-templates`, `summaries-data-homes`, `summaries-sound-lexicon`, `summaries-flip`). Confidence: high.
   **Tier:** `needs-user: it replaces a check a Definition of Done names with a reused result, and changes what --reuse does`
   **Probe:** `phase-owner: bash /verify -- --since (?:origin\/)?main/`
