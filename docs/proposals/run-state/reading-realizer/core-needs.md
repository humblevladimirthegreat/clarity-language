# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12, still open)

- **Say word beside a denied verb list** (`wordFamily:say`, `zazozon hwuvam vowurol vul.`, say-tense.md:367). Still open: needs an order pair between a reading frame and a term's polarity frame (a change to the `order` data format, with `equal.ts`, `meaning.ts` and possibly solver consumers). Next core unit.
- **Realizer rules (notes for the family unit that owns the key):** a call with a stance vowel (`edge:vocative`, `yalazuxon.`, conversation-length.md:30); the likeness overlay (`overlay:likeness:h`, `yel hewem blar zazozon vowurol.`, fill-ask-jobs.md:126; 20 trips `hewem blazozon`); a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns.


### From C15f (phase 15, open decision)

- **Standalone `/th/` joins** (moved from C13; `joinSeries:a`, `zazozon vowurol thal.`, verb-and-stance-joins.md#standalone-stance-joins; `thual` is `skipped:unread`): a clause frame comes from `FRAME_KEYS` and `wordFrames` in `src/parse/scope.ts` (the resolve stage; `scope-profiles.ts` pairs frames by family), not from the reader, so each new frame is a parse-stage edit plus a family choice. Asked `-r` cells stay details (`blanks` reaches `clauseScopes`). Waits on the orchestrator's decision (see C15f's report).

## Unblocked

### From U14c (phase 12)

- `joinSeries:a` (verb-and-stance-joins.md:233, `yel thar zazozon vowurol.`): the asked `thar` adverb detail now has `values.ask` `fillAsk` and `values.pos` `th`. Needs a detail rule (`th-why` first in the body, as fill-ask blanks are).

### From C15 (phase 15)

- `modifier` / `slot:w` (resume-sense.md:48, `zazozon welazem gugowul. zalazun welazer gerulol.`): a plain `/w/` resume the resolver binds now hosts its pronoun term (`bind: content`, antecedent `elephant`), with an `anaphor:content` link, as the `/h/` resume does. The trip is still `ok` (the realizer writes `w-←elephant` from `values.root`); nothing to realize unless the residue unit wants the pronoun path.

### From C15b (phase 15)

- `overlay:clause_hinge:g` / `lexReading:restrictor` (say-reasons.md:476, `hual zerulal gohem blugalal.`): no reader change needed; the view already reads `zerulal` as the `z` role with an adjective detail `overlay:clause_hinge:g` (`values.gloss` `if`, `ending` `m`), hosting the `bl-` term (`cloud`) and carrying its own `hinge` frame. The trip stops at `relationWord` (`details-likeness.ts:26`, *overlay:clause_hinge:g with its own frame*): a realizer rule writing `g-if` and the hosted `bl-` word.

### From C15c (phase 15)

- `hookJob:genitive` (12 trips) and `hookJob:extraNoun` with `onLeft` (`zazozon danal om balazun vayebel.` extra-noun-hooks.md:133, `zazozon vowurol al bohahal em buwen.` :141): the hook is now a detail of the term it follows (`danal`, `bohahal`), keeping `values.onLeft`; trips now stop at `noRule … term detail hookJob:genitive` in `adjective` (terms.ts). Realizer: a term-detail rule writing the hook and its `/b/` after the noun.

### From C15d (phase 15)

- `reading:greeting` (talk-length greetings): the frame now hosts the name it greets with (a thing term, or the speaker / listener term for the microphone / headphones). Samples: `alazuxen.` (conversation-length.md:58, hosted `alazu` thing, `values.stanceVowel` `e`), `uwexun.` (:82, hosted speaker term), `alazuxan.` (word-reach.md:268). Needs a frame rule writing `Alazun-ask` / `speaker-passing` / `Alazun-presence`.

### From C15e (phase 15)

- `lexReading:standIn` (stand-in-vowels.md:26, `zazozon vezuyol darm gohevem zalazun vehohel.`): the `standIn` link carries `details` (the `overlay:unpicked:g` detail, `values.gloss` `UNPICKED`) and `values.unpicked` = `rm` in place of `ending`. Write `[d-that-clause.open | g-UNPICKED]` (see the core need above for `equal.ts`). Still open after U19: the word is written by `standInWords` in `body-stand-in.ts` (not `link-stand-in.ts`, whose link realizer has no body slot), so the pairing needs that file. Settled by the orchestrator 2026-12-02 (autonomous, code shape): the `equal.ts` comparison of a link's `details` lands in the same unit as the realizer rule that writes `g-UNPICKED`, which is also given `equal.ts` for this item, since the comparison alone turns the trip `different`; the rule follows the grammar (the `/ɡ/` word is part of the meaning), so it needs no further decision.
- `unit:h` (viewpoint.md:28 `yol vowurol hewuhothazozon.`; viewpoint.md:165 `zazozon vowurol honuhothel blohel.`): a viewpoint lateral detail carries `values.built` = `lateral`, its arrow root as `values.root` (`ewuho`), `values.anchor` (`azozo`), and for the landmark facing `values.landmark` = `true` with `values.reach` (`e`) and the landmark as `hosted`. Stops at `builtLeaf` (`built.ts:82`, *a word built as lateral*) and, on `-n`, at `plainWord` (`terms.ts:186`).
- `term:thing` / `unit:h` degree blanks (digitless-exponents.md:101 `yel wrar gelazem zodozel.`, :106 `yel wrar hadurom zodozel veruvol.`): the `/w/` degree number on `-r` hosts `{kind: "blank"}` as a count's blank does.
- Number details `+-`, `#-`, `h+e-`: every number word (detail, term, frame, blank) carries `values.marker` apart from `values.number` (`+-` vs `+` with exponent `-`). No trip reaches these today.

### From U17a (phase 15, left)

- The asked `thar` (`yel thar zazozon vowurol.`, verb-and-stance-joins.md:233): `claim.ts` `hostsBlank` must also take a detail with `values.ask === "fillAsk"` so it goes first in the body; then `adverbDetail` (`details-adverb.ts`) writes `th-why` through `fillAskGloss`.

### From U19 (phase 16)

- `reading:verbSharedNoun` (`zazozon vugudol vozedal val dabedal.`): the `verbShared` link now has `values.part`, the shared noun's role letter (`d`), naming the role term it shares. Realizer: a `verbShared` link rule writing that role term after the list's bracket (today `noRule` at `linkWords`, *a verbShared link*).
