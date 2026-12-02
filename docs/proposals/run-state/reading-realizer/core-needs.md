# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12, still open)

- **Say word beside a denied verb list** (`wordFamily:say`, `zazozon hwuvam vowurol vul.`, say-tense.md:367). Still open: needs an order pair between a reading frame and a term's polarity frame (a change to the `order` data format, with `equal.ts`, `meaning.ts` and possibly solver consumers). Next core unit.
- **`/w/` resume antecedent** (from the closed `/h/` need): the `/h/` resume now hosts its pronoun (`read.ts`, plain content words only); the same for `/w/` (`modifier`) is still open, and a label-seam adverb on `-r` (`hewuhothazozor`) waits on the label-seam stem need under *From U14e*.
- **`/ɡ/` clause hinge** (`overlay:clause_hinge:g`, `hual zerulal gohem blugalal.`, say-reasons.md:476). Still open: read as predicate `door` with a hinge detail; needs a shape change from the hinge section.
- **Realizer rules (notes for the family unit that owns the key):** a call with a stance vowel (`edge:vocative`, `yalazuxon.`, conversation-length.md:30); the likeness overlay (`overlay:likeness:h`, `yel hewem blar zazozon vowurol.`, fill-ask-jobs.md:126; 20 trips `hewem blazozon`); a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns.

- (U14c left) The *Fields* rows of U14e, U14f and U15a (not started).

### From U15b (phase 12)

- **`slot:newMember` in a nested clause reading.** Key `slot:newMember` (filed under `claim`). The new-member frame of a first-mention noun inside a clause-join member is hosted on a term that is not the same object as the member clause's role term, so `newMemberOf` (`roles[r] === frame.hosted`) finds no role and the frame files as `noRule`. Anchor joins.md#new-member-in-a-statement. Sample: `zodozel vowurol xam zogozel veruvol.` (sentence-linkers.md:190). Not checked: whether the same holds in a dependent clause (`zazozon vezuyol balazun darl zodozel veruvol.`); it probably does. C14 found: the second member reading (`t:0.0/m1`) has two `slot:newMember` frames, one hosting `zogozel`'s term and one hosting nothing (the scope record copied into the member by `copyScope`, `read.ts` `readClause`, likely carries a frame of the outer clause too); the realizer stops at the unhosted one.

### From U16a (phase 12)

