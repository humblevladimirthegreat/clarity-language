# rulings-realizer-placement: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.
**Landable cut:** none (no cluster is committed yet).

## Work map

The six reproductions of the story, checked with `npm run realize -- view` on 2026-12-18: (1) `aon blabowum` and (2) `zazozon ael bl_9 oel bl_17 vowurol.` and (3) `zazozon dogozelx grazal al grawal vayebel.` are `noRule`; (4) `zazozon hadurom zalazun zol vowurol.`, (5) `zalazun der godozer gubulel vayebel.` and (6) `zazozon gadamul ar guzemel.` are `noSpell`. The variant tally on 2026-12-18: 22 trips *a titled extra-noun hook with nothing before it*, 12 *a hook after a /g/ part the claim does not have*, 6 *an extra-noun hook on the left*, and 24 `noSpell` *gloss does not round-trip*, of which 23 attach a word otherwise (12 an `/h/` word after a rank join, 3 a `/th/` word after a rank join, 6 a `/ɡ/` predicate after the verb, 2 a point-back hook after the predicate) and 1 is a label (`yel thur zazozon vowurol.`: `th-something-else` against the glosser's `th-why-else`), not placement.

- D1 (each reproduction trips `ok`): C1, checked in C3.
- D2 (`extraNounDetail` has no host-part guard, places each hook where its row allows): C1.
- D3 (the realizer tries the next position when its line attaches a word otherwise, with a test on `zazozon hadurom zalazun zol vowurol.`): C1.
- D4 (`--variants --all-gaps` lists none of the three hook reasons and no attaching `noSpell`): C1, checked in C3.
- D5 (each row whose preferred place read back otherwise ruled on its row, ledger lines): C2.
- D6 (`realizer.md` *Canonical choices* says how a placement is checked): C2.
- D7 (`engine-diff --diff` shows only the named differences): C3.
- D8 (`grammar-rows --check`, `unassigned-rows --check`, `grammar-rows --rulings`): C3.
- D9 (both ratchets lowered, both `--check` pass, moved keys named here): C3.
- D10 (`npm run build` clean, broken stamps confirmed): C3.
- D11 (`verify --changed` passes): C3.

- C1 (D1, D2, D3, D4): landable.
- C2 (D5, D6): landable.
- C3 (D7, D8, D9, D10, D11): landable.

Forecast: C1 about 66k (`outline --cluster`, with probes), C2 about 30k, C3 about 20k: one context, plus the close phase for a story that changes grammar rows, so 2 phases, the story's `size`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, placement in the realizer** (D1, D2, D3, D4): `src/realize/details-place.ts`, `src/realize/details-place.test.ts`, `src/realize/details.ts` (`placeDetails`, the extra-noun groups), `src/realize/claim.ts` (`bodyPieces`: the `/ɡ/` hook after a role's adjective at the `attached` throw, about line 411; the filled positions kept so a word can move), `src/realize/body-order.ts` (the fallback table), `src/realize/realize.ts` (`realize`: the retry after `spellGloss`), a new `src/realize/placement.ts` with `src/realize/placement.test.ts`.
2. **C2, the rows and the doc** (D5, D6): the rows of each preferred place that read back otherwise, `sentence.unit.hCoord` (`src/grammar/clause/modifiers.ts`), `sentence.unit.predicate` (`src/grammar/predication/core.ts`), the extra-noun hook row (`src/grammar/hooks/core.ts`, about line 195), the point-back hook row (`src/grammar/hooks/in-clause.ts`, about line 111), and the stance row the `/th/` move names; a page sentence where no page says why; `src/grammar/agent-rulings.tsv`; `docs/meta/realizer.md` (*Canonical choices*, lines 34 to 44).
3. **C3, the checks** (D7, D8, D9, D10, D11): `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt` (and their notes files if a key is accepted), the engine-diff against the start record saved with the phase 1 baseline (`--harness`), the build, the full `verify`.

## Open files

None.

## Facts

- The start record for `engine-diff --diff` was saved by phase 1's baseline (`verify --baseline --reuse --snapshot --harness`) on 2026-12-18.
- `spellGloss` (`src/realize/realize.ts`) is the check a placement passes: the spelled line's morph gloss must equal the realized gloss (`resolve` in `src/parse/gloss-assemble.ts`), else `noSpell` *gloss does not round-trip*.
- Spellings probed on 2026-12-18 with `npm run realize -- spell`, each reading back: `[z-Azozon | z-Alazun | z-rank/more] | v-walk | h-haste`, `z-Alazun | [d-anything | g-←dog] | g-black | v-see`, `[z-Azozon | g-tired] | in.there | g-sleepy`, `[z-Azozon | z-rank/more] | v-arrival | b-some-label | th-plan-itinerary`, `z-Azozon | v-walk | [on | [bl-_9 | [toward | bl-_17]]]`, `[using.named | bl-house] | z-Azozon | v-walk`, `z-Azozon | [d-cat-x | g-five] | including | g-plus-infinity | v-see`. A `/ɡ/` word right after the verb is rejected (`predication.md#property-is-adj`); `zazozon vowurol aon blohahal.` reads `NAME[v-walk | using | bl-house]`.

## Decisions settled

1. **How a placement is checked and moved** (autonomous, *Following the grammar* and *Code shape*). The row's `preferSlot` stays the first place tried. When `spellGloss` finds the line does not read back, the realizer moves one word at a time to the next position a fallback table in `body-order.ts` allows for its position, each entry citing the page that allows the word there, and keeps the first gloss that spells; a word with no such position stays a gap under its own key. The check is the gloss round trip the realizer already runs, as the story's change 2 says.
2. **A titled `-n` hook with nothing before it** (autonomous, *Following the grammar*): written as the glosser glosses it, the hook's own label and its landmark in one unit (`[using.named | bl-house]`), placed by its row; after the verb it titles the verb, so the fallback puts it first in the body (`hooks.md#discourse-hooks`: a hook at the front with a `bl-` word after it is an extra-noun hook).
3. **An extra-noun hook on the left on the claim** (autonomous, *Following the grammar*): written inside the landmark before it, as the glosser glosses it (`[on | [bl-_9 | [toward | bl-_17]]]`), so the pair is one extra-noun group.
4. **An in-clause hook whose `/ɡ/` partner is a role's adjective** (autonomous, *Following the grammar*): attached right after that role's phrase (the row's `afterHost`), as in `[d-cat-x | g-five] | including | g-plus-infinity`.
