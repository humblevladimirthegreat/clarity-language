# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12, still open)

- **Say word beside a denied verb list** (`wordFamily:say`, `zazozon hwuvam vowurol vul.`, say-tense.md:367). Still open: needs an order pair between a reading frame and a term's polarity frame (a change to the `order` data format, with `equal.ts`, `meaning.ts` and possibly solver consumers). Next core unit.
- **Realizer rules (notes for the family unit that owns the key):** a call with a stance vowel (`edge:vocative`, `yalazuxon.`, conversation-length.md:30); the likeness overlay (`overlay:likeness:h`, `yel hewem blar zazozon vowurol.`, fill-ask-jobs.md:126; 20 trips `hewem blazozon`); a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns.


### From C15f (phase 15, open decision)

- **Standalone `/th/` joins** (moved from C13; `joinSeries:a`, `zazozon vowurol thal.`, verb-and-stance-joins.md#standalone-stance-joins; `thual` is `skipped:unread`): a clause frame comes from `FRAME_KEYS` and `wordFrames` in `src/parse/scope.ts` (the resolve stage; `scope-profiles.ts` pairs frames by family), not from the reader, so each new frame is a parse-stage edit plus a family choice. Asked `-r` cells stay details (`blanks` reaches `clauseScopes`). Waits on the orchestrator's decision (see C15f's report).

### From U19 and U18b (phase 16)

- **Titled hook pairing** (U19c-16, U18b): `hookJob:extraNoun` titled hook (`proper-names.md#titled-phrases`) not landed: a `values.titleLeft` on the hook detail (the unit before a hook on `-n`: its role letter, `v` for a verb, `g` a predicate, `h` a stance; set in `readHook`, `read.ts`) is right for the reader and holds the doc ratchet (1747), but turns one `ok` variant into `different` (4575 → 4574): `zagayul vehohel. zodozel aon bagayur veruvol.` (say-people-places.md:68, om→aon) realizes `zodozel veruvol aon bagayur.`, a titled act for a titled thing, `ok` before only because nothing compared the sides. Reverted. It must land with its realizer rule: `extraNounDetail` in `src/realize/details-place.ts` (its `ending === "n"` branch always attaches the title to `v`), which must attach the plain hook and landmark to the role `titleLeft` names and mark that role named (`out.named`). Fixes 20 doc-variant `different` trips (sample `zazozon danal aon babewol varuyol.`, extra-noun-hooks.md:105) plus the one above. Settled by the orchestrator 2026-12-02 (autonomous, code shape): the reader field and the `details-place.ts` rule land together in U19b (phase 17), which is given `src/realize/details-place.ts` for this item; U21b leaves that file.
- `slot:newMember` in a clause-join member (`xam`, `xaem`, …) (U18b): Possibly the view's term identity: `zodozel vowurol xam zogozel veruvol.` fails in the main corpus too (`frame slot:newMember`, from the member clause's binder frame, which `newMemberOf` matches to `claim.roles` by object identity); if the member reading's frame `hosted` is not the same projected object as its `z` term, `meaning.ts` must share it. Not traced (turn cap). 7 variant trips of sentence-linkers.md:190 plus the main-corpus example. Anchor `joins.md#clause-joins`. Sample `zodozel vowurol xam zogozel veruvol.`.

## Unblocked

### From U14c (phase 12)

- `joinSeries:a` (verb-and-stance-joins.md:233, `yel thar zazozon vowurol.`): the asked `thar` adverb detail now has `values.ask` `fillAsk` and `values.pos` `th`. Needs a detail rule (`th-why` first in the body, as fill-ask blanks are).

### From C15 (phase 15)

- `claim` / `slot:newMember` (sentence-linkers.md:190, `zodozel vowurol xam zogozel veruvol.`): an earlier clause-join member's new-member frame, which the scope stage passes to each later member (joins.md#everything-ua), now hosts the term the earlier member read (the same object; `earlierMembers` in `read.ts`). The later member `t:0.0/m1` has two `slot:newMember` frames, both hosted: `zodozel` (no role of m1) and `zogozel` (its `z`). Realizer rule needed (`frames-binder.ts`): a new-member frame whose hosted term is no role or hosted detail of the member is an earlier member's binder reaching over; it writes no word. The dependent-clause case (`zazozon vezuyol balazun darl zodozel veruvol.`) was already right (one hosted frame).
- `modifier` / `slot:w` (resume-sense.md:48, `zazozon welazem gugowul. zalazun welazer gerulol.`): a plain `/w/` resume the resolver binds now hosts its pronoun term (`bind: content`, antecedent `elephant`), with an `anaphor:content` link, as the `/h/` resume does. The trip is still `ok` (the realizer writes `w-←elephant` from `values.root`); nothing to realize unless the residue unit wants the pronoun path.

### From C15b (phase 15)

