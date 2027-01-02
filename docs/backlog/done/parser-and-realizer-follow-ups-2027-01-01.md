---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 8 follow-ups in what the parser takes, refuses and glosses, and in what the realizer can write back.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: each parser item there changes a grammar row with its parser, or leaves one as it is with a reason.

The first two items of Part 1 are one fault, told twice. Only the second still holds: a side word refuses `blarl` on both letters today. The user has settled which side changes (**Open decisions**, 1).

Parts, in order: Part 1, The parser and the gloss; Part 2, The realizer.

## Part 1: The parser and the gloss

**Items:**

- 2026-12-29 (`rulings-nouns-and-describing-words`, phase 1): a side word on `/h/` takes fewer landmarks than the same word on `/ɡ/`: `zodozel gewuhothel blarl.` and `zodozel gewuhothel blral.` parse, where `zodozel vehohel hewuhothel blarl.` is refused (`standInHost`) and `zodozel vehohel hewuhothel blral.` too (`hostedJob`). `viewpoint.md#landmark-facing` says that the word always takes a `/b/` landmark and names no such limit; the claim in `src/grammar/roles/core.ts` tries every landmark on `/ɡ/` alone.
- 2026-12-29 (`rulings-nouns-and-describing-words`, phase 1): a side word on `/h/` takes fewer landmarks than the same word on `/ɡ/`: `zodozel gewuhothel blral.` parses, where `zodozel vehohel hewuhothel blral.` is refused (`hostedJob`). `viewpoint.md#landmark-facing` says that the word always takes a `/b/` landmark and names no such limit; the claim in `src/grammar/roles/core.ts` tries every landmark on `/ɡ/` alone.
- 2026-12-31 (`rulings-stances-and-viewpoint`, phase 1): two sentences say more than their claims try: `viewpoint.md#gravity` (*After `th`, a gravity word never takes a reach vowel*) is tried with all three gravity roots on `/ɡ/` alone, and with `abuho` alone on `/h/` and `/z/`; and `notional.md#notional-as-if-framing` (*Only a date goes in `/b/`*) tries no `rue` number, and of the `re` ones with digits only `bl_5`.
- 2026-12-30 (`rulings-numbers-and-spans`, phase 2): an island left open in a cite with no `|` parses, and its gloss drops the brace without a word (`zazozon d[zalazun vayebel { hogugem dodozel] vezuyol.` gives `v-see | h-possibility | d-dog`), where the same words in an aside are refused (`islandUnclosed`). `enforceSpanInside` in `src/parse/enforce.ts` checks each word of a cite and not its braces: refuse one left open there too, unless `#` marks the wording as faulty.
- 2026-12-30 (`parser-and-writers-follow-ups-2026-12-29`, phase 2): a list whose last item has a tag and then a hook pair gets a flat gloss, with no brackets: `zodozel zogozel zwol om blahelan zal vowurol.` prints `z-dog | z-cat | z-tag.O | used-by | bl-Ahelan | z-and | v-walk`, where `zodozel zwol om blahelan vowurol.` nests, so the realizer can't write it back (`gap:noSpell`). `npPackage` and `fences` place the pair by `pairOn` in `src/parse/gloss-structure.ts`, and `wellFormed` drops the tree.

**Files:** `src/grammar/roles/core.ts`, `src/parse/enforce.ts`, `src/parse/gloss-structure.ts`

## Part 2: The realizer

**Items:**

- 2026-12-30 (`parser-and-writers-follow-ups-2026-12-29`, phase 2): three sentences the parser takes that the realizer has no rule for: an untagged list with a hook on its left (`zazozon vezuyol bodozel bogozel bal el blohahal.`, `sharedHook` in `src/realize/terms-list.ts`), a name and then a new noun before a join on `-r` (`zazozon dalazun dodozem der vezuyol.`, `binderFrame` in `src/realize/frames-binder.ts`), and a hook after a verb's own sentence (`zalazun varn ul vehohel.`, *a hook after a /verb/ part the claim does not have*).
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C2): the realizer has no rule for a quote that is a `/w/` restrictor's occasion (`zalazun w[azozon] wal guzemel.`, `unit:writingSpan on lexReading:restrictor:nextDescriber`, `degreeLeaf` in `src/realize/terms.ts`).
- 2026-12-31 (retro of `matcher-compares-verbs-first.md`): the stored round-trip record is behind `main`: `npm run round-trip -- --check` passes but lists 9 newly passing texts (ok 2526 to 2535), so a story that changes nothing has to run it again on the old code to place them. Run `npm run round-trip -- --lower` and commit `src/round-trip/round-trip-ratchet-ok.txt`.

**Files:** `src/realize/terms-list.ts`, `src/realize/frames-binder.ts`, `src/realize/terms.ts`, `src/round-trip/round-trip-ratchet-ok.txt`

## Dropped

- 2026-12-29 (`rulings-nouns-and-describing-words`, phase 1), the first of the two items that start *a side word on `/h/` takes fewer landmarks*, the one with `blarl`: what it says of `blarl` no longer happens. On `fe38ca88c`, `node scripts/parse.mjs --rejections` refuses `zodozel gewuhothel blarl.` (`blNoHost`) as it refuses `zodozel vehohel hewuhothel blarl.` (`standInHost`), so both letters take the same landmarks there. What it says of `blral` is the second item, which is built.
- 2026-12-31 (retro of `matcher-compares-verbs-first.md`), *the stored round-trip record is behind `main`*: already fixed. `1369acd1e` ran `npm run round-trip -- --lower`, and on `fe38ca88c` `npm run round-trip -- --check` says `ok 2536 → 2536` and lists no newly passing text.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences are tests or claims, a newly refused spelling is in `docs/meta/unassigned-reserved.md`, and each refusal of a fixed item has a rejection id whose message names its cause
- Part 1: a side word refuses an offset from now and a date on `/ɡ/` as on `/h/`, a claim tries each on both letters, and D-103 in `docs/meta/design-decisions.md` names the `/ɡ/` side words
- Part 1: `npm run claims` passes
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fixed item's sentences are tests that the realizer writes back
- Part 2: `npm run round-trip -- --check` passes and lists no newly passing text
- `npm run engine-diff -- --diff` changes only what a fixed item names
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`

## Open decisions

1. **What a side word takes as its landmark.** A side word (an arrow root, `th`, then `e`) takes an offset from now or a date on `/ɡ/` and refuses both on `/h/` (`hostedJob`): `zodozel gewuhothel blral.` parses and `zodozel vehohel hewuhothel blral.` does not, and the same holds for `blrul`, `blugorum grugel` and `bl_#22,7`. `viewpoint.md#landmark-facing` says that the word always takes a landmark, "because the landmark is where the facing comes from", and a time has no front.
   - (a) Refuse an offset and a date after a side word on `/ɡ/` too, so that both letters take the same real landmarks, as D-103 has it for `/h/`.
   - (b) Take them on `/h/` too. This goes against D-103, and no page gives *on later's left* a meaning.

   **Class:** blocking, Language goals.
   **Recommendation (high):** (a). The learner has one rule for both letters, and a sentence that means nothing is refused with a message that says what the word takes. It settles side words alone: what other relation words take is asked in `offset-after-a-relation-word.md`.

   **User decision (2027-01-02):** (a). The learner has one rule for both letters, and a sentence that means nothing is refused with a message that says what the word takes. It settles side words alone: what other relation words take is asked in `offset-after-a-relation-word.md`.
