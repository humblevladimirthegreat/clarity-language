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
Reads every hosted word of the stance word after `uom` (*contrary to*), fixes the say word's party the page already teaches, and asks the user what the grounds are to the expectation, what the solver does with a channel's source there, and what an offset or a date there dates, then builds the rows; it also gives a channel's source and the event's date a solver fact, without `uom` and after it.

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

**Review (2026-12-20):** four findings that move the picks. Probes with `node scripts/parse.mjs`, `node scripts/reading.mjs`, `npm run -s realize -- view` and `translate()`.

- Without `uom`, a channel with a `bl-` source, offset or date has no solver row either: `zazozon vowurol thebam blalazur.`, `… thebam blawan.` and `… thevum bl_#22,7.` are each `left noRow overlay:evidential:th`. The source lives only in the evidence layer (`evidenceOf`, `src/interpret/evidence.ts`), which a channel after `uom` does not feed, since there it says nothing about how you know the claim. The solver has no channel term with a source to copy.
- Without `uom`, `zazozon vowurol theyom blarl zalazun vezuvel.` writes `holds(ezuve(z(alazu)))` and `grounds(ezuve(z(alazu)),owuro(z(azozo)))`: the grounds support the claim. After `uom` they support the expectation the claim goes against. No solver rule reads `grounds(..)`: it is data (`src/interpret/translate.ts:818`), and row 87 already puts grounds on a term other than the claim, `grounds(E, view(H, T))`.
- The zone frame drops every hosted word, not only the date: `zazozon vowurol uom thebam blalazur.` and `zazozon vowurol uom thebam blugorum grugel.` both realize as `zazozon vowurol uom thebam.` with `trip: ok hookJob:zone`.
- `dated-channel.md#counting-from-now` puts an offset and a date in one place after a channel, and both date the event, so they are one decision. The sign rules already hold after `uom`: `zazozon vowurol uom thagom blazurom grubal.` is refused (PLAN `+` only), `… uom thagom blazurom grabal.` and `… uom thevum blazurom grubal.` parse.

