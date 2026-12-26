# Handoff: the sake question and the endings (`argument-sakes-endings`)

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).
**Landable cut:** none (nothing built yet).

## Work map

- D1 (the sake question, asked of each who has not named one, gone once they answer; `sakes` asks nothing): C1, C3; open.
- D2 (an ending suggested when its condition holds, each of the four with a test): C2, C3; open.
- D3 (an exchange ends only when both confirm the same ending; *open* names the evidence it waits on): C2, C3; open.
- D4 (the ending and who confirmed it are in the text and the link; a later turn opens the exchange again): C2, C3; open.
- D5 (`docs/meta/argument-map.md` owns the question and the endings): C3; open.
- D6 (build and scoped verify): C3; open.

Clusters:

- C1 (D1): landable. `src/argument/sakes.ts`, and a command with an ought sake calls for its act.
- C2 (D2, D3, D4): landable. `src/argument/ending.ts`, the exchange's text with its confirmations, the command's report.
- C3 (D1, D2, D3, D4, D5, D6): landable. The page, its hand check in a browser, the docs.

Forecast: C1 about 15k, C2 about 25k, C3 about 40k of context, one phase, as the story's size of 1 says.

## Done items that hold

None.

## Closed files

None.

## Clusters left

- C1 (D1): `src/argument/sakes.ts`, `src/argument/sakes.test.ts`, `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/argument/sides.test.ts`, `docs/meta/interpreter.md`.
- C2 (D2, D3, D4): `src/argument/ending.ts`, `src/argument/ending.test.ts`, `src/argument/exchange.ts`, `src/argument/exchange.test.ts`, `src/argument/link.test.ts`, `src/argument/format.ts`, `src/argument/format.test.ts`, `src/argument/browser.ts`, `src/interpret/conversation.ts`, `scripts/argument.ts`.
- C3 (D1, D2, D3, D4, D5, D6): `docs/grammar/.vitepress/components/ArgumentMap.vue`, `docs/grammar/.vitepress/components/ArgumentEnding.vue`, `docs/grammar/.vitepress/components/ArgumentCrux.vue`, `docs/grammar/.vitepress/components/ArgumentLists.vue`, `docs/grammar/argument-map.md`, `docs/meta/argument-map.md`, `AGENTS.md`.

## Open files

None.

## Facts

- `yol zayan valewul dohol thobathem` has the steps *directed*, *ought*, for which `calledFor` gives nothing, so a command said again with its sake is on no list. The sake word is the speaker's own remark there (for-a-sake.md#whose-stake).
- A sake word said alone (`thobathem.`) links back to the act with a `sakeAct` link, so it can answer the question.
- `parseConversation` is read by `npm run reading -- ask` and `log` too: a line it does not know becomes a turn.
- Playwright and its Chromium are installed, for the hand check of the page.

## Decisions settled

- A claim passed on from a source and denied, a denied link and an unanswered no to a whole sentence count as a denial, beside *One of you denies*: while a fact is in dispute, it comes before the sake (autonomous, follows `argument-map.md#later`: *deny none of each other's claims*).
- A sake is named by a sake word on the call, on the same act said another way when the word speaks for the person's side, or alone after it, at any turn (autonomous, code shape).
- What each ending asks for (autonomous, the epic names the four and leaves the conditions): *converged*: both agree on a claim or an act, and nothing in the lists, the crux or the open steps is left; *crux agreed*: there is a crux, or a denied link; *different sakes*: opposite acts, no denial and no crux, and each has named a sake the other has not; *open*: a claim passed on and denied, or an open step, and it waits on evidence for that claim.
- The page only suggests: either person may confirm any of the four, and *open* takes the claim it waits on evidence for, stored as a target is (autonomous).
- A confirmation is a line of the text after the last turn, `! NAME: ENDING`, and a turn after it drops it (autonomous, a new line of a format only these tools read).

## Decisions for the user

None.
