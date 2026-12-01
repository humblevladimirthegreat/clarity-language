# Body and detail map for `realizer-tables.md` (R3m)

Read-only research on `src/realize/claim.ts` (`bodyPieces`, lines 158-269) and `src/realize/details.ts` (`placeDetails`, lines 163-203), for R3b, R3c, R3d and R3f.

## 1. Body positions (`body-order.ts`)

The two orders are the two arrays at `claim.ts:264-265`. *Core* = filled by the order core in `claim.ts`; *piece* = a `BODY_PIECES` entry that only reads the context. 20 positions in all.

| # | Position | Fills it today | Anchor | Kind |
|---|---|---|---|---|
| 1 | `early` | `earlyPieces(view, slots.early, framed)` | clause.md#which-covers-which | piece |
| 2 | `askedFirst` | `asked = placeAll(blank-hosting details)`, flattened | questions.md#fill-ask | core |
| 3 | `lead` | first role group (question) or the blank role (fill-ask) | speech-moves.md#act-word-order, questions.md#fill-ask | core |
| 4 | `blankPredicate` | the predicate, moved first when `blankFirst` and no blank role | questions.md#fill-ask | core |
| 5 | `before` | the `z`/`d` role groups in frame rank order | clause.md#which-covers-which, clause.md#extra-nouns | core |
| 6 | `late` | `placeStanceWords(slots)` (passed in from `claimGloss`) | clause.md#stance-th | piece |
| 7 | `detailsLead` | `details.lead` (first of two extra-noun hooks) | ranges.md#ranges | piece |
| 8 | `detailsBefore` | `details.before` (adverbs, relations) | clause.md#adverbs-h | piece |
| 9 | `verb` | `withAttached("v", carrying(verb))` | speech-moves.md#act-word-order | core |
| 10 | `predicate` | predicate terms, `gAfter`, the g-package merge | predication.md#property-is-adj, hooks.md#rather | core |
| 11 | `after` | the `b` role | clause.md#extra-nouns | core |
| 12 | `detailsAfter` | `details.after` (extra-noun hooks) | clause.md#extra-nouns | piece |
| 13 | `restrictors` | `slots.restrictors` | restrictors.md#only-when-never-hal | piece |
| 14 | `resumes` | `said.resumes` (point-back hooks) | in-clause-hooks.md#hook-resume | piece |
| 15 | `detailHinges` | `details.hinges` (time hinges) | dependents.md#time-hinges | piece |
| 16 | `hinges` | `placeHinges(slots)` | causation.md#if | piece |
| 17 | `says` | `placeSays(slots)` | permission-consent.md#say-words | piece |
| 18 | `zones` | `slots.zones` | contrary-to.md#contrary-to-stance | piece |
| 19 | `stanceList` | `slots.stanceList` | verb-and-stance-joins.md#stance-joins | piece |
| 20 | `standInClause` | `trailing`, the clause a stand-in word hosts, after the body | hooks.md#extra-noun, dependents.md#dependent-clauses | core |

**Statement order:** `early askedFirst lead blankPredicate before late detailsLead detailsBefore verb predicate after detailsAfter restrictors resumes detailHinges hinges says zones stanceList standInClause`.
**Verb-first order** (question or command, `verbFirst` non-empty): `early askedFirst lead verb after restrictors before late detailsLead detailsBefore predicate detailsAfter resumes detailHinges hinges says zones stanceList standInClause` (no `blankPredicate`: `blankFirst` forces statement order, so it is always empty here).
So `lead`, `verb`, `after` and `restrictors` change places between the orders; every other position keeps its relative place.

Why each core position stays core:
- `askedFirst`: its length decides `blankFirst`, so the order core must place it before choosing the order. The flattening could be a piece, but the value has to exist before the order is chosen. Keep it core.
- `lead`, `before`, `after`, `verb`: role rank order, `withAttached` (it drains `details.attached`), `carrying`, act order, and the blank role's splice all act on the same `groups` array.
- `blankPredicate`, `predicate`: `gAfter` and the lone-noun g-package merge (`kept`) read `before`, `late.length`, `details.lead` and `details.before`. So they depend on positions 5 to 8.
- `standInClause`: it is filled as a side effect of `writers.phrase` (the stand-in writer) while roles and landmarks are written, and checked against the body's last piece (`claim.ts:267`).

