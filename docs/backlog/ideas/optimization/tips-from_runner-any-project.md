# Tips from runner-any-project

**Status:** IDEA, 2026-12-28 (retro of `runner-any-project.md`).
**Related:** [quiet verification](../../../../.runner/node_modules/story-runner/docs/conducting.md#quiet-verification), [the result cache](../../../meta/test-caches.md#result-cache)

Three phases, no subagents: 4.3M weighted tokens, $13.36, 98 minutes of phases. The effort (`high`) fitted: the design was settled, and no phase was redone. Savings are estimates.

## Problem

Token findings:

2. **Phase 1 left a test failing, and no check of its own ran it** (high confidence). Its C2 changed the hooks' message for a missing parser. `scripts/hooks/parser-missing.test.ts` quotes the old one, and only phase 2's full `verify` ran it.
   - The test's record named no hook, so neither the scoped check nor the result cache saw the change. `WITHOUT_PARSER` in `runner/src/hooks/without-parser.ts` replaces `NODE_OPTIONS`, which carries the recorder's preload, so the recorder can't follow the hooks that the test starts.
   - Phase 2 spent calls 62 to 65 on it, about 137k and 2 minutes, at 264k to 272k of context.
   - With no passing full run to reuse, the gate after phase 2 ran `verify -- --since main` (2.8 minutes) and a full `npm test` (0.9 minutes, after a 6.6-minute wait for the heavy slot). The gate after phase 1 took 18 seconds.
   - About 137k and 5.4 minutes, where a selected test would have cost seconds in phase 1.

Not findings:

- **The full `verify` that the memory guard stopped** (phase 3, call 43): about 2 minutes, while another story's leaves held the memory.
- **A second copy of `AGENTS.md`:** only phase 3 got one, about 10k tokens near its call 29, about 45k with the carry, under the threshold.
- **File closure:** 15 reads of closed files, 12k tokens, most of them files the later cluster built on.

## Sketch

2. **For finding 2:** `test-doc-reads -- --write` names a test that started `node` without the recorder's preload, and says to keep `NODE_OPTIONS` or state the reads on a `// reads:` line. `noteSpawn` in `scripts/lib/doc-reads-preload.cjs` already tells a followed start from another, but only for the build's jobs; `scripts/test-doc-reads.ts` would print the line. The two tests that still have such a record are an urgent follow-up (retro of `runner-any-project.md`), whichever way this goes.
   - **Confidence:** medium: how many tests start `node` unfollowed on purpose is not measured
   - **Tier:** `needs-user: a new finding in the tool that decides which tests a check may skip, no kind on the unattended list`
   - **Probe:** `phase-owner: bash /test-doc-reads -- --write/`
