# Handoff: `plan-files.md`

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight)  
**Landable cut:** none (nothing built yet)

## Work map

- D1: `check`, `run` and `resume` take `--app files --folder DIR`, writes off: C2, open.
- D2: three plans over a folder run from start to end in a test (a file looked up, a backup for a missing file, every file of a folder): C1 for the third, C2, open.
- D3: a ban on a file or its folder stops the read, for an approved plan too, in each spelling: C2 (the gate has it; the test is open), and C1 for a file that a set found.
- D4: the reading tools may be repeated after a timeout, by their binding: C2, open.
- D5: what the server can't confirm is *not confirmed*: C2, open (a test).
- D6: what the executor had to learn is in the manifest or the binding, and `src/plan/` names no application: C2, open.
- D7: `docs/meta/plan-executor.md` shows one plan with its rehearsal and record: C2, open.
- D8: `npm test`: the end of C2.
- D9: `npm run verify -- --changed`: the end of C2.

Clusters:

- C1 (D2, D3): landable. A set that its holder says (*every file that notes holds*) is found by a query: `src/generic-ui/held.ts` (new), `src/generic-ui/host.ts`, `src/interpret/host.ts`, `src/interpret/evaluate.ts`, `src/plan/rehearse.ts`, `src/plan/format-rehearsal.ts`, their tests, `docs/meta/generic-ui.md`, `docs/meta/interpreter-hosts.md`.
- C2 (D1, D2, D3, D4, D5, D6, D7, D8, D9): landable. The command and the plans: `scripts/plan.ts`, `scripts/plan-files.test.ts` (new), `src/generic-ui/filesystem.ts`, `src/generic-ui/fixtures/filesystem.json`, `docs/meta/plan-executor.md`, `docs/meta/generic-ui.md`, and the landing.

Forecast: one phase, two at most; the story's size stays 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1, then C2, with the files above.

## Open files

None.

## Facts

- A plan looks a thing up with a tagged question: `yel dar dwol z<notes> vovonal. yol xan dwor vanalayebel.` The plan reader takes it, and refuses a statement, so a [described role](../../meta/generic-ui.md#described) can't be used in a plan.
- *Every file that notes holds* is `dual gavonal gwedovonal bl<notes>`, and the plan reader takes it as it is. `roleEvent` (`src/interpret/steps.ts`) takes the role compound apart.

## Decisions settled

- **How a plan says every file of a folder** (autonomous, *Following the grammar*): by the form that universals-domains.md#kind-domains teaches and that a permission rule uses already. The host reads it as the claim *notes holds O* and finds its members by the query whose yields line fits. No application is named, and no manifest changes.
- **Who allows that query** (autonomous): the epic settles it. A lookup of what a role names runs only on *allow*, as for a described role, so an approved plan needs a rule that lets the host list.
- **`resume` and the flags** (autonomous, *Code shape*): the record holds the application and the folder. `resume` takes `--app` and `--folder` as well, and refuses when they differ from the record.

