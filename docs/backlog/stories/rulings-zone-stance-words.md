---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Reads every hosted word of the stance word after `uom` (*contrary to*), fixes the say word's party the page already teaches, and asks the user what the grounds, a channel's source and offset, and a date are to the zone, then builds the rows.

The zone frame holds only the stance word, so every hosted word after `uom` is lost or misread; both ideas are cases of that one gap.

**Ideas:**

- `zone-channel-hosted-words.md`, *The hosted words of a zone's stance*:

  > After `uom` (*contrary to*), the stance word that names the zone can host words of its own, as it does in the unit list. The reader and the solver take only some of them:
  >
  > - **Grounds.** `zazozon vowurol uom theyom blarl zalazun vezuvel.` reads its grounds (`readHook`'s zone case, `src/interpret/read.ts:364`, lines 383 to 387), but `zoneOf` (`src/interpret/translate-say.ts:255`) has no row for a channel with grounds and leaves it: `left noRow hookJob:zone`, as the row `sentence.hookUnit.zone` says. What the grounds are to `against(T, channel(..))` is not stated.
  > - **A say word's party and a channel's source or offset.** The zone case reads no other hosted word (the comment at line 384), so `zazozon vowurol uom hwuvul blalazun.` reads as the rules' ban (`say(…)` with no party), where permission-consent.md makes the `bl-` word who says it; `uom thebam blalazur` and `uom thebam blawan` lose their source and offset.

- `engine-readings-awaiting-rulings.md`, *Engine readings that wait on a ruling*, its item 4 (item 3 went to `rulings-time-on-stance-words.md`, items 1, 2 and 6 to `rulings-replies-ability-restrictors.md`, item 5 to `rulings-bare-acts-and-questions.md`). The idea's opening:

  > Each sentence below parses, and the reader or the realizer then does something no page says it should. Probes of 2026-12-18 (`node scripts/parse.mjs`, `npm run -s realize -- view`):
  >
  > 4. **A date on a channel or PLAN after `uom`.** `zazozon vowurol uom thevum bl_#22,7.` and `… uom thagom bl_#22,7.` are realized without the date and the trip is still `ok` (`hookJob:zone`): the reader's zone frame holds only the stance word, so equal readings cannot see the date either. `dated-channel.md` says a date after a channel dates the event, and `contrary-to.md#channel-zone` says the channel after `uom` says nothing about how you know the claim; neither says what a date there dates.

**State at the refill (2026-12-19):** all hold, and the say-word case is worse than the idea says. The idea's example puts a `bl-` party on a `-l` word; permission-consent.md gives a `bl-` party only on `-m`. With `-m`, `zazozon vowurol uom hwuvum blalazun.` parses as `[contrary-to | [h-episode-event-FORBID-said | bl-Alazun]]` but reads `party speaker`: Alazun is lost and the speaker claimed, because `sayParty` (`src/interpret/read.ts:268-276`) runs at line 402, before any hosted word is set (the grounds are set at 407-409). Without `uom`, the same word reads `party blalazun (named)`. Grounds still leave `left noRow hookJob:zone` (`zoneOf` bails on `channel?.hosted` at `src/interpret/translate-say.ts:268`); `uom thebam blalazur` and `uom thebam blawan` read `inner (stance … "thebam")` with no source, offset or left. `zazozon vowurol uom thevum bl_#22,7.` realizes as `zazozon vowurol uom thevum.` (`trip: ok hookJob:zone`); the zone frame is `src/parse/scope.ts:598-601`, the realizer's `zoneStance` `src/realize/details.ts:217`, 224. Page text: the party is taught, permission-consent.md: "On `-m` that person is the speaker, unless a `bl-` word right after names someone else"; the grounds' reading is taught, `contrary-to.md#channel-zone`: "A channel that takes grounds keeps them after `uom`: `blarl` right after CLUES `theyom`, … + the next sentence = the fact the expectation rested on (`zazozon vowurol uom theyom blarl zalazun vezuvel.` = Azozon walks, contrary to what I worked out from the fact that Alazun sleeps)"; no page states a source, an offset or a date under `uom`.

**Decisions:**

1. **What the grounds are to `against(T, channel(..))`.** (a) `grounds(G, T)` beside it, as the unit list writes; (b) grounds of the channel, `grounds(G, channel(..))`; (c) left, as today. **Recommended:** (a), low: it matches the unit list, so one solver rule reads grounds wherever they stand; the page states the reading, not the term.
2. **A channel's source and offset after `uom`.** (a) Written as the unit list's channel writes them, inside `channel(..)`; (b) dropped with a left, until a page teaches them. **Recommended:** (a), low: the unit list already gives them a term, and a dropped source changes whose expectation the sentence goes against.
3. **A date after `uom` and a channel or PLAN.** (a) It dates the event, as after any channel, and the zone frame keeps it as the channel's hosted word; (b) it dates what the event goes against; (c) it is refused. **Recommended:** (a), low: no page gives a basis to choose, and (a) is the nearest to `dated-channel.md`; a learner's date is at least kept rather than dropped.

**The change.** Written for the recommended picks; the party fix needs no decision.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The reader.** In the zone case of `src/interpret/read.ts` (lines 386-413; the comment at 405-406), read every hosted word of the zone's stance as the unit list reads it (`hostedTerm`), and call `sayParty` (`read.ts:268-276`, now at 402) after the hosted words are set, so `zazozon vowurol uom hwuvum blalazun.` reads `party blalazun`.
3. **The solver.** In `zoneOf` (`src/interpret/translate-say.ts:255-280`, the bail at 268), a row per hosted word: the say word's party as `say(Who, …)`'s `Who`; a channel's source and offset as the unit list's channel writes them (decision 2); the grounds as `grounds(G, T)` beside `against(T, channel(..))` (decision 1). Update the row `sentence.hookUnit.zone` (`src/grammar/residue/contrary.ts`) to name what it reads. Reading probes for each case in the interpreter's tests.
4. **The date** (decision 3). Keep the date in the zone frame as the channel's hosted word (`src/parse/scope.ts:598-601`) and spell it in `zoneStance` (`src/realize/details.ts:217`, 224), so `zazozon vowurol uom thevum bl_#22,7.` comes back whole; one sentence on `docs/grammar/intermediate/contrary-to.md#channel-zone` saying the date dates the event. Under (c), a rejection row there instead.
5. State each new reading's classification key on its row, and run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/interpret/read.ts`, `src/interpret/translate-say.ts`, `src/grammar/residue/contrary.ts`, `src/parse/scope.ts`, `src/realize/details.ts`, `docs/grammar/intermediate/contrary-to.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
