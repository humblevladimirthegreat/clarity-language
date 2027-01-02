# Tips from the run of `parser-and-realizer-follow-ups-2027-01-01.md`

**Status:** IDEA, 2027-01-02

Two phases, nine subagents, 102 minutes, 6.0M weighted tokens, $19.37. P1 is `ace1f996` (71 minutes, six leaves) and P2 is `a7152d5d` (31 minutes). Avoidable amounts below are estimates.

## Problem

Token findings:

1. **A leaf was briefed on the wrong layer** (P1, leaf C6 `a5be8f08`, 228k in all): about 180k avoidable (medium confidence).
   - The item said that the realizer can't write back `zalazun varn ul vehohel.`. The owner's brief went out with no probe of the reading, as its *Inefficient* line says.
   - The leaf found that the parser gives the hook the wrong job, and stopped with no edits after 16 calls. C6 then moved to P2 as a change to the parser and the reader.
   - Reading the sentence once in the preflight and comparing it with the page would have cost about 20k. Some of the leaf's findings went into the handoff, so not all of its cost was lost.
2. **Two waits went in one message and outlasted the prompt cache** (P1, leaf C1 `ad3f3b03`, calls 40 and 41): about 170k avoidable (high confidence).
   - Each was `timeout 170 npm run engine-diff -- --wait`. Together they took 6.1 minutes, so call 42 wrote the whole context again: 192k, where the calls around it cost 17k to 19k.
   - `worker.md` already says to send a long check alone in its message. The `long-turn` nudge came after the fact.
3. **Owners printed grammar rows whole with `grep` and `sed`** (both *Inefficient* lines): about 110k avoidable (medium confidence on the cause, low on the amount).
   - P1 calls 10, 15, 16, 23 and 36, and P2 calls 11, 13, 19, 22, 28, 39 and 42, searched or sliced `src/grammar/`, several of them beside other files. The rows' share of their carry is about 155k. Clipped rows would have cost about 45k.
   - The warning that names `grammar-rows -- --show` comes with the first row edit, which was after P1's call 37 and at P2's call 29. By then most of the reading was done. Neither owner ran `--show`.
4. **P1's owner read code whole that it then handed to leaves** (calls 10, 12, 14, 17, 22, 24, 33 and 34, about 135k of carry, leaving out the rows in finding 3): about 90k avoidable (medium confidence).
   - The pack's *Shared reads* puts the leaves' second reads of files the owner had read first at 235k of carry, over 12 files. `src/realize/terms.ts` was read again by three leaves.
   - The owner was at 199k before it forked the leaves, and had no room left for C6.

Time findings:

5. **Leaf C1 waited 19 minutes for an `engine-diff` of 55 seconds** (P1, calls 37 to 42): about 17 critical-path minutes avoidable (high confidence on the wait, medium on the saving).
   - It started at 09:54:44. It waited until 10:02:17 for the parent checkout's lock, while C7's `engine-diff` and C2's scoped check ran, then 10.4 minutes for the machine's heavy slot. It ended at 10:13:37 with 0 differences.
   - Its scoped check started only at 10:13, so C1 ended at 10:18:42. The next slowest leaf, C2, ended at 10:02:50 and had run an `engine-diff` too.
   - C7 ran one as well, though its brief did not ask for it. The owner ran it again over the merged branch (call 67), which covers all three. All four runs found 0 differences.
   - The heavy slot was held by a rehearsal of `hooks-and-procedure-follow-ups-2027-01-01`, which had stopped but ran on to its 15 minute cap. `docs/backlog/follow-ups.md` already holds that fault.
6. **P1's own `engine-diff` waited for another story's build** (call 67): 4.1 critical-path minutes (high confidence). With the 10.4 minutes in finding 5, this run waited 14.5 minutes for the heavy slot behind another story. Only the 4.1 are counted here.

## Sketch

