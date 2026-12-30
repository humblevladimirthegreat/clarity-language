# Tips from the run of `claim-forms-by-member.md`

**Status:** IDEA (2026-12-30)

One phase, 44 minutes, $5.85, 1.99M weighted tokens, one `Explore` subagent.

## Problem

Token findings:

2. **Code files read wider than their use while mapping** (P1, calls 8, 11, 22 and 24; medium confidence on the cause, low on the amount). The four calls carried about 151k; about 85k would do, so about 65k was avoidable.
   - Call 8 (47k) read `src/forms/fragments.ts` whole; the new code imports four names from it.
   - Call 11 (46k) read 145 lines of `docs/meta/grammar-tables.md`, with three wide greps.
   - Call 22 (34k) printed the first 30 lines of six modules of `src/forms/`, and the outlines of three.
   - Call 24 (24k) read all 374 lines of `src/forms/parts.ts`; the new code uses `wordParts` and two types.
3. **A second copy of `AGENTS.md`** (P1, call 20; high confidence on the cause, medium on the amount). The owner's first Read under the run worktree added about 10k tokens that its system prompt already held, about 50k with the carry over the 35 API calls after it. It should cost nothing.

Time finding:

1. **The whole claims ran in the foreground with nothing beside them** (P1, calls 44 and 49; high confidence on the times, medium on the saving). About 6 critical-path minutes.
   - Call 49 ran `npm run claims` and then `npm run claims -- --solver` for 9.0 minutes (46 s and 360 s by their own timings) after six sentences got claims. It found one wrong answer, on `restrictors.md#always-hual`, which `--solver --only` on the six sections would likely have shown in seconds.
   - The tests, the docs section and the lints (calls 50 to 54, 3.9 minutes) came only after it. They changed nothing the claims are keyed by: the next whole runs (call 57) tried 0 and 1 claims.
   - Call 44 waited most of 3.8 minutes on the whole parser's claims, where it needed only the failures of the sentence checks. About 2 minutes of that was avoidable (low confidence).
   - No warning said so in time. `parser-with-grammar` fires on `src/parse/` and `src/forms/word*`, `solver-long-checks` on a test of the solver, and `claims-brief` came at call 58, after both waits.
   - The phase report blames the 2,782 tagged quotes for the solver's full run. That is one of two causes: a pass's key holds the whole claim with its quote, but it also holds the code, and the type-only edit of `bodyStem` in `src/forms/number-body.ts` would have made every claim run again by itself.

Under the threshold: the claims log that repeats a long quote for each failure (about 4k tokens in call 44), and the procedure text the hooks added (about 11k tokens over the phase).

## Sketch

1. **For finding 1, the wait:** in `scripts/hooks/edit-advice.mjs`, a `claims-whole` warning, once per context, on a Bash call that runs `claims` with no `--only`: while the claims still change, try the sections you changed with `npm run claims -- --only PAGE#ID…`, then the same with `--solver` (seconds); run both whole once the claims and the engine code are final, each to a log in a call of its own with `run_in_background`, beside the tests, docs and lints, and read both logs before the full `verify`. With its test in `scripts/hooks/edit-advice.test.ts`. The warning arrives with the first whole run's result, so it helps from the second on: here call 44 would have brought it before call 49.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /npm run (?:-s )?claims(?: -- --solver)? *(?:>|2>|\||;|\)|$)/`
2. **For finding 1, the key:** in `scripts/lib/claims-run.ts`, leave the claim's `cite` out of both keys of a pass (`quick`, and the claim given to `by.inputs`), since the answer to a claim does not depend on its quote; the checks of a sentence's claims together keep it, under their own key. It would have saved nothing here, since the code changed too.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds a whole claims run that tried claims again where only their quotes or tags had changed`
   - **Probe:** `phase-owner: bash /grammar-rows -- --tag-claims/`
3. **For finding 2:** the fix the ledger holds under this key, a hook that answers a long read of a code file while mapping with its outline.
   - **Confidence:** low
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 65k weighted tokens`
4. **For finding 3:** the fix the ledger holds under this key, a `claudeMdExcludes` pattern for the worktrees' `AGENTS.md`, tried first on one agent.
   - **Confidence:** medium
   - **Tier:** `opportunity: worktree-agents-md-reloaded, about 50k weighted tokens`

## Open questions

- **Should the warning of sketch 1 be one of its own, or a wider trigger of `parser-with-grammar`?** **Recommendation:** its own, on the command (medium confidence). The wait comes from the command, whichever file was edited, and `parser-with-grammar` holds much that a change to the claims alone does not need.

## Ledger watch

OPT-154: not exercised, the owner ran no `verify -- --changed`; the probe matched the handoff's text
OPT-161: not exercised, trigger not met: the recording steps (calls 55 and 56) named no failing test, and the full `verify` passed
OPT-195: not exercised, trigger not met: a script asked the parser about all 800 claimed sentences (call 29, 20 s) and left 15 to read
OPT-207: harm, by its **Harm:** line: it fired at call 57, where `grammar-rows -- --check` came last and only a read of its log followed; the cost was the warning's text
OPT-254: not exercised, the render (call 59) named no cite, and no `verify` failed on one
OPT-261: not exercised, trigger not met: `engine-diff` (call 63) showed 0 differences, and no long check ran again for it
OPT-282: not exercised, nobody looked for sentences with no claim; the match is a reader's brief (call 58)
OPT-308: not exercised, no change to what the parser accepts and no file on the warning's paths, so it never fired; the whole claims did run in the foreground (finding 1)
OPT-309: helped, the owner ran `page-readers` after the last claims changed and before the full `verify` (calls 59 and 62), which passed first time
OPT-311: not exercised, trigger not met: the one full `verify` passed
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-306: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
