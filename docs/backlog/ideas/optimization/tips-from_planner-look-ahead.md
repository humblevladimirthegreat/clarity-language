# Tips from planner-look-ahead

**Status:** IDEA, 2026-12-27 (retro of `planner-look-ahead.md`).
**Related:** [the plan planner](../../../meta/plan-planner.md), [action descriptions](../../../meta/interpreter.md#action-descriptions)

Four phases, no subagents: 8.3M weighted tokens, $25.40, 116 minutes. The effort (`xhigh`) fitted: a fact wrongly left in the copy makes false plans, and P3 and P4 each found such faults only by judgment and by comparing with the world. The story ran 4 phases against a first estimate of 2 and a map forecast of 3, but it was not case after case of one recipe: each phase built another part. Savings are estimates.

## Problem

Token findings:

1. **Each phase owner read code whole or in long slices while mapping** (high confidence on the cause, medium-low on the saving). The reads below carried about 730k weighted tokens, where outlines and the named declarations would have cost about 320k: about 410k avoidable.
   - P1, calls 11 to 15, 19 to 24, 26, 29, 32, 33, 37 and 38 (296k of carry): `verbs.ts`, `foresee.ts`, five more game files, the knowledge store page and the solver's hinge code. P1 edited only `src/interpret/actions.ts`, `src/generic-ui/manifest.ts`, their tests and a page. It stood at 246k of context when it sized its first cluster (call 42), cut that cluster down (call 49) and handed off.
   - P2, calls 15 to 20 (134k): `foresee.ts`, `values.ts`, `narrow.ts` and `query.ts`, which it did not edit, among them.
   - P3, calls 10, 12, 14, 15 and 27 (214k): the generated `tools.gloss` (7k tokens), outlines of five files at once, and `foresee.ts`, `values.ts` and `verbs.ts` again.
   - P4, calls 11, 13, 22 and 27 (87k): `host.ts` in long slices.
   - `foresee.ts` was read whole in all four phases, and only P4 edited it.
2. **Scratch scripts measured or asked on a wrong setup, and the setup was fixed one run at a time** (high confidence on the cause, medium on the saving). 254k weighted tokens where about 105k would do: about 150k avoidable.
   - P1, calls 39 to 41 (107k): `lit.ts` put 11 facts in a log, but the log held one reading, so every answer was *unknown*. Call 39 printed the answers with no sign of that, and calls 40 and 41 looked for it.
   - P4, calls 60 to 63 (147k): `measure.ts` first had wrong tags, then timed six acts of which one could not be done (*find* needs the player to know of the book).
3. **P4 did not know that rules work in the order of their label's group** (high confidence). Calls 32 to 34, 104k weighted tokens, about 75k avoidable.
   - It moved the new line `place.rule-at-room` after the `gone` rules, and nothing changed. A trace showed why: `readActions` gathers the entries of one name into one record, placed where that name first comes up, so a `place` rule runs with the first `place` rules wherever its line stands. `lying.rule-at-room` passed at once.
   - `docs/meta/plan-planner.md#trial-copy` says only *in the rules' order*, and the head of `actions-wizard.txt` says nothing of it.
4. **P2 looked for one section of a page in four calls** (high confidence on the cause, medium on the saving). Calls 48 to 50 cost 98k weighted tokens, about 68k avoidable.
   - It searched `docs/meta/interpreter.md` for `id="action-descriptions"`, since other pages link to `interpreter.md#action-descriptions`. The section has no `<a id>` line: the link goes by its heading. Two more searches missed it before a search for the heading's words.

Time finding:

5. **A stress run hung until its 500 s limit** (high confidence). About 7 critical-path minutes, with nothing beside it.
   - P3 call 60 ran 600 drawn sequences as `timeout 500 npx tsx --test src/game/trial-copy.test.ts`. The draw fell into a cycle at seed 298, inside a loop with no wait, and the run stood still until the limit. The fixed run (call 62) took 47 s, so a limit of 100 to 150 s would have shown the hang.
   - The `npm-test-file` warning gives limits for `npm test` on named files, and says nothing of a run made longer by hand.

Not findings: the full `verify` at each phase's end; P3's 332k of context at its commit, since C4 was half built when the hook warned; and P4's first two rounds on the rules for *at*, which found real gaps.

## Sketch

1. **For finding 1:** no new fix. The open opportunity's read hook would cover it: it answers a long Bash read of a code file before the first edit with the file's outline. Generated `data/packs/*/*.gloss` files belong in it too.
   - **Confidence:** medium
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 410k weighted tokens`
2. **For finding 2:** in `.claude/agents/phase-owner.md`, the bullet that has *Run a one-off script on a few cases until they come out right*: add that the script checks its own setup first and stops with the reason (each fact was read, each step's needs hold), before it times or asks anything.
   - **Confidence:** medium on the cause, low on how much of the 150k it saves
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/\S*(?:measure|lit|bench|time)\S*\.(?:ts|mjs)/`
3. **For finding 3:** a path warning in `scripts/hooks/procedure-at-edit.mjs`, with its test, for `src/interpret/fixtures/actions-*.txt`: rules work in the order in which their label's first part (`place`, `gone`) first comes up in the file, so to run a rule later, give it a name of its own; moving the line does nothing.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `edit src/interpret/fixtures/actions-*.txt` or `phase-owner: bash /fixtures\/actions-\w+\.txt/`
4. **For finding 4:** a flag on `scripts/outline.ts`, `--section PAGE#ID`, that prints one section of any page by its `<a id>` or its heading's own anchor.
   - **Confidence:** medium-low, on one run
   - **Tier:** `deferred: a later retro finds another agent that searched a page two or more times for a section it had the link to`
   - **Probe:** `phase-owner: bash /grep[^;&|]*id="[\w-]+"[^;&|]*docs\/meta/`
5. **For finding 5:** in the `npm-test-file` warning of `scripts/hooks/procedure-at-edit.mjs`, a clause: a stress run (more seeds or longer sequences than the test keeps) gets a `timeout` of about three times what the last run's pace predicts, and prints each seed as it starts.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /timeout [3-9]\d\d [^;&|]*tsx --test/`

## Open questions

- **Where should the order of the rules be said (sketch 3)?** (a) In a path warning. (b) In the head comment of `actions-wizard.txt` and in `plan-planner.md#trial-copy`. **Recommendation:** (a) now, since it can be applied unattended and comes at the edit; (b) with the next story that edits those files (medium confidence).

## Sizes

- `planner-search`: 2 to 4. It has 14 Done items, a new command, and a plain walk over at least 30 goals to agree with, on the same game, generic UI and solver code that cost each phase here 75k to 110k tokens to read.
- `planner-methods`: 2 to 3. The same code and the same proof by played worlds, but it extends the search and writes no new copy, so under the ratio's 4.
- `planner-unknowns`: 2 to 3. Each plan runs in two worlds, on a search that is there by then.
- `planner-standing`: 2 to 3. Its first phase settles wording, and the rest extends the planner.
- `planner-files`: 1 to 2. Descriptions that say what each act ends for a second application, and plans over sets of unknown size.
- Stories outside the epic: left alone. None of their part lines names a planner, a trial copy or descriptions held to a world.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires over about 95 heredoc calls; the one that ran to its limit (P3 call 60, 500 s) hung on a loop in the test, not on stdin
OPT-060: not exercised, no follow-ups refill; an owner read `follow-ups.md` only to add an item
OPT-098: not exercised, no leaves in any phase; the reports' *context threshold* lines are about the owners' own clusters
OPT-101: not exercised, no parked handoff; the matched call wrote P1's ordinary handoff
OPT-152: not exercised, no *Machine stops* section, and the one lock wait was 1.1 min
OPT-154: no effect, P3 (call 69, 32 s) and P4 (call 53, 55 s) ran `--changed --lints`, which passed first time and caught nothing; P1 and P2 went straight to the scoped check (182 s and 104 s), which passed; no scoped check failed on lint
OPT-161: not exercised, trigger not met: all four phases recorded tests, and all four full verifies passed
OPT-190: not exercised, trigger not met: no solver timing ran over 2 minutes after a smaller size had shown it slow; the 500 s run hung on a loop in the test's draw
OPT-195: not exercised, trigger not met: no owner printed a list of over 100 examples to sort by hand
OPT-196: not exercised, trigger not met: P4 sent its full `verify` (call 66) in the same message as the commit (call 65), and the commit passed
OPT-218: not exercised, trigger not met: P4 call 23 printed the summaries of two pages, one through `grep` and one through `head`
OPT-228: promote, P4 sized C5 at about 120k (call 5) with about 247k of room, and the context grew by 256k, past the threshold at C5's commit (302k); the list left out the new `first-copy.ts` and its test, but mostly existing files (90k tokens read against 37k listed), so the message that a list with no test and no new file is short matters more than `new:PATH`
OPT-240: not exercised, trigger not met: P3 profiled its own test (calls 36 to 39), and no change was judged by a build
OPT-245: not exercised, each owner recorded its changed tests before its check, no warning printed, and the runner's gate refused no phase
OPT-246: no effect, P3's handoff gave the declarations of `trial-copy.ts` and `sayings.ts`, and P4 still read both with `look-ahead.ts` and `test-copy.ts` whole (calls 9 and 10, 84k of carry), though it then edited three of them; *File closure*: 30 calls, 51k tokens over 17 files
OPT-247: not exercised, trigger not met: P4 wrote two probes for one fault (calls 45 and 46)
OPT-256: no effect, 4 fires, one a phase, each on a branch whose only files under `src/interpret/` were `actions.ts` and a text fixture, which no solver code reads; no owner ran a truth check for it, and P4 checked the diff to rule it out (call 67)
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
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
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
OPT-123: not exercised, probe matched nothing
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
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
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
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
