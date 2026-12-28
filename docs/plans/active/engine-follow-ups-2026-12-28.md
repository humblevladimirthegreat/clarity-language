# Engine follow-ups, 2026-12-28 (handoff)

**Status:** IN PROGRESS, 2026-12-28, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

Items are numbered by part, in the story's order: 1.1 is the first item of Part 1, 4.5 the last of Part 4.

## Work map

| Id | Done item | Clusters | State |
|----|-----------|----------|-------|
| D1 | Part 1: every item fixed or dropped | C2 (1.1, 1.2, 1.3, 1.6), C3 (1.4, 1.5) | open |
| D2 | Part 1: each fixed item's sentences are a test | C2, C3 | open |
| D3 | Part 2: every item fixed or dropped | C1 (2.1, 2.4, 2.5, 2.6), C4 (2.2, 2.7, 2.9), C10 (2.3, 2.8) | open |
| D4 | Part 2: each fix of a check or a claim's frame has a test | C1, C4 | open |
| D5 | Part 3: every item fixed or dropped | C5 (3.1, 3.3), C6 (3.2, 3.4, 3.5) | open |
| D6 | Part 3: each fix has a test, and no file the endings item names writes an ending by its letter | C5, C6 | open |
| D7 | Part 4: every item fixed or dropped | C7 (4.1, 4.2), C8 (4.3, 4.4), C9 (4.5) | open |
| D8 | Part 4: each fix has a test, the ban over a kind with a policy | C7, C8, C9 | open |
| D9 | `npm run engine-diff -- --diff` changes only what a fixed item names | C2, C3, then the phase's end | open |
| D10 | `npm run round-trip -- --check` and `npm run claims` pass | C3, C4, C10 | open |
| D11 | `npm run build` and `npm test` pass | the full `verify` | open |
| D12 | `npm run verify -- --changed` | the full `verify` | open |

- C1 (D3, D4): landable. The row checks: whole quotes for `prose.noise` and `prose.pending`, the `also cites` line, `-x` on the generic pronoun as a topic, the holder's `grounds` cell.
- C2 (D1, D2): landable. The reader: words placed twice, a lone `vul`, a point-back hook after `om`, the subject of a told-to instruction.
- C3 (D1, D2): landable. The realizer: a point-back hook between two numbers, `xul` before a second clause.
- C4 (D3, D4): landable. What a claim can say: a root in two places, a say word's reach, *unknown* beside a question, the `widen` switch.
- C5 (D5, D6): landable. The helper's percent row, the endings still written by letter.
- C6 (D5, D6): landable. The guess test's judge and its `on …`, the ordered choices of the word grammar.
- C7 (D7, D8): landable. A ban over a kind in the place of a command (urgent, first), the words of a joined step.
- C8 (D7, D8): landable. The plan writer's names for two like things, the wizard's burning.
- C9 (D7, D8): landable. The search under a standing instruction.
- C10 (D3): landable. The claims of `word-reach.md`, `hooked-joins.md`, `usually-vs-must.md`, `stand-in-roles.md` and `spans.md`, after C4.

Preflight's check: every item holds, but most of 3.3 is fixed (`forms-trade-source-text` C4, C5): only `src/retie/map.ts`, `scripts/retie-docs.ts` and `NameHelper.vue` still write an ending by its letter.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C7 (D7, D8): `src/generic-ui/host.ts`, `src/plan/machine.ts`, `src/plan/driver-world.test.ts`, `src/plan/machine.test.ts`, `docs/meta/generic-ui.md`, `docs/meta/plan-executor.md`
2. C1 (D3, D4): `src/grammar/*.ts` (quotes), `src/lint/grammar-absolutes.ts`, `src/grammar/render.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/knowing/holder.ts`, `src/parse/invalid-forms.test.ts`
3. C2 (D1, D2, D9): `src/interpret/` (`read.ts`, `read-reply.ts`, `coverage.ts` and what they call), `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/hooks/in-clause.ts`, `docs/meta/interpreter.md`
4. C3 (D1, D2, D9, D10): `src/realize/`, `docs/meta/realizer.md`
5. C4 (D3, D4, D10): `src/grammar/claims.ts`, `src/grammar/claim-words.ts`, `src/grammar/claim-checks.ts`, `src/grammar/claims.test.ts`, `src/grammar/word-groups.ts`, `src/grammar/numeric-prefixes.ts`, `docs/meta/grammar-tables.md`
6. C5 (D5, D6): `src/english-helper/analyze.ts`, `src/retie/map.ts`, `scripts/retie-docs.ts`, `docs/grammar/.vitepress/components/NameHelper.vue`
7. C6 (D5, D6): `scripts/lib/guess-test/judge.ts`, `scripts/lib/guess-test/ask.ts`, `src/forms/word-diff.test.ts`
8. C8 (D7, D8): `src/plan/write-plan.ts`, `src/game/engine.ts`, `src/game/planner-run.test.ts`, `docs/meta/plan-planner.md`
9. C9 (D7, D8): `src/plan/search.ts`, `src/plan/relevance.ts`
10. C10 (D3, D10, and at the phase's end D11, D12): `src/grammar/word-reach.ts`, the rows of the four advanced pages, `data/claim-stamps.csv`

## Open files

None.

## Facts

- C1 goes in before a leaf that edits `src/grammar/`: its quotes touch about 280 lines over most row files.

## Decisions settled

- The forecast is 2 phases, the story's `size`: C1 and C10 stay with the owner, C2 to C9 share no file and go to leaves. No resize.
- No cluster is one recipe over three cases, so no general change is chosen between, but for 1.1, whose five sentences are to be settled where the reader places a word and not one branch at a time.
