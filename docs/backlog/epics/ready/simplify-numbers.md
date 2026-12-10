# Simplify numbers: one grid, one prefix rule, explicit magnitude

**Status:** READY, 2026-12-07. Drawn from the idea `grammar-simplification.md` (its open question 8) and the audit `grammar-simplification/numbers.md`. Decided 2026-12-07 (user, recommendations applied except decision 4): (1) grid plus exception table, per-role tables become example blocks; (2) the two prefix pages merge into numeric-derivation with a redirect row, the *kind twin* reservations kept as named gaps; (3) `+N` before `x` reads *N parts*, per-digit senses kept as lexicon idioms; (4) the negative label is written `_-`, spoken `rue`; (5) the conversation-set exponent goes, a bare number is always the ones place; (6) `±0eK` reads as zero measured to the 10^K place; (7) `hrawum` / `hruwum` felt effort kept, listed as an exception; (8) both `g-N` host readings kept, stated as one principle. Plan `simplify-numbers-grid.md` landed 2026-12-07; *Decided by agent* (`simplify-numbers-grid.md`): 2026-12-07, the exception tables sit as anchored blocks (`grid-exceptions`, `value-exceptions`) at the end of each page's last teaching section, with no new H3 (medium, not flagged, commit c6fe69746). Plan `simplify-numbers-trait-lines.md` landed 2026-12-08; *Decided by agent* (`simplify-numbers-trait-lines.md`): 2026-12-08, `wa` / `wu` on generations stays the exponent's sign cue (a link back to `/digitless-exponents#exponents`), with no far / near reading; the far / near line covers only the three value classes on special-values (high, not flagged, commit 60b527a69). Plan `simplify-numbers-prefix-rule.md` landed 2026-12-08; *Decided by agent* (`simplify-numbers-prefix-rule.md`): 2026-12-08, where the per-digit senses go: each coined `+Nx` word keeps its idiomatic sense as its own English gloss, with one sentence on numeric-derivation `#scalar-digit-morphs-n-n` that a coined word may settle on a narrower sense of its count; no lexicon rows for live `x` words (medium, not flagged, commit 79bb98d35). Plan `simplify-numbers-magnitude-and-spelling.md` landed 2026-12-10; *Decided by agent* (`simplify-numbers-magnitude-and-spelling.md`): 2026-12-10, Open decision 4 (a), a free `±0e0` reads as any `±0eK` (zero measured to the ones place), the `unassigned-reserved.md` entry narrows to the ordinal `#0e0`, and the prefix `±0e0x` stays a named gap with `±Ne0x` (medium, not flagged, commit 78392d4fd).

**Priority:** 2

**Related:** grammar [numbers](../../../grammar/beginner/numbers.md), [digit-strings](../../../grammar/beginner/digit-strings.md), [number-markers](../../../grammar/intermediate/number-markers.md), [number-roles](../../../grammar/intermediate/number-roles.md), [digitless-exponents](../../../grammar/intermediate/digitless-exponents.md), [measures-and-percent](../../../grammar/intermediate/measures-and-percent.md), [stacked-markers](../../../grammar/advanced/stacked-markers.md), [special-values](../../../grammar/advanced/special-values.md), [initials](../../../grammar/advanced/initials.md), [open-ranges](../../../grammar/advanced/open-ranges.md), [generations](../../../grammar/advanced/generations.md), [numeric-derivation](../../../grammar/advanced/numeric-derivation.md), `more-numeric-prefixes.md` (merged into numeric-derivation), the [numbers cheat sheet](../../../grammar/cheat-sheets/numbers.md); tables [numbers/](../../../../src/grammar/numbers/core.ts) (`core`, `markers`, `roles`, `exponents`, `measures`, `special-values`) and [numeric-prefixes.ts](../../../../src/grammar/numeric-prefixes.ts); the shorthand code [number-body.ts](../../../../src/parse/number-body.ts), [gloss-leaf-number-label.ts](../../../../src/parse/gloss-leaf-number-label.ts), [types.ts](../../../../src/parse/types.ts); meta [unassigned-reserved.md](../../../meta/unassigned-reserved.md), [design-decisions.md](../../../meta/design-decisions.md) (D-20, D-38, D-41, D-91), [site-redirects.md](../../../meta/site-redirects.md), [site-redirects.json](../../../../scripts/site-redirects.json).

**Depends on:** nothing unlanded.

**Order:** this epic runs in wave 1 beside `ending-grades.md`, `vowel-series.md` and `scope-traits.md`, so no story edits `cheat-sheets/consonants.md`, `cheat-sheets/vowels.md` or either `word-reach.md`.