**Items** (`docs/backlog/follow-ups.md`, added 2026-12-20 at the user's word, after the decisions):

- 2026-12-20 (user, review of `rulings-zone-stance-words`): the solver has no row for a channel with a `bl-` source, an offset or a date, though `evidentiality.md#source` and `dated-channel.md#counting-from-now` teach each reading: `zazozon vowurol thebam blalazur.`, `… thebam blawan.` and `… thevum bl_#22,7.` are each `left noRow overlay:evidential:th` (`wrapOf`, `src/interpret/translate-say.ts`, row 57 writes only `via(Id, Channel)`). The source reaches only the evidence layer (`evidenceOf`, `src/interpret/evidence.ts`). Give the channel term a source and the event a time, and let `zoneOf` write the same after `uom`, where `rulings-zone-stance-words` leaves them `noRow` too.

**Open decisions:**

1. **What the grounds are to the expectation.** After `uom` the grounds are the fact the expectation rested on (`contrary-to.md#channel-zone`), and the event goes against that expectation.
   - (a) `grounds(G, T)` beside `against(T, channel(..))`, as the unit list writes them.
   - (b) Grounds of the expectation, `grounds(G, channel(..))`, with `holds(G)` claimed.
   - (c) Left, as today.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (b). (a) would say the fact supports the event it went against, the reverse of the page's reading, and nothing needs the grounds on `T`, since no solver rule reads them. `G` is claimed, as it is without `uom`: the page calls it the fact.

   **User decision (2026-12-20):** (b). (a) would say the fact supports the event it went against, the reverse of the page's reading, and nothing needs the grounds on `T`, since no solver rule reads them. `G` is claimed, as it is without `uom`: the page calls it the fact.

2. **A channel's `bl-` source after `uom`.** The solver has no term for a channel's source without `uom` either.
   - (a) A new source term inside `channel(..)`, for the zone alone.
   - (b) The reader, the zone frame and the realizer keep the source, and the solver leaves it `noRow`, as it leaves a channel's source without `uom`.
   - (c) Dropped, as today.

   **Class:** autonomous, Combining readings.
   **Recommendation (medium):** (b). (a) would give the zone a term the plain channel lacks; a term for both is a follow-up in `docs/backlog/follow-ups.md` (2026-12-20). (c) loses the source while the round trip says `ok`. The source never changes whose expectation it is: that is the holder word's job (`uom thebamalazun`).

   **User decision (2026-12-20):** (b). (a) would give the zone a term the plain channel lacks; a term for both is a follow-up in `docs/backlog/follow-ups.md` (2026-12-20). (c) loses the source while the round trip says `ok`. The source never changes whose expectation it is: that is the holder word's job (`uom thebamalazun`).

3. **An offset or a date after `uom` and a channel or PLAN.** `dated-channel.md` puts an offset and a date in one place after a channel.
   - (a) Either dates the event, as after any channel, and the zone frame keeps it as the channel's hosted word.
   - (b) It dates what the event goes against.
   - (c) Refused.

   **Class:** review later, New learning.
   **Recommendation (medium):** (a). It is the reading `dated-channel.md` gives after any channel. Its one counter-case, an offset on a channel used as a comparison bar dating the bar (`zazozon thevum blazurom grubal zol guzemel.`), does not carry over: a bar is another situation, while the expectation after `uom` is about this event, so dating the event and dating what it goes against give one time.

   **User decision (2026-12-20):** (a). It is the reading `dated-channel.md` gives after any channel. Its one counter-case, an offset on a channel used as a comparison bar dating the bar (`zazozon thevum blazurom grubal zol guzemel.`), does not carry over: a bar is another situation, while the expectation after `uom` is about this event, so dating the event and dating what it goes against give one time.

4. **The facts for a channel's source and the event's date** (the follow-up). The solver has no time term anywhere, and a channel's `bl-` source, offset or date reaches only the evidence layer (`evidenceOf`, `src/interpret/evidence.ts:69`); row 57's `wrapOf` (`src/interpret/translate-say.ts:119`) writes only `via(Id, Channel)` (`kind: "via"`, `src/grammar/knowing/holder.ts:34`).
   - (a) Data facts on the reading beside `via`: `source(Id, S)` for a `bl-` source, `at(Id, When)` for an offset or a date, `When` spelled from the value the number frame already holds (`src/interpret/value.ts`); no rule reads them yet.
   - (b) A wider channel term, `channel(Gloss, H, S, When)`, everywhere a channel term is written.
   - (c) Left `noRow`, as decision 2 has it.

   **Class:** autonomous, Combining readings.
   **Recommendation (medium):** (a). Facts keyed by the reading change no term already written: `against(T, channel(Gloss, H))` and every `view(H, T)` keep their shape, so the zone and a plain channel write the same facts with no other row moving. (b) changes every channel term for two fields no rule reads. (c) is what the follow-up asks to end. Neither fact changes whose view it is or what holds: that stays the holder's and the channel's job (decision 2's reason).

   **User decision (2026-12-20):** (a). Facts keyed by the reading change no term already written: `against(T, channel(Gloss, H))` and every `view(H, T)` keep their shape, so the zone and a plain channel write the same facts with no other row moving. (b) changes every channel term for two fields no rule reads. (c) is what the follow-up asks to end. Neither fact changes whose view it is or what holds: that stays the holder's and the channel's job (decision 2's reason).

**The change.** Written for the user's picks (2026-12-20); the party fix needs no decision. Step 5 is the follow-up, under decision 4.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The reader.** In the zone case of `src/interpret/read.ts` (lines 386-413; the comment at 405-406), read every hosted word of the zone's stance as the unit list reads it (`hostedTerm`): a say word's party, a channel's source, offset or date, and the grounds. Call `sayParty` (`read.ts:268-276`, now at 402) after the hosted words are set, so `zazozon vowurol uom hwuvum blalazun.` reads `party blalazun`, as it does without `uom`.
3. **The zone frame and the realizer.** Keep every hosted word of the zone's stance in the zone frame (`src/parse/scope.ts:598-601`) and spell it in `zoneStance` (`src/realize/details.ts:217`, 224), so `zazozon vowurol uom thevum bl_#22,7.`, `… uom thagom bl_#22,7.`, `… uom thebam blalazur.`, `… uom thebam blugorum grugel.` and `… uom theyom blarl zalazun vezuvel.` each come back whole. A round-trip probe for each.
4. **The solver.** In `zoneOf` (`src/interpret/translate-say.ts:255-280`, the bail at 268), replace the bail on `channel?.hosted` with a case per hosted word:
   - the say word's party as `say(Who, …)`'s `Who` (`zazozon vowurol uom hwuvum blalazun.` → `against(owuro(z(azozo)),say(alazu,v,u,u,m))`);
   - the grounds (decision 1): `holds(G)` and `grounds(G, channel(Gloss, H))` beside `against(T, channel(Gloss, H))`, under `groundsOf`'s checks (a plain clause after `blarl`, no list), so `zazozon vowurol uom theyom blarl zalazun vezuvel.` leaves nothing;
   - a source, an offset or a date (decisions 2 and 3): the facts step 5 adds, written as a plain channel's are.
   Update the row `sentence.hookUnit.zone` (`src/grammar/residue/contrary.ts`) and the doc comment above `zoneOf` to name what it reads. Reading probes for each case in the interpreter's tests.
5. **A channel's source and the event's date, without `uom` and after it** (the follow-up, decision 4). Check first that it holds: `node scripts/reading.mjs` and the solver probe give `left noRow overlay:evidential:th` for `zazozon vowurol thebam blalazur.`, `zazozon vowurol thebam blawan.` and `zazozon vowurol thevum bl_#22,7.`. Then, in `wrapOf` (`src/interpret/translate-say.ts:119`), beside the channel's `via(Id, Channel)`, write the source and the date as decision 4 settles them, reading the hosted words as `evidenceOf` does (`src/interpret/evidence.ts:69`) rather than finding them again; give each a rule kind in `src/grammar/types.ts:958` beside `via`, and a `solve` cell on the row that owns the channel (`src/grammar/knowing/channels.ts`, row 1's program at 51). `zoneOf` writes the same facts for the zone's channel (step 4). Reading probes for the three sentences above and for each with `uom`; none leaves `noRow`, and `src/interpret/solve-questions.ts:368-376`, which skips a question's own `via`, skips the new facts the same way.

6. **The pages.** Each sentence goes where its forms are already taught (`npm run -s lint:forward-links`, 2026-12-20: `evidentiality.md#source` comes before `contrary-to.md#channel-zone`, and `dated-channel.md#counting-from-now` after it).
   - On `docs/grammar/intermediate/contrary-to.md#channel-zone`, beside the grounds sentence: a channel after `uom` keeps its source, as it does without `uom` (`zazozon vowurol uom thebam blalazun.` = Azozon walks, contrary to what Alazun told me). Update the section's agent summary.
   - On `docs/grammar/intermediate/dated-channel.md#counting-from-now`, beside the date-in-the-offset's-place sentence: after `uom` and a channel or PLAN, an offset or a date still dates the event, under the channel's own sign rule (`zazozon vowurol uom thevum blazurom grubal.` = Azozon walked yesterday, contrary to what I remember), a link back to `contrary-to.md#channel-zone`. Update the section's agent summary.
7. State each new reading's classification key on its row, and run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/interpret/read.ts`, `src/interpret/translate-say.ts`, `src/interpret/evidence.ts` (read only, unless step 5 shares its walk), `src/interpret/solve-questions.ts`, `src/grammar/types.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/residue/contrary.ts`, `src/parse/scope.ts`, `src/realize/details.ts`, the interpreter and round-trip tests, `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/intermediate/dated-channel.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
