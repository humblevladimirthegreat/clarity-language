# Tips from the run of `pair-truth-by-reach.md`

**Status:** IDEA, 2026-12-30 (retro of `pair-truth-by-reach.md`).

Two phases, no subagents: 5.2M weighted tokens, $16.20, 104 minutes of phases. P1 is the first phase, P2 the second. Savings are estimates.

## Problem

Token findings:

1. **Both owners got a second copy of `AGENTS.md`**, about 11k tokens, at their first Read under the run worktree (P1 call 8, P2 call 7). It cost about 55k in P1 and 40k in P2, up to P2's compaction, where nothing was needed. About 95k avoidable (high confidence on the cause, medium on the amount).
2. **P2's first full `verify` failed only on the golden of `src/grammar/expand-rows.test.ts`** (call 90, 313 s), stale since P2 changed a rule's truth in `src/grammar/sakes/stances.ts` (high confidence on the cause).
   - The `grammar-row-edit` warning names that golden and is given once per agent. It came at 09:36 with call 28, which edited no row: its script only named `src/grammar/cites.ts`.
   - P2 was compacted after call 41, at 365k. The first row edit came after that, and the warning did not come again, since the hook's record of what it gave outlives the compaction.
   - The golden's update, a scoped check and a full `npm test` followed (calls 91 to 93). About 74k and 2.3 minutes avoidable; updating it with the row edit takes under a minute.
3. **P2 printed the page sections P1 had already read, to find sentences to quote** (medium confidence). P1 read 12 sections and `word-reach.md` (calls 23 to 26, about 56k of carry). Its handoff named the sections for C2's table, nearly all by anchor alone, though each line of the table had to quote its page. P2 wrote a section printer, `tmp/scratch/sections.py`, and read 13 sections back whole, most of them P1's (calls 17 to 19, about 110k of carry). The sentences alone would have cost about 40k. About 70k avoidable.

Time findings:

4. **The whole truth check asked all its questions twice** (high confidence on the cause, medium on the saving). It has 260,574 questions now, and takes 1 to 2 minutes with kept answers.
   - P2 (call 76, 17 minutes): a fix in `src/parse/resolve.ts` changed the key of every kept answer, though `engine-diff -- --diff` showed 0 differences. The owner had other work for about 6 minutes, then waited about 11 (calls 82 and 83).
   - P1 (call 20, 18 minutes): a new worktree has no kept answers. It ran beside the mapping, and the owner waited about 3.7 minutes at the end.

   About 11 critical-path minutes avoidable in P2, and up to 3.7 in P1.
5. **P1's full `verify` waited 6.2 minutes for the heavy slot** (call 53), behind a build of `parser-and-writers-follow-ups-2026-12-29` that had asked 23 seconds earlier. It then ran for 2.1 (high confidence).
6. **P2 found a Done item unmet after its full `verify` and the handoff's deletion** (high confidence). *`inside` has no branch for a kind of pair* did not hold for three words. The owner fixed them in calls 95 to 102, then ran a scoped check, the truth check and the full `verify` again (calls 103 and 104). `conducting.md` says to check each item against the tree first. About 6 critical-path minutes and 30k avoidable.

Not findings:

- **P1's verdict matrix** (calls 28 to 30, about 49k of carry): the owner used it to find the rule the draft works by, and under 50k was avoidable.
- **P2's whole claims in the foreground** (171 s): under 5 minutes; see OPT-308 below.
- **P2 reading `pairs.ts`, `world.ts` and their tests whole**, as P1 had: C2 rewrote them.

## Sketch

1. **For finding 1:** the same cause and fix as the open opportunity: `claudeMdExcludes` for the run worktrees, or the run worktree as the owner's cwd. Confidence: medium.
   - **Tier:** opportunity: worktree-agents-md-reloaded, about 95k weighted tokens over two phases
