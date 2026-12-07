# Tips from the word-rejection-ids run

**Status:** IDEA, 2026-12-06. Written by the retro after `npm run run-queue` ran `word-rejection-ids.md`: one planner, phases P1 to P3 (2026-12-06 12:46 to 13:55 UTC), a stop on the epic's Open decision 1, then the rest of P3 (2026-12-07 03:16 to 03:22 UTC).
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [planning.md](../../../meta/procedures/planning.md), [conducting.md](../../../meta/procedures/conducting.md), [plan-check.ts](../../../../scripts/lib/plan-check.ts)

## Problem

The run cost about 9.3M weighted tokens over 75 minutes of work. Planning cost 1.7M (the planner 0.9M, its 7 research units 0.8M) and took 10.8 minutes, with no revision and no trim. P1 cost 1.7M in 24.1 minutes, P2 1.0M in 10.3 minutes, P3 4.5M in 23.7 minutes (8 units), and the rest of P3 0.5M in 5.6 minutes. The 13.3 hours between P3 and its rest were the wait for the user's decision on `numeric.stem`, which the plan had named as a possible stop; it is not a finding.

Token findings, most costly first:

1. **A row that the plan's own findings showed would fail a planned check was left for the P3 conductor to find.** About 690k weighted tokens and 8.4 critical-path minutes; it should have cost about 150k to 200k and no minutes of its own.
   - The plan's *Findings* said that 1 of the 104 plain rejects is a lexicon miss: `vanalul`, of `reserved.hookCompound.threeLetterRoot`. A lexicon miss parses as a word. C1's corpus test, in the same plan, refuses any shape that matches a page word that parses. So this row's shape had to clash with the test, and the plan gave no unit the field that resolves it. It raised the like case of `wan` as Open decision 2, and not this one.
   - In P3, R2 found the clash (22 page words matched) and left the row under **Fields**. The conductor worked out a `wordShapeMiss` field at 104k to 113k of context (P3 conductor calls 46 to 49, 64k), wrote a brief and started an eighth unit after the merge (calls 53 and 54, 54k; X1, 42 calls, 382k, 13:45 to 13:50), then finished X1's check edits itself at 125k to 139k of context (calls 57 to 66, 193k).
   - On time: E2, the slowest unit, ended at 13:44:08, and the conductor reached the phase checks at 13:52:35. Without X1 the checks would have started about 1 minute after the merge.
   - Planned in, the field is one more line of F1's types, one option on E1's lookup and one row of R2, inside units that already had those files open.

2. **The step listing that `conductor.md` prescribes prints every step whole.** About 100k weighted tokens over the 4 conductors; it should have cost about 5k.
   - `conductor.md` line 10 tells the conductor to find the lines of steps 1, 5, 9, 11, 12, 14 and 16 with `grep -n '^[0-9]*\. \*\*' docs/meta/procedures/conducting.md`. Each step is one long line, so the command prints 15,054 characters (about 4.2k tokens): the whole first paragraph of all 16 steps, of which 5,174 characters are the nine steps the same sentence says to skip.
   - Every conductor ran it in its first call (P1, P2, P3 and the rest of P3) and carried the result to its end: 26k, 23k, 41k and 25k of carry for that call. Three of the four then read the wanted steps again by range (P3 calls 2 and 3, P1 call 2, the rest's call 2); P2 skipped step 1 only.
   - `grep -no '^[0-9]*\. \*\*[^*]*\*\*'` prints the same line numbers with each step's bold title, in 675 characters.

3. **The planner wrote blank lines inside seven unit paragraphs, and repaired them at 145k of context.** About 85k weighted tokens and 1.5 minutes of planning; it should have cost nothing.
   - `planning.md` says each unit is a paragraph that ends at its **May edit:** line. It does not say that a blank line ends the paragraph. The planner's first `plan-check` (call 28) answered `no May edit line` for F1, M1, E1, C1, R3, E2 and N1.
   - The planner wrote a scratch script that joined the paragraphs (calls 29 and 30, 22k). The script flattened nested bullets and two continuation lines, which took three more calls to restore (calls 35 to 37, 58k). Each call re-sent 145k to 151k of context.

Time findings: none of its own. Finding 1 is the only cause that passed 5 critical-path minutes. F1 needed a continuation (8.1 and 7.9 minutes, against M1's 4.5), but its second item reads the types its first item writes, so the two could not have run side by side, and the conductor started the continuation 17 seconds after the handback. The scratch scripts that 8 workers wrote for themselves (`*-probe.ts`, `*-cross.ts`, `*-render.ts`) cost about 30k to 50k in all, under the threshold.

## Sketch

1. **A plan says which unit handles each outlier its findings count.** In [planning.md](../../../meta/procedures/planning.md), where it describes *Findings*: when a finding counts an item that fails differently from the rest (1 of 104), the plan names the unit that handles it, and the planner holds it against each check the plan adds. An item that a planned check must refuse gets a field in a unit or an open decision. Confidence: **low**. It is one case, seen with hindsight, and a general rule may cost every planner more than it saves.
   **Tier:** opportunity: plan-outlier-fails-planned-check, about 500k weighted tokens and 7 critical-path minutes

2. **List the steps by title.** In [conductor.md](../../../../.claude/agents/conductor.md) line 10, replace the command in the parentheses with `grep -no '^[0-9]*\. \*\*[^*]*\*\*' docs/meta/procedures/conducting.md`, and say that it gives each step's line and title. One line of one file. The conductor then reads only the seven steps it is told to read, as OPT-009 meant. Confidence: **high**: the command was run on the present page and prints the 16 lines.
   **Tier:** unattended

3. **Say that a blank line ends a unit.** In [planning.md](../../../meta/procedures/planning.md), in the bullet *each unit is a paragraph under `### Units`*, add: no blank line inside a unit, since a blank line ends the paragraph and the plan check then reports `no May edit line`; a nested bullet under an item keeps its indent. One sentence. Confidence: **high**.
   **Tier:** needs-user: wording in `planning.md` about what a plan holds is not one of the unattended kinds

## Open questions

1. **Where does the blank-line rule go (finding 3)?** In `planning.md`, as sketched, so the planner writes the units right the first time. Or in the plan check's message (`scripts/lib/plan-check.ts`, which takes `no May edit line` from `scripts/brief.ts` line 92), so the planner still fails once and reads the cause in the issue. `scripts/run-queue.test.ts` matches that message. **Recommendation:** `planning.md`, since it removes the failed check and the repair, and touches no code. Confidence: **high**.
2. **Is finding 1 worth a rule now?** Add the sentence to `planning.md` now, or keep it as an opportunity until a second run shows a plan whose findings hold an outlier that a planned check refuses. **Recommendation:** keep it as an opportunity. Confidence: **medium**.

## Ledger watch

- OPT-003: not exercised, no rows unit spent its cap reading engine code: R1 to R5 shaped all their rows in 29 to 59 calls (R4 first edited at call 12, R3 at call 25), and the P3 notes carried the conductor's probe output
- OPT-011: not exercised, no Bash call ran to its timeout (the longest was a full verify, 2.4 minutes), and the 4 conductors exited within about 1 s of their last call
- OPT-014: helped, the 3 conductors with code units each ran `deps -- --importers` on their units' files in one call (P1 on 4 files, P2 on 6, P3 on 6) before briefing, at 11k to 14k each; none ran `grep -rl`; no unit of the 13 stopped or wrote a patch for a caller in another unit's file
