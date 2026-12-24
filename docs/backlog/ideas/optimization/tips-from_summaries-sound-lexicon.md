# Tips from summaries-sound-lexicon

**Status:** IDEA, 2026-12-24 (retro of `summaries-sound-lexicon.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md#consolidate), [the result cache](../../../meta/test-caches.md#result-cache)

One phase in two sessions, with no subagents: `66e869c7` built C1 to C4 and parked on the user's review ($4.32, 20 min), and `0da7e534` carried out the answer as C5 ($1.44, 25 min). 1.7M weighted tokens in all. The effort (`high`) fitted: the design was settled except for the review, which was the user's, and no verdict was overturned.

## Problem

Time:

2. **`test-doc-reads -- --write` run with no file, which records every test** (P1, `0da7e534`, call 16): **9.7 critical-path minutes avoidable**, and about 35k weighted for calls 17 and 18, which found the process and stopped it.
   - C5 changed no test file, so the step should have cost nothing. The recording started at 12:31:44, ran into the call's 600 s timeout and was killed at about 12:41:30. Nothing else ran meanwhile, and nothing it recorded was kept.
   - The help says that a full recording takes "about 4 minutes at 3 jobs"; this one had not finished after more than 9.
   - Step 1 of *At the phase's end* in `conducting.md` prints the command as `npm run test-doc-reads -- --write`, with the files only in the words after it. Other places print `--write FILE…`.
   - It is the second run to lose time this way: `forms-number-shapes` lost about 5 minutes (OPT-125), whose fix was a sentence in the flag's help.

## Sketch

2. **Refuse a `--write` that names nothing.** In `scripts/test-doc-reads.ts`, add `--all` for recording every test, and have `--write` with no FILE, no `--since` and no `--all` exit 2 at once with: `name the test files you changed, or use --since main (it writes nothing when none changed); --all records every test, 10 minutes or more`. Correct the time in the help. In `docs/meta/procedures/conducting.md`, step 1 of *At the phase's end* names `npm run test-doc-reads -- --write --since main`, which needs no list and ends at once when no test changed. `scripts/lib/land-branch.ts` and the applier already pass `--since main`, so neither is refused.
   - **Confidence:** high on the cause, medium-high on the fix.
   - **Tier:** needs-user: it makes a command that works today refuse, which is not on the `unattended` list
   - **Probe:** `bash /test-doc-reads -- --write\s*(2>|\||&|;|$)/`

## Open questions

1. **What should a bare `--write` do?** (a) Refuse and name the choices. (b) Record only the tests changed since `main`, as `--since main` does, with `--all` for the rest. (c) Keep recording everything, and change only the wording in `conducting.md`. **Recommendation:** (a), medium confidence: it costs one quick retry and never does something other than what was asked. (b) saves the retry but changes silently what the command means, and OPT-125 already tried wording.
