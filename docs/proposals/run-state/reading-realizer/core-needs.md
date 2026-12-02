# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12)

- **Realizer rule (note for the residue unit):** a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns. (The call with a stance vowel and the likeness overlay are `ok` since phase 17.)


### From U21f (phase 21)

- **A resumed relation word on -r carries the reader's own gloss, not the one it resumes** (`slot:newMember`, `zalazun hewem blazozon vemowul. zuzewel gewer.` and `… zarowel wewer gelazem.`, say-people-places.md:1033, 1039). The view's `values.gloss` is `exactly-like`, so the realizer writes `g-←exactly-like` / `w-←exactly-like`, which spell nothing; the parser glosses the words `g-←like` / `w-←like`. Field: the resumed relation's gloss (as C15 gave a `-r` linker the gloss it resumes), or a flag that it resumes. Not triaged further: the reading of `gewer` (resume of `hewem` vs its own *exactly like* sense) is unchecked.

## Unblocked

### From C15 (phase 15)

- `modifier` / `slot:w` (resume-sense.md:48, `zazozon welazem gugowul. zalazun welazer gerulol.`): a plain `/w/` resume the resolver binds now hosts its pronoun term (`bind: content`, antecedent `elephant`), with an `anaphor:content` link, as the `/h/` resume does. The trip is still `ok` (the realizer writes `w-←elephant` from `values.root`); nothing to realize unless the residue unit wants the pronoun path.

### From C15e (phase 15)

- Number details `+-`, `#-`, `h+e-`: every number word (detail, term, frame, blank) carries `values.marker` apart from `values.number` (`+-` vs `+` with exponent `-`). No trip reaches these today.

### From C21 (phase 21)

- `unit:writingSpan` / `claim` (spans-as-words.md#mention; `glegol z[zazozon vozuyel] gamezem.`, spans-as-words.md:41, 5 trips): a mention's cite `[…]` is a `literal` term whose `content` holds the cite's words read as their own text (the view's `content: MeaningReading[]`, as a `quote` term's `readings`), so the realizer can write `z-CITE[z-Azozon | v-sing]` from it as it writes a quote. Where the words do not parse as a sentence (a root's bare spelling, `glegol z[odoze] gamezem.`) or the span is opaque (`z<kimchi>`), the term has no `content`, and the quoted payload (`z-CITE["odoze"]`, `z-OPAQUE["kimchi"]`) is what spells; those trips are `ok` today. Realizer line it needs (in `src/realize/terms-literal.ts`): when a literal term has `content`, write its cite from the content readings, as the quote term's entry does, instead of the quoted payload.
