# Tips from the run of `runner-own-rules.md`

**Status:** IDEA, 2026-12-28

**Related:** [`conducting.md`](../../../meta/procedures/conducting.md#running-with-subagents), [`agents-md.md`](../../../meta/agents-md.md), [the ledger](../../../meta/optimization-ledger.md)

The run took two phases: $16.96, 5.0M weighted tokens, 39 minutes. Phase 2 started six `worker` leaves and two `researcher` readers. The effort was `high`, which fitted: the design was settled and the owners chose how to build it. All savings below are estimates.

## Problem

Token findings:

1. **`AGENTS.md` came into 8 transcripts through a Read under a worktree: about 320k weighted avoidable** (high confidence on the cause, medium on the size).
   - A Read of a file under a worktree adds that worktree's `AGENTS.md` (39 KB, about 11k tokens) to the reader's context. Reading by Bash adds nothing.
   - **The leaves:** ten copies in six leaves, about 220k. `worker` sets `omitClaudeMd: true` so that a leaf never carries this file, and the Read brings it back.
     - Each leaf got the copy of its unit worktree at its first Read there.
     - C3d, C3e, C3f and C3g got a second copy, the run worktree's, because they opened the shared brief `tmp/scratch/c3-brief.md` with Read (call 1 of each). C3b and C3c opened it with `cat` and got no second copy. The four second copies cost about 85k.
     - The two readers used Bash alone for their reads and got no copy.
   - **The owners:** one copy each beside the one they start with, at P1 call 7 and P2 call 9, about 50k each.
   - It should have cost nothing: the leaves' agent file holds the repo rules they need, and the owners had the text already.

2. **Leaves opened what their owner had just read: about 70k weighted avoidable** (medium confidence).
   - All six leaves printed all or most of `.runner/project.json`, four opened `docs/meta/project-settings.md`, three `scripts/lib/project-rules.ts` and three `scripts/lib/general-names.ts`. That is about 100k of carry in the leaves.
   - The owner had read or written all four (P2 calls 10, 11, 12 and 16) before it wrote the brief (call 18). The brief named the settings page but gave neither the settings with this project's values nor the words the `general-names` lint flags.
   - About 2k tokens of those facts in the brief would have cost about 30k over the six leaves.

3. **Owners read code files whole for a few declarations: about 60k weighted avoidable** (medium-low confidence, since the owners edited most of these files).
   - P2 call 9 read `scripts/lint-meta-docs.ts` whole (7k tokens, 32k of carry) to add one rule, and call 10 printed three modules whole (17k).
   - P1 call 14 printed `scripts/lib/meta-docs-pages.ts` whole with 185 lines of `scripts/procedure.ts` (25k), and call 16 read `scripts/lib/procedure-sections.ts` whole (21k).
   - Together about 95k, where outlines and the declarations to change would have cost about 35k.

No time finding reached 5 minutes. P1's scoped check ran 78 s past a failed test (call 39), and P2's one full `verify` ran 99 s beside a lint that had already failed (calls 47 and 48).

## Sketch

1. Two fixes, one for each part that has its own cause:
   - **1a. Have leaves open a shared brief with `cat`.** In `docs/meta/procedures/conducting.md#running-with-subagents`, item 2 (*The prompt*), one sentence: when leaves share a brief file under the run worktree, the prompt tells them to print it with `cat`, not Read, since a Read there adds that worktree's `AGENTS.md` (about 11k tokens) to a leaf that starts without it. It saves about 85k in a run like this one. Confidence: high on the effect (two leaves here did so), medium on how often runs share a brief.
     - **Tier:** unattended
     - **Probe:** `worker: read tmp/scratch/*brief*.md`
   - **1b. Keep a worktree's `AGENTS.md` from loading on a Read.** The open opportunity's fix, a `claudeMdExcludes` pattern in `.claude/settings.json`, needs a second pattern for the unit worktrees, `tmp/worktrees/*/AGENTS.md`, beside `.claude/worktrees/*/AGENTS.md`. The leaves are the larger share here, and since `omitClaudeMd` already keeps the file from them, excluding it there loses nothing they were meant to have. Confidence: medium, since nobody has tried the setting on a file a Read brings in.
     - **Tier:** opportunity: worktree-agents-md-reloaded, about 235k weighted tokens per run (320k less what 1a saves)

2. **Put the shared facts in a shared brief.** In the same item 2, tighten the clause on *the facts it needs from the owner's context*: when several leaves share a brief, it holds the lines each would otherwise open first (the settings with their values, what a new lint flags), pasted from what the owner has read. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `worker: read .runner/project.json`

3. **Outline a code file before reading its body.** Nothing new to propose: the opportunity's own fix stands. Confidence: low.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 60k weighted tokens per run

## Open questions

- **Where do 1a and 2 go?** Either in `conducting.md`, which an owner loads with `run-leaf` just before it writes a brief, or in `phase-owner.md`, which every phase carries. **Recommendation:** `conducting.md` (high confidence), since only an owner with leaves needs them. The two can be one edit of item 2.
- **Who tries `claudeMdExcludes`?** It changes `.claude/settings.json` for every session. **Recommendation:** the user's go-ahead for one trial (medium confidence): add both patterns, start one `worker` that Reads a file in a unit worktree, and look for `Contents of …/AGENTS.md` in its transcript. The same trial should show that a session whose cwd is a worktree still gets its own `AGENTS.md`.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 30 heredoc calls, none hung or timed out
OPT-060: not exercised, no follow-ups refill; the matches were a one-line read of `follow-ups.md` and script text
OPT-083: not exercised, the memory guard stopped no job; the matches were a grep and page text
OPT-085: not exercised, the owner started its six leaves in one message with no earlier ones running, 0 `nudge-leaf-cap` fires, and memory never ran short
OPT-093: not exercised, the matches were page text in the leaves' split scripts
OPT-094: not exercised, the `guard-long-read` fires were on long Markdown pages the brief said to read whole, none on a saved output
OPT-095: not exercised, no session build; the match was text in a leaf's script
OPT-131: not exercised, no leaf ran `engine-diff`; the matches were page text
OPT-152: not exercised, no *Machine stops* section, and the three gaps over 2 minutes were a full `verify` and two waits for subagents
OPT-154: no effect, neither owner ran `--lints`; P1's first scoped check of C2 failed on a lint and on tests, and P2's full `verify` (99 s) failed only on `lint anchors` and `lint meta docs`
OPT-161: not exercised, trigger not met: the recording step named a failing test in P2, and the owner fixed it before the full `verify`
OPT-162: not exercised, no forms drill; the match was page text in a script
OPT-179: not exercised, no forms drill; the match was page text in a script
OPT-195: not exercised, no list of examples was sorted; the matches were edit scripts
OPT-207: no effect, the warning reached both owners; after it P1 call 39 piped a failed `npm test` to `tail` and went on with `&&`, so a scoped check ran 78 s past the failure, and P2 call 38 committed past one
OPT-209: promote, P2 call 38 ran `npm test -- scripts/lint-meta-docs.test.ts 2>&1 | tail -3`, then `git add … && git commit` on the next line of the same call; the test had failed (`21 !== 20`) and the failure was committed, then fixed in a second commit (call 40). The refusal must cover a newline or `;` after the pipe as well as `&&`
OPT-218: not exercised, no `outline -- --summaries` ran; the match was agent file text in a script
OPT-224: not exercised, no leaf ran `engine-diff`, and 0 `long-turn` fires
OPT-241: not exercised, no message was reworded; the match was script text
OPT-245: not exercised, no scoped check named an unrecorded test, since the owners recorded theirs first
OPT-254: not exercised, no render ran; the match was page text in a script
OPT-261: not exercised, no solver check ran; the match was page text in a script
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
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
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
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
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
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-276: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-283: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-285: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
