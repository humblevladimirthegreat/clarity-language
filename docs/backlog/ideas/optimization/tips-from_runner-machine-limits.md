# Tips from the run of `runner-machine-limits.md`

**Status:** IDEA, 2026-12-28

## Problem

Two phases in three owner sessions, 71 minutes, $12.15, 3.8M weighted tokens, no subagents. Phase 2 parked for a user decision (84 minutes, not counted) and ran a second session after it, called P2b here (`a8aafd57`); its first session is P2a (`a356b861`) and phase 1 is P1 (`a524ee9c`).

Tokens:

1. **Code and pages read whole while mapping (about 130k weighted avoidable, medium confidence).** P1 calls 10 to 13 read all of `runner/src/lib/heavy-lock.mjs` and `runner/docs/slots.md`, about 105k of carry. P2a calls 8 to 10, 12, 17 to 20 and 22 read eight files of cluster C2 whole or in ranges of 200 to 330 lines, about 185k of carry. Many of these files were edited, so the reads were partly needed: outlines and the declarations to change should have cost about 160k of the 290k. Both owners named it under *Inefficient*, and P2a ended at its context threshold.
2. **The worktree's `AGENTS.md` loaded a second time (about 130k weighted, high confidence on the cause, medium on the size).** The first Read under the run worktree added the whole file, about 11k tokens, in each of the three owners, which carried it to their end. It should cost nothing: the system prompt already holds the text.

Time:

3. **The last session waited for another story's build (about 6.6 critical-path minutes).** P2b's start baseline asked for the heavy slot at 23:56:02 and waited 393 s behind the baseline of `parser-follow-ups-2026-12-28`, with one small page edit to make meanwhile (calls 17 to 21). P1's baseline waited longer, 13.3 minutes, but the owner worked beside it, so it is not counted.
4. **A whole start baseline for a session with only the landing left (about 6.2 critical-path minutes, medium confidence).** P2b had one paragraph of `runner/docs/slots.md`, the handoff's removal and the full `verify` to do. The rebase had brought code from `main`, so `--reuse` found no record, and the baseline built for 373 s after its wait. The owner blocked on it (call 18 to its 600 s timeout, then call 21), and only then ran the full `verify` (call 22, 347 s), which passed with nothing to compare. Run first, against the baseline P2a had left (0 errors), that `verify` would have given the same answer, and a baseline is needed only when it fails.

## Sketch

1. **Outline before a long read** (for Problem 1). The fix is the one the ledger holds under this key; this run adds two cases, one of them a Markdown page. Confidence: low on the fix.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 130k weighted tokens per run
2. **Keep the worktree's `AGENTS.md` out** (for Problem 2). The fix is the one the ledger holds under this key. Confidence: medium.
   - **Tier:** opportunity: worktree-agents-md-reloaded, about 130k weighted tokens per run over three owners
3. **Waits for the heavy slot** (for Problem 3). The fix is the one the ledger holds under this key. Confidence: low.
   - **Tier:** opportunity: heavy-slot-wait, about 6.6 critical-path minutes per run
4. **No start baseline when only the landing is left** (for Problem 4). In `.runner/rules/conducting.md`, *The checks and the baseline*: an owner whose handoff leaves no code edit (docs edits, a user's decision to record, the landing) starts no baseline when the checkout holds one with no errors. It makes its edits and runs the full `verify`, and only when that fails on an error outside the story's lines does it run `npm run verify -- --baseline --reuse` and check again, as a docs-only story does already. Check first that the runner's phase gate accepts a phase whose saved baseline predates the rebase. Confidence: medium.
   - **Tier:** needs-user: it drops a step, the start baseline, for such a session
   - **Probe:** `phase-owner: bash /verify -- --wait/`

## Open questions

1. **Who decides that a session needs no start baseline (sketch 4)?** Either the owner, by a rule on the page, or `verify -- --baseline --reuse`, which could offer the older baseline when it holds no errors. **Recommendation:** the rule, since only the owner knows that no code edit is left. Confidence: medium.

## Ledger watch

OPT-051: helped, `diagnose-background` fired twice (P1's `typecheck` past 120 s, P2b's `verify -- --wait` past 600 s); each owner read the output once and went on, with no rerun or kill; 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-060: not exercised, no refill; two owners read `follow-ups.md` to edit one item
OPT-093: not exercised, no run line was corrected; the match is a `cat` of the run state
OPT-110: not exercised, the store version was not raised
OPT-125: not exercised, no test file was deleted; the matched `--write` got its files through `xargs`
OPT-152: not exercised, the pack has no *Machine stops* section, and the long waits were other checkouts' builds (`heavy-runs.jsonl`)
OPT-154: harm, by its **Harm:** line: in P2a's C2 the `--lints` round passed (call 41, 128 s) and the scoped check then passed at once (call 42, 196 s), so it caught nothing; P1's two rounds (73 s and 56 s) passed too, before its full `verify`; still `regressed`
OPT-161: not exercised, no full `verify` failed
OPT-195: not exercised, no list of examples was sorted
OPT-242: not exercised, no owner was compacted
OPT-245: not exercised, the owners recorded their changed tests before the scoped checks, which gave no warning
OPT-251: not exercised, no leaves, and `npm-ci.mjs` was only named in a listing
OPT-252: not exercised, no baseline stopped at `tsc`
OPT-257: not exercised, no baseline stopped at `tsc`
OPT-259: not exercised, no recording of every test; P2b's 123 files were named through `xargs`
OPT-276: not exercised, 2 `diagnose-background` fires, and neither owner stopped the call
OPT-285: not exercised, no shared function was made to refuse more
OPT-292: no effect, the line named 9 tests in P1, of which the owner had already run 3, and no later call was seen to run it as given; in P2a the owner ran the whole scoped check instead. The full `verify` passed in both, so nothing was missed
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-090: not exercised, probe matched nothing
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
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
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
OPT-173: not exercised, probe matched nothing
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
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-283: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
OPT-288: not exercised, probe matched nothing
OPT-289: not exercised, probe matched nothing
OPT-290: not exercised, probe matched nothing
OPT-291: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