Piece positions only relay values that are computed elsewhere. They can be entries. The gain is that a new family adds a position plus an entry, not an edit to the array.

## 2. `BodyContext` (proposed)

| Field | Type | Source |
|---|---|---|
| `slots` | `FrameSlots` | `frameSlots` + `clauseFrames` (view, tables, acts, framed, endings, hostedEndings, zones, stanceList, restrictors, occasions, early) |
| `said` | `LinkWords` (export it from `claim.ts`, or move it beside the context type) | `linkWords` (style, tags, resumes, front, polar) |
| `late` | `readonly string[]` | `placeStanceWords(slots)` |
| `hinges` | `readonly string[]` | `placeHinges(slots)` |
| `says` | `readonly string[]` | `placeSays(slots)` |
| `details` | `PlacedDetails` | `placeAll` of the non-blank, non-occasion details |
| `asked` | `PlacedDetails` | `placeAll` of the blank-hosting details |
| `writers` | `DetailWriters` | stand-in-aware phrase writer (`claim.ts:175-192`) |
| `carrying` | `(term: MeaningTerm \| undefined, piece: string) => string` | tone-mark recorder |
| `restMarks` | `Map<string, string>` | written by `carrying`, read by `toneMarked` |
| `withAttached` | `(part: string, piece: string) => string[]` | hooks attached after a part, named hooks |
| `order` | `ActOrder` (after `blankFirst`) | read-only for pieces |

**Evaluation order is not text order.** `placeStanceWords`, `placeHinges` and `placeSays` each push covering frames into `slots.early`, so `early` must be computed after all three. Outside collecting mode, the first gap thrown is the reading's gap key, so the ratchet also depends on the evaluation order. Today it is: stance words, hinges, says, early, details, asked, roles (in `placed` order), `gAfter` on a noun, `b` role, verb, predicate, the `attached`/`tags` checks, unwritten stand-ins, the trailing check. **Recommendation (high):** build the whole `BodyContext` in this order before any piece runs. Each piece is then a pure read, and `BODY_PIECES` needs no evaluation order of its own. R3c must keep this order exactly.

## 3. `placeDetails`'s branches (`details.ts:167-195`)

`DETAIL_REALIZERS` is keyed by `detail.kind` and is checked first. The `if` chain is keyed by `detail.key`. Kinds come from `classes.ts` (`detail:<kind>`), and `read.ts:703` gives `adverb` to a `structure`-class `/h/` number.

| Branch | Keys | Kind(s) | Writes to | Verdict |
|---|---|---|---|---|
| table | any | `time` (`timeHingeDetail`) | `hinges` | already an entry |
| adverb | `unit:h`, `lexReading:number` | `adverb` | `before` | **moves** as an `adverb` entry. Needs `adverb: (d) => string` added to `DetailContext` (today it is a `placeDetails` argument) |
| relation | `lexReading:joinRelation`, `overlay:*:h` of kind `place`/`relation` | `relation`, `place` | `before` | **moves** (`relation` entry, plus the locative half of the `place` entry). Needs `unit`, `landmark`, `hostedOf` exported |
| extra noun | `hookJob:extraNoun` | `place` | buffered, then `lead`/`after` | **moves** as the other half of the `place` entry, **but** the `fromTo` grouping and the more-than-two / split-two rule run after all details. Put `extraNouns: string[][]` in `PlacedDetails` and keep the split in `placeDetails` (recommended, high), or give `detailEntry` a finish hook |
| span / in-clause hook | `hookJob:span`, `hookJob:clause` | `range`, `hook` | `attached`, `named` | **moves** (two entries, or one shared function under both kinds). Needs `hookWord`, `SPAN`, `IN_CLAUSE` exported |
| else | anything else | e.g. `likeness`, `relation` (`hookJob:genitive`) | none | stays in the core: `noRule("claim detail KEY")`. An entry that returns false gives the same gap text, so moving a branch keeps gap keys equal |

