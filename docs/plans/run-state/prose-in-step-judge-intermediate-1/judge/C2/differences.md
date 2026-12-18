# Differences C2 found (each has a pending entry)

All forms below parse (`parse.mjs --check-lexicon`, exit 0); readings from `reading.mjs`.

## 1. `label-reach.md#how-firmly-a-kind-holds`: *never* two ways (rule 5)

- Quote: "a second way to say `hal`" (in "`gul` has operand reach … = never a dog, a second way to say `hal`."; the sentence is otherwise backed on `sentence.unit.hCoord`, whose new `same` pair `zazozon godozel gul hual.` = `zazozon hual godozel gul.` passes).
- Forms: `zazozon godozel gul hual.`, `zazozon godozel hal.`
- Engine now: the first reads `frame occasion hual`, `order restrictor > joinSeries:u`, `pred list gul(godozel)`; the second reads `frame occasion hal`, `pred godozel`. A `same` pair of the two fails `grammar-rows --check` ("read differently"); I tried it and took it out.
- Change: row `sentence.unit.hCoord` (or `restrictor.always`) gains `same: ["zazozon godozel gul hual.", "zazozon godozel hal."]`. The reader (or the comparison the `same` check uses) reads *`hual` over a denied kind* as *`hal` over the kind*. The page is unchanged.
- Recommendation: rule 5 as written (reader change), medium confidence. First check whether the solver already answers the two alike. If it does, the gap is in how `same` compares readings, not in the meaning.

## 2. `collectives.md#associate-set-resolution`: who the associates are (rule 6)

- Quote: "Else the listener guesses in order: a group already named in the conversation → the obvious group in the scene (this meeting, this household) → open, the listener may or may not be in it."
- Forms: `zazozonx vowurol.`
- Engine now: `claim verb vowurol | z zazozonx (named)`. The associates stay unnamed, and nothing links them to a group named earlier.
- Change: `word.plural.z` `reads` (or `solve`) states the order, and the reader binds the associate set to a group term named earlier in the conversation. *The obvious group in the scene* has no input the engine models.
- Recommendation: low confidence. Only the first step (a group named earlier) can be built. Ask the user whether the scene step is a rule or guidance for the listener; if it is guidance, the summary sentence could be reworded as such.

## 3. `collectives.md#reciprocal`: *each other* (rule 6)

- Quotes: "*each other* = join the people in `/z/` + `hewum` after the verb (…); root `ewu` *reciprocity*: each one does it to the others." and "`-m` `hewum` = everyday *each other* / *one another*, …; `-l` `hewul` = strictly pairwise, every one of them does it to every other one."
- Forms: `zazozon zalazun zal vayebel hewum.`, `zazozon zalazun zahelan zal vayebel hewum.`, `zazozon zalazun zahelan zal vayebel hewul.`
- Engine now: `claim verb vayebel | z list zal(…)` plus `detail adverb unit:h hewum` (or `hewul`). This is a plain adverb by its root sense. The realizer glosses `hewul` *lock-and-key* (the lexicon sense of `ewul`, as the page notes). No member is claimed to see another.
- Change: a new row for root `ewu` on `/h/` with no `bl-` word after a joined subject. Its `solve` reading: for `-m`, the act runs between the members in general; for `-l`, it runs for every ordered pair of distinct members. The solver gains it, and the row cites both summary sentences and the prose's two sentences, which the prose check now holds as noise.
- Recommendation: rule 6, medium confidence. Decide in the same change whether `hewul` should keep the lexicon's *lock-and-key* gloss.

## 4. `collectives.md#addressing-several-people`: soft `zayam` (rule 6)

- Quote: "Inclusive *shall we* is still `aya`; soft `zayam` hedges whether you really share the act."
- Forms: `zayam vowurol.` (against `zayan vowurol.`)
- Engine now: `zayan` reads `z we`. `zayam` reads as a new noun on root `aya` with `-m`: `frame binder slot:newMember`, glossed *co-participation*. `data/closed-words.csv` has `ayan` and `ayanx`, and no `ayam`. No other grammar page teaches `zayam`.
- Change: a closed-word entry and a row for `ayam` (soft inclusive *we*) whose reading is the *we* term with a hedge on the shared act; the reader gains it.
- Recommendation: rule 6, low confidence. Since only this sentence teaches the form, ask the user whether `ayam` is meant to exist. If it is not, the page's line (prose and summary) comes out instead.
