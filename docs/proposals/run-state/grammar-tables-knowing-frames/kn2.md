# KN2: channel rows (evidentiality.md)

Rows in `src/grammar/knowing/channels.ts`. Each difference below is logged, not acted on: the row follows the engine. Repro lines run `node scripts/parse.mjs --check-lexicon` in the KN2 worktree.

## evidentiality.md

### Evidentiality {#evidentiality} and Forecasts {#forecast}

- **D1** *A claim that something will happen is a **forecast**: a channel plus a later offset, so a forecast always says how you know.* (#evidentiality) and *Because a forecast needs a channel, it always says what it rests on* (#forecast). `'verulal thomam blral.'` → `v-rain | [th-MAY | bl-later]`; `'verulal theyum blral.'` → `v-rain | [th-NOTIONAL | bl-later]` (both accepted; neither is a channel). The same gap as kn1.md D2. Judged `prose.pending` (2 sentences).

### Evidence clause (`blarl`) {#evidence-clause}

- **D2** (an error message, not a page sentence) The page says the three reasoned channels take `blarl` (CLUES, PATTERN, DEDUCED). The parser accepts all three (`'zalazun vabuvul thanam blarl zazozon vozumul.'` → `z-Alazun | v-punch | [th-DEDUCED | bl-that-clause] | z-Azozon | v-scream`), but its error for another channel names only two: `'zalazun vabuvul thebam blarl zazozon vozumul.'` → `ERROR thebam blarl: a hosted stand-in is `blarl` after a listed hinge, a clues / pattern channel, like (`hewem`), or an /h/ hooked join — dependents.md#dependent-clauses`. The rejection cites dependents.md, not this page.

## Fields

- **F1** a number body's value (`NumberBody.digits` counts digit syllables). Holds back `handDepth` (2 rows, `th#1` closed D-38 and digitless non-blank open; predicate `enforceStanceNumber`).
- **F2** a slot that is any of several sets (KN1's F4): LIVE or MEMORY. Makes `handDepthChannel` two rows (`parser.MEMORY_CHANNELS`, `parser.LIVE_CHANNELS`); the clause-wide pairing stays the predicate `enforceHandDepthChannel`, since a partner with `scope: "clause"` would run in enforce-rows.ts beside the code.
- **F3** a slot that leaves out some members of a set (the REPORTED channels of `overlay.evidential`), plus KN1's F2 (a holder's host exempt) and a scope for *the clause of a directive act word*. Holds back `directiveChannel` (predicate `enforceDirectiveRemarks`, shared with `directiveMay` and `directiveMirative`).
- **F4** a slot that names a closed root (`CLOSED.record`, `CLOSED.scroll`). Holds back `retiredChannelRoot` (predicate `retiredChannelRoot`, as `retiredSomeone`).
- **F5** a slot for a hosted stand-in by its ending (`blarl`, ending `rl`) and a reader key, not a parser rule. `stance.channel.grounds` names the reader function `hostedTerm` (read-terms.ts), as `slot.newMember` names `newMemberHead`.
