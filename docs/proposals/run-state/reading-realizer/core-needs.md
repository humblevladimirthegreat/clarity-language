# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12, still open)

- **Say word beside a denied verb list** (`wordFamily:say`, `zazozon hwuvam vowurol vul.`, say-tense.md:367). Still open: needs an order pair between a reading frame and a term's polarity frame (a change to the `order` data format, with `equal.ts`, `meaning.ts` and possibly solver consumers). Next core unit.
- **Realizer rules (notes for the family unit that owns the key):** a call with a stance vowel (`edge:vocative`, `yalazuxon.`, conversation-length.md:30); the likeness overlay (`overlay:likeness:h`, `yel hewem blar zazozon vowurol.`, fill-ask-jobs.md:126; 20 trips `hewem blazozon`); a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns.


### From U21b and U22 (phase 17)

- **A written `yal` beside a cite** (U21b2; `edge:force` / `unit:writingSpan`): the reader records no order pair between a written `yal` and a cite's `quote` frame, while `equal.ts` gives an omitted act the text-order pair over it (no pair-table row), so `yal zalazun d[…] varuyol.` and `zalazun d[…] varuyol.` differ. The realizer keeps `yal` for now (`acts.ts` `unpairedSpan`); the reader should pair the written act by text order too (interpreter.md#pair-table). Sample: `yal zalazun v[vezohul].`, spans.md:297.
- **A plain resume's gloss label** (U21b3; `unit:linker`): the realizer writes a bound resume by its antecedent's sense (`x-←elephant`, from `values.root`), while the parser glosses a plain `-r` in context by the latest word with that stem (`←very` after `welazem`), so the resume spells pinned (`xelazerl`), `different` (say-people-places.md:1001, :1057). The view should carry which label the parser gives the plain resume (recommendation, medium). Sample: `zarowel welazem gerulol. zalazun vabuvul. xelazer zazozon vozumul.`
- **An asked multi-vowel standalone `/th/` join** (U22; `joinSeries:ua`): `yel thuar zazozon vowurol.` makes no scope frame (a blank) but the reader still files the word `unplaced joinSeries:ua` through the binder row, where `yel thar …` reads as a blank ("Under a question, a standalone `-r` stance join is a fill-ask for the grounds. Every vowel takes `-r` there", verb-and-stance-joins.md#standalone-stance-joins). Read every asked standalone `/th/` `-r` join as the fill-ask blank before the `joinSeries:ua` / `uo` binder rows (recommendation, high).

## Unblocked

### From C15 (phase 15)

- `modifier` / `slot:w` (resume-sense.md:48, `zazozon welazem gugowul. zalazun welazer gerulol.`): a plain `/w/` resume the resolver binds now hosts its pronoun term (`bind: content`, antecedent `elephant`), with an `anaphor:content` link, as the `/h/` resume does. The trip is still `ok` (the realizer writes `w-←elephant` from `values.root`); nothing to realize unless the residue unit wants the pronoun path.

### From C15e (phase 15)

- `term:thing` / `unit:h` degree blanks (digitless-exponents.md:101 `yel wrar gelazem zodozel.`, :106 `yel wrar hadurom zodozel veruvol.`): the `/w/` degree number on `-r` hosts `{kind: "blank"}` as a count's blank does.
- Number details `+-`, `#-`, `h+e-`: every number word (detail, term, frame, blank) carries `values.marker` apart from `values.number` (`+-` vs `+` with exponent `-`). No trip reaches these today.

### From U22 (phase 17)

- `joinSeries:S:standalone` stance frames (the standalone `/th/` joins, verb-and-stance-joins.md#standalone-stance-joins; user decision 2026-12-02): each now stops at `noRule "frame joinSeries:S:standalone"` in `writeFrame`; family `stance`, written last in the body as a standalone `thul` is. Samples: `zazozon vowurol thal.` (`a`), `thol.` (`o`), `thaol.` (`ao`), `thual.` (`ua`), `thuol.` (`uo`), `ther.` (`e`), `thael.` (`ae`), `thoel.` (`oe`), `thuel.` (`ue`). 22 variant trips (`a` 7; `ae`, `ao`, `e`, `o`, `oe` 3 each).
