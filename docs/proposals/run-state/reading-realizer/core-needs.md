# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12, still open)

- **Say word beside a denied verb list** (`wordFamily:say`, `zazozon hwuvam vowurol vul.`, say-tense.md:367). Still open: needs an order pair between a reading frame and a term's polarity frame (a change to the `order` data format, with `equal.ts`, `meaning.ts` and possibly solver consumers). Next core unit.
- **Realizer rules (notes for the family unit that owns the key):** a call with a stance vowel (`edge:vocative`, `yalazuxon.`, conversation-length.md:30); the likeness overlay (`overlay:likeness:h`, `yel hewem blar zazozon vowurol.`, fill-ask-jobs.md:126; 20 trips `hewem blazozon`); a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns.


### From C15f (phase 15, open decision)

- **Standalone `/th/` joins** (moved from C13; `joinSeries:a`, `zazozon vowurol thal.`, verb-and-stance-joins.md#standalone-stance-joins; `thual` is `skipped:unread`): a clause frame comes from `FRAME_KEYS` and `wordFrames` in `src/parse/scope.ts` (the resolve stage; `scope-profiles.ts` pairs frames by family), not from the reader, so each new frame is a parse-stage edit plus a family choice. Asked `-r` cells stay details (`blanks` reaches `clauseScopes`). Waits on the orchestrator's decision (see C15f's report).

## Unblocked

### From C15 (phase 15)

- `modifier` / `slot:w` (resume-sense.md:48, `zazozon welazem gugowul. zalazun welazer gerulol.`): a plain `/w/` resume the resolver binds now hosts its pronoun term (`bind: content`, antecedent `elephant`), with an `anaphor:content` link, as the `/h/` resume does. The trip is still `ok` (the realizer writes `w-←elephant` from `values.root`); nothing to realize unless the residue unit wants the pronoun path.

### From C15e (phase 15)

- `term:thing` / `unit:h` degree blanks (digitless-exponents.md:101 `yel wrar gelazem zodozel.`, :106 `yel wrar hadurom zodozel veruvol.`): the `/w/` degree number on `-r` hosts `{kind: "blank"}` as a count's blank does.
- Number details `+-`, `#-`, `h+e-`: every number word (detail, term, frame, blank) carries `values.marker` apart from `values.number` (`+-` vs `+` with exponent `-`). No trip reaches these today.
