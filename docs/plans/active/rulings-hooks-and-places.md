# Handoff: rulings-hooks-and-places

**Status:** IN PROGRESS, 2026-12-30, phase 2 done: C1, the parser's lines, is built; the solver's lines are read and designed, with no solver code changed. The full `verify` passes with 0 new errors.
**Landable cut:** C1: no Done item holds whole through it; the parser's lines of D1, D2 and D3 do.

## Work map

- D1 (every idea built or dropped): the parser's lines hold (C1); the solver's lines wait on C2 to C5. `## Dropped` of the story holds what phase 1 dropped or sent on.
- D2 (each sentence of the probe table is a test): the parser's lines hold (C1); the solver's wait on C2 to C5.
- D3 (no claim of the lines is pending, `claims` and `claims -- --solver` pass): the parser's lines hold (C1); the solver's wait on C2 and C3.
- D4 (own commit and ledger line for decisions 2, 3 and 4): C3 (decision 2), C4 (decision 4), C5 (decision 3).
- D5 (`npm run engine-diff -- --diff`): C5, at its end.
- D6 (`npm run sweep -- --diff`): C5, at its end.
- D7 (`npm run round-trip -- --check`): C5, at its end.
- D8 (`npm run build`): C5, by the full `verify`.
- D9 (`npm test`): C5, by the full `verify`.
- D10 (`npm run verify -- --changed`): C5, by the full `verify`.

Clusters:

- C1 (D1, D2, D3: the parser's lines): landable, done in phase 2.
- C2 (D1, D2, D3: the solver's lines a page states), about 70k: landable.
- C3 (D1, D2, D3, D4: decision 2, a later hook after `el` or `em`), small after C2: landable.
- C4 (D1, D2, D4: decision 4, `zexer` and `zer`), small after C2: landable.
- C5 (D1, D2, D4 to D10: decision 3, then the checks of the whole branch), about 60k: landable.

## Done items that hold

- None whole. The parser's lines of D1, D2 and D3 hold: `src/parse/invalid-forms.test.ts`, `src/parse/classify.test.ts`, the row witnesses, and `npm run claims` whole.

## Closed files

- `src/parse/classify.ts`, `src/parse/classify.test.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/mark-context.ts`
- `src/grammar/joins/structure.ts`, `src/grammar/joins/universals.ts`, `src/grammar/restrictors/core.ts`
- `docs/grammar/intermediate/list-structure.md`, `docs/grammar/intermediate/universals-domains.md`, `docs/grammar/advanced/hook-compounds.md` (generated blocks only)

## Clusters left

In this order.

1. C2: the solver's lines of D1, D2 and D3 that a page states. Three sites, which share no code:
   - Hooks: `src/interpret/translate-phrase-hooks.ts:24-40` (`HookedClaim`, `marksOf`) and `:144-155` (`said`, `all`), `src/interpret/translate-reading.ts:166-180` (where `mark` writes them), the mark names in `RESERVED` (`src/interpret/translate-helpers.ts:18-30`), tests in `src/interpret/translate-phrase-hooks.test.ts:47-52`, the row 99 paragraph of `docs/meta/solver.md` ("A hook between two phrases").
   - A list on `-r`: `sameBound`, `src/interpret/match.ts:566-574`, tests in `src/interpret/translate-hooked-join.test.ts`.
   - *Between*: `detail`, `src/interpret/translate.ts:621-645`, and `detailMatch`, `src/interpret/match.ts:275-300`, tests in `src/interpret/solve-places.test.ts:87-96`.
   - The claims to free of `pending`: `src/grammar/hooks/in-clause.ts:643`, `src/grammar/relations/same-role.ts:391`, `src/grammar/relations/of-and-locative.ts:229`, and in `src/grammar/hooks/joined.ts` the one with `given: "zexor … vezuvel."`.
2. C3: decision 2, of D1, D2, D3 and D4: `src/interpret/translate-phrase-hooks.ts:141-149` (`excepts`, `said`), the claim `src/grammar/hooks/in-clause.ts:658`, `docs/grammar/intermediate/in-clause-hooks.md#parallel-chains`, `docs/backlog/agent-decisions.tsv`.
3. C4: decision 4, of D1, D2 and D4: `sameBound` again, `docs/grammar/advanced/hooked-joins.md#hooked-joins-endings` with its row in `src/grammar/hooks/joined.ts`, `docs/backlog/agent-decisions.tsv`.
4. C5: decision 3, of D1, D2 and D4, then D5, D6, D7, D8, D9 and D10. The solver's details of a hook, a range and a number (`src/interpret/match.ts`), `docs/grammar/intermediate/locative-relations.md#locative-relations`, `src/grammar/hooks/core.ts`, `docs/backlog/agent-decisions.tsv`.

## Open files

- `src/grammar/hooks/joined.ts`: C1's rows and claim are done; left are the pending claim on `zexor` (C2) and what C4 adds for `zexer`.
- `src/grammar/relations/of-and-locative.ts`: C1's claims are done; left is the pending claim on *between*, line 229 (C2). The pending claim on the offset (`zazozon vowurol … blral.`) stays: it was sent on.

## Facts

**What C1 left.** `zazozon vowurol wohevem hexam blohahal.` parses, and any other `/w/` word right before an `/h/` hooked join is refused (`joinDetail`). `zuan gogozel gerulolx guzemel gal.` is refused (`pluralKindReference`), and `vowuromul` misses the lexicon. New rows: `reserved.joinDetail.hookedRestrictor` and `reserved.hookCompound.noAbstractSense`. The solver reads `hexam` with a row for neither it nor `wohevem hexam` (`noRow lexReading:restrictor`), as before.

**The checks.** The start record of `engine-diff` for the fork (`5c832a5b4`) is saved. A scoped check after a change to a file most tests reach takes about 13 minutes, past Bash's limit, and edits must wait for it. A changed claim fails it until a reader that did not write the claim compares it: `npm run grammar-rows -- --claims --brief DIR`, an `Explore` reader, then `--confirm-claims --brief DIR`. One brief for C2 to C4 together saves two readers.

**What the solver answers today** (`node scripts/reading.mjs probe`, no code changed since):

| Said | Asked | Today | Wanted |
|------|-------|-------|--------|
| `zuvayal em zazozon vowurol.` | `zuvayal el zazozon vowurol.` | yes | unknown (C2) |
| `zuvayal el zazozon vowurol.` | `zuvayal em zazozon vowurol.` | unknown | unknown, as pinned |
| `zuvayal am zazozon al zalazun vowurol.` | `zazozon al zalazun vowurol.`, `zazozon am zalazun vowurol.` | yes | unknown (C2) |
| the same | the same with `ol`, `om`, `aol`, `uel` | unknown | unknown |
| the same | `zuvayal al zalazun vowurol.`, `zuvayal am zazozon vowurol.` | yes | yes |
| `zuvayal vowurol. zazozon vowurol.` | `zuvayal am zazozon vowurol.` | yes | unknown with a mark on the pair |
| `zalazun vowurol. zazozon vowurol vul.` | `zazozon el zalazun vowurol.` | yes | unknown with a mark on `el` |
| `zuvayal el zazozon ul zalazun vowurol.` | `zazozon ul zalazun vowurol.` | yes | unknown (C3) |
| the same | `zazozon vowurol.` | unknown | yes (C3) |
| `zuvayal el zazozon al zalazun vowurol.` | `zazozon al zalazun vowurol.` | yes | unknown with a mark on the pair |
| `zalazun vehohel hedam bledavolx.` | `zalazun vehohel hedam bledavol.` | yes | unknown (C2) |
| `zexor blohahal vezuvel.` | `zor vezuvel.` | yes | unknown (C2) |
| `zexer blohahal vezuvel.` | `zer vezuvel.` | yes | unknown (C4) |
| the same, or `zexar blohahal vezuvel.` | `yel zer vezuvel.` | unknown | the story wants *yes* where someone does |
| `zazozon vezuvel.` | `yel zer vezuvel.` | yes | yes |
| `zexar blohahal vezuvel.` | `zar vezuvel.` | yes | yes |

**C2, the design settled by the reading.**

- `src/interpret/translate-phrase-hooks.ts` declares `export type HookedClaim = { claim: Claim; denied?: true; marks?: readonly string[] }` and `function marksOf(hook: Detail): string[]`: `several` for `em`, nothing for `el`, `whole` for `al` and `ol`, `same` for `ol` and `om`, nothing for `am`. `claimReading` writes each as `` `${m}(${tr.claim(reading.claim, ctx)})` ``, B's claim alone, so no mark says which phrase the hook goes with.
- A mark of the pair names both claims, A's and B's (`whole(Ta,Tb)`), and `am` and `el` need one too. `all` builds the claims with one `put` per place, so carry A's claim along with each mark and apply the later places' `put` to it as well. For a hook that is not *instead*, A's claim is the claim before its `put`; for *instead* it is `p.alone(claim)`, which is undefined where the phrase stands inside a larger one.
- `al` to `am` stays *yes* and `ol` to `al` stays as it is, so the pair's own mark is one name for `al`, `am`, `ol` and `om`, beside `whole` and `same`. A new mark name goes in `RESERVED`.
- `src/interpret/translate-phrase-hooks.test.ts`, the test *says with its ending whether the second is the whole of it*, pins *yes* for `em` then `el`, against the pick: change it to `unknown`. It also pins `unknown` for `el` then `em`, which decision 3 leaves alone: `em` between two phrases says that B is one of several, so it is no looser `el`.
- `sameBound` ends in `return !target.bound || (target.values["ending"] === ENDING.resume && !target.members.length);`. It lets any bounded `-r` list with no items answer for the unbound one, which is right for `zexar` and `zexur` and wrong for a rank (`SERIES.rankMore`, `rankLess`, `inOrder`; C2) and for `SERIES.orExactlyOne` (C4).
- `hedam bledavolx` is written `dt("overlay:locative:adverb","hedam",edavo,w)`, with no sign of the plural, so its term is the singular's. `detail` writes the landmark with `this.term(detail.hosted, …)`. Only *between* (`hedam`, `gedam`) changes: `al bledavolx` and `hohom bledavolx` rightly give one train. The term already has `joint(K)` for a group taken as one unit (an adjective on `-x`). `match()` relates the two texts too, so `detailMatch` must refuse them: `function groupOf(term: Term): "one" | "some" | "around" | undefined` in `src/interpret/match.ts:445` says how many a word speaks of. A relation word's `overlay.gloss` is `between` (`data/lexicon-overlays.csv`, root `edam`), and its detail holds it in `values["gloss"]`. `gedam` on a noun is reported dropped today.

**C3 and C4.**

- `excepts` drops an exception of A's from the claim of a phrase added beside it, and not from the claim of one that replaces A (`instead.map(…)` in `said`), which is decision 2's site. The denied claim keeps the exception: what Azozon replaces is the family less Alazun.
- The page's sentence for decision 2 is there already: "Each later hook pairs with the chain's first A, not with the B before it" (`in-clause-hooks.md#parallel-chains`). No example there has `el` or `em` first with a second hook.
- `hooked-joins.md#hooked-joins-endings` has `zexer blohahal` *anyone at the house* and `zexor blohahal` *whoever ranks highest at the house* in its table, and no sentence says what either leaves open.

**Decision 3, how far it goes:**

- The hooks: `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` says "Open `-m` makes the hook a looser version of its `-l` relation" and "`om` is the one hook whose `-m` isn't a looser version of its `-l` relation". So each extra-noun hook on `-l` says its `-m`, but not `ol` and `om`.
- Not the hooks of a time with `blarl`: `am blarl` is *in the thick of*, narrower than `al blarl` (`hooked-joins.md#hooked-joins-time`).
- The ranges: `oem` keeps both ends in and "only blurs where the end falls" (`ranges.md`), so a range hook on `-l` says its `-m`.
- The numbers: the idea has the glosses of its pair wrong. `dramoxaram` is *a wiped debt* and `dramomxaram` *a nearly wiped debt* (`numeric-derivation.md#null-anti-null-by-pos-0-0`), not *exactly 1,000 parts* and *about 1,000*. It is still a number before `x` and the same number with the approximate seam, which is what the pick is about; `dragexezuyol` and `dragemxezuyol` (*three-part*, *about three-part*) make a better example.
- `gragel` then `gragem` (*three*, *about three*) is *unknown* today as well. The story does not name a free number, so whoever builds C5 settles it with the pick's own reason.
- The page's sentence "*near a table* doesn't say *at a table*" stays true. The new sentence goes on `locative-relations.md`, beside "The hook `em` *near* says only that the person or thing is close."

## Decisions settled

- The story's decisions 1 to 4, as its `## Decisions settled` gives them, less the line on `hegalom blral`.
- `hegalom blral` goes against D-10, so it is a blocking decision with a medium pick, and the user's. No other line waits on it, so it is sent on as `offset-after-a-relation-word.md` and the story goes on (`conducting.md#check-items`). The user gave the story its priority after the audit named D-10, but no answer to that decision is recorded, so the priority was not taken for one. Autonomous.
- The two forms refused from now on whose rule has no entry in `design-decisions.md`, a `/w/` word before an `/h/` hooked join and a hook compound on a word the dictionary lacks, are *open* in `unassigned-reserved.md`, since nothing rules a reading out for good. Autonomous, Following the design.
