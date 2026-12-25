# Tips from claims-match-sentences

**Status:** IDEA, 2026-12-25 (retro of `claims-match-sentences.md`).
**Related:** [grammar-tables.md](../../../meta/grammar-tables.md#claims-stamps), [conducting.md](../../../meta/procedures/conducting.md#quiet-verification)

Four phases, 15 `researcher` subagents: 11.4M weighted tokens, $37.31, 188 min of phases. The effort (`xhigh`) fitted: a claim narrower than its sentence passes every check, and the readers found five false sentences that way. "Avoidable" below is an estimate; the costs beside it are measured.

## Problem

Tokens:

1. **Readers of word groups searched the grammar for what each group means** (P3 agents *Compare word groups, first half* 404k, *second half* 537k, *Compare changed word groups* 434k; P4 *Compare 7 word groups* 514k): 1.89M weighted tokens, **about 1.1M avoidable** (medium confidence).
   - The seven agents that compared sentences alone from a prepared file cost 112k to 152k each, in 3 or 4 API calls. The four group readers made 12 or 13 API calls and peaked at 152k to 211k of context.
   - Their input gave each group's slot and a few sample words, not all its words, and no definition of its phrases. The P3 brief sent the reader to the page summaries, and one printed about 25 (`a0de58e9`, calls 4 to 13 and 26). The P4 reader grepped the pages for each phrase and spelled candidate words for the parser (`aec66b0e`, calls 4 to 36), and said its answers were inferred, since the file "does not give the full word lists".
   - With every word of a closed group and the defining summaries in the file, about 200k each would do.
2. **Four small reader rounds followed the planned one in P4** (calls 40, 55, 60 and 64: 235k, 136k, 267k and 31k): 669k, plus about 350k of owner turns at 235k to 265k of context (calls 55 to 66). **About 500k and 6 critical-path minutes avoidable** (medium confidence).
   - The same two groups, `closedRoot` and `fixedStance`, kept coming back. The owner listed what a group leaves out only after a reader asked (calls 52, 62 and 66).
   - The round for 2 sentences and 2 groups cost 267k: its brief did not forbid `src/`, so the reader read the group table, the claims and other scratch files, and wrote its own probe (`a92bfc0c`, calls 5, 8, 15, 17 and 18). A reader of the claims' code is also no longer the fresh reader the rule asks for.
   - One second round, sent once every difference was settled by a probe, should have cost about 150k.
3. **Two phases read the same list of claims to judge it** (P1 calls 22 to 24, 103k of carry; P2 calls 13, 15 and 17, 88k of carry): **about 90k avoidable** (medium confidence). P1 read all 332 claims to find the word groups. P2 read them again beside the converter's report, which already named the sentences that needed a judgment.

Time:

4. **The cluster that made the claims' job faster came after the cluster that reran it most** (P3 calls 48 to 72): about 23 minutes of P3 went on commands that ran `npm run claims` or the solver's claims test, **about 10 minutes avoidable** (medium confidence; the owner's other checks in those commands are not split out).
   - `npm run claims` took 77 to 101 s with 0 to 8 claims to try. P1 had already waited 40 to 60 s for each of five test runs, yet its map put the timing cluster (C6) after C5.
   - C6 then cut the job from 101 s to 40 s with nothing kept, and to 25 to 30 s with every pass kept. Its work was needed in any case; only its place was wrong.
5. **A long check ran though a short one had just failed** (P1 call 57, P3 calls 72 and 73): **about 7.5 critical-path minutes and 45k avoidable** (high confidence on the cause).
   - P1 joined `npm test … | tail` to `npm run verify -- --changed` with `;`. The test failed in 60 s, and the scoped check then ran 231 s to report the same test.
   - P3 ran `grammar-rows -- --check --render --prose > LOG 2>&1; tail -8 LOG`, which drops the exit code, and the prose lines pushed the stale quote out of the tail. The full `verify` failed on that quote after 5.7 minutes; the fix then took a scoped check of 202 s.
   - `phase-owner.md` and the `grammar-row-edit` warning both say to join these with `&&` and no pipe. The text was there and was not followed, so the fix belongs at the call.

## Sketch

1. **For findings 1 and 2, now:** in `docs/meta/grammar-tables.md#claims-stamps`, extend *Who compares*: a group's reader also gets, in its input file, every word or root of a closed group, the roots of the same set that the group leaves out, and the agent summary of the section that defines each phrase; its brief forbids `src/`, other scratch files and a search of the pages. Before a second round, settle every difference with a probe of what the group picks and leaves out, then send all that changed in one round. (medium confidence)
   - **Tier:** unattended
   - **Probe:** `agent researcher`
2. **For findings 1 and 2, as a tool:** a mode of `scripts/grammar-rows.ts` (`--claims --brief DIR [PAGE#ID|group:ID…]`, in `scripts/lib/grammar-rows-claims.ts`) that writes the readers' input: numbered sentences with their readings, the groups as sketch 1 describes, and the key to the notation. P3 wrote this as a scratch script (`reader-input.ts`, calls 13 to 18) and P4 changed it four times. The four stories of `prose-claims.md` that write claims each ask for the same comparison, and scratch files don't outlive a worktree. (high confidence that it recurs, medium on the size)
   - **Tier:** needs-user: probably more than 80 lines, so outside the unattended size
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims/`
3. **For finding 3:** P1's list, once read, should hand on what it settled, so that P2 reads only the sentences the converter left open. (medium confidence)
   - **Tier:** opportunity: list-judged-twice-across-phases, about 90k weighted tokens
4. **For finding 4:** in *Choosing your work* of `.claude/agents/phase-owner.md`, add to the sentence on the order of clusters: a cluster that makes a check faster goes before the clusters that rerun that check. (medium confidence)
   - **Tier:** unattended
   - **Probe:** `report /takes? \d+ (?:to \d+ )?s\b/i`
5. **For finding 5:** a warning `check-then-verify` in `WARNINGS` of `scripts/hooks/procedure-at-edit.mjs`, beside `script-then-check`, with a test on both commands above. It matches a masked command where `npm test` or `grammar-rows -- … --check` is followed by `;` or a pipe and then more commands. Its text: join it to the next check with `&&`, redirect it rather than pipe it, and read the log when the next check does not start. (medium confidence)
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /npm test -- [^;&]*;[^&]*npm run (?:-s )?verify/` or `phase-owner: bash /grammar-rows -- [^;&|]*--check[^;&|]*(?:2>&1)?;/`

## Open questions

1. **Does sketch 1 or sketch 2 come first?** The sentence costs nothing and can reach the next claims story; the tool makes it hold without anyone remembering it. **Recommendation:** apply sketch 1 now, and build sketch 2 before `claims-beginner.md` starts, perhaps in `claims-not-follow.md`, which already changes `--claims` (medium confidence).
2. **May the owner settle a last small difference without another reader?** The rule sends every changed claim to a reader again, which is what made P4's last rounds. Dropping that for a one-word fix saves a round but weakens the check. **Recommendation:** keep the rule and batch the rounds as sketch 1 says (medium confidence).

## Ledger watch

OPT-051: harm, 1 `deny-stdin-read` fire (P2 call 52) on `grep … $f`, where `f=$(ls docs/grammar/*/in-clause-hooks.md)` had just named a page that exists, so it would not have blocked; one retry of the same probe (call 53, 40k for its API call)
OPT-098: not exercised, no leaf rewrote tests; the probe matched P3's report line on its own context threshold
OPT-108: not exercised, no leaf wrote engine code; the probe matched P2's report of test fixtures on the old fills
OPT-152: not exercised, no *Machine stops* section; P1's one long lock wait (354 s) matches the baseline of `solver-interpreter-follow-ups-2026-12-24-2` in `heavy-runs.jsonl`
OPT-153: not exercised, no owner wrote a foreign-word fence; the probe matched a P4 search for quoted sentences and a routine check command
OPT-154: no effect, P1's first scoped check (call 44) ran without `--lints` and failed only on a doc anchor, in the background; call 56 then ran `--lints` (48 s), which caught a second anchor fault, but the scoped check after it failed on a test anyway (231 s); P2 ran `--lints` alone (70 s, passed) with its tests by name, and its full `verify` passed
OPT-161: not exercised, trigger not met: P1's recording step named `claims-solved.test.ts` (call 56), and the check that then failed on it was a scoped one, not a full `verify`
OPT-188: not exercised, the `reading.mjs probe` calls asked what the solver answers, to write claims; no owner fixed a solver answer
OPT-190: not exercised, trigger not met: the timed code was the claims' word pool, not the solver
OPT-195: not exercised, trigger not met: P1 printed 332 claims to see which words their sentences name, which the engine can't judge, and P2's list came from a script that had asked the parser
OPT-196: not exercised, trigger not met: no commit sent beside a full `verify` failed
OPT-201: helped, P1 read for C3 while its scoped check ran (call 45, 253k) and finished C3 in the phase, and P2 drafted its handoff during its full `verify` (call 63); one exception, P1's draft of C4's converter at 277k (call 50, 51k), which P2 used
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-193: not exercised, probe matched nothing
OPT-194: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-202: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-204: not exercised, probe matched nothing