- `overlay:clause_hinge:g` / `lexReading:restrictor` (say-reasons.md:476, `hual zerulal gohem blugalal.`): no reader change needed; the view already reads `zerulal` as the `z` role with an adjective detail `overlay:clause_hinge:g` (`values.gloss` `if`, `ending` `m`), hosting the `bl-` term (`cloud`) and carrying its own `hinge` frame. The trip stops at `relationWord` (`details-likeness.ts:26`, *overlay:clause_hinge:g with its own frame*): a realizer rule writing `g-if` and the hosted `bl-` word.
- `edge:force` (sentence-linkers.md:75, `yel zodozel vowurol. xezem zogozel veruvol.`): the later sentence's `edge:force` frame now carries `carried` = `linker` and `ask` = `yesNo`. Trip now stops at `actGloss` (`acts.ts:44`, *an act word with its own parts*): write no act word for a `carried: linker` force.
- `unit:linker` (sentence-linkers.md:229, `zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.`): a `-r` linker resuming a published one now has `values.gloss` (`therefore`) and `ending` `r`, no `root`. Trip stops at `linkWords` (`claim.ts:128`): the linker `linkEntry` should write `x-←GLOSS` on `-r`.

### From C15c (phase 15)

- `claim` / literal terms (`zahelan d@[onuren alazun] vozuyel.`, `zazozon d<kimchi> vayebel.`): a `literal` term carries `values` `bracket`, `marks` (`@`, `^@`, `~`), `pos` and `ending` (and `plural`). Realizer: a `literal` term rule (`d-NAME.CITE[…]`).
- `unit:writingSpan` aside (`zazozon vowurol th(zemem gelazem).`): the `aside` detail has `values.pos` (`th`, `h`, `g`, `w`) and `bracket` `(`. Realizer: an `aside` detail rule placed by `pos`.
- `unit:writingSpan` cite mark (`zalazun d~[zazozon vozuyel] varuyol.`, `missingValue`): the quote frame has `values.marks` = `~` (and `@` where present). Realizer: `frames-span.ts` `quoteFrame` reads `marks`.
- `unit:writingSpan` editorial close (`zazozon d[abezum#] vezuyol.`, `different` at `values.close`): the quote frame has `values.close` (`#`, `|`, `#|`). Realizer: write it inside the closing bracket.
- `unit:writingSpan` loan on a describing letter (`zazozon h<allegro> vowurol.`, `missingValue`): its quote frame has `values.payload`, `bracket` `<`, `pos` `h` (and `marks`). Realizer: `quoteFrame` writes `h<…>` from them.
- `edge:interjection` opaque reaction (`y<Wow>.`): the interjection frame has `values.payload` `Wow`, `bracket` `<` (and `marks`); now `noRule` in `interjectionGloss` (acts.ts) instead of `missingValue`.
- `unit:linker` topic span (`x[odoze] zazozon vowurol.`, `x@[onuren alazun] dalen vozuyel.`): the link's `values` hold `payload`, `bracket`, `marks`, `pos` `x`, `ending`. Realizer: the topic word `linkEntry` writes `x-CITE[…]` / `x-NAME.CITE[…]`.
- `hookJob:genitive` (12 trips) and `hookJob:extraNoun` with `onLeft` (`zazozon danal om balazun vayebel.` extra-noun-hooks.md:133, `zazozon vowurol al bohahal em buwen.` :141): the hook is now a detail of the term it follows (`danal`, `bohahal`), keeping `values.onLeft`; trips now stop at `noRule … term detail hookJob:genitive` in `adjective` (terms.ts). Realizer: a term-detail rule writing the hook and its `/b/` after the noun.

### From C15d (phase 15)

- `reading:greeting` (talk-length greetings): the frame now hosts the name it greets with (a thing term, or the speaker / listener term for the microphone / headphones). Samples: `alazuxen.` (conversation-length.md:58, hosted `alazu` thing, `values.stanceVowel` `e`), `uwexun.` (:82, hosted speaker term), `alazuxan.` (word-reach.md:268). Needs a frame rule writing `Alazun-ask` / `speaker-passing` / `Alazun-presence`.

### From C15e (phase 15)

