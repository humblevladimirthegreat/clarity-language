# Tips from agent-ideas-refill-2026-12-25

**Status:** IDEA, 2026-12-26 (retro of `agent-ideas-refill-2026-12-25.md`).
**Related:** [quiet verification](../../../../.runner/node_modules/story-runner/docs/conducting.md#quiet-verification), [the refill's work](../../../../.runner/node_modules/story-runner/docs/standing-epics.md#refill-work), [`scripts/verify.ts`](../../../../scripts/verify.ts)

One phase, one owner (`96893ef2`), no subagents, then the auditor: 2.0M weighted tokens, $6.57, 17 minutes for the phase. The effort (`xhigh`) fitted: the refill settles rulings itself, and no later check judges whether a ruling is right.

## Problem

1. **The owner traced an error of `main` before it took a baseline** (P1 calls 63 to 65): **about 100k weighted avoidable, and under 1 critical-path minute** (high confidence on the cause, medium on the amount). It should have cost one baseline run, which the owner made anyway (call 66, 13 s).
   - The first `verify -- --changed` (call 62) failed with 4 new keys, all in `docs/meta/plan-executor.md`, which the story had not touched. The main checkout has no `xstate` folder though its hidden lockfile lists it: finding 1 of `tips-from_hygiene-dead-exports-2.md` and of `tips-from_hygiene-refill-2026-12-25.md`.
   - `conducting.md#quiet-verification` says to run the baseline when an error lies outside the story's lines. The owner first spent three turns at about 280k context (32k, 34k and 39k) on the package, the dependency rules and the install record.
   - The check gave no hint. It prints its *no baseline* line only when no baseline is saved, and this worktree held one of 2026-12-07 at `b09588295` with 0 keys. So every error of `main` since then read as `new`. How that old baseline got there was not traced.
2. **The owner read code and whole done stories to write its stories** (P1): **about 60k weighted avoidable** (medium confidence on the cause and the amount). About 20k would have done.
   - **Code**, about 46k of carry: `read.ts` and `scope.ts` (calls 23 and 24), `src/truth-check/pairs.ts` (calls 39, 40 and part of 43) and greps of the row files (call 44). The epic's refill section says that the refill searches no code. Some of it served the rule that no two stories edit one file.
   - **Done stories read as models**, about 37k of carry: `solver-reading-rulings.md` nearly whole (call 17, 25k), `shared-adjective-then-genitive.md` (call 16, 8k) and part of a root-cause story (call 53, about 4k). The owner also printed the `write-story` rules (call 26), and the epic lists what each body holds.

Below the threshold:

- The owner's *Inefficient* line names whole procedure prints. Most were rules the refill needed. The decision rules came back as a saved output and took two more slices (calls 28 and 53).
- The two gaps over 2 minutes were scoped checks running (107 s and 153 s).
- The auditor's 367k went on checking the six stories.

## Sketch

1. **For finding 1, the hint:** in `scripts/verify.ts`, beside the `NO_BASELINE` line, print one advisory line when a scoped check fails with new keys and the saved baseline's `head` is older than the branch's fork from `main`. It gives the baseline's date and commit, and says that errors outside the change may be `main`'s: run `npm run verify -- --baseline --reuse` and check again before tracing one. The verdict, the counts and the exit code stay as they are. Add a case to `scripts/verify.test.ts`. The follow-up on `baselineLine` (retro of `hygiene-reword-queue-pages.md`) covers `--wait` alone.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /npm ls |Cannot find/`
2. **For finding 1, the missing package:** sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which has `lockDrift` look for each package's folder. This is one more run that paid for it. Until it lands, `node scripts/npm-ci.mjs` in the main checkout, with no slot busy, stops the cost (already an urgent item in `docs/backlog/follow-ups.md`).
   - **Confidence:** high
   - **Tier:** needs-user: it changes the check the runner installs packages by, and the sketch already waits in that file
3. **For finding 2:** in the *Refill* section of `docs/backlog/epics/agent-ideas.md`, tighten the sentence that starts *It searches neither the code*: it also opens no source file, takes each story's **Files:** from the ideas' text and `outline`, and reads no done story as a model, since step 3 of *The stories* and `backlog write-story` hold the shape.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /(?:cat|sed -n) [^|;]*docs\/backlog\/done\//`

## Open questions

1. **When should the line of sketch 1 show?** (a) When the baseline's `head` is older than the branch's fork; (b) when it is more than a day old. **Recommendation:** (a), since a day-old baseline can still be right and an hour-old one wrong (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 13 heredoc calls, none hung or timed out
OPT-065: helped, 1 fire (after call 65, in the chain of calls 63 to 65, 105k); no chain of three one-lookup turns came after it
OPT-071: not exercised, no chain of three or more turns came after the one fire, so no second nudge was due
OPT-101: not exercised, no parked handoff; the match is a look at an earlier refill's handoff (call 15, 6k of carry)
OPT-123: not exercised, trigger not met: past 150k the owner's lookups came two or three to a turn, and its one chain was three turns
OPT-151: not exercised, trigger not met: the matched call (14) held no heredoc and did not hang
OPT-152: not exercised, the pack has no *Machine stops* section, and both long gaps were checks running
OPT-154: not exercised, no lint fault of the story's own: the first `verify -- --changed` (107 s) failed only for want of `xstate`, and the second passed (42 s)
OPT-195: not exercised, no list of examples sorted by hand; the match is the script that wrote the stories
OPT-198: helped, call 59 wrote the stories with `write_text` and drew the `backlog-data` warning; the next call ran the test it names, which found 2 shape faults before the scoped check. Calls 58 and 59 also drew code warnings and sections (about 2k tokens) for paths their text only names, with nothing done on them
OPT-207: helped, the warning came with call 62 (`npm test` piped, then `;` and a scoped check); the next such call (70) redirected the test and joined the check with `&&`
OPT-218: promote, trigger met: call 41 printed the summaries of five pages (18k of carry) to find about one section in each, after call 37 had printed three pages' (5k)
OPT-228: not exercised, `outline --cluster` (call 51) sized the stories to write, not a cluster of this phase
OPT-236: not exercised, no solver run; the match is text in a story's body
OPT-251: not exercised, no leaf ran and 0 `nudge-broken-baseline` fires; the match is a read of `npm-ci.mjs`
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-243: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-245: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
