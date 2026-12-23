# argument-told-claims: whose the content of a telling is

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).
**Landable cut:** none (no cluster is on the branch yet).

## Work map

| Done item | What | Cluster | State |
|-----------|------|---------|-------|
| D1 | a say verb's content is the writer's claim only after `zuwen varn` / `zuwen vaorn`, denied after `zuwen vuorn` | C1 | open |
| D2 | the path names whoever else says, knows, sees or denies it | C1 | open |
| D3 | an act with a prescription (`the`) is no claim that it happens; its step says it ought to | C1 | open |
| D4 | each new or changed row cites its section | C1 | open |
| D5 | a test on `commitment` for each row of the story's table, and one that `follows` never answers *unknown* or *no* where it gives `yes` | C1 | open |
| D6 | each has a heading that is not *Asserted*, with a test; `structural-search.md` lists the headings | C2 | open |
| D7 | the answers that change in the evaluator, the store's entry types and the generic UI, found and settled, listed in the commit message | C3 | open |
| D8 | `interpreter.md#standing` says whose the content of a telling is | C1 | open |
| D9 | `engine-diff -- --diff` shows no reading changed | C3 | open |
| D10 | `verify -- --changed` passes | C1, C2 and C3 | open |

- C1 (D1, D2, D3, D4, D5, D8): not landable (a new mode has no search heading before C2).
- C2 (D6): landable.
- C3 (D7, D9, D10): landable.

Forecast: one phase, as the story's `size` says (`outline --cluster` over all nine files: about 78k).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/match.ts` (`FramePath`, `framePath`), `docs/meta/interpreter.md` (D1, D2, D3, D4, D5, D8).
- C2: `src/search/headings.ts`, `src/search/search.test.ts`, `docs/meta/structural-search.md` (D6).
- C3: `src/knowledge/entry-type.ts`, `src/knowledge/pack.ts`, `src/generic-ui/narrow.ts`, `src/interpret/run.ts`, `src/interpret/view-told.ts`, their tests, `docs/meta/knowledge-store.md`, and `docs/backlog/follow-ups.md` (D7, D9, D10).

## Open files

None.

## Facts

- The content of a speech-act verb hangs on the verb's own term (`verbContent`, `match.ts`), not in a role; a `darl` content is a `clause` term in a role. The host's `standIn` link (`to` the content's id) holds the vowel (`values.series`) and the ending (`standInNamed` for `-rn`).
- A content past a period (`zuwen vuorn. zodozel vodozel.`) is a reading of its own that the link's `to` names. The solver already reads it as if the period were not there (`fillStandIns`).
- The solver's own act is `ownActOf` (`translate-speech-acts.ts`): `/z/` the speaker alone, the verb `varn`, `vaorn` or `vuorn`.
- A prescription is a sake frame whose `values.stanceVowel` is `front`.

## Decisions settled

- **A new owner kind, `act`** (Autonomous, Code shape, high): the content of any other verb or predicate (`darl`, `zarl`) is what its subject's act is about. No page classes verbs by whether the doer holds the content (*tells*, *sees*, *fears*), so the step names the party and the verb, and `commitment` answers for no `act` owner.
- **A verb in `-rn` hands its content to its subject as `told`** (Autonomous, Following the grammar, high): the page calls these verbs reports of a speech act. The vowel then says how it is put forward: denied, asked, directed, proposed (`vaern`, `vuern`) or disputed (`vuarn`).
- **`vuorn` over more than a bare claim denies the whole** (Autonomous, Combining readings, high): *I deny that every cat walks* denies no one cat's walking, so a part of it is `unsaid`. The solver has the same limit (`ownActOf`).
- **An act counts as made only when the telling itself has no step** (Autonomous, Combining readings, medium): *I want to state that …* states nothing.
- **A content past a period reads as one right after the verb** (Autonomous, Following the grammar, high): `stand-in-roles.md#speech-act-verbs` says so of `zuwen vuorn.`
- **A quote's `told` step still names no party** (Autonomous, Code shape, medium): the cite may sit under *sees*, where the subject is not who said the words. A follow-up records it.