- `lexReading:standIn` (stand-in-vowels.md:26, `zazozon vezuyol darm gohevem zalazun vehohel.`): the `standIn` link carries `details` (the `overlay:unpicked:g` detail, `values.gloss` `UNPICKED`) and `values.unpicked` = `rm` in place of `ending`. Write `[d-that-clause.open | g-UNPICKED]` (see the core need above for `equal.ts`). Still open after U19: the word is written by `standInWords` in `body-stand-in.ts` (not `link-stand-in.ts`, whose link realizer has no body slot), so the pairing needs that file. Settled by the orchestrator 2026-12-02 (autonomous, code shape): the `equal.ts` comparison of a link's `details` lands in the same unit as the realizer rule that writes `g-UNPICKED`, which is also given `equal.ts` for this item, since the comparison alone turns the trip `different`; the rule follows the grammar (the `/ɡ/` word is part of the meaning), so it needs no further decision.
- `unit:h` (viewpoint.md:28 `yol vowurol hewuhothazozon.`; viewpoint.md:165 `zazozon vowurol honuhothel blohel.`): a viewpoint lateral detail carries `values.built` = `lateral`, its arrow root as `values.root` (`ewuho`), `values.anchor` (`azozo`), and for the landmark facing `values.landmark` = `true` with `values.reach` (`e`) and the landmark as `hosted`. Stops at `builtLeaf` (`built.ts:82`, *a word built as lateral*) and, on `-n`, at `plainWord` (`terms.ts:186`).
- `lexReading:number:th` (special-values.md:236 `zazozon thruwul vehohel.`; number-roles.md:102 `zalazun vowurol th+70.`): the frame carries `values.number` (`-e-`, `+70`) and `values.marker`.
- `term:blank` number blanks (digitless-exponents.md:65 `yel drar zazozon vayebel.`, :88): the blank carries `values.number` = `+` / `#` and `values.marker`; now stops at `terms-blank.ts:28` (*a blank with its own frame*, the `rest` check) before the number-blank throw.
- `term:thing` / `unit:h` degree blanks (digitless-exponents.md:101 `yel wrar gelazem zodozel.`, :106 `yel wrar hadurom zodozel veruvol.`): the `/w/` degree number on `-r` hosts `{kind: "blank"}` as a count's blank does.
- Number as the action (special-values.md:187 `zazozon vrawal.`, :193, :406): the verb term carries `values.number` (`+e`) and `values.marker` (`+`).
- Number details `+-`, `#-`, `h+e-`: every number word (detail, term, frame, blank) carries `values.marker` apart from `values.number` (`+-` vs `+` with exponent `-`). No trip reaches these today.

### From U17a (phase 15, left)

- `lexReading:number:th` (`zazozon thruwul vehohel.`, special-values.md:236): `numberStanceGloss` and `isStanceNumber` in `src/realize/frames-number.ts` are written but not wired, since `lexReading:number:th` is in the `stance` family `STANCE_FRAMES` already claims; in `frames-stance.ts`, add `"lexReading:number:th": ["stance", "th"]` to `STANCE_WORDS`, accept it in `isStanceWord`, and branch `bareStanceWordGloss` to `numberStanceGloss` (the frame now carries `values.number` and `values.marker`, C15e).
- Number blanks (`yel drar zazozon vayebel.`, digitless-exponents.md:65; `yel el bror zalazun vehohel.` :88): with the blank's marker now in the view (C15e), `terms-blank.ts` writes them through `onR` (`numbers.ts`, to export).
- The asked `thar` (`yel thar zazozon vowurol.`, verb-and-stance-joins.md:233): `claim.ts` `hostsBlank` must also take a detail with `values.ask === "fillAsk"` so it goes first in the body; then `adverbDetail` (`details-adverb.ts`) writes `th-why` through `fillAskGloss`.

### From U19 (phase 16)

- `reading:verbSharedNoun` (`zazozon vugudol vozedal val dabedal.`): the `verbShared` link now has `values.part`, the shared noun's role letter (`d`), naming the role term it shares. Realizer: a `verbShared` link rule writing that role term after the list's bracket (today `noRule` at `linkWords`, *a verbShared link*).
- `unit:writingSpan` on a verb (`zazozon v[vezohul].`, spans.md:297): the verb is now a `quote` term with its readings, hosted by a `unit:writingSpan` frame with `values.pos` `v` (as a role's cite). Trip now stops at `writeFrame` (*frame unit:writingSpan*): the quote frame rule for `pos` `v`, then `verbWord` dispatches `kind === "quote"` to `citeGloss("v", …)` (`terms-quote.ts`).
- `lexReading:number` on `-r` in a statement (variants of digitless-exponents.md:78, `yal dogozelx grar zazozon vayebel.`, 11 variant `missingValue` under `slot:newMember` and `edge:force`): the view is complete (a number detail on `-r` with no hosted blank is *some amount*, `g-some-amount` as the parser glosses it). Realizer: `numberDetailLeaf` (`numbers.ts`) writes `onR(…, "g", false)` when there is no hosted blank, in place of the `missingValue` throw.
- `unit:linker` as a number word (`xrowal` *finally*, `xrowul` *starting with*, `xruwul`, `x#3e2`; special-values.md#special-number-as-discourse): the view is complete since C15e (the link carries `number`, `marker`, `ending`), so the U16a core need is closed with no reader change (an `interpreter.md` sentence). Realizer: the linker rule writes the number's `x` label (`#e` → `x-finally`, `#e-` → `x-starting-with`, as `numberLabel` in `morph-gloss-labels.ts`; `numbers.ts` has the `g` labels), today `noRule` at `linkWords` (*a linker link*).