**Design authority:** the stories `simplify-numbers-grid`, `simplify-numbers-trait-lines` and `simplify-numbers-prefix-rule` restate current readings with **no reading change**, apart from what decisions 2 and 3 decided. The forms and readings that change, every decision accepted (2026-12-07): the negative-label shorthand `#_` is written `_-` (spoken `rue` unchanged; decision 4); bare numbers always read at the ones place, so the conversation-set exponent goes (decision 5); `g±0eK` and `±0eKxROOT` read as *zero, measured to the 10^K place*, replacing the engineering null `±0e-1` and giving readings to the reserved `±0eK` spellings (decision 6); the per-digit senses of `+4` to `+9` before `x` become plain *N parts*, their coined words kept as lexicon idioms (decision 3); the merged prefix page changes a public URL (decision 2). `hrawum` / `hruwum` *felt effort* and the `g-N` host split stay (decisions 7 and 8).

## Problem

The numbers cluster is about 44k words, and perhaps a third of it carries its psychological payload: honest precision through `-l` / `-m`, bands instead of fake exact counts, hyperbole kept apart from real powers of ten, `th+N` against `thrawal` *certain*, ±N, corroborating against independent points, *barely* against *almost*. The rest is notation and restatement. [number-roles](../../../grammar/intermediate/number-roles.md) gives each role letter its own four-marker table, and [special-values](../../../grammar/advanced/special-values.md) repeats the role split for each value class (special values, zero × exponent, hyperbole, stance), although most cells compose: `vrawal` is *add* ∞, `hrowal` the last-place time, `yrowal` the last-place cheer. The two numeric-prefix pages (a quarter of the cluster) re-teach the free system body by body, and seven reservations are worded *kind twin of free X*. A few cells break the cluster's own rules: the stack `#_` is the only one whose symbols do not spell its vowels; a bare number's magnitude can be set by the conversation, the one number feature a reader cannot recover from the words; `±0e-1` is the one digitful exponent that changes a zero's meaning. A learner meets about 60 cells and cannot tell the eight true exceptions from the rest.

## Goals

1. One composition rule, *role frame ∘ marker kind ∘ value class ∘ ending grade*, taught as a grid, with the true exceptions in one table.
2. Each cross-page rule stated once at its owning anchor (rank from 2, comma by marker, outline depth, `#-` without landmarks), with the other pages linking to it.
3. One numeric-prefix rule on one page, with tables only for bodies whose sense needs teaching.
4. Every number reads from its own word, and every marker stack spells its own vowels (decisions 4 to 6).

## Non-goals

- No change to the checked-and-kept rules: `we` / `wo` (D-52), letters only on `_` (D-62), no exponent on a code (D-61), thousands groups (D-91), different-kind range ends (D-63), number-first prefix shape (D-58), the `x` / `mx` seam (D-57), `th#1` (D-38).
- The general ending-grade and vowel-series principles belong to `ending-grades.md` and `vowel-series.md`. This epic keeps the numbers' own ending table on [number-endings](../../../grammar/intermediate/number-markers.md#number-endings), reworded to the four grades; linking it to those homes is a follow-up once they land, not a story here.
- No new number form beyond the respelling in decision 4.

## Design

### Grid and exception table {#grid}

Story `simplify-numbers-grid` (audit S1, quick win 2; idea question 8(a)). No reading change.

