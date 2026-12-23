# Handoff: permissions-follow-ups-2026-12-23

**Status:** IN PROGRESS (2026-12-23), phase 1 done: Parts 2 and 3 are built, Part 1 is left.

**Landable cut:** C3: D6, D7, D8, D9, D10, D11, D12, D13, D14 and D15 hold through it.

## Work map

- D1 (`check.test.ts`: no question makes a fact throw; a ban on the verb with an unspellable payload): C4, open
- D2 (`place.test.ts`: set bans hold a question back): C4, open
- D3 (`host.test.ts`, `described.test.ts`, `filesystem.test.ts`): C5, open; its `described.test.ts` case (`a>b.txt` under the ban) is written in C4
- D4 (`src/game/application.test.ts`: the player's handle): C5, open
- D5 (`two-applications.test.ts`, `mcp-apps.test.ts` pass with no edit): C5, open
- D6, D7, D8, D10, D11 (Part 2's solver): C2, hold
- D9 (`command.test.ts`): C3, holds
- D12, D13, D14, D15 (Part 3): C1, hold
- D16 (`npm run verify -- --changed`): passed for C1, C2 and C3; open for C4 and C5

- C1 (D12, D13, D14, D15): landable. Part 3, hosted joins. Done.
- C2 (D6, D7, D8, D10, D11): landable. Part 2 steps 1 to 4 and 6 to 8. Done.
- C3 (D9): landable. Part 2 steps 5 and 9. Done.
- C4 (D1, D2): landable. Part 1 steps 1 to 3, the check's facts and payloads, and `queryCall`, with their pages.
- C5 (D3, D4, D5): landable. Part 1 steps 4 to 6, what a query answers and `self`, with their pages.

## Done items that hold

- D6: `src/interpret/solve-places.test.ts`, phase 1
- D7: `src/interpret/translate-universals.test.ts`, `solve-rounds.test.ts`, `steps.test.ts`, phase 1
- D8: `src/interpret/translate-holder.test.ts`, phase 1
- D9: `src/agent/permissions/command.test.ts`, phase 1
- D10: the engine diff gives 1 difference, `zual gogozel zwal dual gogozel dwol vayebel.` (two closed `zual`), phase 1
- D11: round trip 2476 → 2476, phase 1
- D12: the four test files, phase 1
- D13: a binder and `shared:kind` in each of the three sentences, phase 1
- D14: the engine diff after C1 alone gave 0 differences, phase 1
- D15: round trip 2476 → 2476, phase 1

## Closed files

- `src/parse/scope.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/carry.ts`
- `src/parse/scope.test.ts`
- `src/interpret/read-terms.ts`
- `src/interpret/read.test.ts`
- `src/interpret/steps.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-facts.ts`
- `src/interpret/translate-frames.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/translate-say.ts`
- `src/interpret/translate-types.ts`
- `src/interpret/solve-places.test.ts`
- `src/interpret/translate-universals.test.ts`
- `src/interpret/translate-holder.test.ts`
- `src/agent/permissions/command.test.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/joins/lists.ts`
- `src/grammar/joins/clauses.ts`
- `src/grammar/joins/universals.ts`
- `src/grammar/knowing/channels.ts`
- `docs/meta/solver.md`

## Clusters left

1. C4 (D1, D2, D16): `src/agent/permissions/check.ts` (`withFacts`, `checkPermission`), `src/agent/permissions/act.ts`, `src/agent/permissions/command.ts`, `src/agent/permissions/check.test.ts`, `src/generic-ui/host.ts` (`queryCall`, its callers in `resolve` and `holds`), `src/generic-ui/query.ts` (`claimAsCall`), `src/generic-ui/place.test.ts`, `src/generic-ui/described.test.ts`, `docs/meta/agent-permissions.md` (`#the-act`, `#sets`, `#the-verdict`), `docs/meta/generic-ui.md` (`#the-gate`). Story Part 1, steps 1, 2 and 3, in that order.
2. C5 (D3, D4, D5, D16): `src/generic-ui/host.ts` (`holds`, `firstMention`, `lookedUp`, `Application`), `src/generic-ui/query.ts` (`asksSame`), `src/generic-ui/host.test.ts`, `src/generic-ui/filesystem.test.ts`, `src/game/application.ts`, `src/game/application.test.ts`, `docs/meta/generic-ui.md` (`#kinds`, `#manifests` or `#adapters`), `docs/meta/wizard-game.md` (`#application`). Story Part 1, steps 4, 5 and 6.

C4 and C5 are about 160k together by `outline --cluster` and share `host.ts`, so one owner takes both.

## Open files

- `src/agent/permissions/check.ts`: `missedBy` is finished; left are `withFacts` (line 94: read each fact alone) and `checkPermission` (line 212: the act with the payload left out)
- `docs/meta/agent-permissions.md`: *Turns it cannot read* is finished; left are `#the-act`, `#sets` and `#the-verdict`

## Facts

- Line numbers the story gives for `src/generic-ui/host.ts` still hold at `queryCall` (127), `lookedUp` (283), `resolve` (384) and `holds` (614).
- `readingFrames(reading, skip?, withNotes?)` is a function in `src/interpret/translate-frames.ts`, no longer a method of `Translator`. `saidAsData(reading)` there gives the frame a say word covers as data.
- `missedBy(r, command)` reports: `two lists under one say word`, `a condition or ground under a say word`, `MAY or a contrary zone under a say word`, `a kind said with a function word`, and `*us* in a role under a say word`. A set beside one list, or beside a second set, is read and not reported.
- A set ban under a condition is read per member of the set (`zazozon dual gavonal vobohal balazun thohem blerulal hwovul.`); with a list beside the set it is left out as `frameCombination`, so the check reports it.
- In `command.test.ts`, the helper `verdict` gives the verdict with its basis, then the turn number of each record that decided.
- `npm run engine-diff -- --diff` compares with the branch's fork, so a later run shows C2's 1 difference too. C4 and C5 touch no engine file, so they need no engine diff.
- Approach check: nothing called for it.

## Decisions settled

- Autonomous (following the grammar): a condition over a set's say word with a list beside the set gets no row, because the hinge's rules run per member of the set only and the list would drop out in silence.
- Autonomous (following the grammar): `missedBy` also reports MAY and a contrary zone after a say word, since the solver keeps those as data by the same test (`permission-consent.md#say-words`).
- Autonomous (code shape): `readingFrames` moved out of the translator class, so the check and the solver share one test.
