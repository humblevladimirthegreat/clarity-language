# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12)

- **Realizer rule (note for the residue unit):** a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns. (The call with a stance vowel and the likeness overlay are `ok` since phase 17.)


### From U21d2 (phase 19)

- **`hookJob:genitive` after an adjective** (social-ties.md#genitive; social-ties.md:44, :52, :66, `zodozel gelazem om buwen vezuvel.`, 3 trips): the view makes the `om` hook a claim detail (`onLeft: true`), while the parser glosses it on the noun (`[z-dog | g-big | [used-by | b-speaker]]`), and with no adjective (`zodozel om buwen gelazem`) the view puts it on the noun's term. Field: the hook in the `z` term's `details`, after its adjective.

## Unblocked

### From C15 (phase 15)

- `modifier` / `slot:w` (resume-sense.md:48, `zazozon welazem gugowul. zalazun welazer gerulol.`): a plain `/w/` resume the resolver binds now hosts its pronoun term (`bind: content`, antecedent `elephant`), with an `anaphor:content` link, as the `/h/` resume does. The trip is still `ok` (the realizer writes `w-←elephant` from `values.root`); nothing to realize unless the residue unit wants the pronoun path.

### From C15e (phase 15)

- Number details `+-`, `#-`, `h+e-`: every number word (detail, term, frame, blank) carries `values.marker` apart from `values.number` (`+-` vs `+` with exponent `-`). No trip reaches these today.

### From C19 (phase 19)

- `unit:writingSpan` / `slot:newMember` (spans-as-words.md#gl-spans; spans.md:220, :311): a `/ɡ/` span before its noun has `values.side` = `gl`; one after its noun has no `side` (`values.pos` stays `g`). Write the after-noun spans in `adjective()` (`terms.ts`): an aside as `g-ASIDE[…]`, a loan word as `payloadGloss("g", frame.values)` (`zodozel g(gerulol) vowurol.`, `zodozel g<rouge> vowurol.`).
- `body:topicMarker` / `anaphor:topic` (spans-as-words.md#mention, `glegol x[odoze] zalen gamezem.`): the `topic` link has `values` `{ root: "ego", ending: "l" | "n", gloss: "MENTION" | "NAME.MENTION" }`; the trip stops at `linkWords` (`claim.ts`) "a topic link".
- List verbs (list-verbs.md#list-verbs; `slot:newMember`, 11 trips, `zazozon daledel van.`): the verb `thing` term has `values.gloss` (`includes`, `picks`), `values.series`, `values.ending` `n` and `named: false`; the trip stops at `joinLeaf` (`lists.ts`) "a join on -n", reached from `verbWord`: write `v-<values.gloss>` there.
- `edge:force` / `unit:writingSpan` (interpreter.md#pair-table): `equal.ts` no longer pairs an omitted act with a family that is never in a pair (`bar`, `quote`, `unknown`), so `yal zalazun v[vezohul].` and `zalazun v[vezohul].` compare the same: the kept `yal` (`acts.ts` `unpairedSpan`) can go.
