# Handoff: resolving a described role in the generic UI host

**Status:** IN PROGRESS, 2026-12-22, phase 1.

**Landable cut:** none (no cluster is built yet).

## Work map

Items, in the order of the story's Definition of Done:

- D1 (one query, the epic's probe, one candidate runs): C1, open
- D2 (several give *which one?*): C1, open
- D3 (no candidate is `refused`, naming the description): C1, open
- D4 (no fitting query is `beyond`, naming what nothing yields): C1, open
- D5 (inputs resolve by `refer` alone): C1, open
- D6 (compared by verb root and role letter, `match` unchanged): C1, open
- D7 (the query runs only on *allow*, asks under *ask*): C1, open
- D8 (the meta page): C2, open
- D9 (`engine-diff -- --diff` shows no reading changed): C2, open
- D10 (`round-trip -- --check` and `npm test` pass): C2, open

Clusters:

- C1 (D1, D2, D3, D4, D5, D6, D7): not landable (the meta page still says a described role is not built).
- C2 (D8, D9, D10): landable

Forecast: one phase, as the story's size says. C1 is `src/generic-ui/` alone, about 20k tokens of files; C2 is one page and the checks.

## Done items that hold

*None yet.*

## Closed files

*None yet.*

## Clusters left

1. C1: `src/generic-ui/described.ts` (new), `src/generic-ui/host.ts`, `src/generic-ui/query.ts`, `src/generic-ui/test-apps.ts`, `src/generic-ui/described.test.ts` (new), `scripts/lib/test-doc-reads.json` (written by its tool). Items D1, D2, D3, D4, D5, D6, D7.
2. C2: `docs/meta/generic-ui.md`, `AGENTS.md` (the page's row). Items D8, D9, D10.

## Open files

*None.*

## Facts

- The loop needs no change: a handler already asks `may` and `which` (`Question` in `src/interpret/host.ts`), and its `pick` finds the candidate in the reply.
- `accepts` reads a turn before it is logged, from a parse of its own, so an antecedent there is no object of the log's readings. Its word position (`head.at`) is the same in both, since this host sets no window.

## Decisions settled

All autonomous: they choose code inside what `generic-ui.md#resolution` and `generic-ui.md#the-gate` state.

1. **Where the query runs.** `refer` gives a described role a placeholder, and the handler resolves it after the turn is logged. The dry run in `accepts` finds a missing query or a handle that cannot pass, and calls nothing.
2. **What counts as a description.** The first mention of an unnamed noun in an earlier sentence that states a fact. A noun first said in a command, a question, a wish, a decision or a scenario is looked up by its noun, as before: it describes no one thing. A fact that is denied or not the speaker's own claim is `beyond`.
3. **A description wins over a lookup by noun,** even when the lookup finds one thing: the lookup would drop the description in silence and could act on the wrong thing.
4. **What does not pass to a query is never dropped in silence,** except the date, as the epic says: an adjective on the noun, a place or another detail makes the turn `beyond`.
5. **A question with a described role is the log's alone,** as one with a frame or a detail is.
6. **An input that several values fit is `refused`, by name.** A short reply cannot name it, since the word would land in the command's own role.
