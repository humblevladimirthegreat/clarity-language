# Handoff: argument-sides

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).
**Landable cut:** none (nothing is built yet).

## Work map

The items, in the order of the story's Definition of Done:

- D1 (`src/argument/` browser-safe, reads readings, asks `standing.ts`): C2, C3, open
- D2 (the exchange reads from and writes to its text): C1, open
- D3 (`reading ask` reads the file; the conversation parser in a browser-safe module): C1, open
- D4 (both people known from the first turn; `we-plain`): C1 for the log, C3 for the list, open
- D5 (one row of the sides table for each claim, a test a row): C2, open
- D6 (the same-claim rule): C3, open
- D7 (each list has a test, with both people's words and evidence): C3, open
- D8 (`narrower` on no list, `another-dog` as *Might be the same*): C3, open
- D9 (`yuol` is a no to the sentence): C2, C3, open
- D10 (*not checked*): C2, C3, open
- D11 (the trial's exchanges as fixtures): C3, open
- D12 (a command prints the lists): C4, open
- D13 (`docs/meta/argument-map.md`, the `AGENTS.md` row): C5, open
- D14 (`engine-diff -- --diff` shows no reading changed): C5, open
- D15 (`verify -- --changed` passes): C5, open

The clusters:

- C1 (D2, D3, D4): landable. The exchange's text, the conversation parser in its own module, the log's participants.
- C2 (D1, D5, D9, D10): landable. What each person holds, with the standing table's hinge past a period.
- C3 (D1, D4, D6, D7, D8, D9, D10, D11): landable. The same claim, the lists, the trial.
- C4 (D12): landable. The command.
- C5 (D13, D14, D15): landable. The page, the `AGENTS.md` row, the final checks.

Forecast: C1 about 15k, C2 25k, C3 30k, C4 10k, C5 15k, so one or two phases; the size of 2 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D2, D3, D4): `src/interpret/conversation.ts` (new), `src/interpret/cli.ts`, `src/interpret/probe.ts`, `src/interpret/log.ts`, `src/interpret/log.test.ts`, `src/interpret/cli.test.ts`, `src/interpret/browser.ts`, `src/argument/exchange.ts` (new), `src/argument/exchange.test.ts` (new)
- C2 (D1, D5, D9, D10): `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/match.ts`, `src/argument/sides.ts` (new), `src/argument/sides.test.ts` (new)
- C3 (D1, D4, D6, D7, D8, D9, D10, D11): `src/argument/same.ts` (new), `src/argument/same.test.ts` (new), `src/argument/lists.ts` (new), `src/argument/lists.test.ts` (new), `src/argument/trial.test.ts` (new), `src/argument/fixtures/trial.txt` (new), `src/argument/browser.ts` (new), `src/browser-entries.test.ts`
- C4 (D12): `src/argument/cli.ts` (new), `src/argument/cli-args.ts` (new), `src/argument/cli.test.ts` (new), `scripts/argument.mjs` (new), `package.json`, `scripts/lib/run-bundled.test.ts`, `scripts/lib/story-areas.ts`
- C5 (D13, D14, D15): `docs/meta/argument-map.md` (new), `AGENTS.md`, `docs/meta/interpreter.md`, `docs/backlog/follow-ups.md`

## Open files

None.

## Facts

- `match` compares claims only: no plural, no frame, and a `vul` verb list fits its bare verb one way only (`deniedMember`). So the same-claim test strips the denial first and compares plurals and the frames that say what a claim covers.
- `Link.kind` `polar` (with `values.series`, `values.ending`) and `standInBack` (`darth`) point at the sentence a reply answers (`to`).
- `standingOf` tells a source or a quote (`told` with a `frame`) from the content of a verb in `-rn` (`told` with a `link`).

## Decisions settled

- The two names (Autonomous, code shape): two lines at the top, `A:` and `B:`, each a name with nothing after it. `parseConversation` already takes such a line as setting the speaker and no turn, so an older reader reads the file too.
- A target's line (Autonomous, code shape): `> 1 5-6`, the turn and its words, both counted from 1, before the turn that replies.
- A person's latest word on a claim is where they stand (Autonomous, following the epic): `self` lists the claim under *One of you denies* and no longer under *You both accept*, since the epic shows nobody's contradictions to the other person.
- Two claims that differ in number (one dog, several) or in a frame that says what they cover (*always*, *every*) are not the same (Autonomous, following the grammar): `match` reads neither, and a list that took them as one would invent an agreement.
- `yaol` holds the sentence; `yaom` and `yaor` hold nothing (Autonomous, following `polar-inventory.md#the-six-polar-words`): `yaor` accepts without committing, and a soft yes taken as a full one would invent an agreement.
- A hinge's condition past a period (`docs/backlog/follow-ups.md`, `argument-told-claims`, phase 1) is fixed in `standing.ts` (Autonomous, following `dependents.md`): the lists would otherwise say a person holds what they only supposed.
