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

2. **The planner wrote blank lines inside seven unit paragraphs, and repaired them at 145k of context.** About 85k weighted tokens and 1.5 minutes of planning; it should have cost nothing.
   - `planning.md` says each unit is a paragraph that ends at its **May edit:** line. It does not say that a blank line ends the paragraph. The planner's first `plan-check` (call 28) answered `no May edit line` for F1, M1, E1, C1, R3, E2 and N1.
   - The planner wrote a scratch script that joined the paragraphs (calls 29 and 30, 22k). The script flattened nested bullets and two continuation lines, which took three more calls to restore (calls 35 to 37, 58k). Each call re-sent 145k to 151k of context.

Time findings: none of its own. Finding 1 is the only cause that passed 5 critical-path minutes. F1 needed a continuation (8.1 and 7.9 minutes, against M1's 4.5), but its second item reads the types its first item writes, so the two could not have run side by side, and the conductor started the continuation 17 seconds after the handback. The scratch scripts that 8 workers wrote for themselves (`*-probe.ts`, `*-cross.ts`, `*-render.ts`) cost about 30k to 50k in all, under the threshold.

## Sketch

1. **Say that a blank line ends a unit.** In [planning.md](../../../meta/procedures/planning.md), in the bullet *each unit is a paragraph under `### Units`*, add: no blank line inside a unit, since a blank line ends the paragraph and the plan check then reports `no May edit line`; a nested bullet under an item keeps its indent. One sentence. Confidence: **high**.
   **Tier:** needs-user: wording in `planning.md` about what a plan holds is not one of the unattended kinds

## Open questions

1. **Where does the blank-line rule go (finding 2)?** In `planning.md`, as sketched, so the planner writes the units right the first time. Or in the plan check's message (`scripts/lib/plan-check.ts`, which takes `no May edit line` from `scripts/brief.ts` line 92), so the planner still fails once and reads the cause in the issue. `scripts/run-queue.test.ts` matches that message. **Recommendation:** `planning.md`, since it removes the failed check and the repair, and touches no code. Confidence: **high**.
2. **Is finding 1 worth a rule now?** Add the sentence to `planning.md` now, or keep it as an opportunity until a second run shows a plan whose findings hold an outlier that a planned check refuses. **Recommendation:** keep it as an opportunity. Confidence: **medium**.
