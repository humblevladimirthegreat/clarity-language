**Status:** IN PROGRESS, 2026-12-22, phase 1 done.

**Landable cut:** C1: D2 and D3 hold through it (C2 too: D1's cases 2 to 4 hold).

## Work map

- D1a (probe case 1, `zuwen vowurol.` / `? zuwen vowurol.` answers `yes`, item 15): C3, open.
- D1b (probe case 2, the channel date answers a question with `h_#22,7`, item 18): C1, holds (see **Decisions settled** 1 for the question it asks).
- D1c (probe cases 3 and 4 with `--terms at`, an `at(…)` term in both programs, item 19): C2, holds.
- D2 (`reading.mjs 'zazozon werulal wal guzemel.'` puts `werulal` in the restrictor's occasions, item 23): C1, holds.
- D3 (`realize -- view 'zazozon werulal wal guzemel.'` gives `trip: ok`, item 23): C1, holds.
- D4 (`sweep -- --diff`: the `self asserted:unknown` lines of item 15 gone): C3, open.
- D5 (`engine-diff -- --diff`): run again at the landing, open. Phase 1's run gave 4 differences, all `read: output changed` on `/w/` occasion sentences (`zazozon werulal wal guzemel.`, `zalazun wanurul wal gwozeduyol.`, `zazozon werulal wanurul wael guzemel.`, `zazozon werulal wanurul wel guzemel.`), as C1 meant; solve and realize unchanged.
- D6 (`npm test -- src/interpret/cli.test.ts`, item 16): C4, open.
- D7 (`npm test -- src/interpret/run.test.ts`, item 41): C6, open.
- D8 (`verify -- --changed`): every cluster, open; phase 1's full `verify` passed.

Item 26 (C5) has no Done item of its own; D8 covers it.

- C1 (D1b, D2, D3; items 46, 18, 23): landable.
- C2 (D1c; item 19): landable.
- C3 (D1a, D4; item 15): landable.
- C4 (D6; item 16): landable.
- C5 (item 26): landable.
- C6 (D7; item 41): landable.

## Done items that hold

- D1b: phase 1, `src/interpret/translate-holder.test.ts` (*a source, an offset or a date is data*): `zazozon vowurol thevum bl_#22,7.` and `zazozon vowurol thevumalazun bl_#22,7.` answer `zazozon vowurol h_#22,7.` and `zazozon vowurol thevumalazun h_#22,7.` *yes*.
- D1c: phase 1, the same test: `zuwen thagom bl_#22,7 vudurul.`, `zuwen thagom blazurom grabal vudurul.` and `zazozon thebamazozon thagom bl_#22,7 vowurol.` write `at(…)`; probe `tmp/scratch/engine-follow-ups-probe.txt` with `--terms at`.
- D2: phase 1, `src/interpret/read-degree.test.ts` (*grades a /w/ restrictor …*).
- D3: phase 1, `npm run realize -- view` gives `trip: ok` on it and five neighbours; `src/round-trip/round-trip.test.ts`.

## Closed files

- `src/interpret/read-clauses.ts`
- `src/interpret/read-context.ts`
- `src/interpret/read-terms.ts`
- `src/interpret/read.ts`
- `src/interpret/types.ts`
- `src/interpret/value.ts`
- `src/interpret/translate-say.ts`
- `src/realize/terms.ts`
- `src/grammar/knowing/channels.ts`
- `src/grammar/restrictors/core.ts`
- `src/grammar/fixtures/expand-rows.jsonl`
- `src/interpret/read-degree.test.ts`
- `src/interpret/translate-holder.test.ts`
- `src/round-trip/round-trip.test.ts`
- `docs/grammar/intermediate/evidentiality.md`

## Clusters left

1. C3 (D1a, D4, D5, D8; item 15): the story's step 1 does not fix it (see **Facts**). The change: carry a question's asker into the translator, so its first person is the asker's `sp(…)`. Files: `src/interpret/solve-questions.ts` (`prepare`, line 102, its `translate(…)` call at 117), `src/interpret/translate.ts` (`translate`, near 1366, where `turnOf` is filled; `persons` at 197), `src/interpret/translate-types.ts` (`TranslateOptions`, line 8), `src/interpret/solve.ts` (`SolveOptions`, line 38), `src/interpret/self-answer.ts` (`ask`, lines 125 to 133: pass the asker to `readQuestion` and to `follows`), `src/interpret/probe.ts` (the question at line 136 asked by the case's speaker, `speaker` by default, line 83, so D1a's probe answers), and `scripts/lib/sweep.test.ts` (*self-answer counts*, lines 76 to 104: its fixture's miss `zuwen gonumul.` will self-answer; `zazozon werulal wal guzemel.` misses as `left` instead). Then `npm run sweep -- --diff` for D4.
2. C4 (D6, D8; item 16): `src/interpret/cli.ts` (`glossOf` near 260, `formatLog` near 293), `src/interpret/cli.test.ts`.
3. C5 (item 26): `src/interpret/predicate-fns.ts:85`.
4. C6 (D7; item 41): `src/interpret/run.ts` (near 401), `src/interpret/run.test.ts`, `src/assert.ts` (read only, `invariant`).

## Open files

none.

## Facts

- Item 15's cause: the translator writes a question's *I* as the bare constant `speaker`, the statement's as `sp("speaker")`, so they never match. A question reading's id is `?<id>` (`prepare`, `solve-questions.ts:111`), never in `Translator.turnOf`, and `persons` then calls `turnPersons(undefined, …)` (`src/interpret/log.ts:397`), which gives `{ speaker: "speaker", listener: "listener", we: "we" }`. Passing `{ speaker }` to `readQuestion` changes nothing (tried and reverted in phase 1). `run.ts:385` passes `session.speaker` to `readQuestion` and meets the same gap. `self-answer.ts`'s `ask` logs its turn under the speaker `"speaker"`; `probe.ts` logs a case's turns under `speaker` unless a `Name:` line sets one.
- `wordValues(word: LexWord)` (`read-context.ts`) takes no `tables` now; `clauseListValues(join)`, `clauseGroups(first, links)`, `topicLink(word)` and `frameOf(key, word, here)` dropped the `tables` that only fed it.
- `Detail.label?: LexWord` (`types.ts`): the label a wordless date of the claim stands for (`channelDate`, `read.ts`); `detailNumber` (`value.ts`) returns it first, so the solver spells and matches the date as `h_#22,7`'s while the word keeps its one place (the coverage ratchet in `src/interpret/sweep.test.ts` counts a word in two places as doubled).
- `planFacts(tr, intention, ctx)` (`translate-say.ts`, not exported): row 93 on PLAN, called from `wrapOf`'s intention paths; PLAN only (`overlay:plan:th`), and only for a hosted number or a thing with an `amount` detail.
- A `/w/` restrictor's frame points at its occasions (`Frame.occasions`): the unbroken run of plain `slot:w` degree details right before it, which stay on the adjective (`wOccasions`, `read-terms.ts`); a degree word right before it grades it instead. `restrictorOnAdjective(frames, pos, tables)` (`src/realize/terms.ts`) writes them right before the restrictor and the adjective's other `/w/` words before them. The story's step 4 named `src/realize/frames-occasion.ts`; the adjective's restrictor is written in `terms.ts`, and `frames-occasion.ts` writes only an `/h/` one or a `/w/` one standing alone as a reply.
- Approach check: none called for (no recipe repeated three times; `channelFacts` has one earlier set of call sites, `8d046ba74`).

## Decisions settled

1. **D1's case 2 asks inside the holder's view** (autonomous, Following the grammar). `zazozon vowurol thevumalazun bl_#22,7.` is Alazun's memory, and holder.md#what-belongs-to-the-holder says the event is the holder's and not asserted, so `? zazozon vowurol h_#22,7.` stays *unknown* as `? zazozon vowurol.` does there. The check asks `? zazozon vowurol thevumalazun h_#22,7.` (*yes*), and the speaker's own channel, `zazozon vowurol thevum bl_#22,7.` / `? zazozon vowurol h_#22,7.` (*yes*), carries the story's case as written.
2. **A channel's date names its label rather than taking its word** (autonomous, Code shape). The story's step 2 (`words: [label.word]`) put the word in two places, which the coverage ratchet fails as a doubled word; `Detail.label` gives `detailNumber` the word with no second place.
3. **A `/w/` restrictor's occasions stay on the adjective, the frame pointing at them** (autonomous, Following the grammar), as an `/h/` restrictor's stay on the claim (the restrictors row note, `Frame.occasions`), so every walker of the adjective still meets the word; the story's step 4 had them leave the adjective.
