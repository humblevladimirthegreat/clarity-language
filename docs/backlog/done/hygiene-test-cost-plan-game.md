---
{
  "epic": "hygiene.md",
  "after": [
    "ageben-marked-in-tests"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ],
  "kind": "test-cost",
  "audit": "review"
}
---
Make the ten slowest test files of the plan maker, the plan driver and the wizard sandbox cheaper, or give a file an allow row that says what only it covers. It waits on `ageben-marked-in-tests`, which marks the Ageben in test files.

**Findings:**

- `test-cost: scripts/plan-make-files.test.ts:1: 36.1 s, 15.6 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: 20.8 s, 10.6 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: 19.4 s, 15.3 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/trial-copy.test.ts:1: 9.9 s, 12.5 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: 9.7 s, 16.4 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/planner-methods.test.ts:1: 8.5 s, 12.5 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: 7.6 s, 8.8 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/plan/driver.test.ts:1: 5.2 s, 8.7 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "reads a file whose place is given, however its path is written" 12.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "stops the read of an approved plan, in each spelling of the path" 10.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "keeps a banned file out in every spelling of its path, and all of a banned folder" 6.3 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/trial-copy.test.ts:1: test "tells nothing that the world denies when half of the facts were left out" 6.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-methods.test.ts:1: test "may be one method twice, or two that share a thing, with more things than there are tags" 6.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "is there where the walk finds one, and is none longer: after an act" 4.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "has no plan for every file where a rule bans one of them, their folder or the list, nor for all that a folder with a folder in it holds" 3.3 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "has no plan that changes a file, reads a folder, or reads a file that isn't there" 3.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "tries few states where no way is short enough, since the act takes many steps" 3.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/quest-model.test.ts:1: test "deliver-book: the goal is reachable from the start and from every reachable state" 2.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "works wherever the thing is: the goal is reached, or the run is not done and says why" 2.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/application.test.ts:1: test "an act that is refused changes nothing but the turn, as each act's binding says" 2.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/trial-copy.test.ts:1: test "stays right over 24 sequences of four acts, drawn from what the game takes" 2.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "says that it can't be held to an instruction about a file that may be one of the set" 2.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "is there where the walk finds one, and is none longer: before an act" 2.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "is asked again, with no word from the person, when a program died before its answer" 2.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "tell: the handler does what its description says, and refuses when one need fails" 2.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "reads every file of a folder by one step, whatever is in it when it runs" 2.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "is there where the walk finds one, and is none longer: never after an act" 2.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "looks up the one file that a folder holds, and passes over a folder in it" 1.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-methods.test.ts:1: test "are each followed for a goal, or listed with the reason" 1.8 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "every result is not confirmed, since the server says nothing that could confirm one, and the log claims none" 1.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "says what a plan does for a folder with no file, and does that" 1.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "is there where the walk finds one, and is none longer: after what an act brings about" 1.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "doesn't pick one of several files, nor one where there is none" 1.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "does what is asked for after either way where it can't be told which was taken" 1.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "does what is asked for in the one of two ways that asks for it" 1.3 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "stops the read of a file that the plan looked up, and one that comes up in a set" 1.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "find: the handler does what its description says, and refuses when one need fails" 1.2 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "reads every file that a folder holds, and no folder in it, with leave to list" 1.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/plan/driver.test.ts:1: test "each-backup: resumed after each line, the same calls and the same end" 1.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "looks where whoever acts is, which a query tells only when it is so: the goal is reached, or the run is not done and says why" 1.1 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "tries few states where the act that is asked for is one that the goal takes too, and each of many things would do" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "does what is asked for before its step" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "looks before each step, and takes none where the goal is so already: the goal is reached, or the run is not done and says why" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "tries, with a backup: the goal is reached, or the run is not done and says why" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "see: the handler does what its description says, and refuses when one need fails" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "asks, and goes by the answer: the goal is reached, or the run is not done and says why" 1.0 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-unknowns.test.ts:1: test "looks first, and has no way where Alazun holds the thing: the goal is reached, or the run is not done and says why" 0.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/planner-standing.test.ts:1: test "does what is asked for after its step" 0.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "is rehearsed with no file read, and the files of a folder nobody may list are not known" 0.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "makes a set's plan without the list too, and says that nobody knows how many there are" 0.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "reads a file that it had to look up" 0.8 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "pour: the handler does what its description says, and refuses when one need fails" 0.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "peek: the handler does what its description says, and refuses when one need fails" 0.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-make-files.test.ts:1: test "says which list it had no leave for, and doesn't guess" 0.7 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/plan/driver.test.ts:1: test "each-backup: the machine's way, the loop's calls, and the same end from the record" 0.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "is the record's when a run goes on: another one, or another application, is refused" 0.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: test "reads the backup when the file is not there" 0.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "unmake: the handler does what its description says, and refuses when one need fails" 0.5 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/game/descriptions.test.ts:1: test "write: the handler does what its description says, and refuses when one need fails" 0.5 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: scripts/plan-files.test.ts:1: started 38 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/plan-files.test.ts)`
- `test-cost: scripts/plan-make-files.test.ts:1: started 35 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/plan-make-files.test.ts)`

