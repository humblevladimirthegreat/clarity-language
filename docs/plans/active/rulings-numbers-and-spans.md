# Handoff: rulings-numbers-and-spans

**Status:** IN PROGRESS, 2026-12-30, phase 1 done (C1, C2 and C3 are on the branch; C4 and C5 left)
**Landable cut:** C3: D4 holds through it, with the parts of D1, D2 and D3 that C1, C2 and C3 name

## Work map

All quoted ideas held when phase 1 checked them; none is dropped so far.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | every idea built or dropped | C1, C2, C3, C4, C5 | left: the two span lines, line 6 of the silent pages, the loan word |
| D2 | each sentence of the probe table is a test | C1, C2, C3, C4, C5 | left: the four span rows and the `d<koala>` row |
| D3 | no claim pending; `claims`, `claims -- --solver` | C1, C4, C5 | left: four `pending` marks, all in `src/grammar/spans/core.ts`; `claims` passed whole after C3, `claims -- --solver` was run whole only inside the full `verify` |
| D4 | own commit and ledger line of decisions 3 and 4 | C2, C3 | holds |
| D5 | `engine-diff -- --diff` | C5 | open |
| D6 | `sweep -- --diff` | C5 | open |
| D7 | `round-trip -- --check` | C5 | the ratchet held after C2; 2 texts new and 2 gone on the ok list, for `--lower` at the landing |
| D8 | `npm run build` | C5 | open |
| D9 | `npm test` | C5 | open |
| D10 | `verify -- --changed` | C5 | open; the landing's full `verify` meets it |

- C1 (D1, D2, D3): landable. Done: the number lines of decision 1.
- C2 (D1, D2, D4): landable. Done: decision 4, no zero in front of an exponent.
- C3 (D1, D2, D4): landable. Done: decision 3, a number may start at its point.
- C4 (D1, D2, D3): landable. A mark right after an inner bracket, and decision 2 on `span-nesting.md`.
- C5 (D1, D2, D3, D5, D6, D7, D8, D9, D10): landable. A loan word and a foreign name in the solver, then the landing.

## Done items that hold

- D4: ledger lines `rulings-numbers-and-spans-1` (decision 4) and `rulings-numbers-and-spans-2` (decision 3), each with its own commit

## Closed files

- `src/grammar/numbers/measures.ts`
- `src/grammar/numbers/special-values.ts`
- `src/grammar/numbers/roles.ts`
- `src/grammar/numbers/exponents.ts`
- `src/grammar/numeric-prefixes.ts`
- `src/grammar/speech/tone.ts`
- `src/grammar/types.ts`
- `src/grammar/render.ts`
- `src/forms/number-body.ts`
- `src/parse/enforce-word.ts`
- `src/parse/morph-gloss.test.ts`
- `src/realize/numbers.ts`
- `src/realize/terms-number.test.ts`
- `docs/grammar/advanced/numeric-derivation.md`
- `docs/grammar/advanced/special-values.md`
- `docs/grammar/intermediate/digitless-exponents.md`
- `docs/grammar/intermediate/measures-and-percent.md`
- `docs/meta/design-decisions.md`

## Clusters left

1. **C4** (D1, D2, D3), about 25k: `src/forms/span-scan.ts:96-125`, `src/interpret/read-context.ts:172-192`, `src/parse/enforce.ts:146-172`, `src/grammar/spans/core.ts:475-535` and `:780-830`, `src/parse/invalid-forms.test.ts`, `docs/grammar/advanced/span-nesting.md:30-97`, and `src/grammar/spans/islands.ts` only if the island clause needs a cite there
2. **C5** (D1, D2, D3, D5, D6, D7, D8, D9, D10), about 25k and the landing's checks: `src/interpret/read-terms.ts:276-290`, the code that names a literal term for the solver (find it from `kind: "literal"` in `src/interpret/`), `src/grammar/spans/core.ts:674` and `:744`, a test beside `src/interpret/translate-groups.test.ts`, and `docs/grammar/beginner/spans.md` only if a sentence there needs a word more

