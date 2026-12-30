# Handoff: rulings-hooks-and-places

**Status:** IN PROGRESS, 2026-12-30, phase 3 done: C2 (the solver's lines a page states) and C3 (decision 2) are built. The full `verify` passes with 0 new errors.
**Landable cut:** C3: D3 holds through it, and D1, D2 and D4 but for decisions 3 and 4.

## Work map

- D1 (every idea built or dropped): holds but for decision 4 (C4) and decision 3 (C5). `## Dropped` of the story holds what phase 1 dropped or sent on.
- D2 (each sentence of the probe table is a test): holds but for the lines of `zexer` (C4) and of `el` then `em` (C5).
- D3 (no claim of the lines is pending, `claims` and `claims -- --solver` pass): holds (C1, C2, C3). C4 and C5 run both again, since they change the solver.
- D4 (own commit and ledger line for decisions 2, 3 and 4): decision 2 holds (C3); C4 (decision 4), C5 (decision 3).
- D5 (`npm run engine-diff -- --diff`): C5, at its end.
- D6 (`npm run sweep -- --diff`): C5, at its end.
- D7 (`npm run round-trip -- --check`): C5, at its end.
- D8 (`npm run build`): C5, by the full `verify`.
- D9 (`npm test`): C5, by the full `verify`.
- D10 (`npm run verify -- --changed`): C5, by the full `verify`.

Clusters:

- C1 (D1, D2, D3: the parser's lines): landable, done in phase 2.
- C2 (D1, D2, D3: the solver's lines a page states): landable, done in phase 3.
- C3 (D1, D2, D3, D4: decision 2): landable, done in phase 3.
- C4 (D1, D2, D4: decision 4, `zexer` and `zer`), about 26k: landable.
- C5 (D1, D2, D4 to D10: decision 3, then the checks of the whole branch), about 60k: landable.

## Done items that hold

- D3: `npm run claims` and `npm run claims -- --solver` ran whole in phase 3 with 0 failures. The one claim of the lines still `pending` is the offset's (`zazozon vowurol … blral.`), which was sent on.

## Closed files

- `src/parse/classify.ts`, `src/parse/classify.test.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/mark-context.ts`
- `src/grammar/joins/structure.ts`, `src/grammar/joins/universals.ts`, `src/grammar/restrictors/core.ts`, `src/grammar/hooks/in-clause.ts`, `src/grammar/relations/same-role.ts`
- `src/interpret/translate-phrase-hooks.ts`, `src/interpret/translate-phrase-hooks.test.ts`, `src/interpret/translate-reading.ts`, `src/interpret/translate-types.ts`, `src/interpret/translate-dropped.ts`, `src/interpret/translate.ts`
- `docs/grammar/intermediate/list-structure.md`, `docs/grammar/intermediate/universals-domains.md`, `docs/grammar/intermediate/in-clause-hooks.md`, `docs/grammar/advanced/hook-compounds.md`

## Clusters left

In this order.

1. C4: decision 4, of D1, D2 and D4: `src/interpret/match.ts`, `src/interpret/steps.ts`, `src/interpret/translate-hooked-join.test.ts`, `docs/grammar/advanced/hooked-joins.md#hooked-joins-endings` with its row and claims in `src/grammar/hooks/joined.ts`, `docs/backlog/agent-decisions.tsv`.
2. C5: decision 3, of D1, D2 and D4, then D5, D6, D7, D8, D9 and D10. The solver's details of a hook, a range and a number (`src/interpret/match.ts`), `docs/grammar/intermediate/locative-relations.md#locative-relations` with `src/grammar/relations/of-and-locative.ts`, `src/grammar/hooks/core.ts`, `src/interpret/solve-places.test.ts`, `docs/backlog/agent-decisions.tsv`.

## Open files

- `src/interpret/match.ts`: C4 takes `SERIES.orExactlyOne` out of `UNBOUND_TOO` (line 583) and looks at `blankMatch` (line 530); C5 changes `detailMatch` (line 275).
- `src/interpret/steps.ts`: C4 lets `pickedMember` (line 193) take `SERIES.orExactlyOne` too, and its comment name `zer`.
- `src/interpret/translate-hooked-join.test.ts`: C4 adds the lines of `zexer` to the test *someone at the house is someone, and whoever ranks highest there need not rank highest of all*.
- `src/interpret/solve-places.test.ts`: C5 adds `el` then `em`, both ways round and denied.
- `src/grammar/hooks/joined.ts`: C4 adds a claim beside those of `zexor` and `zemxor` (line 828 on), with `zexer … vezuvel.` and `zer vezuvel.`
- `src/grammar/relations/of-and-locative.ts`: C5 adds the claim of its new sentence.
- `docs/grammar/advanced/hooked-joins.md` (C4) and `docs/grammar/intermediate/locative-relations.md` (C5): one new sentence each.

## Facts

**What C2 and C3 built.**

- A hook between two phrases writes a mark that names the claim about its A and the claim about its B: `instead(Ta, T)` for `el`, `several(Ta, T)` for `em`, `hooked(Ta, T)` for `al`, `am`, `ol` and `om`, with `whole(T)` and `same(T)` beside `hooked` as before. `export const PAIR_MARKS: ReadonlySet<string>` in `translate-phrase-hooks.ts` names the three, and `pairHits` in `src/interpret/solve-questions.ts` holds one by the same mark of two claims that the question's own fit.
- So `zuvayal vowurol. zazozon vowurol.` no longer answers `zuvayal am zazozon vowurol.`, nor `zalazun vowurol. zazozon vowurol vul.` the question `zazozon el zalazun vowurol.`: both are *unknown*, since neither text says the hook. `sweep -- --diff` (D6) may show such a line, and it is meant.
- In a chain, an exception, a range (`hookJob:span`) or a same-role word is taken off the claim of a phrase added beside A. Off the claim of a phrase that replaces A go the exception and the range, and not the same-role word (`alam` *after*), whose relation no claim would then hold.
- *Between* with a plural or a counted landmark writes the landmark as `joint(..)`, and `sidesFit` in `match.ts` keeps it from answering for one thing, and the other way round.
- `export function pickedMember(term: Term): term is ListTerm` in `steps.ts` is `zor` with no items, alone or in a hook's bound. The translator writes it as a term of its own, with a `detail(ls(..), dt(..))` fact that holds its join, so the part is not reported dropped, and `leftUnnamed` in `match.ts` lets it answer `zar`.

**What the solver answers today** (`node scripts/reading.mjs probe`, no code changed since):

| Said | Asked | Today | Wanted |
|------|-------|-------|--------|
| `zexer blohahal vezuvel.` | `zer vezuvel.` | yes | unknown (C4) |
| the same, `zexar blohahal vezuvel.`, `zor vezuvel.` or `zar vezuvel.` | `yel zer vezuvel.` | unknown | yes (C4): the story has the question ask only whether anyone does |
| `zexer blohahal vezuvel.` | `zar vezuvel.` | unknown | yes, once `pickedMember` takes `zer` |
| `zazozon vezuvel.` | `yel zer vezuvel.` | yes | yes |
| `zexar blohahal vezuvel.` | `zar vezuvel.` | yes | yes |
| `zazozon el blohahal vowurol.` | `zazozon em blohahal vowurol.` | unknown | yes (C5) |

**C4.**

- `zexer blohahal vezuvel.` and `zer vezuvel.` both report `dropped joinSeries:orExactlyOne`, and a claim of *unknown* fails while either side has a part left out (`wrongAnswer`, `src/grammar/claims.ts`). So the claim on `zexer` needs `pickedMember` to take `orExactlyOne`, as the one on `zexor` needed it for `rankMore`.
- `yel zer` is a blank (`z blank zer`), not a list, and why no unnamed someone fills it was not traced. It is *unknown* after a plain `zar` too, so the fault is not in the bound.
- The page has `zexer blohahal` *anyone at the house* and `zexor blohahal` *whoever ranks highest at the house* in its table (`hooked-joins.md`, line 161), and no sentence says what either leaves open.

**C5, how far decision 3 goes:**

- The hooks: `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` says "Open `-m` makes the hook a looser version of its `-l` relation" and "`om` is the one hook whose `-m` isn't a looser version of its `-l` relation". So each extra-noun hook on `-l` says its `-m`, but not `ol` and `om`.
- Not the hooks of a time with `blarl`: `am blarl` is *in the thick of*, narrower than `al blarl` (`hooked-joins.md#hooked-joins-time`).
- Not the hooks between two phrases: `em` there says that B is one of several, so it is no looser `el`, and a test pins *unknown*.
- The ranges: `oem` keeps both ends in and "only blurs where the end falls" (`ranges.md`), so a range hook on `-l` says its `-m`.
- The numbers: the idea has the glosses of its pair wrong. `dramoxaram` is *a wiped debt* and `dramomxaram` *a nearly wiped debt* (`numeric-derivation.md#null-anti-null-by-pos-0-0`), not *exactly 1,000 parts* and *about 1,000*. It is still a number before `x` and the same number with the approximate seam, which is what the pick is about; `dragexezuyol` and `dragemxezuyol` (*three-part*, *about three-part*) make a better example.
- `gragel` then `gragem` (*three*, *about three*) is *unknown* today as well. The story does not name a free number, so whoever builds C5 settles it with the pick's own reason.
- The page's sentence "*near a table* doesn't say *at a table*" stays true. The new sentence goes on `locative-relations.md`, beside "The hook `em` *near* says only that the person or thing is close."

**The checks.** The start record of `engine-diff` for the fork (`5c832a5b4`) is saved. The full `verify` took 5 minutes in phase 3, where a scoped check after a change to a file most tests reach took 13 in phase 2, so C4 can be checked by its tests, `claims -- --only`, and the full `verify` at the phase's end. A changed claim fails the check until a reader that did not write it compares it: `npm run -s grammar-rows -- --claims --brief DIR`, an `Explore` reader with a `model` and `effort: low`, told not to open `src/`, then `--confirm-claims PAGE#ID…`, by names or `--brief DIR` and not both. The reader weighs every claim of the sentence, old ones too.

## Decisions settled

- The story's decisions 1 to 4, as its `## Decisions settled` gives them, less the line on `hegalom blral`.
- `hegalom blral` goes against D-10, so it is a blocking decision with a medium pick, and the user's. No other line waits on it, so it is sent on as `offset-after-a-relation-word.md` and the story goes on (`conducting.md#check-items`). The user gave the story its priority after the audit named D-10, but no answer to that decision is recorded, so the priority was not taken for one. Autonomous.
- The two forms refused from now on whose rule has no entry in `design-decisions.md`, a `/w/` word before an `/h/` hooked join and a hook compound on a word the dictionary lacks, are *open* in `unassigned-reserved.md`, since nothing rules a reading out for good. Autonomous, Following the design.
- Decision 2 covers a range after *instead* as it does an exception, since both are later hooks, and leaves a same-role word with the phrase in A's place. Review later, in the ledger as `rulings-hooks-and-places-1`.
- `zor` answers `zar`: whatever ranks highest is something. Autonomous, Following the design (`joins.md#unspecified-member-r-phrase`).