The refill's full `npm test` ran on a busy machine (the suite took 544 s against a record of 87 s), so the times of single tests run high. The seconds marked *alone* are the fair ones, and by those eight of the ten files are over the 5 s file budget. None of the ten has an allow row.

**The change.**

1. Read `docs/meta/testing.md#lean-tests` and `#test-cost`, then run a full `npm test` and `npm run -s hygiene -- --check test-cost`, so the times are this commit's, and drop from the work a file or test that the new run puts within budget.
2. **The plan commands** (`scripts/plan-make-files.test.ts`, `scripts/plan-files.test.ts`), one cluster: they share a setup (`warmSolver`, a folder of files) and start 35 and 38 processes. Find each with `npm run test-processes -- FILE`. Where a case is about the plan and not about the server's process, run it on an application in the test's own process, and keep the cases that need the real server. Give each file a row in `scripts/lib/test-processes.tsv` for the processes left.
3. **The planner in the sandbox** (`planner-standing`, `planner-methods`, `planner-unknowns`, `trial-copy`), one cluster: each plans over the sandbox and holds the plan to a walk of the game. Find where the time goes first (the search, the walk, or the solver run of each copy), since one cause may slow all four. Then plan over the fewest things that still show the case, and share a world or a plan that several tests make again.
4. **The rest** (`src/game/descriptions.test.ts`, `quest-model.test.ts`, `application.test.ts`, `src/plan/driver.test.ts`): a table run case by case, whose setup each case repeats. Share the setup, and drop a case whose every failure another case also reports.
5. Where a file cannot be made cheaper without losing a bug it catches, give it a row in `scripts/lib/test-cost-allow.tsv` naming what it covers that a cheaper test could not. Before a test is cut or shrunk, name the bug it catches and the test that still catches it, in the commit's message.
6. Run `npm test -- FILE` and `npm run test-doc-reads -- --write FILE…` for the files changed, then a full `npm test`, so that `hygiene` reads the new times.

**Files:** `scripts/plan-make-files.test.ts`, `scripts/plan-files.test.ts`, `src/game/planner-standing.test.ts`, `src/game/trial-copy.test.ts`, `src/game/descriptions.test.ts`, `src/game/planner-methods.test.ts`, `src/game/planner-unknowns.test.ts`, `src/game/quest-model.test.ts`, `src/game/application.test.ts`, `src/plan/driver.test.ts`, the helpers under `src/game/` and `scripts/lib/` that only they use, `scripts/lib/test-cost-allow.tsv`, `scripts/lib/test-processes.tsv`

## Definition of Done

- `npm run -s hygiene -- --check test-cost`, after a full `npm test`, lists none of the story's test files.
- Each commit that cuts or shrinks a test names the bug it caught and the test that still catches it.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