- [number-roles](../../../grammar/intermediate/number-roles.md) opens with one grid: rows are the role frames (`/v/` the act, `/h/` how often, `/y/` a cheer, `/x/` a list point, `/w/` a scale place, `/th/` how likely), columns the markers (`+` add, `-` undo, `#` place, `_` label). Each role section keeps its frame sentence and examples; its four-row table goes where the grid predicts every cell. Its anchors (`#number-as-verb-by-marker` … `#number-as-stance-by-marker`) stay.
- [special-values](../../../grammar/advanced/special-values.md#special-values) gets one value-class table (landmark, zero × exponent, hyperbole) placed in the role frames. The per-role sub-sections under `#special-values`, `#zero-exponent` and `#hyperbole` become example blocks; their headings and anchors stay so links hold.
- One exception table, split by stage so no page links forward: the intermediate cells on number-roles, the advanced ones on special-values. The audit's §2 list: `/x/` `+` / `-` corroborating / independent; `/h/` `-N` = ÷N and every Nth, `/h/` `wu` landmarks against one full time, `hrawum` / `hruwum` felt effort; `/w/` and `/th/` landmark-only `ra` / `ru` (`degreeCount`, `stanceMinus` reserved); `th+N` as a percent, `th_` source, `th#N` hands; `ru` + mantissa `0` residue; `g-N` fraction vs negative after a unit; rank exponent = generation.
- The cheat sheet's per-role rows follow the grid.

### Trait lines stated once {#trait-lines}

Story `simplify-numbers-trait-lines` (audit S3, S5 option B, S6, S7, §2 *fully predicted*). No reading change.

- **Rank from 2** (S3): one line on [number-roles](../../../grammar/intermediate/number-roles.md#number-as-degree), *where a role has its own word for first place, a rank number on that role counts from 2*, cited from `#number-as-stance-by-marker` (D-38 / D-41 keep their reasons).
- **Comma by marker** (S6): [group separator](../../../grammar/intermediate/digitless-exponents.md#group-separator) already shows all three; restate it as one marker-trait table (amount → thousands, label → fields, rank → inner place first), and point stacked-markers dates and the prefix page's long counts to it. The beginner [code fields](../../../grammar/beginner/digit-strings.md#code-fields) line stays, since it may not link forward.
- **Outline depth** (S7): taught only on [generation counting](../../../grammar/advanced/generations.md#generation-counting); [special-values](../../../grammar/advanced/special-values.md#special-number-as-discourse) links there, and generations gains the contrast *comma = absolute address, exponent = steps from the focus*.
- **Fraction host** (S5 option B): [fractions](../../../grammar/intermediate/measures-and-percent.md#fractions) states one reason, *`g-N` right after a noun divides, unless the noun is a unit, which can take a negative amount*.
- **`#-` has no landmarks**: one line on [from the end](../../../grammar/advanced/stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo) covering the `fromEndSpecial`, `discourseFromEnd` and `rankFromEndSpecial` reservations.
- **Mantissa class** (none / `0` / nonzero before a digitless exponent) and **`wa` far / `wu` near** across exponents, landmarks, hyperbole and generations: one line each at their first teaching site, cited elsewhere.

### One prefix rule, one page {#prefix-rule}

Story `simplify-numbers-prefix-rule` (audit S10, S9; idea question 8(b)).

- [numeric-derivation](../../../grammar/advanced/numeric-derivation.md#numeric-derivation) states one rule: *any free number body may precede `x`; the word is the kind the root names, at that value of its structure; `-` is privative*. Tables stay only for bodies whose sense does not follow: the limit bodies (essence, grain, void, quasi), the privative `-N`, `#0e` disqualified.
- `more-numeric-prefixes.md` (merged into numeric-derivation) folds in as examples of the rule (longer counts, exponent counts, `+eN`, percent, from-end, negative label), its anchors move onto numeric-derivation, every link retargets, and `scripts/site-redirects.json` gains a `pageMoves` row (`/grammar/more-numeric-prefixes.html` → `/grammar/numeric-derivation.html`) per [site-redirects](../../../meta/site-redirects.md#add-a-remap-page-rename).
- The *kind twin of free X* reservations in `numeric-prefixes.ts` and `unassigned-reserved.md` are reworded as gaps the rule names (decision 2), with no new reading.
- [scalar digit morphs](../../../grammar/advanced/numeric-derivation.md#scalar-digit-morphs-n-n) reads `+N` as *has N parts* and `-N` as *lacks that N-part structure*; the per-digit senses move to the coined words' lexicon entries.

### Magnitude and spelling {#magnitude-and-spelling}

Story `simplify-numbers-magnitude-and-spelling` (audit S2, S4, S8, S11; idea questions 8(c), 8(d)).

- **`_-`** (S2): the shorthand tables in `src/parse/` write the negative label `_-` (`_-12`), spoken `rue` as before; [stacked markers](../../../grammar/advanced/stacked-markers.md#stacked-markers) states *a stack writes the symbols of its two vowels, and the vowels are spoken `u` first*, so `_-` joins `+-` and `#-` in writing the base marker first and `-` second, and drops the memory aid; the prefix page's `#_N` section, the cheat sheet, `grammar-tables.md` and `drill-generation.md` follow. No Ageben word changes, so `retie-docs` has nothing to map ([retie](../../../meta/procedures/retie.md#before): closed-grammar respellings make no map); the shorthand pass is a code and doc edit, and the old `#_` gets an `unassigned-reserved.md` line if the parser rejects it with advice.
- **Conversation exponent** (S8): [the casual section](../../../grammar/intermediate/digitless-exponents.md#exponent-the-conversation-sets) goes; [exponents](../../../grammar/intermediate/digitless-exponents.md#exponents) says a bare number is always the ones place; `Ne0` stays readable as the ones place written out; `exponents.ts`, `terminology.md` and the `ambient-magnitude` alias in `hash-redirect.ts` follow.
- **Literal `0eK`** (S4): [zero × exponent](../../../grammar/advanced/special-values.md#zero-exponent) and [the prefix twin](../../../grammar/advanced/numeric-derivation.md#zero-exp-prefix-by-pos) read `±0eK` as zero measured to the 10^K place; `numeric.reserved.wipeAtScale` and the *Other ±0eN* reservation become readings.
- **`hrawum`** (S11) and **`g-N` host** (S5 option A) stay as they are (decisions 7 and 8); nothing to land.
- The `design-decisions.md` and `unassigned-reserved.md` edits are batched at the story's end.

## Open decisions

1. **Grid replaces the per-role tables** (idea 8(a), audit S1). Options: (a) grid plus exception table, per-role tables become example blocks; (b) grid added above the existing tables; (c) no change.
   **Recommendation:** (high) (a). The learner holds six frames, four markers and three value classes instead of about 60 cells, and sees which cells are true exceptions; (b) keeps the cells that hide them.
   **Decided: (a).**
2. **Merge the two numeric-prefix pages** (idea 8(b), audit S10). Options: (a) merge into numeric-derivation with a redirect row, the *kind twin* reservations kept as gaps the rule names; (b) as (a), but the rule reads those twins (new readings); (c) keep two pages, with the rule stated on the first and the second recast as its examples.
   **Recommendation:** (medium) (a). One page for one rule, and the old URL keeps working through the redirect; giving the twins readings is a separate call nobody has needed yet.
   **Decided: (a).**
3. **Per-digit prefix senses to the lexicon** (audit S9). Problem: `+4` frame, `+5` hand / agency set, `+6` pack, `+7` complete series, `+9` near-full go past *N parts*. Options: (a) plain *N parts* in the grammar, the senses kept as idioms on the coined words; (b) keep them as grammar; (c) keep them only as Cue-column mnemonics.
   **Recommendation:** (medium) (a). Ten per-digit senses leave the grammar and no coined word changes its reading; a learner coining a new `+5x` word gets the literal count.
   **Decided: (a).**
4. **Write the negative label `_-`** (idea 8(c), audit S2). Options: (a) respell the shorthand `-_`, spoken `rue` unchanged; (a′) respell it `_-`, spoken `rue` unchanged; (b) keep `#_`. A shorthand change is orthography, so this is the user's.
   **Recommendation:** (high) (a). Every stack then spells its own vowels, one memory aid goes, and the `#_` / `_#` near-mirror with unrelated meanings is gone. The plan checks first that the new stack collides with no mark slot.
   **Decided: (a′), `_-`.** `_-12` reads as *label, minus 12*, far more intuitive than `-_12`. The written order differs from the spoken one, which a learner already handles: stacked vowels are always spoken `u` first, as `+-` is spoken `rua`.
5. **The conversation-set exponent** (idea 8(d), audit S8). Options: (a) drop it, so every number reads from its own word; (b) formalize an explicit setter word that ends at a topic reset, as D-20's topic does; (c) keep it.
   **Recommendation:** (medium) (a). A silent ×1000 that no word shows works against honest precision, and the reader cannot tell from the text whether it is in force; the cost is writing `e3`. The idea rated this low, weighing casual brevity higher; (b) is the fallback if the user wants the register.
   **Decided: (a).** Every number reads from its own word.
6. **The engineering null `±0e-1`** (audit S4). Options: (a) read every `0eK` literally as zero measured to the 10^K place, `ru` as a residue at that precision; (b) drop the engineering null and leave `0e-1` reserved; (c) keep it.
   **Recommendation:** (medium) (a). *Zero, measured to tenths* carries the honest-precision purpose with no special rule, and two reservations become readings; (b) loses a form for a weak distinction.
   **Decided: (a).**
7. **`hrawum` / `hruwum` felt effort** (audit S11; on the exception list of `ending-grades.md`). Options: (a) keep it, listed in the exception table; (b) regularize `-m` to *about barely / about almost*, felt effort said with an effort word.
   **Recommendation:** (medium) (a). It credits effort as well as outcome, an empowerment distinction, in one word; one listed exception costs less than losing it.
   **Decided: (a).**
8. **The `g-N` host split** (audit S5). Options: (a) keep both readings, stated as one principle (the design's default); (b) `g-N` after any noun divides, a negative measure rephrased.
   **Recommendation:** (medium) (a). Both readings are in use and the principle makes the split predictable; (b) only if a `find.mjs` count shows negatives on units are rare.
   **Decided: (a).**