1. `unit:linker` / `edge:force`: a force frame carried past a period by a linker (sentence-linkers.md#past-a-period, *A sentence linker after a rest keeps the act of the sentence before*) is not marked carried in the view, and it lacks `ask` (`yesNo`), so the realizer writes the act word again: `yel zodozel vowurol. xezem zogozel veruvol.` (sentence-linkers.md:75) → `… yel xezem zogozel veruvol.`, `different` at `1.frames.1.values.ask`. Need: mark the carried force (e.g. `values.carried`) so the realizer leaves its act word out.
2. `unit:linker` / `anaphor:content`: `xun` denies the clause (sentence-linkers.md#sentence-linkers, *with `xun`, as `xevewom` and the clause denied as `vul` denies it*), and the view shows that denial on the verb too, so the realizer writes `xun … vul`: `zazozon vehohel. xun zazozor vowurol.` (sentence-linkers.md:257), `different` at `1.claim.verb.parts.0.members.0.frames`. Need: mark the verb's denial as the linker's (or leave it off the verb), so the realizer writes no `vul`.
3. `unit:linker` field `gloss`/root: a linker resumed on `-r` carries no gloss or root (`xahor`, `xezer`; the parser glosses `x-←therefore`): `zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.` (sentence-linkers.md:229). Same for `xrowal` (`x-finally`, special-values.md:313), whose link has no `gloss`.
4. `unit:linker` fields `bracket` (3) and `marks` (2): topic words with spans. (C14 added the topic word's `root`, `plural` and built values on the link; see *Unblocked*.)
5. `edge:vocative`: a call that resumes is realized as `y-←swan` (the sense), where the parser glosses `y-←Azozon` (the name), so it does not spell even in context: `yazozon. yazozor.` (edge:vocative, 2 `noSpell`). The fix is in the resume gloss for a named antecedent (acts.ts or terms.ts, not U16a's files).

### From U14e (phase 13)

- **An `onLeft` hook's host** (`hookJob:genitive`, 12 trips; `hookJob:extraNoun` with `onLeft`, 1 trip). `zazozon danal om balazun vayebel.` (extra-noun-hooks.md:133) and `zazozon vowurol al bohahal em buwen.` (extra-noun-hooks.md:141): the reader keeps the hook as a claim detail with `values.onLeft`, but not which noun it follows (`danal`, *Alazun's book*; `bohahal`, *the house near me*), so the realizer cannot place it without choosing the meaning. Field: hang the hook on the term it follows, as that term's detail (as `unit:hook` already is, `zodozel om bazozor`), or a `values.host` part letter. Anchor: extra-noun-hooks.md ("It goes right after a noun"; "A hook and its `/b/` right after a landmark … describe that landmark").
- **A label-seam adverb's stem** (`unit:h`, 4 trips): `yol vowurol hewuhothazozon.` (viewpoint.md:28), `zazozon vowurol honuhothel blohel.` (viewpoint.md:165): the `unit:h` detail has only `values.ending`, no `values.root` or `values.built`/`reach`, so the realizer cannot write `h-west-th-Azozon` / `h-north-th-landmark`. Field: `builtValues` on the `/h/` detail (stem as `values.root`, `values.built` = `scope`, its reach), as on other built details.

### From U14f (phase 13)

- `reading:greeting` field `root` (and the name): a greeting with a talk length (`alazuxen.`, `uwexun.`, `alazuxan.`; conversation-length.md:58, :82, word-reach.md:268) has a frame with only `stanceVowel` and `ending`, and no hosted name, so the realizer cannot write `Alazun-ask` / `speaker-passing`. Needed: the name as `hosted` (as for a plain greeting), or `values.root`. Anchor: conversation-length.md#conversation-length.

### From U15a (phase 13)

1. `term:literal` (17 trips, filed under `claim`): the literal term carries only `payload`. Needed in `values`: its bracket (cite `[` or opaque `<`), its marks (`~`, `@`, `^@`, as the `@` = **-n** / `^@` = **-ln** ending of [spans-as-words.md#one-of-a-title](../../../grammar/intermediate/spans-as-words.md#one-of-a-title)) and its ending. Anchors: spans.md#exact-approximate-proper, spans.md#loans. Sample: `zahelan d@[onuren alazun] vozuyel.` (`d-NAME.CITE[Onuren | Alazun]`), `zazozon d<kimchi> vayebel.`
2. `unit:writingSpan` (aside detail, 5 trips): the `aside` detail has no letter. Needed: `values.pos` (`th`, `h`, `g`, `w`, `gl`), which says what the aside comments on and where it sits. Anchor: spans.md#asides-th. Sample: `zazozon vowurol th(zemem gelazem).` (`th-ASIDE[z-amazement | g-big]`), `zazozon vowurol h(al babahal).`
3. `unit:writingSpan` (cite mark, 1 trip, `missingValue`): the `quote` frame keeps the span's ending (**-m** on `d~[…]`) but not its mark. Needed: the mark (`~`, and `@` where a cite carries one) in the frame's or the quote term's `values`. Anchor: spans.md#exact-approximate-proper. Sample: `zalazun d~[zazozon vozuyel] varuyol.` (`d-CITE.about[…]`).
4. `unit:writingSpan` (editorial close, 1 trip, now `different`): `#` (and `|`) just inside the closing bracket is not in the view, so the realizer writes `d[abezum]` for `d[abezum#]`, which `equal.ts` tells apart. Needed: the editorial close in the quote frame's or term's `values`. Anchor: [span-nesting.md#close-forms-complete-editorial-close-all](../../../grammar/advanced/span-nesting.md#close-forms-complete-editorial-close-all). Sample: `zazozon d[abezum#] vezuyol.` (`d-CITE[flaw]#`).
5. `unit:writingSpan` (loan word on a describing letter, 1 trip, `missingValue`): `zazozon h<allegro> vowurol.` has only a `quote` frame with `values.ending`; the loan adverb's payload and letter are not in the view at all. Needed: the loan word as a detail (or term) with its payload, letter and marks. Anchor: spans.md#pos.
6. `y<Wow>.` (`edge:interjection`, `missingValue`, unchanged): an opaque reaction's payload and marks on the interjection frame. Anchor: spans.md#y-spans.

### From U16c (phase 14)

- `edge:force` (`carry:channel`): a written `yal` that ends a carried channel (`evidentiality.md#carry-forward`). The view does not record that the statement's `yal` ended a carried channel, so `acts.ts` leaves `yal` out as the turn's only act word and the reread line takes the channel again (`different`, path `1.links.0`). Sample: `zalazun thebam vudurul. yal zalazun vezuvel.` (evidentiality.md:492). Need: the carry end in the view, e.g. a value on the `edge:force` frame (`values.endsCarry`), which the act-word writer then keeps. Recommendation: the view, as U10a said (medium).

### From U16b (phase 14)

- `lexReading:standIn`: an open stand-in's `/ɡ/` word (`darm gohevem`, stand-in-vowels.md:26, `g-UNPICKED`) is not in the meaning view (no `details` on the clause term or `values` on the link); the round trip cannot see it dropped.

### From U16d (phase 14)

- `edge:vocative`: a call that resumes a house name (`yazozon. yazozor.`, 2 `noSpell`). The fix is in `thingLeaf` (`src/realize/terms.ts`, C14-reserved): a thing on `-r` whose root is a house-cast root (`HOUSE_CAST` from `closed-roots.ts`) and that is not named glosses `←` and the name (`y-←Azozon`, glosses.md#house-cast), as `terms-pronoun.ts` now does for an unbound pronoun. Sample: `yazozon. yazozor.` realizes `y-←swan`.
- `anaphor:content` (unchanged, from U16a item 2): `zazozon vehohel. xun zazozor vowurol.` (sentence-linkers.md:257) stays `different`.

### From C14 (phase 14, left)

- `slot:newMember` (From U15b, still open; finding added in `core-needs.md`): in `zodozel vowurol xam zogozel veruvol.` (sentence-linkers.md:190) the second member reading `t:0.0/m1` has two `slot:newMember` frames, one hosting `zogozel` and one hosting nothing (likely a frame copied by `copyScope` in `readClause`, `read.ts`). Fix in the reader's member scope.
- `/w/` resume antecedent (`modifier`): same shape as the `/h/` one, not done.
- (C14 left) The *Fields:* rows of U17a (`lexReading:number` marker and pos, `lexReading:number:th` marker, `term:number` writingEndingMark).

## Unblocked

### From U14c (phase 12)

- `term:thing` (hook-compounds.md:150, `zalazun guoxowurolul.`): the view's stem for a hook prefix on a listed hook compound is now the compound's row (`leave`). The realizer still throws in `builtLeaf` (`built.ts:73`, *a hook prefix on a hook-compound stem*); drop that throw so `stemHook` writes `g-against-x-leave`.
- `shared:scale` / `slot:bar` (bars.md:96, `zazozon thabemalazun zol guzemel.`): the holder-seam bar frame now has `values.gloss` (`INTUITION`), `values.built` `holder` and the holder as `party`. The realizer (`barWord`, `terms.ts`) needs a rule for `built: holder` (write `th-GLOSS-HOLDER`). The bar thing's own stem still lists both roots (`heart`, `lion`); the rule should use the frame, not the stem.
- `joinSeries:a` (verb-and-stance-joins.md:233, `yel thar zazozon vowurol.`): the asked `thar` adverb detail now has `values.ask` `fillAsk` and `values.pos` `th`. Needs a detail rule (`th-why` first in the body, as fill-ask blanks are).
- Restrictor blanks (`har`, `hor`, `her`) were already realized at the phase's start (`yel har zahelan vowurol.` and `yel hor zazozon vowurol.` are `ok`).
- Fields rows `overlay:evidential:th` and `overlay:may:th` grade (l m r) and xFamily (holder): no field added. The grade is already in the host gloss (`CLUES.strong`), and the holder in the `xFamily:holder` frame with `holderHost`, so all sampled trips are `ok`.

### From C13 (phase 13)

- `term:pronoun` / `overlay:clause_hinge:th` (stand-in-vowels.md:253, `zalazun vezuyol. zazozon vowurol thahum blarth.`; also `blarl`, `darth`): a stand-in's pronoun term, bound or not, now carries `values.series` (its vowel) and `values.ending` (`rl`, `rm`, `rth`). The trip still stops at `noRule overlay:clause_hinge:th: a standInBack link` (`linkWords`, `claim.ts`), a family rule for the hinge's hosted stand-in.
- (U14c left) `read.test.ts` cases for the holder-seam bar (`built: holder`, gloss, party) and the asked `thar` (`ask: fillAsk`, `pos: th`): added, with a stand-in values case. Need closed.

### From C14 (phase 14)

- `unit:linker` (topic words; topic.md:49 `xazozon zazozon vowurol.`, also `xodozel`, `xazozor`, `xemowur`, `xwuzeduyol`): the link's `values` now hold the noun's `root` (the earlier word's stem on `-r`), `ending`, `plural` and, for a built noun, `built` and its parts with the stem as `root`. Needs a `linkEntry` writing the topic word (`x-Azozon`, `x-←Azozon`, `x-dog`) into the `linker` opening position, apart from the sentence linkers' `x-GLOSS`.
- `unit:h` (say-people-places.md:828, `zazozon varowem. zalazun hazozor vemowul.`): `ok` now (the resume's `h-←Azozon` from its hosted pronoun, `plainWord` in `terms.ts`). Nothing left to realize.

### From C14 (phase 14)

- `unit:linker` (topic words): topic.md:49 `xazozon zazozon vowurol.` — the link's `values` now hold `root` (`azozo`), `ending`, `plural`, and for a built noun `built` with its parts (`xwuzeduyol`: `built: role, part: z, reach: u, root: eduyo`). A `linkEntry` for the topic word is left to phase 15's residue unit.
- `unit:h`: say-people-places.md:828 `zazozon varowem. zalazun hazozor vemowul.` is `ok` (realized in this unit, item 1).
