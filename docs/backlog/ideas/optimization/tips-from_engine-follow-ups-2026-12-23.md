# Tips from engine-follow-ups-2026-12-23

**Status:** IDEA, 2026-12-23 (retro of `engine-follow-ups-2026-12-23.md`).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), `scripts/realize.ts`, `.claude/agents/phase-owner.md`, `scripts/lib/changed-scope.ts`

One phase, one phase owner (`93bac08c`), no subagents: 1.88M weighted, $5.49, 39 min. No time finding reached 5 minutes. The longest waits were for the owner's own runs, plus 2.4 min behind `store-taxonomy`'s baseline.

## Problem

1. **Two tests that pin parsed or written lines failed late, because the scoped verify does not select them: about 150k weighted tokens and 1.5 critical-path minutes.**
   - C1 changed how `src/parse/sentence-build.ts` groups a denied or listed adjective. Its `verify -- --changed` passed (call 21, 26 test files) and C1 was committed with `src/game/pack.test.ts` failing: the wizard pack stores glosses in the old bracket. C2's scoped verify showed it (call 44), and the owner traced it to C1 at about 260k of context (calls 47 to 50).
   - C2 changed the order in which the realizer writes a restrictor and a degree word. Its scoped verify ran 109 test files, but not `src/round-trip/round-trip.test.ts`, which pins that order. `round-trip -- --check` passed too, since the text still trips. The full `verify` failed on it (call 62), and the owner found, fixed and checked it at about 285k of context (calls 63 to 67, 165k weighted).
   - It should have cost one more command in each cluster's check: the two files take 3.4 s together (timed by this retro). With the two edits still to make, about 75k weighted in all.
2. **`realize -- view` has no short print and does not read stdin, so the owner wrote a wrapper script twice: about 65k weighted tokens.**
   - Call 28 gave it `-` with a file on stdin, as `parse` takes it. `view` read `-` as the text, so the run showed nothing.
   - Call 29 wrote `tmp/scratch/view.sh` to pass a file's lines as arguments and drop the JSON. Its filter missed the `view N: {…}` lines, and each gap's detail prints twice, so the result was 7k tokens (51k of carry).
   - Call 31 wrote the script again to keep only the gloss and the trip, and later calls used that form (32, 34, 43, 68).
   - It should have cost one call of about 1k tokens.
3. **The own-phase print was read twice in one turn: about 51k weighted tokens.**
   - `conducting own-phase` prints 32,830 characters, over the 30,000 Bash shows, so it was saved. The owner sliced the saved file with `tail -c | head -c` (call 3, 8k tokens) and Read it whole beside that (call 4, 9k).
   - The agent file already says to Read it once and slice nothing (OPT-116, `kept`), so the rule was there and not followed. Every owner also pays one more turn to read the saved file, even when it follows the rule.
   - It should have cost no saved file and no second turn.

## Sketch

1. **Name the two pinned tests at a parser, reader or realizer edit** (confidence: high). Add a warning `pinned-lines` to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, with its test. It applies to `src/parse/`, `src/realize/` and `src/interpret/read*.ts`, leaving out test files and `*.generated.ts`. Text, roughly:

   > pinned-lines: a change to how a line is grouped or in what order it is written can fail two tests `verify -- --changed` may not select: before the cluster's commit, run `npm test -- src/round-trip/round-trip.test.ts src/game/pack.test.ts` (a few seconds). When the wizard pack's glosses are stale, `npm run wizard-pack -- --write` rewrites them.

   - **Tier:** `unattended`
   - **Probe:** `edit src/parse/**` or `edit src/realize/**` or `edit src/interpret/read*.ts` or `bash /npm test -- .*src\/round-trip\/round-trip\.test\.ts/`
2. **Have the scoped check select indirect tests** (confidence: low). The open opportunity's cause again, in the parser and the realizer. The fix is in `scripts/verify.ts` and `scripts/lib/changed-scope.ts`; see the open question.
   - **Tier:** `opportunity: scoped-verify-misses-indirect-tests, about 150k weighted tokens and 1.5 critical-path minutes`
3. **Give `realize -- view` a `--short` flag and `-` for stdin** (confidence: high). In `scripts/realize.ts`:
   - `--short` prints for each text its `==` line, its parsed gloss, and its trip's verdict and key with the detail clipped to about 200 characters. It leaves out the meaning views and the realized lines.
   - `-` as the only text reads one text per line from stdin, as `parse` does.
   - The default print stays as it is.
   - Name both in one clause of `docs/meta/round-trip.md#probes`.
   - **Tier:** `unattended`
   - **Probe:** `bash /realize -- view/`
4. **Print the own-phase sections in two parallel calls** (confidence: medium). In the *At the start* line of `.claude/agents/phase-owner.md`, replace the sentence about the saved print (from *Its print is longer than Bash shows* to *slice nothing*) with: run it as two calls in one message, one ending in `| sed -n '1,90p'` and one in `| sed -n '91,$p'`, since the whole print is longer than Bash shows. The halves are about 18k and 15k characters today, and with `resume` the print is 34k. This refines OPT-116 and also saves the turn that reads the saved file.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /conducting own-phase/`

## Open questions

1. **How wide should the scoped check's indirect selection be?** (a) Every test that reaches a changed file through other modules, which for a parser file may be most of the suite. (b) A short list of tests that pin what the engine writes, selected on any change under `src/parse/`, `src/realize/` or `src/interpret/`. **Recommendation:** (b), starting with the two files above (confidence: medium). They cost seconds, and sketch 1 covers them until then.

## Ledger watch

OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire; about 20 heredoc calls, none hung or ran to its timeout
OPT-060: not exercised, not a refill; the owner only read two items and appended two to `follow-ups.md`
OPT-065: helped, 1 `lookup-chain` fire (15:45:49, after the lookup turns of calls 62 to 64, about 97k); calls 65 and 66 each held several searches in one command, and call 67 made the fix
OPT-071: helped, 1 `lookup-chain` fire, then no chain of three or more one-lookup turns
OPT-123: not exercised, past 150k context the owner made no run of 10 one-search lookup turns (the longest was 3)
OPT-127: helped, `verify -- --changed` ran before the commits of C1, C2 to C4 and C5 (calls 21, 44, 56) and of the late fix (call 67); the one `--since main` (call 68) came after the full `verify`
OPT-147: helped, the warning came at 15:12:05, before the first probe (call 26); the later probes reran the same batch after edits, none because of a name
OPT-148: not exercised, call 17 carried `timeout 300` and `--test-timeout=20000`, and no test run hung
OPT-149: helped, a scoped verify came before the `engine-diff` of C1 (call 21, then 22) and of C5 (call 56, then 59); the full `verify` then failed on a pinned test and forced no repeat of the `engine-diff`
OPT-152: not exercised, no *Machine stops* section; the waits match runs in `heavy-runs.jsonl` and `shared-holds.jsonl` (the owner's own baseline 2.7 min and full `verify` 4.3 min, `store-taxonomy` 2.4 min)
OPT-154: not exercised, no cluster added a file or edited a page, and no scoped check failed on a lint job
OPT-155: helped, the owner typechecked its scripted edits (calls 13, 17, 29, 32, 37 to 39, 41, 53), and none of its four scoped verifies ended on a `tsc` error
OPT-161: not exercised, trigger not met: the full `verify` failed on `round-trip.test.ts`, which no recording step had run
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
