# Tips from claims-not-follow

**Status:** IDEA, 2026-12-27 (retro of `claims-not-follow.md`).
**Related:** [the phase owner](../../../../.claude/agents/phase-owner.md), [the edit-time hook](../../../../scripts/hooks/procedure-at-edit.mjs)

Two phases, two researchers: 4.1M weighted tokens, $12.70, 83 minutes. The effort (`xhigh`) fitted: a claim that something does not follow also holds when the solver fails to read the question, so a wrong guard would pass every check. The story ran its forecast of 2 phases. Savings are estimates.

## Problem

Token finding:

1. **P1 searched a grammar page for a section under the wrong form of anchor** (high confidence on the cause, medium on the saving). About 75k weighted tokens avoidable.
   - It wanted `digitless-exponents.md#a-number-with-no-digits` and looked for it in five calls (35 and 37 to 40), at 225k to 243k of context. Calls 37 to 39 matched `id="a-number-with-no-digits"`, but the heading reads `{#a-number-with-no-digits}`. Call 38 (46k) put the empty result in `$f` and was denied, with the probe it also held; call 40 (28k) then read the section by line numbers.
   - Call 33 had already missed `restrictors.md#always-hual` and `stand-in-vowels.md#stand-in` the same way, and drafted claims without them.
   - `npm run -s outline -- --prose PAGE#ID…` prints all three sections in one call, and no agent of this run used it. Under `docs/grammar/`, about 1,700 headings carry `{#id}` and about 190 lines open with `<a id>`.

Time finding:

2. **P2 timed variants that could not change its design** (high confidence on the cause, medium on the saving). About 10 of the 26 minutes from 07:57 to 08:24, all on the critical path, and up to about 110k weighted tokens (calls 24, 26, 28 and 31, some of which also read code it needed).
   - **A heap cap, about 4.7 minutes.** Call 19 took a heap profile (26 s). Call 21 swept `--max-old-space-size` over four values, and calls 24 and 26 slept 100 s and 150 s for it. The cap saved about 10% and ran out of memory at 700 MB, so it was dropped. No build had yet shown that memory was a problem: the one build that judged the change (call 63, 173 s) came 34 minutes after the profile, and passed.
   - **Rounds already answered, about 5.4 minutes.** Call 30 had shown that the solver's claims take as long in a warm process as in a cold one (42.6, 40.4 and 47.5 s). Call 31 (7.2 minutes) ran the same two warm solver rounds again with the lookahead seed (2.1 minutes), then all of call 30's rounds again without it (3.3 minutes).
   - The rest paid: the cost of each claim (call 18), the split by stage (call 29), the CPU profile (call 32) and the trial of handing a part its words (call 34, 1,017 to 655 MB) gave C4 its design.

Not findings:

- the second reader round of P1, which *Who compares* asks for once claims change
- the 5.7 minutes the baseline waited for the heavy lock, since P1 mapped meanwhile, and the 27 s its full `verify` waited
- the solver timed again in calls 53 to 56 (about 2.7 minutes), after P2's own tests and another story's had blurred the first figures
- the build stopped for its old `--jobs 2` row, which cost about 30 s
- the test that listed the repo root, rewritten in about 80 s

## Sketch