2. **For finding 2, the golden:** run each golden an edit-time warning names before the full `verify` takes the heavy slot. Here the warning was not overlooked but lost in a compaction, so sketch 7 is the narrower fix. Confidence: medium.
   - **Tier:** opportunity: full-verify-fails-on-warned-golden, about 74k weighted tokens and 2.3 critical-path minutes
3. **For finding 3:** a sentence in `.runner/agents/phase-owner.md`: when a cluster left must quote page sentences (a cite, a registry), put the sentences themselves in the handoff's *Facts*, found with `npm run -s outline -- --prose PAGE#ID… --grep REGEX`, never the anchors alone. No tool can tell which sentence the next phase needs. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /outline -- --prose/` or `phase-owner: bash /tmp\/scratch\/sections?\.(?:py|mjs|ts)/`
4. **For finding 4:** key each kept answer by the program the solver builds for the question, as the open opportunity says, in `scripts/lib/truth-check-run.ts` and `scripts/truth-check.ts`. A parser fix that changes no program would then keep its answers. The opportunity's estimate of 1.4 minutes for a whole truth check is out of date: this run took 17 and 18. Kept answers shared between worktrees of one key would spare P1's run too (low confidence). Confidence: medium.
   - **Tier:** opportunity: solver-change-asks-every-question, about 11 critical-path minutes, up to 14.7 with P1's run
5. **For finding 5:** nothing new beside the open opportunity. Confidence: low.
   - **Tier:** opportunity: heavy-slot-wait, 6.2 critical-path minutes
6. **For finding 6:** the open opportunity's sentence, extended: read the code behind each Done item that no command checks before the full `verify` starts, not only before the handoff goes. Confidence: medium.
   - **Tier:** opportunity: noticed-fault-settled-after-full-verify, about 6 critical-path minutes and 30k weighted tokens
7. **For finding 2, the lost warning:** `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs` forgets what it gave a context once that context is compacted, so its warnings come again when they next apply. Its state file is keyed by session and agent (`stateFile`), so a compaction has only to clear that file. First find out in a trial which hook event or input shows a compaction inside a subagent. Its test: a warning given, then a compaction, then a row edit gets the warning again. Confidence: medium.
   - **Tier:** needs-user: it changes a hook of the runner, whose files are an installed package that nobody edits here (`AGENTS.md`); make it in the runner's own repository, then run `npm run update`
   - **Probe:** `phase-owner: edit src/grammar/**/*.ts`

## Open questions

1. **What should the hook give again after a compaction?** Everything it had given, or only the short warnings, with each procedure section named by its id and its command. **Recommendation:** only the warnings, since the sections are long and most were for work already done. Confidence: low.

## Ledger watch

OPT-108: not exercised, the matched fixture is the golden of the rows; no leaf ran
OPT-154: not exercised, no `--lints` run, and no scoped check was seen to fail on a lint
OPT-161: not exercised, the full `verify` that failed did so on a golden the recording step had not run
OPT-195: not exercised, the lists printed (P1 calls 28 to 30) were a script's own verdicts, and `judge.mjs` sorted the differences by the solver's answers before the handoff
OPT-218: not exercised, one `--summaries` call on one page, cut to 30 lines (P2 call 64)
OPT-239: not exercised, no edit of `src/solver-laws/lists.ts`; the probe matched greps for its name
OPT-260: helped, the background truth check failed with 2 differences while its notice said exit code 0 (P2 call 76); the owner read the summary in its log (call 83) and fixed them next
OPT-261: not exercised, both `engine-diff` runs showed 0 differences, so nothing was taken back
OPT-308: no effect, the `parser-with-grammar` warning came at 09:49 and the parser's whole claims still ran in the foreground with nothing beside them (P2, 171 s)
OPT-311: not exercised, no full `verify` failed on a read-by block
OPT-312: not exercised, the warning fired once, but the claims did not change and each whole run passed the first time
OPT-314: not exercised, no edit of `src/interpret/` or `src/grammar/check*.ts`; no `verify` failed on the import test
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
OPT-207: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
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
OPT-309: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
