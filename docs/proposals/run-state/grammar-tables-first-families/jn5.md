# JN5: verb-and-stance-joins.md

Rows in `src/grammar/joins/verbs.ts`. Differences are logged under the H3 that teaches them; none is acted on.
Forms checked 2026-12-03 with `node scripts/parse.mjs --check-lexicon`.

## verb-and-stance-joins.md

### Verb-phrase and clause forms {#vp-clause-forms}

- **Difference 1: a stance word between two joined verbs is an item word.** The page: *Two kinds of word are never
  item words, wherever they sit: a stance `/th/` word … and an intention adverb*. Repro:
  `node scripts/parse.mjs 'zazozon vowurol thevemem veruvol val.'` → `z-Azozon | [v-walk | [th-doubt | v-run] | v-and]`
  (the parser puts `thevemem` in *run*'s item). The reader's frame for it was not checked. Kept as `prose.pending`.
  The intention-adverb half was not probed.
- Not a difference: the shared `/d/` or `/b/` before the subject is not marked `reading.verbSharedNoun`
  (`dabedal zazozon vugudol vozedal val.` gives no `reading.*` mark); the shared `/h/` after the join gives
  `vJoinClose.sharedAfterJoin` and no `reading.verbSharedNoun`. The rows follow the trace.

### Stance join before `blarl` {#stance-join-before-barl}

- Not a difference (M7c difference 1): *only when the last stance word before it is a hinge with no `/b/` yet* is held
  by other pages' rules: `zazozon vowurol thahum blerulal thul blarl zalazun veruvol.` → `ERROR blarl: a bl- word
  completes …` (clause.md#extra-nouns); `zazozon vowurol thomam thul blarl …` → `ERROR thomam blarl: a hosted stand-in
  …` (dependents.md#dependent-clauses); `… thahum thul thal blarl …` (two joins) → the same `bl-` error. The
  `lateBound` row's reject witnesses are plain strings.

## Fields

1. **`frameRefs` for polarity: not written.** `src/interpret/translate-pairs.ts:13` reads `FILES = [holder, may, say,
   hinge]`, not `GRAMMAR_FILES`, so a line in `verbs.ts` would be read by nothing (`FrameFamily` does accept
   `polarity`). Needs: `translate-pairs.ts` to read every file (an engine change), or the line in one of those four
   files.
2. **The 12 polarity pairs stay unnamed.** The `polarity` family row's `textCites` (standalone cite `except:
   ["binder"]`, reach cite `with` the 8 reach families) are written, but `namedIds` (`src/grammar/check.ts`) counts a
   pair only from a member case, `composesWith` or a pair exception, never from `textCites`. `--page` lists the 12.
   `composesWith` would claim a wrap the solver does not apply (a standalone frame is a note, R1-9); a pair exception
   for `hinge×polarity` would claim a `pairRule` result that comes from the condition path
   (`translate-conditions.ts:67`).
3. **Note-only family in the solver** (M7c field 1) and **exception raised outside `pairRule`** (M7c field 3): as
   M7c found.
4. **Per-member family on a set row** (M7c field 4): ten class rows `joinSeries.<member>.standalone`, the P6 shape.
   No field says *a `/th/` join that closes no stance words* on a word row; the context is a comment.
5. **Under a question** (M7c field 5): `stackedJoinResume`'s slots include `th`, and the `/th/` fill-asks are accept
   witnesses; no slot field says *outside a question*. No slot field says *not in a set* either, so the six two-vowel
   series are listed.
6. **Trace predicates** (M7c field 6): `reading.verbFirstItem` and `reading.verbSharedNoun` are placement rows whose
   slots describe what the trace tests pick out (`construction-trace.ts:461-462`); no field names the test.
7. **Count per verb item** (M7c field 7): `verbSharedOwn` has `count` scope `unitList` and `predicate:
   "doubledVerbSlot"`.
8. **Token switch by context** (M7c field 8): `sentence.hCoordPart.lateBound` uses slot `kind: "standIn"` for
   `blarl`; no field says the token is chosen by the join before it (`LateOdo`, `mark-context.ts:493`).
9. **Short reply by part of speech**: the polarity row says `inShortReply: "carried"` with the standalone form
   `dropped`; a `u` list on `/th/` stance words is dropped too (`read-reply.ts` `carries`, by the word's PoS), which
   no field says per form.
