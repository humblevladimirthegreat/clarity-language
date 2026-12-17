# Differences on spans.md (leaf C8a)

Forms checked in one `parse.mjs --check-lexicon` call and one `reading.mjs` run.

## 1. One-word `@` cite: rule 1

- **Anchor and quote:** `spans.md#exact-approximate-proper`, "One-word name → ordinary `-n` word (`donuren`), not `d@[onuren]`, unless a role letter or an ending is part of the title." (prose: "The name is an ordinary `-n` word, so … is `zahelan donuren vozuyel.`, not `d@[onuren]`.")
- **Engine now:** `zahelan d@[onuren] vozuyel.` parses, `z-Ahelan | d-NAME.CITE[Onuren] | v-sing`. The parser does not check a `@` cite's word count, or whether its one word has a role letter or an ending (`zahelan d@[zonuren] vozuyel.` also parses).
- **Change:** either (a) the form is intuitive and reads naturally (the work named Onuren), so the page says a one-word name is usually a plain `-n` word and `d@[onuren]` is also correct, only less usual, and `span.mark.@` gets `zahelan d@[onuren] vozuyel.` as an accept witness; or (b) `span.mark.@` gets it as a reject witness under a new rejection, and the parser rejects a one-word `@` cite whose word has no role letter or ending. Recommend (a), medium: rule 1's second branch and the house rule that a second way to say a thing is no cost; the prose's own verdict already calls the one-word span advice.

## 2. Order of `~` and `@`: rule 1 (and 5 if the page calls them the same)

- **Anchor and quote:** `spans.md#exact-approximate-proper`, "`~@` (`~` first) = the work, its title only roughly recalled." (prose: "`~` and `@` combine, `~` first.")
- **Engine now:** `zahelan d@~[onuren alazun] vozuyel.` parses with the same gloss as `d~@`, `d-NAME.CITE.about[Onuren | Alazun]`; `zazozon d@~[onuren alazun] vayebel.` is already an accept witness of `span.mark.~`.
- **Change:** either (a) the page says the two marks go in either order, `~@` the usual one, and `span.mark.~` gets a `same` pair (`zahelan d~@[onuren alazun] vozuyel.`, `zahelan d@~[onuren alazun] vozuyel.`), with the reader made to read them alike if the check finds they differ; or (b) `@~` becomes a reject witness and the word grammar rejects it. Recommend (a), medium-high: the accept witness shows an earlier ruling kept `@~`.

## 3. Which bracket for which words: rule 1 (cite side), rule 2 (opaque side)

- **Anchor and quote:** `spans.md#y-spans`, "Cite when the name or word is Ageben (`y@[azozon alazun].` calls someone named *Azozon Alazun*), opaque when it is foreign." (prose: "Use a cite `[…]` when the name or word is Ageben, and an opaque span when it is foreign.")
- **Engine now:** `y[Wow].` parses as `y-CITE["wow"]` (an unread quote, the capital lowered) and `zazozon d[kimchi] vayebel.` as `d-CITE["kimchi"]`; `y<azozon alazun>.` parses as `y-OPAQUE["azozon alazun"]`.
- **Change:** whether a word is foreign is a matter of meaning the parser cannot fully see (a foreign word may be spelled with Ageben letters), so under rule 2 the rows stay `allowed` and the page says what each bracket does (a cite reads its words as Ageben, an opaque span keeps the spelling as written) rather than that the other is no form. The cite side alone could go under rule 1 (reject a cite none of whose words read, as `ySpanType` or `token.writingSpan` reject witnesses), but `word.reading.unknown` exists to keep unread words in a cite, so that would cut a deliberate reading. Recommend rule 2 rewording, low-medium: the user should rule whether an unread cite is wanted.

## 4. Reading of a bare cite: rule 6

- **Anchor and quote:** `spans.md#exact-approximate-proper`, "No mark = exact words (`d[zazozon vozuyel]`)." (same as the prose pending "With no mark, you claim the **exact** words as they were said.")
- **Engine now:** the parser carries the marks in the span frame's `values.marks`, but the solver leaves every turn with a cite (`noRow unit:writingSpan`), so nothing reads that a bare cite claims the exact words and a `~` cite only the meaning.
- **Change:** `sentence.npPackage.WritingSpan` (or `span.mark.~`) states the reading in `solve`, and the solver gains a cite: a bare cite claims the wording, `~` the meaning. Page unchanged.

## 5. What a `th(…)` and an `h(…)` aside comment on: rule 6

- **Anchor and quote:** `spans.md#asides-th`, "`th(…)` remarks on the whole claim (…); `h(…)` adds a side detail of the action (how, where, when), as an adverb would."
- **Engine now:** `zazozon vowurol th(hugowul).` and `zazozon vowurol h(hugowul).` read alike, an `aside` detail of the clause holding `hugowul`, differing only in the aside's letter; the solver drops every aside (translation row 65).
- **Change:** `spanSlot.aside` (or `token.writingSpanSlot`) states in `reads` that an `h(…)` aside is a detail of the action and a `th(…)` one a remark on the claim, with a `differ` pair of the two forms, and the reader attaches them so. Page unchanged.

## 6. A `g(…)` aside's noun is one the listener already has: rule 6

- **Anchor and quote:** `spans.md#asides-th`, "`g(…)` adds to a noun the listener already has and does not pick out which one (a plain adjective or another sentence does)."
- **Engine now:** `zodozel g(gerulol) vowurol.` binds `zodozel` as `binder slot:newMember`, as `zodozel vowurol.` does; the solver drops the aside, so it does not narrow the noun (that half holds), but nothing reads the noun as given.
- **Change:** the row states the reading (the noun before a `g(…)` aside is one already known), with a `differ` pair against `zodozel gerulol vowurol.`, and the reader binds it so. Page unchanged.

## 7. Which word a `w(…)` aside is about: rule 6

- **Anchor and quote:** `spans.md#asides-th`, "`w(…)` narrows the comment to one word: `zodozel w(zazozon vezuyol) gerulol vowurol.` = only the color is what Azozon says." (same as the prose pending on "Put it in a `w(…)` aside before `gerulol` …")
- **Engine now:** the solver drops every aside (translation row 65), so no row reads which word one is about.
- **Change:** the row states in `reads` that a `w(…)` aside is about the next `/ɡ/`, `/h/` or `/th/` word, with a `differ` pair against the `th(…)` form, and the reader attaches it there. Page unchanged.
