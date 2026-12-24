# Tips from summaries-sound-lexicon

**Status:** IDEA, 2026-12-24 (retro of `summaries-sound-lexicon.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md#consolidate), [the result cache](../../../meta/test-caches.md#result-cache)

One phase in two sessions, with no subagents: `66e869c7` built C1 to C4 and parked on the user's review ($4.32, 20 min), and `0da7e534` carried out the answer as C5 ($1.44, 25 min). 1.7M weighted tokens in all. The effort (`high`) fitted: the design was settled except for the review, which was the user's, and no verdict was overturned.

## Problem

Tokens:

1. **Code read wider than its use before the first code edit** (P1, `66e869c7`, calls 10, 11, 21, 23, 25, 26 and 34): **about 55k weighted avoidable** (medium-low confidence: estimated from each call's carry).
   - Call 26 read about 210 lines of `src/grammar/check.ts` (20k of carry with its greps), where C1 changed two lines. Call 23 read the first 168 lines of `src/grammar/index.ts` and all of `summary-homes.test.ts` beside the report code it needed (26k). Call 25 read most of `src/root-tails.ts` and `src/place-root.ts` (16k), where the new `root-text.ts` imports seven names, some of them types, from `root-tails.ts` and none from `place-root.ts`. Call 34 read 90 lines of `src/flashcards-letters.ts`, which the story did not change (14k with the rest of the call).
   - Calls 10, 11 and 21 joined several files into one output too long to show, so most of what they asked for was read again in calls 12 to 14 and 25.
   - Outlines and the named declarations would have cost about 35k of the roughly 90k.

Time:

2. **`test-doc-reads -- --write` run with no file, which records every test** (P1, `0da7e534`, call 16): **9.7 critical-path minutes avoidable**, and about 35k weighted for calls 17 and 18, which found the process and stopped it.
   - C5 changed no test file, so the step should have cost nothing. The recording started at 12:31:44, ran into the call's 600 s timeout and was killed at about 12:41:30. Nothing else ran meanwhile, and nothing it recorded was kept.
   - The help says that a full recording takes "about 4 minutes at 3 jobs"; this one had not finished after more than 9.
   - Step 1 of *At the phase's end* in `conducting.md` prints the command as `npm run test-doc-reads -- --write`, with the files only in the words after it. Other places print `--write FILE…`.
   - It is the second run to lose time this way: `forms-number-shapes` lost about 5 minutes (OPT-125), whose fix was a sentence in the flag's help.

## Sketch

1. **Narrower reads while mapping.** The cause is already an open opportunity; this run adds one case.
   - **Confidence:** medium-low.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 55k weighted tokens per run
2. **Refuse a `--write` that names nothing.** In `scripts/test-doc-reads.ts`, add `--all` for recording every test, and have `--write` with no FILE, no `--since` and no `--all` exit 2 at once with: `name the test files you changed, or use --since main (it writes nothing when none changed); --all records every test, 10 minutes or more`. Correct the time in the help. In `docs/meta/procedures/conducting.md`, step 1 of *At the phase's end* names `npm run test-doc-reads -- --write --since main`, which needs no list and ends at once when no test changed. `scripts/lib/land-branch.ts` and the applier already pass `--since main`, so neither is refused.
   - **Confidence:** high on the cause, medium-high on the fix.
   - **Tier:** needs-user: it makes a command that works today refuse, which is not on the `unattended` list
   - **Probe:** `bash /test-doc-reads -- --write\s*(2>|\||&|;|$)/`

## Open questions

1. **What should a bare `--write` do?** (a) Refuse and name the choices. (b) Record only the tests changed since `main`, as `--since main` does, with `--all` for the rest. (c) Keep recording everything, and change only the wording in `conducting.md`. **Recommendation:** (a), medium confidence: it costs one quick retry and never does something other than what was asked. (b) saves the retry but changes silently what the command means, and OPT-125 already tried wording.

## Ledger watch

OPT-046: not exercised, the baseline reached its jobs; the matched report line is about a `lint ageben` error the change itself caused, fixed in one edit
OPT-051: no effect, 1 `diagnose-background` fire (`0da7e534` call 16, a 600 s timeout) named the processes, but the next two calls still ran `pgrep` and `ps` to find the process group before the kill; no second copy was started; 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-125: not exercised, no test file was deleted; the one bare `--write` (`0da7e534` call 16, 9.7 min) had another cause, sketch 2
OPT-141: not exercised, the owner never ran `grammar-rows -- --summary-only`; its two `outline -- --prose` calls (22 and 32, 18k of carry) read sections for cites, beside two `sed` prints of `phonology.md` and `singability.md` (31 and 33, 29k)
OPT-152: not exercised, no *Machine stops* section, and the heavy lock was waited on for 0.0 min; the 377.7 min between the sessions was the park
OPT-154: no effect, the owner never ran `--changed --lints`; of its three `--changed` checks (182 s, 225 s, 169 s) the second failed only on `lint ageben`, so a whole scoped check was repeated, about 3 min
OPT-161: not exercised, trigger not met: no recording step named a failing test, and both full `verify` runs passed
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