1. **For finding 1:** an advisory warning in `scripts/hooks/procedure-at-edit.mjs`, with its test, for a `grep`, `awk` or `sed` that looks for `id="…"` in `docs/grammar/`: most headings there carry `{#id}`, not `<a id>`, so print a section with `npm run -s outline -- --prose PAGE#ID…`, which finds either. OPT-266 waits for the same kind of search under `docs/meta/`, and its probe does not reach grammar pages; this fix needs no new flag, and leaves that entry as it is.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /(?:grep|awk|sed)[^\n]*id="[\w-]+"[^\n]*docs\/grammar/` or `phase-owner: bash /outline -- --prose/`
2. **For finding 2, the heap cap:** apply OPT-240, whose trigger this run met. Its sentence for `.claude/agents/phase-owner.md` should name what to hold back, a sweep of memory flags or limits, and leave out profiles of where the time goes, since the CPU profile here led to the design. It goes in through the `promote` line below, not as a second entry.
   - **Confidence:** medium, on two runs
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /--max-semi-space-size|--max-old-space-size|--heap-prof/`
3. **For finding 2, the repeated rounds:** in `.claude/agents/phase-owner.md`, beside the rule on running a one-off script on a few cases: when a timing runs again with one thing changed, leave out each round and variant that the last run already settled.
   - **Confidence:** medium-low, on one run
   - **Tier:** `deferred: a later retro finds another owner that spent 3 minutes or more on timing rounds an earlier run had settled`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/\S*(?:twice|bench|time|cost)\S*\.(?:ts|mjs|sh)/`

## Open questions

- **Should OPT-240 and OPT-258 be one rule?** OPT-258 has the owner time the job's command before any whole build. (a) One rule: time the plain change's command, fix a design fault it shows, build, and tune memory settings only when the build misses its target. (b) OPT-240 alone. **Recommendation:** (b) now, since this run did not meet OPT-258's trigger, worded so that (a) can be added to it (medium confidence).

## Ledger watch

OPT-051: helped, 1 `deny-stdin-read` fire (P1 call 38) on a `grep` whose unquoted `$f` was empty, so it would have hung; the next call named the file; no heredoc call timed out
OPT-060: not exercised, no follow-ups refill; the owners only read the head and tail of `follow-ups.md`
OPT-065: helped, 2 fires in P2 (after calls 29 and 67); its later lookups came in parallel or chained calls, and no one-lookup chain of three turns followed either fire
OPT-071: helped, the second fire (P2, 08:39) came 38 calls after the first, and no one-lookup chain followed it
OPT-083: not exercised, the guard stopped no job; the probe matched a scratch script that measured a build
OPT-123: not exercised, trigger not met: no owner past 150k made 10 one-search turns in a row
OPT-152: not exercised, no *Machine stops* section; the longest gap (8.0 min) was a timing script and the turn after it
OPT-154: no effect, P2 ran `--changed --lints` (call 71), which passed first time and caught nothing, and the scoped check (call 72) then passed; P1 went straight to its full `verify`, which passed
OPT-161: not exercised, trigger not met: the recording steps named no failing test, and both full verifies passed
OPT-173: helped, P1's probes of *we* and *you* gave *unknown*, one trial of the claims followed (call 34), and the fix (call 37) asked the question as a turn, in the form the warning gives
OPT-190: not exercised, trigger not met: P2 timed claims the solver already answered, not new solver code
OPT-195: not exercised, trigger not met: no owner sorted a list of over 100 examples by hand
OPT-205: helped, 1 reader compared the one changed group with 18 sentences for about 119k weighted tokens, and 1 round followed (about 50k)
OPT-207: harm, by its **Harm:** line: it fired in P2 (call 42) on a call whose later command only read a log; the cost was only the warning's text, and P2's later test runs (calls 69 and 71) were redirected and joined with `&&`
OPT-228: no effect, P1 sized C1 to C3 at 152k (call 5) and the context grew by 174k, past the threshold in C3; the list held tests, so no message came, and it left out the new `grammar-rows-claims.test.ts`
OPT-240: promote, P2 took a heap profile and swept a heap cap (calls 19 and 21, about 4.7 critical-path minutes) before any build measured the change; the cap was dropped and the build passed in 173 s
OPT-245: not exercised, both owners recorded their changed tests before the check, no warning printed, and the runner's gate refused no phase
OPT-249: not exercised, no build failed
OPT-258: not exercised, trigger not met: P2 settled the split by the command's timings and ran one whole build, which it kept
OPT-261: not exercised, trigger not met: `engine-diff` ran before the full `verify` and showed 0 differences
OPT-263: helped, P2's five timing scripts ran on a right setup the first time; only the build measurement started again, after about 30 s, for a stale job row
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-256: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
