# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12)

- **Realizer rule (note for the residue unit):** a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns. (The call with a stance vowel and the likeness overlay are `ok` since phase 17.)


### From U21b and U22 (phase 17)

- **A written `yal` beside a cite** (U21b2; `edge:force` / `unit:writingSpan`): the reader records no order pair between a written `yal` and a cite's `quote` frame, while `equal.ts` gives an omitted act the text-order pair over it (no pair-table row), so `yal zalazun d[…] varuyol.` and `zalazun d[…] varuyol.` differ. The realizer keeps `yal` for now (`acts.ts` `unpairedSpan`); the reader should pair the written act by text order too (interpreter.md#pair-table). Sample: `yal zalazun v[vezohul].`, spans.md:297.
- **A plain resume's gloss label** (U21b3; `unit:linker`): the realizer writes a bound resume by its antecedent's sense (`x-←elephant`, from `values.root`), while the parser glosses a plain `-r` in context by the latest word with that stem (`←very` after `welazem`), so the resume spells pinned (`xelazerl`), `different` (say-people-places.md:1001, :1057). The view should carry which label the parser gives the plain resume (recommendation, medium). Sample: `zarowel welazem gerulol. zalazun vabuvul. xelazer zazozon vozumul.`
- **An asked multi-vowel standalone `/th/` join** (U22; `joinSeries:ua`): `yel thuar zazozon vowurol.` makes no scope frame (a blank) but the reader still files the word `unplaced joinSeries:ua` through the binder row, where `yel thar …` reads as a blank ("Under a question, a standalone `-r` stance join is a fill-ask for the grounds. Every vowel takes `-r` there", verb-and-stance-joins.md#standalone-stance-joins). Read every asked standalone `/th/` `-r` join as the fill-ask blank before the `joinSeries:ua` / `uo` binder rows (recommendation, high).

### From U21c (phase 18)

- **A `/ɡ/` span's side** (`unit:writingSpan`, spans-as-words.md#gl-spans): the view does not tell a span before its noun (`gl(gerulol) zodozel gamezem vowurol.`, `gl<rouge> zodozel vowurol.`) from one after it (`zodozel g(gerulol) vowurol.`, `zodozel g<rouge> vowurol.`): both carry `key: unit:writingSpan`, `values.pos: "g"`, while a plain left-bound adjective has `slot:gl`. Field needed: the span's side (a `slot:gl`-like key, or `values.pos: "gl"`; recommendation, high). Then U21d writes the after-noun spans in `adjective()` (`terms.ts`): an aside as `g-ASIDE[…]`, a loan word as `payloadGloss("g", frame.values)` (spans.md:220, :311; 6 trips under `slot:newMember`).
- **The topic marker** (`body:topicMarker`, `topic` link, spans-as-words.md:73, `glegol x[odoze] zalen gamezem.`): the link carries no values, so the realizer cannot tell `glegol` (MENTION) from `glegon` (NAME.MENTION). Field needed: the marker's root or gloss and ending on the link.
- **The list verbs `van` / `vaen`** (U18b; `slot:newMember`, `zazozon daledel van.`, list-verbs.md:19, 11 trips): the view stem keeps only a spelling.

## Unblocked

### From C15 (phase 15)

- `modifier` / `slot:w` (resume-sense.md:48, `zazozon welazem gugowul. zalazun welazer gerulol.`): a plain `/w/` resume the resolver binds now hosts its pronoun term (`bind: content`, antecedent `elephant`), with an `anaphor:content` link, as the `/h/` resume does. The trip is still `ok` (the realizer writes `w-←elephant` from `values.root`); nothing to realize unless the residue unit wants the pronoun path.

### From C15e (phase 15)

- `term:thing` degree blank (digitless-exponents.md:101 `yel wrar gelazem zodozel.`): `ok`, but realized with the predicate after the subject (a *Gaps* entry in `realizer.md`); the `/h/` one (:106) is realized since U21c3.
- Number details `+-`, `#-`, `h+e-`: every number word (detail, term, frame, blank) carries `values.marker` apart from `values.number` (`+-` vs `+` with exponent `-`). No trip reaches these today.

### From U23 (phase 18)

- `wordFamily:say`, `zazozon hwuvam vowurol vul.` (say-tense.md:367; 4 variants, all `gap:missingValue`): the view's new `termOrder` field holds `{ over, term, frame, kind }` entries: `over` indexes `view.frames`, `term` is the term's place in the claim (`verb`, `z` / `d` / `b`, `predicate.N`, `clauses`, then `.members.N` down a list), `frame` indexes that term's `frames`. The sample gives `[{ over: 0 (wordFamily:say), term: "verb", frame: 0 (joinSeries:u), kind: "rule" }]`. `checkPlace` in `frames-say.ts` can test for that entry where it now throws `missingValue`. `view.order` is unchanged; reply readings (`read-reply.ts`) drop these entries, and `equal.ts` leaves them out.
