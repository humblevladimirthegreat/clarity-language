# Tips from summaries-rehome-beginner

**Status:** IDEA, 2026-12-22 (retro of `summaries-rehome-beginner.md`).

One phase, one phase owner (`633e9398`), no subagents: 50 tool calls, 29 API calls, 1.19M weighted, $3.83, 28 min. The story's size and effort fitted.

## Problem

Time:

3. **Two scoped verifies after the full one** (calls 47 and 49). The full `verify` passed (call 46, 552 s). The owner then ran `verify -- --since origin/main`, which the Definition of Done names, and it built again: 172 s, FAIL, then 173 s, PASS. **About 6 critical-path minutes and 60k weighted avoidable** (calls 48 and 49, at 250k context); it should have taken seconds.
   - `--since REV --reuse` passes on the full run's keys with no build, as the runner's gate already does. The owner left `--reuse` out.
   - The FAIL was not the story's. `origin/main` was 8 commits behind the local `main`, so the check counted `procedure-at-edit.test.ts`, which OPT-139's commit (`c8e2f8f57`) changed on `main` with no doc-reads record.

## Sketch

3. **Reuse the full verify for a `--since` Done item.** In `.claude/agents/phase-owner.md`, *Check a cluster scoped*, tighten the end of the landing sentence (OPT-140's): the last commit then only deletes the handoff, and a Done item that names `verify -- --since` is checked right after the full `verify` as `npm run verify -- --since main --reuse`, which takes that run's keys in seconds. With no record that serves, the command runs the scoped check itself. Confidence: high.
   **Tier:** `needs-user: it skips a check. --since REV --reuse returns before the check that each changed test file has a current doc-reads record (reuseSince and unrecordedChanged, scripts/verify.ts), the check that failed at call 47; reuseSince would have to make it first`
   **Probe:** `phase-owner: bash /verify -- --since (?:origin\/)?main/`
4. **Have the applier record the tests it changes.** In `.claude/agents/optimization-applier.md`, run `npm run test-doc-reads -- --write FILE…` on each test file a fix edits, before its commit. Confidence: medium (the missing record is certain; why the applier left it out was not traced).
   **Tier:** `needs-user: .claude/agents/optimization-applier.md is on the needs-user list`
