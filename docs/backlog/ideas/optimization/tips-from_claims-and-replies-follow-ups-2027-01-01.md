# Tips from the run of `claims-and-replies-follow-ups-2027-01-01.md`

**Status:** IDEA, 2027-01-02 (retro of `claims-and-replies-follow-ups-2027-01-01.md`).

Two phases, eight leaves and six short readers: 8.8M weighted tokens, $27.68, 85 minutes of phases. P1 is `ae4ff2cd`, P2 is `a06ae2ec`. Savings are estimates; costs are weighted tokens.

## Problem

Token findings:

1. **P2 built its largest cluster in a context already half full, after a cluster that shared no file with it** (high confidence on the cause, medium on the amounts).
   - The handoff left C9 (`src/parse/verbless.ts` and its tests) and C10 (the claims of `src/grammar/fill-ask.ts`). P2 did C9 first, then C10 from 177k to 303k (calls 32 to 61): about 1.1M, at about 40k a call.
   - A leaf with a fresh context would have made the same calls at about half the context: about 300k avoidable, its brief counted.
   - C9 took about 7 minutes and C10 about 12, one after the other. Side by side they save about 6 minutes of the critical path. A claim that needs C9's fix could have waited for the merge.
   - The `kept-cluster` warning never fired: P2 printed no leaf rules and made no unit worktree.
2. **No tool prints the words that a claim's fill picks** (high confidence on the cause, medium on the amount).
   - P2 greped `data/lexicon-overlays.csv` in 7 calls and the sets and word groups in others (calls 33, 34, 36 to 40, 46, 48, 53, 54), then learned from failing runs what each group holds: five rounds, the first with 3 and 17 failures. One said only that `{"group":"plan"}` and `{"group":"decision"}` find no word to try.
   - C2, C3 and C4 each used `src/grammar/claim-words.ts` from a script or looked its functions up.
   - About 200k avoidable, part of it the same calls as finding 1.
3. **P1 read whole files whose edits it then gave away** (high confidence).
   - `src/grammar/fill-ask.ts` (call 13, 27k tokens, 138k with its carry), edited mostly by P2, which read its part again. `scripts/lib/claims-brief.ts`, `scripts/claims.ts` and `src/grammar/claim-checks.ts` (calls 10 to 12, 61k), for leaf C1. 332 lines of `src/interpret/reply-clause.ts` (call 18, 28k), for leaf C7.
   - 227k in all, where outlines and the named lines would have cost about 50k: about 175k avoidable.
4. **`grammar-rows -- --claims PAGE` prints only counts, and takes no section** (high confidence on the cause, medium on the amount).
   - P1's brief for the claims leaves sent its output to a file under `tmp/scratch/`, but the list goes to `tmp/logs/grammar-rows-claims.txt`, which the next page overwrites. C2 (calls 12, 15), C5 (7, 8, 12) and C6 (8, 10, 12) ran it again; C4 ran it over a whole band and over every page until its timeout (call 16).
   - C3 printed all 90 claims of a section to see a few.
   - About 100k avoidable over the five leaves. None of it was on the critical path.

Time findings: none beside finding 1. C7 (30 minutes) set P1's critical path with work its fault needed, and no wait on the heavy lock reached a minute.

## Sketch

1. **Warn an owner whose handoff leaves several clusters.** A path warning in `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`, once per context, when a phase owner prints or reads a file under `docs/plans/active/` (not when it writes one): when the handoff's *Clusters left* holds two or more that share no file, start each that waits on no other as a leaf before the first edit, and keep the one that needs your own context. It refines RUN-300, whose warning waits for the leaf rules or a unit worktree. Medium confidence.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /(?:cat|sed) [^;&|]*docs\/plans\/active\//` or `phase-owner: read docs/plans/active/*.md`
2. **Print the words of a fill.** A flag on `scripts/claims.ts`, such as `npm run claims -- --words '{"group":"plan"}'`: one line per kind, with two or three of its words, from `kindsFor` in `src/grammar/claim-words.ts`, and a plain line when it finds none. Name it in the `claims-typecheck` warning of `scripts/hooks/edit-advice.mjs`, which an owner gets in its first round of claims. Medium confidence.
   - **Tier:** unattended
   - **Probe:** `bash /claims -- [^;&|]*--words/` or `bash /lexicon-overlays\.csv/` or `bash /claim-words/`
