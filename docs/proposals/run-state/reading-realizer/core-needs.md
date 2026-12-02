# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12, still open)

- **Say word beside a denied verb list** (`wordFamily:say`, `zazozon hwuvam vowurol vul.`, say-tense.md:367). Still open: needs an order pair between a reading frame and a term's polarity frame (a change to the `order` data format, with `equal.ts`, `meaning.ts` and possibly solver consumers). Next core unit.
- **Realizer rules (notes for the family unit that owns the key):** a call with a stance vowel (`edge:vocative`, `yalazuxon.`, conversation-length.md:30); the likeness overlay (`overlay:likeness:h`, `yel hewem blar zazozon vowurol.`, fill-ask-jobs.md:126; 20 trips `hewem blazozon`); a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns.

- (U14c left) The *Fields* rows of U14e, U14f and U15a (not started).

### From U16a (phase 12)

2. `unit:linker` / `anaphor:content` (C15b tried it): `xun` denies the clause (sentence-linkers.md#sentence-linkers, *with `xun`, as `xevewom` and the clause denied as `vul` denies it*), and the view shows that denial on the verb too, so the realizer writes `xun … vul`: `zazozon vehohel. xun zazozor vowurol.` (sentence-linkers.md:257), `different` at `1.claim.verb.parts.0.members.0.frames`. Need: mark the verb's denial as the linker's (or leave it off the verb), so the realizer writes no `vul`. C15b found that any mark (`values.from` = `linker` on the list or its frame) turns the in-sentence `zazozon vehohel xun zazozor vowurol.` (clause-sequence.md:66, `ok` today because the realizer writes `vul` and the explicit `vul` rereads the same) into `different` or `noRule` (`ownFrame` in `lists.ts` compares every frame value), so the mark must land with the `lists.ts` rule that writes no `vul` for it: one unit owning both files, or a residue unit given `read-clauses.ts` `denyThenNot`. Also: `xrowal` (special-values.md:313) still has no `gloss` (it is a number word, `values.ending` only).
5. `edge:vocative`: a call that resumes is realized as `y-←swan` (the sense), where the parser glosses `y-←Azozon` (the name), so it does not spell even in context: `yazozon. yazozor.` (edge:vocative, 2 `noSpell`). The fix is in the resume gloss for a named antecedent (acts.ts or terms.ts, not U16a's files).

### From U14e (phase 13)

- **A label-seam adverb's stem** (`unit:h`, 4 trips; C15c: the word is an `xFamily: lateral` word, not `scope`, which `builtValues` does not build, so the field needs `lateral` added to `BUILT_X` with its anchor root as a value of its own, `viewpoint.md#viewpoint-laterals`): `yol vowurol hewuhothazozon.` (viewpoint.md:28), `zazozon vowurol honuhothel blohel.` (viewpoint.md:165): the `unit:h` detail has only `values.ending`, no `values.root` or `values.built`/`reach`, so the realizer cannot write `h-west-th-Azozon` / `h-north-th-landmark`. Field: `builtValues` on the `/h/` detail (stem as `values.root`, `values.built` = `scope`, its reach), as on other built details.

### From U14f (phase 13)

- `reading:greeting` field `root` (and the name): a greeting with a talk length (`alazuxen.`, `uwexun.`, `alazuxan.`; conversation-length.md:58, :82, word-reach.md:268) has a frame with only `stanceVowel` and `ending`, and no hosted name, so the realizer cannot write `Alazun-ask` / `speaker-passing`. Needed: the name as `hosted` (as for a plain greeting), or `values.root`. Anchor: conversation-length.md#conversation-length.

### From U16c (phase 14)

- `edge:force` (`carry:channel`): a written `yal` that ends a carried channel (`evidentiality.md#carry-forward`). The view does not record that the statement's `yal` ended a carried channel, so `acts.ts` leaves `yal` out as the turn's only act word and the reread line takes the channel again (`different`, path `1.links.0`). Sample: `zalazun thebam vudurul. yal zalazun vezuvel.` (evidentiality.md:492). Need: the carry end in the view, e.g. a value on the `edge:force` frame (`values.endsCarry`), which the act-word writer then keeps. Recommendation: the view, as U10a said (medium).

### From U16b (phase 14)

- `lexReading:standIn`: an open stand-in's `/ɡ/` word (`darm gohevem`, stand-in-vowels.md:26, `g-UNPICKED`) is not in the meaning view (no `details` on the clause term or `values` on the link); the round trip cannot see it dropped.

### From U16d (phase 14)

- `edge:vocative`: a call that resumes a house name (`yazozon. yazozor.`, 2 `noSpell`). The fix is in `thingLeaf` (`src/realize/terms.ts`, C14-reserved): a thing on `-r` whose root is a house-cast root (`HOUSE_CAST` from `closed-roots.ts`) and that is not named glosses `←` and the name (`y-←Azozon`, glosses.md#house-cast), as `terms-pronoun.ts` now does for an unbound pronoun. Sample: `yazozon. yazozor.` realizes `y-←swan`.
- `anaphor:content` (unchanged, from U16a item 2): `zazozon vehohel. xun zazozor vowurol.` (sentence-linkers.md:257) stays `different`.

### From C14 (phase 14, left)

- (C14 left) The *Fields:* rows of U17a (`lexReading:number` marker and pos, `lexReading:number:th` marker, `term:number` writingEndingMark).

## Unblocked

### From U14c (phase 12)

- `joinSeries:a` (verb-and-stance-joins.md:233, `yel thar zazozon vowurol.`): the asked `thar` adverb detail now has `values.ask` `fillAsk` and `values.pos` `th`. Needs a detail rule (`th-why` first in the body, as fill-ask blanks are).
- Restrictor blanks (`har`, `hor`, `her`) were already realized at the phase's start (`yel har zahelan vowurol.` and `yel hor zazozon vowurol.` are `ok`).
- Fields rows `overlay:evidential:th` and `overlay:may:th` grade (l m r) and xFamily (holder): no field added. The grade is already in the host gloss (`CLUES.strong`), and the holder in the `xFamily:holder` frame with `holderHost`, so all sampled trips are `ok`.

### From C13 (phase 13)

- (U14c left) `read.test.ts` cases for the holder-seam bar (`built: holder`, gloss, party) and the asked `thar` (`ask: fillAsk`, `pos: th`): added, with a stand-in values case. Need closed.

### From C14 (phase 14)

- `unit:h` (say-people-places.md:828, `zazozon varowem. zalazun hazozor vemowul.`): `ok` now (the resume's `h-←Azozon` from its hosted pronoun, `plainWord` in `terms.ts`). Nothing left to realize.

### From C14 (phase 14)

- `unit:h`: say-people-places.md:828 `zazozon varowem. zalazun hazozor vemowul.` is `ok` (realized in this unit, item 1).