## Open files

- `src/parse/invalid-forms.test.ts`: C4 adds the span row that is still refused.

## Facts

- *The mark after an inner bracket.* `const CLOSE_MARKS = /(?:^|\s|(?<=[a-z]))(#?\|?)$/;` in `src/forms/span-scan.ts:97` finds the marks only after a space or a letter, so `d[azozon th(hugowul)|]` keeps `|` in its text and `enforceSpanInside` (`src/parse/enforce.ts`) throws `closeMarkStray`. `spanValues` in `src/interpret/read-context.ts:186` holds a copy of the same pattern: change both, or make the reader call `export function spanInside(payload: string, closeOpen = true): { text: string; close: string }`. The third caller is `src/parse/morph-gloss.ts:264`. `scanPairedEnd` in `span-scan.ts` also ends a span at a `|` before an inner bracket of the other pair, which must stay as it is.
- *The claims of `span-nesting.md#close-forms-complete-editorial-close-all`.* The one at `spans/core.ts:789` says that `|` closes an open `<…>`, with `works`. Under decision 2 (a) the sentence changes to *every cite and aside still open, and any island in them*, and the claim turns to `refused` (the parser gives a word error there, so `by: "noWord"`, or `works` for `d<README#>` keeping `#` as spelling). The one at `:809` only loses its `pending`.
- *Today's answers:* `zazozon d<README#> vayebel.` and `zazozon d[ zalazun {vowurol |] vezuyol.` parse, and `zazozon d[zalazun varuyol d<README |] vezuyol.` is refused: all three stay.
- *The loan word:* `spanTerm` in `read-terms.ts` gives `d<koala>` and `d@<koala>` one literal term with the same payload, so each answers *yes* to the other, both ways, and on `bl` too. The `marks` (`@`, `^@`) are on the word's family and in `spanValues`. The two claims are at `spans/core.ts:674` (`spans.md#loans`) and `:744` (`spans.md#pos`), each with `answer: "unknown"`.
- *A claim's sentence* may not hold *no*, *any*, *every*, *each*, *all* or *other* before a noun that names no group, nor *the same … as*, unless a fill tries the group (`src/grammar/claim-checks.ts`).
- *A changed claim* needs a fresh reader: `npm run -s grammar-rows -- --claims --brief DIR`, an `Explore` call with a `model` and `effort: low`, then `--confirm-claims --brief DIR`, which stamps what has not changed since. The claims of C1, C2 and C3 are stamped.
- *Generators:* `zsh tmp/scratch/regen.sh` in the run worktree runs them in order; run `npm run -s page-readers -- --write` last, after the last edit of a claim, since the cite counts in the read-by blocks change with it.
- *`engine-diff`:* its start record is saved for the fork from `main`. The kinds of sentence that may differ so far: refusals of `percentExponent`, `specialValueMarker` on `#-`, `discourseZeroAmount` on `xromowul` and `exponentZeroInFront`, and the two examples of a thousandth, now `drobamomomoxobeval` and `drobamomomoxobewom`.

## Decisions settled

The story's four, by its picks (decisions 3 and 4 review later, in the ledger). Further, all autonomous:

1. **A thousandth before `x` is one run of digits** (Stated by an owner): settled by `digitless-exponents.md#nested-rank`, where a rank's comma opens a place within a place. The page's two examples wrote it with a comma.
2. **`xromowul` joins D-96** (Following the design): the same error and the same advice as a wiped amount under `/x/`.
3. **Every number with an empty exponent on `#-` is refused, groups and decimals too** (Following the design): `stacked-markers.md` gives the rule with no exception.
4. **The page also gives the first group's limit of three digits** (Pages and tools in line): the parser had it, and `digitless-exponents.md#group-separator` states it for a free number.
