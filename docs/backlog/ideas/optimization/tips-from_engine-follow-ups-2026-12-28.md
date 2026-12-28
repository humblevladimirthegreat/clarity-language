# Tips from engine-follow-ups-2026-12-28

**Status:** IDEA, 2026-12-28 (retro of `engine-follow-ups-2026-12-28.md`).
**Related:** [quiet verification](../../../../runner/docs/conducting.md#quiet-verification), [the edit-time hook](../../../../runner/docs/queues.md#the-edit-time-hook)

Three phases, 13 subagents: 18.2M weighted tokens, $55.60, 234 minutes of phases. The effort (`xhigh`) fitted: the story settles readings where a mistake passes unseen, and no phase was redone. Savings are estimates.

## Problem

Token findings:

1. **Leaves sent two or three long waits in one message, so the turn outlived the 5-minute prompt cache** (high confidence). The calls of one message run one after another, each up to its 175 s. The next call then wrote the whole context again. All in phase 1:

   | Leaf | Calls in one message | Turn | Next call |
   |------|----------------------|------|-----------|
   | C4 | 53, 54: `claims`, `claims -- --solver` | 6.3 min | 55: 257k |
   | C5 | 31, 32: waits for the recall's files | 6.0 min | 33: 199k |
   | C5 | 33 to 35: the same wait three times | 9.0 min | 36: 198k |
   | C6 | 34, 35: the same wait twice | 6.2 min | 36: 240k |
   | C8 | 45, 46: type check with test records, `verify -- --changed` | 6.3 min | 47: 303k |

   That is 1.20M weighted, where about 110k would do: about 1.09M avoidable. `worker.md` says to send a long check alone, and the `long-turn` nudge comes only after the turn.
2. **Two leaves were too large for one context** (high confidence on the cause, low on the saving). In phase 1, C2 had four unrelated faults of the reader and finished one, at 278k of context. C4 had three items with several parts each and finished about half.
   - The second C4 leaf (phase 2) spent about 225k on calls 1 to 20, mostly reading in again. C2's last item became most of phase 3, which also cost a start (about 110k) and a rebase (180k).
   - About 400k weighted and 20 critical-path minutes avoidable.
   - C2's size was never known: `outline --cluster` (call 18) stopped at `src/interpret/links.ts`, which does not exist, and the owner did not size C2 again.
3. **Phase 3's first Read under the run worktree added a second `AGENTS.md`** (high confidence): about 10k tokens at call 9, about 65k weighted with the carry. Phases 1 and 2 got none.

Time findings:

4. **Both owners with leaves kept a cluster that then waited for the last leaf** (high confidence on the cause, medium on the saving). In a driver worktree the owner goes on only once the slowest leaf of its message has reported.
   - Phase 1 wrote *Meanwhile I'll do C1 myself* (call 27). C1 began 83 minutes later (calls 40 to 63, about 8 minutes). Eight leaves filled the cap, but C1 could have joined C3, which took 28 minutes of the 82.
   - Phase 2 kept C2 beside C4 and C10, and waited 30 minutes. C2 then took about 10 (calls 53 to 71, its scoped check included).
   - About 18 critical-path minutes. `phase-owner.md` and `conducting.md#quiet-verification` already say to start such a cluster as a leaf.
   - The wait also outlived the owner's 1-hour cache: phase 1's call 35 cost 349k, about 320k of it avoidable, though only if the owner makes a call sooner.
5. **A change of the reader made the stored pack hashes stale, and only the full `verify` saw it** (high confidence on the cause, medium on the saving). C2 gave a told-to instruction its subject, which changed two hashes. `src/knowledge/stored-hashes.test.ts` reaches the reader through other modules, so the scoped check left it out, and phase 1's `verify` failed on it alone.
   - Calls 76 to 81 cost about 200k and 6.7 minutes. The phase then had no green full run, and the whole suite ran again before phase 2 (4 minutes).
   - About 150k weighted and 6.7 to 11 critical-path minutes, where one 5-second test in the leaf would do.

Not findings:

- **Phase 3's failed full `verify`.** Its report says that two lints of a few seconds would have shown both failures. `lint fallbacks` would have; `lint form literals` failed on a file that exists only while the site builds, so a round of fixes was needed either way.
- **C9's 82 minutes,** the longest leaf: one hard fault in the plan search.
- **C5's wait for the recall runs:** C9 ran longer.
- **Procedure text in the owners' context:** the hook's sections came to 9k to 10k tokens a phase, about 123k weighted over three. How much of it did not bear on the work was not measured.
- **The approach:** no root-cause idea was written, and the story ran near its size.

## Sketch

1. **For finding 1:** the *Chained checks* rule of `runner/src/hooks/guard-long-output.mjs` also refuses a leaf's long check or wait when an earlier call of the same message is one, and says to send it in the next message. `latestTurn` in `runner/src/hooks/count-calls.mjs` reads a message's calls. Beyond what the ledger's entry proposes, it must count a wait loop (`until … sleep`): three of the five turns were waits alone. First check that the transcript holds the whole message when the hook runs.
   - **Confidence:** medium-high
   - **Tier:** `opportunity: leaf-checks-outlast-prompt-cache, about 1.09M weighted tokens per run`
2. **For finding 2:** a sizing rule for leaves in `runner/docs/planning.md`: count the separate faults or items as well as the tokens, and give a leaf at most about two unrelated faults of the reader or the solver.
   - **Confidence:** medium-low
   - **Tier:** `opportunity: leaf-sized-past-its-context, about 400k weighted tokens and 20 critical-path minutes per run`
3. **For finding 3:** as the ledger's entry says.
   - **Confidence:** low on which fix works
   - **Tier:** `opportunity: worktree-agents-md-reloaded, about 65k weighted tokens per run`
4. **For finding 4, the kept cluster:** a warning in `runner/src/hooks/procedure-at-edit.mjs` on a command that runs `unit-worktree -- add`, once per context: *when your prompt names a driver worktree, your Agent calls return only when the slowest leaf has reported, and you do nothing meanwhile: give each cluster you meant to keep to a leaf of its own, or, at the leaf cap, to the leaf with the least work, unless it waits on a leaf's result.* It comes just before the owner writes the prompts.
   - **Confidence:** medium-high
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /unit-worktree -- add /`
5. **For finding 4, the blocked wait itself:** try one phase whose driver-worktree owner starts its leaves with `run_in_background`, works on its own cluster, and waits in foreground Bash calls until the reports are in, never ending its turn. If that works, change the *Driver worktree* rule in `runner/agents/phase-owner.md` and the matching paragraph of `conducting.md#quiet-verification`.
   - **Confidence:** medium-low: in phase 1 the reports came as messages beside the tool results, inside the turn, but this run started no leaf in the background
   - **Tier:** `needs-user: it reverses a rule of the driver session that rests on how the harness delivers reports, and needs a trial run`
6. **For finding 5, this test:** in the `pinned-lines` warning of `scripts/hooks/edit-advice.mjs`, which C2 was shown, add `src/knowledge/stored-hashes.test.ts` to the named tests, with one clause: when it says that the canonical form changed and the change meant that, raise `HASH_VERSION` and run `npm run pack-hashes -- --write`. The warning covers `src/interpret/read*.ts`; let it also cover `equal.ts` and `normalize.ts` there, which `src/knowledge/hash.ts` imports.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `edit src/interpret/read*.ts` or `bash /stored-hashes|pack-hashes/`
7. **For finding 5, the general cause:** as the ledger's entry says, a scoped check that also selects tests which reach the change through other modules.
   - **Confidence:** medium
   - **Tier:** `opportunity: scoped-verify-misses-indirect-tests, about 150k weighted tokens and 6.7 critical-path minutes per run`

## Open questions

- **Finding 1: refuse or warn?** A warning before the second call arrives once both calls are sent, so it can't shorten the turn. **Recommendation:** refuse (medium-high confidence).
- **Finding 4: is the warning enough?** It saves the kept cluster's minutes, not the owner's cache or the wait for the slowest leaf. **Recommendation:** apply sketch 4 now, and try sketch 5 if the user agrees (medium confidence).

## Ledger watch

OPT-025: not exercised, the leaves' failed scoped checks failed on stamps that a reader had to confirm, not on a `no verdict` sentence
OPT-046: not exercised, the leaves' new keys were their own rows, and none set edits aside or reran to learn whose they were
OPT-051: helped, 1 `deny-stdin-read` fire (P2 call 57, an unquoted `$F` beside a heredoc), right by its rule; 28 `diagnose-background` fires, after which no agent killed anything
OPT-060: not exercised, no refill: P1 only read the list's head before adding items
OPT-065: helped, 2 owner fires (P1 near call 47, P3 near call 56), and neither owner made a chain of three single lookups after it
OPT-071: helped, the same 2 fires, no later chain and so no second fire
OPT-080: no effect, C5 started its first recall run in the background and polled in calls of at most 170 s, but sent up to three polls in one message, and two whole-context rewrites followed (397k, finding 1)
OPT-085: not exercised, the owners' leaves ran in the foreground, and never more than the cap of 8
OPT-094: no effect, 2 `guard-long-read` fires in C8: after the first (a page) it read the whole page with `limit: 335`; after the second (a saved output) it went on with greps
OPT-097: not exercised, 8 leaves under a cap of 8, all in one wave
OPT-098: not exercised, no leaf rewrote tests; C2 and C4 stopped on code and claims (finding 2)
OPT-123: not exercised, no owner past 150k made 10 one-search turns in a row (P1 made about 7, calls 43 to 49)
OPT-131: not exercised, C2's `engine-diff` copied the parent checkout's record and computed no base
OPT-152: not exercised, the pack has no *Machine stops* section
OPT-154: no effect, nobody ran `--lints`; P3 added code and went straight to the full `verify`, which failed on two lint jobs, one of which `--lints` would have shown
OPT-161: not exercised, no recording step named a test that a full `verify` then failed on
OPT-195: not exercised, no owner sorted a long list of examples by hand
OPT-207: no effect, the warning reached all three owners, and P2 still put `| tail …;` between checks after it (calls 43 and 44)
OPT-218: not exercised, the owners piped `--summaries` of one or two pages into `grep` or `head`, and printed none whole
OPT-224: no effect, C2's one `engine-diff` moved at 175 s and was waited for in calls of at most 170 s with no rewrite, but 4 `long-turn` fires and 5 rewrites (1.20M) followed messages of several waits (finding 1)
OPT-237: not exercised, nobody ran `full-check`; the match is a search of its files
OPT-245: not exercised, the owners recorded their changed tests themselves
OPT-254: not exercised, no `verify` failed on a cite
OPT-259: not exercised, no owner recorded every test
OPT-261: not exercised, P3 ran `engine-diff` beside the solver's claims and the sweep, and took nothing back
OPT-266: not exercised, one search for one section of a meta page (P1 call 66)
OPT-267: helped, 4 fires (P1, P2, C4, C10); P1 then printed sections with `outline -- --prose` (calls 37, 40, 52, 71), and none searched a grammar page by `id="…"` again
OPT-273: not exercised, P3's scratch probes ran for a set time, with no size that grows
OPT-276: not exercised, no agent stopped a call that had moved to the background
OPT-277: not exercised, nobody edited `src/closed-roots.ts`; the match is a search
OPT-282: not exercised, nobody looked for sentences with no claim
OPT-283: helped, 3 stampings (P1 call 71, P2 calls 47 and 50), each by `--confirm-claims --brief DIR` with no ids gathered
OPT-285: not exercised, no owner sized a cluster that makes a shared function refuse more
OPT-288: helped, the 10 leaves printed the shared brief with `cat`, and no leaf's transcript holds a worktree's `AGENTS.md`
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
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
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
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
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
OPT-289: not exercised, probe matched nothing
