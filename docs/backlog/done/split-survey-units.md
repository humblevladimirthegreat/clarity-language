---
{
  "status": "done",
  "epic": "optimization.md",
  "priority": 2,
  "after": [
    "brief-empty-wave-error"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Stop one survey unit from holding a whole phase: let a read-only survey whose subjects read different code run as one unit per subject, either because the plan splits it up front (part 1) or because the conductor briefs a stopped survey's leftover subjects as parallel continuations (part 2). Labeled `review`: kind `other`, and it changes rules the user owns (`docs/meta/procedures/planning.md`, `docs/meta/procedures/conducting.md`, `.claude/agents/conductor.md`, maybe `.claude/agents/planner.md`) and lets a phase run more workers at once (spending). No script output changes for any plan or command line that works today, except that part 1 adds an advisory warning name to `brief`'s summary line.

**The cost (evidence).** Measured once, in the retro `tips-from_grammar-tables-close-tables.md` (under `docs/backlog/ideas/optimization/`): Time finding 1 (lines 12-16), sketch 1 (lines 21-26), open question 1 (line 30).

- The `grammar-tables-close-tables` run, phase P1. The plan's survey unit S3 (*Survey: the four shapes of the refactor*) covered shapes A, B, C and E. Each shape reads different code: `enforce-binding.ts` and `enforce-structure.ts` for A and B, `LexWord.plural` and `enforceWord` for C, `Slot.set` and `sets.generated.ts` for E. All four write one worklist file (line 12). P1 launched 4 units under a unit cap of 8.
- S3 ran 18:51:03 to 18:55:21 and stopped at 42 calls with B, C and E left. One continuation for all three ran 18:55:42 to 19:04:15 and stopped with E left. A second continuation ran 19:04:34 to 19:10:38 (line 13).
- The other units (S1, S2, F1) were done by 18:57:51. The phase then waited on S3's chain alone until 19:10:38, the conductor idle for 4.3, 6.3 and 6.0 minutes (line 14).
- Four shape units at launch would have been done by about 18:58: about **12.8 critical-path minutes** saved, almost half of that run's 28-minute P1 (line 15; phase times line 8). Parallel continuations alone (B, C and E briefed at once at 18:55) would have saved about **7 minutes**.
- Tokens: the chain cost 1.68M. The two continuations spent about **150k** on their first 10 calls finding their place again (line 16). Split units each pay a start of their own (about 50k to 75k each), so the retro counts no token saving; the gain is wall time.
- Bounds on the gain: `tips-from_grammar-tables-sakes-restrictors.md` line 8 and `tips-from_grammar-tables-speech-dependents.md` line 8 found their units even (the slowest within about a minute of the others). Expect the saving only in phases where one survey covers independent subjects. Two nearby retros bound the design: `tips-from_word-rejection-ids.md` line 22 (a continuation could not split, because its second item read the types its first item wrote: dependent items must stay together) and `tips-from_grammar-tables-knowing-frames.md` lines 14-15 (a survey whose report was already a full plan, pasted into a continuation).

**What blocks it now.**

1. **The conductor rule.** `.claude/agents/conductor.md` line 33: *Never reorder a phase's units or split a phase yourself.* The same line gives the only brief commands: `brief -- PLAN --phase ID …`, or `brief -- PLAN UNIT… --write DIR` for named units, such as a continuation.
2. **The sizing rule.** `docs/meta/procedures/conducting.md` line 202 (step 1): *Items that all write one file stay one unit.* `docs/meta/procedures/planning.md` line 189 (*more than two items over more than one file … splits*) says nothing on sizing a survey by the code it reads. A survey's items write one worklist, so both rules keep it whole.
3. **`npm run brief`** (`scripts/brief.ts`). `jobsFor` (lines 275-295) looks each named id up in the plan's `### Units` paragraphs and throws `no unit paragraph for X under ### Units` for any other id. The brief file is `brief-<unit id>.md` and the notes file `<unit id>.md`, so two continuations of S3 briefed at once would both be `S3`: one brief file, one notes file, one worktree path. Nothing can brief a unit under another id.
4. Not blockers: `npm run unit-worktree` (`scripts/unit-worktree.ts`, `checkIds`) accepts any id of letters, digits, `.`, `_` and `-`, and `add` / `merge` / `path` / `remove` never read the plan, so `unit-worktree add S3-B` works today. Plan unit ids (`isUnitId`, `scripts/lib/brief-plan.ts` lines 90-92, `^[A-Z][A-Za-z0-9-]*$` with a digit) take `S3a`, `S3b` and `S3-B`, not `S3.1`.
5. **The unit cap.** `brief --phase` refuses a wave wider than the cap (`phaseOverCap`, `scripts/lib/unit-cap.ts` lines 48-51, called from `scripts/brief.ts` near line 330). It counts the plan's wave, so units split at run time are not counted. The cap is set by memory (about 1 GB a unit beside a full verify's 4.8 GB, `planning.md` line 146), so a split that stays within the cap stays inside the memory envelope. The spending effect is more workers at once, up to the cap, and one worker start (about 50k to 75k) per extra unit.

**Options.**

- **(A) The planner splits up front.** A sizing sentence in `planning.md` (the unit-sizing bullet at line 189) and in `.claude/agents/planner.md`: *a survey or census is sized by the code it reads; when its items cover subjects that read different code (shapes, row ranges, modules) and do not depend on each other, it splits into one unit per subject, each with its own worklist file, and the next phase's units read them all.* `conducting.md` step 1's *items that all write one file stay one unit* gets the exception for read-only surveys. As a backstop, `scripts/brief.ts` gets an advisory warning, `survey` (beside `split`, in `unitWarnings`), which fires on a unit whose items each name backticked `src/` or `scripts/` files and share none of them; `plan-check` ignores it, as it ignores `split`.
  - Tooling: one advisory check in `brief.ts` and a test.
  - For: keeps the conductor rule whole. The plan shows the real unit count, so `phaseOverCap` and `plan-check` see it, and spending is settled in the plan, where the user sees it. The planner already knows the subjects.
  - Against: no help when the planner did not foresee the split, or for a unit that stops with several subjects left (the case actually measured).
- **(B) Parallel continuations under sub-ids.** `brief` gets `--as ID`: `npm run -s brief -- PLAN S3 --as S3-B --write DIR --notes DIR` briefs plan unit S3 under the id `S3-B`, with brief file `brief-S3-B.md`, notes `S3-B.md` and the worktree path `unit-worktree path S3-B` prints. The brief's heading names both (*S3, continuation S3-B*). It throws when the id is already a plan unit, and with `--phase` or more than one unit. `conductor.md` line 33 and `conducting.md` step 12 (continuations) get one sentence: *when a stopped worker's **left:** holds several subjects that read different code and do not depend on each other, brief one continuation per subject under sub-ids `<ID>-B`, `<ID>-C` …, all in one message, within the unit cap less the units still running.* Each sub-id writes its own worklist file, named in its notes.
  - Tooling: about 20 lines in `brief.ts` plus tests in `scripts/brief.test.ts`; no runner change.
  - For: catches what the plan could not foresee, and would have recovered this run's 7 minutes with no planner change.
  - Against: the conductor decides spending at run time, and *never split a phase yourself* gets an exception.
- **(C) A plan-level splittable unit.** The plan marks a unit (for example `**S3** (split by item)`); `parsePlan` records the mark, `jobsFor` expands it into one job per item (`S3a`, `S3b` …), each with only its item and its own worklist path, and `phaseOverCap` counts the expanded wave. Touches `scripts/lib/brief-plan.ts`, `scripts/brief.ts`, `scripts/lib/unit-cap.ts`, `scripts/lib/plan-check.ts` and their tests, about 60 to 100 lines. For: the planner opts in and the tools split. Against: a new plan format (a data-format decision) that does no more than (A), whose split units are plain plan units.
- **(D) The conductor splits at run time freely** (the retro's sketch: two sentences in `conductor.md`). It needs (B)'s `--as` plus an item-subset flag on `brief`, and removes the user's rule rather than narrowing it.

**Recommendation (S5, medium confidence):** (A) and (B) together, in two parts. (A) removes the cost when the plan can see it and changes no tool beyond an advisory warning; (B) covers the continuation case, the one actually measured, with the smallest tooling change, and narrows the conductor rule to continuations only. Measured once (12.8 minutes). This goes against the retro's own lean (conductor first, line 30), because (A) keeps the user's rule intact and the unit-cap check counts planned units only.

**The change, if (A) and (B) are chosen.**

- **Part 1 (A).** Add the survey-sizing sentence to `docs/meta/procedures/planning.md` (the unit-sizing bullet at line 189) and to `.claude/agents/planner.md`. Narrow `docs/meta/procedures/conducting.md` line 202 so that *items that all write one file stay one unit* exempts a read-only survey whose items read different code and do not depend on each other; each split unit writes its own worklist file. Add the `survey` advisory warning to `unitWarnings` in `scripts/brief.ts` (and to the warning list on `conductor.md` line 33 and `conducting.md` step 2), with tests in `scripts/brief.test.ts`: a unit shaped like the close-tables S3 (four items, disjoint `src/` paths, one worklist) warns; a dependent pair like the word-rejection-ids F1 (a shared file) does not.
- **Part 2 (B).** Add `--as ID` to `scripts/brief.ts` (`Args`, the argument parser, and `jobsFor`'s named branch or the job's output id), with tests: the brief, notes and worktree path all use the sub-id; a sub-id that is a plan unit throws; `--as` with `--phase` or with two units throws. Narrow `.claude/agents/conductor.md` line 33 (*never … split a phase yourself*, except continuations of one stopped unit, per `conducting.md` step 12), and add the continuation sentence to `conducting.md` step 12 and the `--as` usage to line 33 and step 2.

`scripts/brief.ts` and `scripts/brief.test.ts` are also touched by `brief-empty-wave-error`; the two stories should run one after the other.

**Files:** `docs/meta/procedures/planning.md`, `docs/meta/procedures/conducting.md`, `.claude/agents/planner.md`, `.claude/agents/conductor.md`, `scripts/brief.ts`, `scripts/brief.test.ts`.

**Open decisions:**

1. **Which options:** (A), (B), both, or (C) / (D). Recommended: both (A) and (B), medium.

   **User decision (2026-12-07):** both (A) and (B), in two parts.

2. **Spending:** may the conductor launch more workers than the plan names (sub-id continuations), up to the unit cap less the units still running? Needed for (B) and (D). The recommendation of (B) implies yes, within the cap: the cap already bounds memory, and each extra worker costs one start (about 50k to 75k).

   **User decision (2026-12-07):** yes, up to the unit cap less the units still running.

3. **The conductor rule:** narrow *Never reorder a phase's units or split a phase yourself* to allow continuations of one stopped unit only, or leave it whole (then (A) only). The recommendation of (B) implies narrowing it to continuations only.

   **User decision (2026-12-07):** narrow it to continuations of one stopped unit only.

4. **Merging split worklists:** separate files that the next phase's units all read, or one file the conductor joins at the consolidation commit. Recommended: separate files, named in the plan (A) or in each sub-id's notes (B).

   **User decision (2026-12-07):** separate files, named in the plan (A) or in each sub-id's notes (B).

5. **Scope of (A):** read-only surveys and censuses only, or also rows units that write separate files (already covered by step 1's file rule). No recommendation from the scout; the narrower reading is surveys and censuses only.

   **User decision (2026-12-07):** read-only surveys and censuses only.

**Definition of Done:** `npm test -- scripts/brief.test.ts` and `npm test -- scripts/lib/plan-check.test.ts` pass; `npm run -s plan-check -- <each plan under docs/plans/active/>` prints the same issues before and after (the `survey` warning is advisory); `npm run -s brief -- <a plan> --phase <ID>` without `--as` writes byte-identical briefs before and after, apart from the summary line's warnings; `npm run verify -- --changed` passes with no new errors.
