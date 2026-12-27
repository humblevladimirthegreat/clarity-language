# Handoff: planner-files

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).
**Landable cut:** none (nothing is built yet).

## Work map

- D1 (`make "GOAL" --app files --folder DIR`): C1, open. `scripts/plan.ts` refuses an application with no pack (`nothing says what there is in --app files`), and `goalOf` refuses *I have read X* because of `havem` (*already*).
- D2 (a goal about every one of a set, one step, unknown size, empty): C2, open.
- D3 (four goals planned and run in a test): D3a a file whose place is given, D3b a file that is looked up and D3d no plan are C1; D3c every file of a folder is C2. Open.
- D4 (a ban on a file or its folder, in each spelling): D4a one file is C1, D4b a set is C2. Open.
- D5 (the file tools' descriptions say what each act ends): C1, open. A read and a list end nothing; the manifest says so, and that a folder is no file.
- D6 (what was learned is in the manifest or the binding, no application named in `src/plan/`): C1 and C2, open.
- D7 (`docs/meta/plan-planner.md` shows one of the plans): C3, open.
- D8 (`npm test`): C3, open.
- D9 (`npm run verify -- --changed`): C3, open; the phase's full `verify` meets it.

Clusters, in order:

- C1 (D1, D3a, D3b, D3d, D4a, D5): landable.
- C2 (D2, D3c, D4b, D6): landable.
- C3 (D7, D8, D9): landable.

Forecast: 3 phases at most (C1 and C2 share the planner's modules; C3 is one page and the landing), against a size of 4. No resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/plan/goal.ts`, `src/plan/first-copy.ts`, `src/plan/planner.ts`, `src/plan/format-planned.ts`, `src/generic-ui/values.ts` (`linesOf`), `src/generic-ui/filesystem.ts` (`spellingsOf`), `src/generic-ui/fixtures/filesystem.txt`, `scripts/plan.ts` (`make`, `APPS`), a new test `scripts/plan-make-files.test.ts`.
- C2: `src/plan/planner.ts`, a new `src/plan/set-goal.ts`, `src/plan/trial-copy.ts` (`truthOf` on a thing that a closed copy says nothing of), `src/plan/write-plan.ts` (`namesFor`, `wrongIn`), `src/generic-ui/held.ts`, `src/plan/telling.ts`, `src/plan/format-planned.ts`, `src/plan/goal.ts` (`goalNow`), the tests.
- C3: `docs/meta/plan-planner.md`, `docs/meta/generic-ui.md`, `docs/meta/plan-executor.md`, the epic's *Built by* paragraph.

## Open files

None.

## Facts

- The host already runs a set as one step: `yol dual gavonal gwedovonal bl<notes> vanalayebel.`; `heldSet(term, names)` (`src/generic-ui/held.ts`) reads the bound, and the query needs a rule that allows it (`zezuyon vovonal hwuval.`), in an approved plan too.
- A goal of a finished act is `zezuyon havem d<notes/today.txt> vanalayebel.` (*Ezuyon has already read notes/today.txt*), the words of the read tool's *gives* line.

## Decisions settled

- **Which goals speak of a finished act** (autonomous, following the grammar): a goal may say *already* (`havem`), since the tools' results do. *Still*, *not yet* and *no longer* stay refused.
- **What a set's plan is shown to work for** (autonomous, code shape): the search is given one thing that stands for any member, of which only what the set's words say is known. A plan for it is a plan for each, however many there are; it is then played for two members in turn, so that no member's step undoes another's.
- **Leave to list** (autonomous, following the grammar): the gate stays as `generic-ui.md` and `plan-executor.md` state it. `make` calls the list only on *allow*, and where it may not, the answer names the call that was held back.
- **A banned member** (autonomous, stated by the story): when the list is allowed and a ban covers a member, there is no plan for *every*, and the answer names the rule.

## Decisions for the user

None.
