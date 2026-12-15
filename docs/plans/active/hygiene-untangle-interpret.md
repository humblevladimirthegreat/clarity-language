# hygiene-untangle-interpret

**Status:** IN PROGRESS, 2026-12-15. Phase 1 preflight: work map written, no edit yet. *Decided by agent:* none.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `hygiene --check smells` lists none of the story's files | C1, C2, C3 | open |
| D2 `engine-diff --save` before the first edit, `--diff` shows no change after the last | C0, C4 | open (start save running as the phase baseline's `--harness`) |
| D3 `round-trip -- --check` passes | C4 | open |
| D4 `npm test` passes | C4 | open |
| D5 `verify -- --changed` passes, run once, last | C4 | open |

The start smells run (phase 1) lists exactly the story's six findings in these files and nothing else: `read.ts:1048` (58), `solve.ts:306` (52), `translate.ts:526` `reading` (144), `translate.ts:728` `body` (199), `translate.ts:984` `ranked` (69), `translate.ts:1316` `finish` (58).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** `src/interpret/translate.ts` (D1): split the `Translator` methods `reading` (526-720), `body` (727-956), `ranked` (967-1049) and `finish` (1316-1399) into named step methods beside each, order and early returns kept.
2. **C2** `src/interpret/read.ts` (D1): split the `sentences.forEach` callback inside `pointBackLinks` (985-1099) into named functions beside it.
3. **C3** `src/interpret/solve.ts` (D1): split `fill` (299-411) into named functions beside it.
4. **C4** checks (D2, D3, D4, D5): `npm test -- FILE` for each module's tests, `engine-diff -- --diff`, `round-trip -- --check`, `hygiene --check smells`, then the phase's full `verify` (which runs `npm test`) and `verify -- --changed` last.

The three clusters share no file; each is under 10k tokens to read, so one phase takes all of them.

## Open files

None yet.

## Facts

- Output must not change: `engine-diff -- --diff` and `round-trip -- --check` are the witnesses.
- A step of a `Translator` method is a method of the class beside it; a step of a module function is a module function beside it.

## Decisions settled

1. **Step shape** (autonomous, code shape): each split keeps its function's signature and exported names; steps are private helpers, so no format other code relies on changes.