3. **Whole reads while mapping.** The cause has an open opportunity, and a nudge has not stopped it; the fix it names is a read hook that answers with an outline.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 175k weighted tokens per run
4. **Let `--claims` take a section and print it.** In `scripts/grammar-rows.ts`, `--claims PAGE#ID…` prints the sentences of those sections, each with its claims, on stdout; a page or a band keeps its counts and its log. `--brief` already takes `PAGE#ID`, and `npm run claims -- --only` the same names. High confidence.
   - **Tier:** unattended
   - **Probe:** `bash /grammar-rows -- --claims (?!--brief)/`

## Open questions

- **Where sketch 1 speaks.** At the read of the handoff, or in the line that `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs` prints after each commit, which told P2 to size C10 or hand off. **Recommendation:** at the read, since after the first commit the clusters can no longer run side by side (medium confidence).
- **Whether `--words` also tries a frame,** printing what the parser answers for one word of each kind. **Recommendation:** the words alone first; `claims -- --only` tries a frame in seconds (medium confidence).

## Ledger watch

OPT-025: not exercised, C8 read the log of its failed check in 1 call, not 3
OPT-131: not exercised, C7 and C8 copied the parent checkout's record, and no leaf computed one
OPT-154: not exercised, P2's one scoped check followed a cluster with no new file and no page edit, and passed
OPT-161: not exercised, no recording step named a failing test, and both full verifies passed
OPT-180: helped, P2 call 71 ran `--since … --lints` in 91 s before its full verify, which then passed
OPT-195: not exercised, no owner sorted a list of over 100 examples
OPT-222: no effect, C8 ran `truth-check -- --rows` in a call of its own without `--jobs 4` (70.8 s)
OPT-224: helped, C7's diff moved to the background at 175 s and one bounded wait followed (next call 29k at 233k context), and C8's ended in time
OPT-254: no effect, P1 rendered (call 51) and still met a stale cite of `reading.placeDenial` in the row check, which took calls 52 and 53
OPT-261: not exercised, P2's engine-diff showed one expected difference and nothing was taken back
OPT-282: not exercised, no agent looked for sentences with no claim
OPT-310: helped, 1 warning in P2 (call 44), then the later rounds of claims ran with no type check, and one stood before the commit and one before the last checks
OPT-311: not exercised, no full verify failed on a stale read-by block
OPT-313: not exercised, no claims run tried claims again for a quote or a tag alone
OPT-315: helped, the six leaves that edited grammar rows ran the row check with the flag, and C8's scoped check then failed only on stamps and claims not compared
OPT-317: not exercised, the longest scoped check of an owner took 158 s
OPT-327: not exercised, the owners recorded a few test files each
OPT-328: not exercised, no row check stopped on a sentence with no verdict
OPT-329: not exercised, no owner edited a row's exception fields, and no verify failed on the exceptions page
OPT-340: helped, C3 printed its rows with `--show` in 1 call, and no agent wrote a printer over `GRAMMAR_FILES`
OPT-345: helped, P2's scoped check (158 s) and both full verifies passed at the first try after the named lints
OPT-348: helped, P2 ran the lint round after its last edit (call 71) and its full verify passed at the first try
OPT-349: no effect, P2 went on with grep and sed over `src/grammar/` after the warning (calls 45, 46, 53) and never ran `--show`
OPT-350: helped, C8 ran `--rows` and `--pairs-of` (66 s), and the whole truth check after the merge found 0 new differences; `--pairs-of` asked 0 questions
OPT-351: no effect, C8's check said that nothing else is new, and C8 still ran `verify -- --last` (call 43, 25k)
OPT-352: helped, C7 and C8 had one fault each and both finished, with no leaf stopped or started again
RUN-051: helped, 5 `diagnose-background` fires, after which each leaf made one bounded wait or, in C4, stopped the hung command
RUN-085: not exercised, the eight leaves started in one message, no nudge fired and the memory guard stopped nothing
RUN-094: not exercised, its one fire was the nudge on a long page for P1, not a saved output
RUN-097: not exercised, all eight leaves ran in one wave
RUN-098: not exercised, no leaf rewrote tests
RUN-132: not exercised, no cluster passed the split size
RUN-152: not exercised, the pack has no machine stop
RUN-209: not exercised, no commit followed a piped test that had failed
RUN-300: helped, P1 got the warning at call 6 and started eight leaves at once before any code edit, though it kept C9 and then sat idle for 31.9 minutes
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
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
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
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
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
OPT-330: not exercised, probe matched nothing
OPT-332: not exercised, probe matched nothing
OPT-333: not exercised, probe matched nothing
OPT-334: not exercised, probe matched nothing
OPT-335: not exercised, probe matched nothing
OPT-336: not exercised, probe matched nothing
OPT-337: not exercised, probe matched nothing
OPT-338: not exercised, probe matched nothing
OPT-339: not exercised, probe matched nothing
OPT-341: not exercised, probe matched nothing
OPT-342: not exercised, probe matched nothing
OPT-343: not exercised, probe matched nothing
OPT-344: not exercised, probe matched nothing
OPT-346: not exercised, probe matched nothing
OPT-347: not exercised, probe matched nothing
RUN-026: not exercised, probe matched nothing
RUN-027: not exercised, probe matched nothing
RUN-038: not exercised, probe matched nothing
RUN-060: not exercised, probe matched nothing
RUN-062: not exercised, probe matched nothing
RUN-065: not exercised, probe matched nothing
RUN-071: not exercised, probe matched nothing
RUN-074: not exercised, probe matched nothing
RUN-075: not exercised, probe matched nothing
RUN-081: not exercised, probe matched nothing
RUN-083: not exercised, probe matched nothing
RUN-084: not exercised, probe matched nothing
RUN-093: not exercised, probe matched nothing
RUN-095: not exercised, probe matched nothing
RUN-096: not exercised, probe matched nothing
RUN-101: not exercised, probe matched nothing
RUN-103: not exercised, probe matched nothing
RUN-104: not exercised, probe matched nothing
RUN-110: not exercised, probe matched nothing
RUN-111: not exercised, probe matched nothing
RUN-112: not exercised, probe matched nothing
RUN-119: not exercised, probe matched nothing
RUN-121: not exercised, probe matched nothing
RUN-123: not exercised, probe matched nothing
RUN-150: not exercised, probe matched nothing
RUN-151: not exercised, probe matched nothing
RUN-196: not exercised, probe matched nothing
RUN-197: not exercised, probe matched nothing
RUN-198: not exercised, probe matched nothing
RUN-206: not exercised, probe matched nothing
RUN-214: not exercised, probe matched nothing
RUN-242: not exercised, probe matched nothing
RUN-247: not exercised, probe matched nothing
RUN-248: not exercised, probe matched nothing
RUN-250: not exercised, probe matched nothing
RUN-251: not exercised, probe matched nothing
RUN-253: not exercised, probe matched nothing
RUN-259: not exercised, probe matched nothing
RUN-268: not exercised, probe matched nothing
RUN-269: not exercised, probe matched nothing
RUN-273: not exercised, probe matched nothing
RUN-274: not exercised, probe matched nothing
RUN-279: not exercised, probe matched nothing
RUN-280: not exercised, probe matched nothing
RUN-285: not exercised, probe matched nothing
RUN-287: not exercised, probe matched nothing
RUN-289: not exercised, probe matched nothing
RUN-298: not exercised, probe matched nothing
RUN-301: not exercised, probe matched nothing
RUN-302: not exercised, probe matched nothing
RUN-303: not exercised, probe matched nothing
RUN-304: not exercised, probe matched nothing
RUN-305: not exercised, probe matched nothing
RUN-306: not exercised, probe matched nothing
RUN-307: not exercised, probe matched nothing
RUN-308: not exercised, probe matched nothing