Stays in `placeDetails`: the `attempt`/placeholder loop, the extra-noun split, and building `DetailContext`. A kind does not match a branch: `place` covers both the locative relation (before the verb) and the extra-noun hook (after it), so a kind-keyed `place` entry must dispatch on `key` inside. R3d should key entries by kind (as today) and branch on key within an entry.

## 4. `reading-realizer.md` phases 12 to 18: tables per unit

| Unit | Table(s) | New body position |
|---|---|---|
| U14c, C13, C14, C15, U19, U19b | core lane, no table | none |
| U15b dependents, clause joins | `TERM_REALIZERS` (`clause`), `FRAME_REALIZERS` (`hinge`), `DETAIL_REALIZERS` (`time`); clause-join members and sequences are claim-level code in `claim.ts`, above the body | none expected (a dependent's clause uses `standInClause`) |
| U16a context spelling, linkers | harness (no table); `unit:linker` is a **link**, written among the opening words | none in the body; it needs an *opening* slot (see 5) |
| U17b digit strings, ranges | `TERM_REALIZERS` (`number`), `LEAF_FAMILIES` for leaf spelling misses | none |
| U14e hooks, relations | `DETAIL_REALIZERS` (`adverb`, `relation` incl. genitive, `place`, `hook`, `range`, new `likeness`), `FRAME_REALIZERS` (`contrary`, `hookJob:zone`), `TERM_REALIZERS` (`slot:adj`, `overlay:identity:g` predicate words) | none |
| U14f lists, members, pronouns | `TERM_REALIZERS` (`list`, `pronoun`, `blank`), `FRAME_REALIZERS` (`binder`, `call`) | none |
| U15a literals, spans | `TERM_REALIZERS` (`literal`, `quote`), `DETAIL_REALIZERS` (`aside`, `range` labels), `LEAF_FAMILIES` | none expected (an `/h/` aside goes in `detailsBefore`) |
| U16c discourse, grounds, carried frames, topics | links (`slot:grounds`, `anaphor:topic`, `body:topicMarker`); `TERM_REALIZERS` (topic pronoun), `FRAME_REALIZERS` (`stance` for carried channels, and grounds as a channel's `blarl` clause) | the topic `/x/` word needs an *opening* slot (see 5); grounds use `standInClause` |
| U16b stand-ins, point-backs | body core (`standInClause`, `writers.phrase`), links (`standIn`, `standInBack`), `TERM_REALIZERS` (`clause` in `z`/`d`) | none (it extends `standInClause` to `z`/`d`) |
| U16d resumes, answers | `TERM_REALIZERS` (pronoun/anaphor terms), links (`answer`), `replies.ts` | none |
| U17a number roles | `TERM_REALIZERS` (`number`), `DETAIL_REALIZERS` (`adverb`, for `/h/` numbers), `LEAF_FAMILIES` | none |
| U18a variant corpus, U20 equal readings | no table | none |
| U18b, U21a, U21b, U21c (residue) | any table; U18b mainly `LEAF_FAMILIES` | only by the plan's named unit |

## 5. Where the code does not fit the Design

1. **Links have no table.** The `linkWords` filter (`claim.ts:130-139`) is a second `if` chain, keyed by link kind. Linkers, grounds, topics, stand-ins, point-backs and answers (U16a/b/c/d) all plug into it, and none of the five tables covers it. Options: a `LINK_REALIZERS` table keyed by `LinkKind`, or keep it as core and give `claim.ts` to one unit per wave. Recommendation: the table (medium).
2. **The opening order is outside `body-order.ts`.** `toneMarked` writes `opening, front, actWords, polar, body`. Linkers and topic words are sentence-initial `/x/` words (topic.md#topic, sentence-linkers.md), so they need an opening position. Recommendation: list the opening positions in `body-order.ts` too (medium).
3. **Evaluation order** (section 2) and the **extra-noun post-pass** (section 3) need a design detail but do not break the premise. The clause order does split into named positions as the Design says.