1. **For finding 1:** in `.runner/agents/phase-owner.md`, add to *Solver and reader items*: before you brief a leaf on a realizer fault, read the item's sentence with `node scripts/reading.mjs` and compare the reading with its page; when the reading is wrong, the fault is the parser's or the reader's, and the brief says so. Then `npm run setup`. High confidence on the cause, medium on the saving.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /realize -- view/`
2. **For finding 2:** the *Chained checks* rule of `.runner/node_modules/story-runner/src/hooks/guard-long-output.mjs` refuses a leaf's check when an earlier call of the same message runs one too, and counts `engine-diff -- --wait` as a check. The opportunity's entry already describes this. In this run the same rule refused two checks chained in one command (C2 call 22), but it let two waits in one message through. Medium-high confidence.
   **Tier:** `opportunity: leaf-checks-outlast-prompt-cache, 170k weighted tokens`
3. **For finding 3:** refines OPT-349, whose warning comes too late. A new rule, `scripts/hooks/row-read.mjs`, named in `hooks.bash` of `.runner/project.json`, gives `additionalContext` once per agent at the first `grep`, `sed` or `cat` over a `src/grammar/` file that is no test: find the row's id first, then read the row with `npm run -s grammar-rows -- --show ID…`, which clips the long cites. It never denies. Its test uses P1's call 15 (`grep -rn "hosted:" src/grammar --include='*.ts' …`). Medium confidence.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /(?:grep|sed|cat) [^;&|]*src\/grammar\//` or `hook row-read`
4. **For finding 4:** as the opportunity's entry says, a fix other than a sentence or a nudge, such as a read hook that answers a long code read before the preflight commit with the file's outline. Low confidence.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, 90k weighted tokens`
5. **For finding 5:** leave `engine-diff` out of the briefs of leaves that run at once, with one run by the owner after the merge, and keep it for a leaf that runs alone. `.runner/agents/worker.md` also has to say that a leaf runs it only when its brief names it, since C7 ran one that its brief did not name. Medium confidence.
   **Tier:** `opportunity: unit-engine-diff-queue, 17 critical-path minutes`
6. **For finding 6:** as the opportunity's entry says, `engine-diff -- --diff`, which runs for about a minute, could run beside one build above the free-memory floor, once its peak memory has been measured. Medium confidence.
   **Tier:** `opportunity: heavy-slot-wait, 4.1 critical-path minutes`

## Open questions

- **Finding 5: what should a leaf do with its `engine-diff` when other leaves run beside it?**
  - (a) Run none; the owner runs one after the merge.
  - (b) Run it last, after the scoped check, and report without it when the slot is busy.
  - **Recommendation:** (a), medium confidence. All four diffs of P1 found 0 differences. The cost is that a difference found after the merge has to be traced to its leaf.

## Ledger watch

- OPT-025: not exercised, C2 read the failed check's lines in one call (36) and looked for no `no verdict` sentence
- OPT-131: not exercised, no leaf computed its fork's base record; all three copied the parent checkout's
- OPT-153: not exercised, no foreign-word fence was written
- OPT-154: no effect, P2 ran `--changed --lints` (call 65, 44 s) and it caught nothing; neither owner ran a full scoped check, and P2's full `verify` passed
- OPT-161: not exercised, no recording step named a failing test, and both full verifies passed
- OPT-180: harm, by its **Harm:** line: P1 ran `--since 87679cb9c --lints` (call 68, 221 s), it caught nothing, and the full `verify` after it passed at once (295 s), so 3.7 critical-path minutes; the agent file's advice to run a lint round is a likelier cause than the flag
- OPT-195: not exercised, no owner sorted a list of over 100 examples by hand
- OPT-218: no effect, P1 (calls 8, 19, 21 and 46) and P2 (call 9) printed summaries of whole pages and never used the flag's `--grep`; calls 8 and 9 carried 23k
- OPT-224: no effect, the three leaves' diffs moved to the background at 175 s and were waited for in calls of 170 s, but C1 sent two waits in one message (calls 40 and 41), and the next call cost 192k
- OPT-254: not exercised, P2's renders (calls 47 and 50) came before a full `verify` that passed, and no cite was refused
- OPT-261: not exercised, `engine-diff` showed nothing that an owner took back
- OPT-266: not exercised, the one search for a section id (P2 call 73) was not repeated
- OPT-282: not exercised, the owners ran `--claims --brief` for changed claims and looked for no sentence without one
- OPT-311: not exercised, no full `verify` failed
- OPT-317: not exercised, neither owner ran a scoped check with its tests
- OPT-327: not exercised, each recording named a few test files
- OPT-328: not exercised, the prose check listed 0 sentences with no verdict (P2 call 47)
- OPT-329: helped, P1's generators included `grammar-exceptions -- --write` (call 64), P2 ran the `--check` (call 60), and both full verifies passed
- OPT-332: helped, P2 ran `lint:agent-summaries` after its summary edits (calls 47 and 60), and its full `verify` passed
- OPT-341: not exercised, no changed row check broke a test; P2 ran the pinned tests anyway, in 11 s (call 67)
- OPT-345: helped, P2 ran the whole `lint:ageben`, `lint:table-sources` and the coverage test (calls 50 and 60), and its full `verify` passed at the first try
- OPT-348: no effect, P2's round after its last edits (call 65, 44 s) and P1's (call 68, 221 s) caught nothing, and both full verifies passed at the first try
- OPT-349: no effect, the warning came after most of the reading (after P1 call 37, at P2 call 29), P2 still sliced rows with `sed` (call 42), and neither owner ran `--show`
- OPT-351: no effect, C1 stopped at its check's own lines, but C2 still ran `verify -- --last` (call 36, 19k with the call beside it)
- OPT-352: helped, five of the six leaves finished; C6 stopped on a wrong premise (finding 1), not on its size
- OPT-353: helped, C1 and P2 (call 42) ran `claims -- --words` for what a group holds
- OPT-354: no effect, C2 named the whole page (`--claims span-nesting.md`, call 23) and cut it with `grep`
- RUN-051: helped, `diagnose-background` fired 10 times, and the leaves then waited in bounded calls; no heredoc call hung on stdin
- RUN-065: not exercised, `lookup-chain` fired only in a leaf (C6), not in an owner
- RUN-071: not exercised, as RUN-065
- RUN-085: not exercised, P1 started its six leaves in one message and no nudge fired
- RUN-094: not exercised, `guard-long-read` fired in C2 on a grammar page (call 11), not on a saved output
- RUN-097: not exercised, all six leaves ran in one wave
- RUN-123: not exercised, `lookup-chain` fired in no owner
- RUN-152: not exercised, the pack has no *Machine stops* section, and the long waits have their holders in `heavy-runs.jsonl`
- RUN-242: not exercised, the calls after P2's compaction (69 to 77) did nothing a warning had told it not to
- RUN-259: not exercised, no recording covered every test file
- RUN-307: no effect, the briefs said to send the scoped check alone in its message, but C1 sent two `engine-diff` waits in one (calls 40 and 41, 6.1 minutes)
- RUN-308: not exercised, P2 had one cluster
- RUN-309: not exercised, the handoff left one cluster
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-229: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-239: not exercised, probe matched nothing
- OPT-240: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-249: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-258: not exercised, probe matched nothing
- OPT-264: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-271: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-277: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-284: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-293: not exercised, probe matched nothing
- OPT-295: not exercised, probe matched nothing
- OPT-296: not exercised, probe matched nothing
- OPT-297: not exercised, probe matched nothing
- OPT-299: not exercised, probe matched nothing
- OPT-303: not exercised, probe matched nothing
- OPT-313: not exercised, probe matched nothing
- OPT-316: not exercised, probe matched nothing
- OPT-320: not exercised, probe matched nothing
- OPT-321: not exercised, probe matched nothing
- OPT-322: not exercised, probe matched nothing
- OPT-323: not exercised, probe matched nothing
- OPT-324: not exercised, probe matched nothing
- OPT-325: not exercised, probe matched nothing
- OPT-326: not exercised, probe matched nothing
- OPT-330: not exercised, probe matched nothing
- OPT-333: not exercised, probe matched nothing
- OPT-334: not exercised, probe matched nothing
- OPT-335: not exercised, probe matched nothing
- OPT-336: not exercised, probe matched nothing
- OPT-337: not exercised, probe matched nothing
- OPT-338: not exercised, probe matched nothing
- OPT-339: not exercised, probe matched nothing
- OPT-340: not exercised, probe matched nothing
- OPT-342: not exercised, probe matched nothing
- OPT-343: not exercised, probe matched nothing
- OPT-344: not exercised, probe matched nothing
- OPT-346: not exercised, probe matched nothing
- OPT-347: not exercised, probe matched nothing
- OPT-350: not exercised, probe matched nothing
- RUN-026: not exercised, probe matched nothing
- RUN-027: not exercised, probe matched nothing
- RUN-038: not exercised, probe matched nothing
- RUN-060: not exercised, probe matched nothing
- RUN-062: not exercised, probe matched nothing
- RUN-074: not exercised, probe matched nothing
- RUN-075: not exercised, probe matched nothing
- RUN-081: not exercised, probe matched nothing
- RUN-083: not exercised, probe matched nothing
- RUN-084: not exercised, probe matched nothing
- RUN-093: not exercised, probe matched nothing
- RUN-095: not exercised, probe matched nothing
- RUN-096: not exercised, probe matched nothing
- RUN-098: not exercised, probe matched nothing
- RUN-101: not exercised, probe matched nothing
- RUN-103: not exercised, probe matched nothing
- RUN-104: not exercised, probe matched nothing
- RUN-110: not exercised, probe matched nothing
- RUN-111: not exercised, probe matched nothing
- RUN-112: not exercised, probe matched nothing
- RUN-119: not exercised, probe matched nothing
- RUN-121: not exercised, probe matched nothing
- RUN-132: not exercised, probe matched nothing
- RUN-150: not exercised, probe matched nothing
- RUN-151: not exercised, probe matched nothing
- RUN-196: not exercised, probe matched nothing
- RUN-197: not exercised, probe matched nothing
- RUN-198: not exercised, probe matched nothing
- RUN-206: not exercised, probe matched nothing
- RUN-209: not exercised, probe matched nothing
- RUN-214: not exercised, probe matched nothing
- RUN-247: not exercised, probe matched nothing
- RUN-248: not exercised, probe matched nothing
- RUN-250: not exercised, probe matched nothing
- RUN-251: not exercised, probe matched nothing
- RUN-253: not exercised, probe matched nothing
- RUN-268: not exercised, probe matched nothing
- RUN-269: not exercised, probe matched nothing
- RUN-273: not exercised, probe matched nothing
- RUN-274: not exercised, probe matched nothing
- RUN-279: not exercised, probe matched nothing
- RUN-280: not exercised, probe matched nothing
- RUN-285: not exercised, probe matched nothing
- RUN-287: not exercised, probe matched nothing
- RUN-289: not exercised, probe matched nothing
- RUN-298: not exercised, probe matched nothing
- RUN-301: not exercised, probe matched nothing
- RUN-302: not exercised, probe matched nothing
- RUN-303: not exercised, probe matched nothing
- RUN-304: not exercised, probe matched nothing
- RUN-305: not exercised, probe matched nothing
- RUN-306: not exercised, probe matched nothing

## Sizes

No story was resized. The epic has no other open story, and no open story outside it does this kind of work: small faults of the parser and the realizer.
