# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12, still open)

- **Say word beside a denied verb list** (`wordFamily:say`, `zazozon hwuvam vowurol vul.`, say-tense.md:367). Still open: needs an order pair between a reading frame and a term's polarity frame (a change to the `order` data format, with `equal.ts`, `meaning.ts` and possibly solver consumers). Next core unit.
- **`/h/` or `/w/` resume antecedent** (`unit:h`, `zazozon varowem. zalazun hazozor vemowul.`, say-people-places.md:828). Still open: the resume has no anaphor link; binding it may need the resolve stage (`src/parse`), which would be a parser change. Next core unit checks whether the resolver already binds it.
- **Stand-in pronoun values** (`term:pronoun`, `zalazun vezuyol. zazozon vowurol thahum blarth.`, stand-in-vowels.md:253; also `thahum blarl`, `darth`). Still open: a stand-in pronoun with no bind is `{kind:"pronoun"}` with no `values` (ending, vowel); its link (`standIn` / `standInBack`) is there. Next core unit: copy `termValues` and the stand-in vowel onto it, with an `interpreter.md` sentence.
- **`/ɡ/` clause hinge** (`overlay:clause_hinge:g`, `hual zerulal gohem blugalal.`, say-reasons.md:476). Still open: read as predicate `door` with a hinge detail; needs a shape change from the hinge section.
- **Bar with no ending** (`shared:equative`, bars.md:126): not re-checked this unit (all 15 `shared:equative` trips are `ok`; bars.md:126 may now stop only at `g-amount`, U16a).
- **Role-word spellings** (`g-episode-agent-authorship-able`, `bl-role-agent-learn-x`): `spell` now writes both (`gwuzaruyoxam`, `blwozeluyolx`); the standalone forms fail only as short replies or a `bl-` with no host. Likely closed; not re-checked in context.
- **Realizer rules (notes for the family unit that owns the key):** a call with a stance vowel (`edge:vocative`, `yalazuxon.`, conversation-length.md:30); the likeness overlay (`overlay:likeness:h`, `yel hewem blar zazozon vowurol.`, fill-ask-jobs.md:126; 20 trips `hewem blazozon`); a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns.

- (U14c left) Add `read.test.ts` cases for the holder-seam bar (`values.built` = `holder`, its `party`) and the asked `thar` (`values.ask` = `fillAsk`, `values.pos` = `th`).
- (U14c left) The *Fields* rows of U14e, U14f and U15a (not started).

### From U15b (phase 12)

- **`slot:newMember` in a nested clause reading.** Key `slot:newMember` (filed under `claim`). The new-member frame of a first-mention noun inside a clause-join member is hosted on a term that is not the same object as the member clause's role term, so `newMemberOf` (`roles[r] === frame.hosted`) finds no role and the frame files as `noRule`. Anchor joins.md#new-member-in-a-statement. Sample: `zodozel vowurol xam zogozel veruvol.` (sentence-linkers.md:190). Not checked: whether the same holds in a dependent clause (`zazozon vezuyol balazun darl zodozel veruvol.`); it probably does.

### From U16a (phase 12)

1. `unit:linker` / `edge:force`: a force frame carried past a period by a linker (sentence-linkers.md#past-a-period, *A sentence linker after a rest keeps the act of the sentence before*) is not marked carried in the view, and it lacks `ask` (`yesNo`), so the realizer writes the act word again: `yel zodozel vowurol. xezem zogozel veruvol.` (sentence-linkers.md:75) → `… yel xezem zogozel veruvol.`, `different` at `1.frames.1.values.ask`. Need: mark the carried force (e.g. `values.carried`) so the realizer leaves its act word out.
2. `unit:linker` / `anaphor:content`: `xun` denies the clause (sentence-linkers.md#sentence-linkers, *with `xun`, as `xevewom` and the clause denied as `vul` denies it*), and the view shows that denial on the verb too, so the realizer writes `xun … vul`: `zazozon vehohel. xun zazozor vowurol.` (sentence-linkers.md:257), `different` at `1.claim.verb.parts.0.members.0.frames`. Need: mark the verb's denial as the linker's (or leave it off the verb), so the realizer writes no `vul`.
3. `unit:linker` field `gloss`/root: a linker resumed on `-r` carries no gloss or root (`xahor`, `xezer`; the parser glosses `x-←therefore`): `zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.` (sentence-linkers.md:229). Same for `xrowal` (`x-finally`, special-values.md:313), whose link has no `gloss`.
4. `unit:linker` field `root` (42 uncarried): topic words (`xazozon`, `xodozel`, `xodozer`, `xazozor`, `xemowur`; topic.md) are `linker` links whose view holds only the ending; their root or name is needed to write them (topic.md:49 `xazozon zazozon vowurol.`). Fields `bracket` (3) and `marks` (2) belong to the same topic words with spans.
5. `edge:vocative`: a call that resumes is realized as `y-←swan` (the sense), where the parser glosses `y-←Azozon` (the name), so it does not spell even in context: `yazozon. yazozor.` (edge:vocative, 2 `noSpell`). The fix is in the resume gloss for a named antecedent (acts.ts or terms.ts, not U16a's files).

## Unblocked

### From U14c (phase 12)

- `term:thing` (hook-compounds.md:150, `zalazun guoxowurolul.`): the view's stem for a hook prefix on a listed hook compound is now the compound's row (`leave`). The realizer still throws in `builtLeaf` (`built.ts:73`, *a hook prefix on a hook-compound stem*); drop that throw so `stemHook` writes `g-against-x-leave`.
- `shared:scale` / `slot:bar` (bars.md:96, `zazozon thabemalazun zol guzemel.`): the holder-seam bar frame now has `values.gloss` (`INTUITION`), `values.built` `holder` and the holder as `party`. The realizer (`barWord`, `terms.ts`) needs a rule for `built: holder` (write `th-GLOSS-HOLDER`). The bar thing's own stem still lists both roots (`heart`, `lion`); the rule should use the frame, not the stem.
- `joinSeries:a` (verb-and-stance-joins.md:233, `yel thar zazozon vowurol.`): the asked `thar` adverb detail now has `values.ask` `fillAsk` and `values.pos` `th`. Needs a detail rule (`th-why` first in the body, as fill-ask blanks are).
- Restrictor blanks (`har`, `hor`, `her`) were already realized at the phase's start (`yel har zahelan vowurol.` and `yel hor zazozon vowurol.` are `ok`).
- Fields rows `overlay:evidential:th` and `overlay:may:th` grade (l m r) and xFamily (holder): no field added. The grade is already in the host gloss (`CLUES.strong`), and the holder in the `xFamily:holder` frame with `holderHost`, so all sampled trips are `ok`.
