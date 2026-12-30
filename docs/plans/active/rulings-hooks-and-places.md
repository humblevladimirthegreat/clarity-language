# Handoff: rulings-hooks-and-places

**Status:** IN PROGRESS, 2026-12-30, phase 1 done: the ideas checked, the work mapped, no code changed.
**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (every idea built or dropped): C1 to C5; `## Dropped` of the story holds what phase 1 dropped or sent on.
- D2 (each sentence of the probe table is a test): C1 the parser's lines, C2 to C5 the solver's.
- D3 (no claim of the lines is pending, `claims` and `claims -- --solver` pass): C1 to C5, each its own claims.
- D4 (own commit and ledger line for decisions 2, 3 and 4): C3 (decision 2), C4 (decision 4), C5 (decision 3).
- D5 (`npm run engine-diff -- --diff`): C5, at its end.
- D6 (`npm run sweep -- --diff`): C5, at its end.
- D7 (`npm run round-trip -- --check`): C5, at its end.
- D8 (`npm run build`): C5, by the full `verify`.
- D9 (`npm test`): C5, by the full `verify`.
- D10 (`npm run verify -- --changed`): C5, by the full `verify`.

Clusters, with their sizes by `outline --cluster`:

- C1 (D1, D2, D3: the parser's lines), about 36k: landable.
- C2 (D1, D2, D3: the solver's lines a page states), about 70k: landable.
- C3 (D1, D2, D3, D4: decision 2, a later hook after `el` or `em`), small after C2: landable.
- C4 (D1, D2, D4: decision 4, `zexer` and `zer`), small after C2: landable.
- C5 (D1, D2, D4 to D10: decision 3, then the checks of the whole branch), about 60k: landable.

Forecast: phase 2 takes C1 and C2, and C3 and C4 if they fit; phase 3 takes C5 and lands. That is one phase over `size` 2, which is no reason to resize.

## Done items that hold

- none yet

## Closed files

- none yet

## Clusters left

In this order. C1 and C2 share only two claim files (`src/grammar/hooks/joined.ts`, `src/grammar/relations/of-and-locative.ts`).

1. C1: the parser's lines of D1, D2 and D3.
   - `src/parse/mark-context.ts:634-645`: `isOccasionBeforeH` takes `wohevem` for an occasion word, so `wohevem hexam` has no host (`wNoHost`). Except the unpicked marker (`word.overlay?.kind === "unpicked"`); a bare `wohevem ham` stays refused by `enforceUnpickedJoin` (`unpickedJoin`), which runs first.
   - `src/parse/enforce-word.ts:313-377`, called from the token walk at `src/parse/enforce.ts:195`: beside `enforceUnpicked`, any other `/w/` word right before an `/h/` hooked join throws `joinDetail` (`welazem hexam blohahal`).
   - `src/parse/enforce-structure.ts:137-146`: `enforceKindSingular` reads the units `predicate` and `vp`, and not `adjectiveCoord`, so `gerulolx guzemel gal` passes. Add the words of its items.
   - `src/parse/classify.ts:406-445`: `classifyHookCompound` takes an unlisted compound on any published root. Refuse one whose left ending is `-m` when the root has no `abstract`, and drop the fallback `published.abstract || published.concrete` in `hookCompoundGloss`. The claim wants `notInDictionary`, as for `vowurom`. Look at `src/parse/gloss-inverse.ts:755-790` too.
   - The claims to free of `pending`: `src/grammar/joins/structure.ts:760` and `:769`, `src/grammar/joins/universals.ts:511`, `src/grammar/hooks/joined.ts:744`. The one at `src/grammar/relations/of-and-locative.ts:218` is cut in two: every landmark but an offset holds (a tag on `-l` too), and the offset stays pending, since it was sent on.
   - The rows get the probe sentences as witnesses, and each form refused from now on its line of `docs/meta/unassigned-reserved.md`.
2. C2: the solver's lines of D1, D2 and D3 that a page states.
   - `src/interpret/translate-phrase-hooks.ts:36-40` (`marksOf`) and its test, `src/interpret/translate-reading.ts:60-100` (where `HookedClaim.marks` are written), for `em` then `el`, and for a later hook after `am`.
   - `src/interpret/translate-hooked-join.test.ts` and the site that matches a list on `-r`, for `zexor` then `zor`.
   - The site that writes a hosted plural of a relation word, for *between*; tests in `src/interpret/solve-places.test.ts`.
   - The claims: `src/grammar/hooks/in-clause.ts:643`, `src/grammar/relations/same-role.ts:391`, `src/grammar/relations/of-and-locative.ts:229`, `src/grammar/hooks/joined.ts:798`.
3. C3: decision 2, of D1, D2, D3 and D4, in `src/interpret/translate-phrase-hooks.ts:140-153`, the claim `src/grammar/hooks/in-clause.ts:658`, `docs/grammar/intermediate/in-clause-hooks.md#parallel-chains`, `docs/backlog/agent-decisions.tsv`.
4. C4: decision 4, of D1, D2 and D4, at C2's site for `zexor`, with `docs/grammar/advanced/hooked-joins.md#hooked-joins-endings` and `docs/backlog/agent-decisions.tsv`.
5. C5: decision 3, of D1, D2 and D4, then D5, D6, D7, D8, D9 and D10. The solver's details of a hook, a range and a number (`src/interpret/match.ts`), `docs/grammar/intermediate/locative-relations.md#locative-relations`, `src/grammar/hooks/core.ts`, `docs/backlog/agent-decisions.tsv`.

## Open files

- none

## Facts

**What the solver writes today** (`node scripts/reading.mjs probe --program FILE`):

- `zuvayal em zazozon vowurol.` gives `owuro(z(azozo))`, `several(owuro(z(azozo)))` and `neg(owuro(z(uvaya)))`. `el` gives the same less `several`, so a question with `el` asks nothing that `em` lacks. A closed `el` needs a mark of its own, which its question asks too.
- `src/interpret/translate-phrase-hooks.ts` declares `type HookedClaim = { claim: Claim; denied?: true; marks?: readonly string[] }` and `function marksOf(hook: Detail): string[]`. A mark's name must be in the list of names at `src/interpret/translate-helpers.ts:25-29`.
- `zuvayal am zazozon al zalazun vowurol.` gives a claim for each of the three and `whole(owuro(z(alazu)))`. No mark says which phrase a hook goes with, so *Azozon, including Alazun* follows. The pending claim at `same-role.ts:391` asks for *unknown* for `al`, `am`, `ol`, `om`, `uel` and `aol`, so a mark on the pair (A's claim and B's) is needed for the open hooks too. Then `zuvayal vowurol. zazozon vowurol.` no longer gives `zuvayal am zazozon vowurol.` (*yes* today): `sweep -- --diff` shows whether a page counts on it.
- After `zalazun vowurol. zazozon vowurol vul.` the solver says *yes* to `zazozon el zalazun vowurol.`, which a mark on `el` turns to *unknown*.
- `src/interpret/translate-phrase-hooks.test.ts`, the test *says with its ending whether the second is the whole of it*, pins *yes* for `em` then `el`, against the pick: change it to `unknown`. It also pins `unknown` for `el` then `em`, which decision 3 leaves alone: `em` between two phrases says that B is one of several, so it is no looser `el`.
- `hedam bledavolx` is written `dt("overlay:locative:adverb","hedam",edavo,w)`, with no sign of the plural. Only *between* (`hedam`, `gedam`) changes: `al bledavolx` and `hohom bledavolx` rightly give one train.
- `zexor` and `zexer` are written `ezuve(z(ls("t:0.0",z)))` with `joinSeries:rankMore` and `joinSeries:orExactlyOne` reported as dropped, and the questions `zor` and `zer` drop them too, so any two such lists match. `zexar` then `zar` is *yes* and stays so (the claim at `hooked-joins.md#hooked-joins-endings`).
- `yel zer vezuvel.` after `zazozon vezuvel.` gets *yes*, and `zer vezuvel.` gets *unknown*. After `zexar blohahal vezuvel.` even the question with `yel` gets *unknown*.
- After `zuvayal el zazozon ul zalazun vowurol.` the solver puts `ul zalazun` on the claim about Azozon, and answers *unknown* to `zazozon vowurol.`, which decision 2 turns to *yes*.

**Decision 3, how far it goes:**

- The hooks: `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` says "Open `-m` makes the hook a looser version of its `-l` relation" and "`om` is the one hook whose `-m` isn't a looser version of its `-l` relation". So each extra-noun hook on `-l` says its `-m`, but not `ol` and `om`.
- Not the hooks of a time with `blarl`: `am blarl` is *in the thick of*, narrower than `al blarl` (`hooked-joins.md#hooked-joins-time`).
- The ranges: `oem` keeps both ends in and "only blurs where the end falls" (`ranges.md`), so a range hook on `-l` says its `-m`.
- The numbers: the idea has the glosses of its pair wrong. `dramoxaram` is *a wiped debt* and `dramomxaram` *a nearly wiped debt* (`numeric-derivation.md#null-anti-null-by-pos-0-0`), not *exactly 1,000 parts* and *about 1,000*. It is still a number before `x` and the same number with the approximate seam, which is what the pick is about; `dragexezuyol` and `dragemxezuyol` (*three-part*, *about three-part*) make a better example.
- `gragel` then `gragem` (*three*, *about three*) is *unknown* today as well. The story does not name a free number, so whoever builds C5 settles it with the pick's own reason.
- The page's sentence "*near a table* doesn't say *at a table*" stays true. The new sentence goes on `locative-relations.md`, beside "The hook `em` *near* says only that the person or thing is close."

**The parser's lines:**

- The new refusal before an `/h/` hooked join also takes away `wruwul hexual blohahal` and `wal hexual blohahal`, which parse today. No page, table or test has one, and `wruwul hual` (*almost always*) stays. The page rules them out: "no other `/w/` word goes before a join word except the unpicked marker `wohevem`".

## Decisions settled

- The story's decisions 1 to 4, as its `## Decisions settled` gives them, less the line on `hegalom blral`.
- `hegalom blral` goes against D-10, so it is a blocking decision with a medium pick, and the user's. No other line waits on it, so it is sent on as `offset-after-a-relation-word.md` and the story goes on (`conducting.md#check-items`). The user gave the story its priority after the audit named D-10, but no answer to that decision is recorded, so the priority was not taken for one. Autonomous.
