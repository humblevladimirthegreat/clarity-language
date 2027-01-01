# Handoff: rulings-stances-and-viewpoint

**Status:** IN PROGRESS, 2026-12-31, phase 1 done (C1 and C2 built).
**Landable cut:** C2: D4 holds through it, and the parser's part of D1, D2 and D3.

## Work map

- D1 (every idea built or dropped): C1 and C2 done; C3 open. `## Dropped` of the story holds what phase 1 dropped or sent on.
- D2 (each sentence of the probe table is a test): the parser's lines done in C1 and C2 (`src/parse/invalid-forms.test.ts`); C3 the solver's.
- D3 (no claim of the lines is pending, `claims` and `claims -- --solver` pass): the parser's done in C1; C3 the solver's seven.
- D4 (own commit and ledger line for each review-later decision): done in C2 (decision 3, ledger line `rulings-stances-and-viewpoint-1`). Decision 2 is sent on.
- D5 (`npm run engine-diff -- --diff`): C3, at its end.
- D6 (`npm run sweep -- --diff`): C3, at its end.
- D7 (`npm run round-trip -- --check`): C3, at its end.
- D8 (`npm run build`): C3, by the full `verify`.
- D9 (`npm test`): C3, by the full `verify`.
- D10 (`npm run verify -- --changed`): C3, by the full `verify`.

Clusters:

- C1 (D1, D2, D3: the parser's lines that a page states): landable, done.
- C2 (D1, D2, D4: decision 3, a gravity word with a reach vowel): landable, done.
- C3 (D1, D2, D3, D5 to D10: the solver's lines, then the checks of the whole branch): landable. *Only while* says *while*; a result of being *so very* tired; `welazem hadurom` before `hahom`; `dwam` after `zwal`.

## Done items that hold

- D4: the commit `rulings-stances-and-viewpoint C2: decide that a gravity word takes no reach vowel (agent, medium)` and its line of `docs/backlog/agent-decisions.tsv`.

## Closed files

- `src/grammar/knowing/channels.ts`, `src/grammar/knowing/core.ts`, `src/grammar/knowing/may.ts`, `src/grammar/residue/core.ts`, `src/grammar/roles/core.ts`, `src/grammar/compounds.ts`, `src/grammar/hosted-kinds.ts`, `src/grammar/types.ts`, `src/grammar/traits.ts`, `src/grammar/summary-templates.ts`, `src/grammar/word-groups.ts`
- `src/parse/enforce-rows.ts`, `src/parse/enforce.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`
- `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/intermediate/viewpoint.md`, `docs/meta/grammar-tables.md`

## Clusters left

1. C3, of D1, D2 and D3, then D5, D6, D7, D8, D9 and D10. Files: `src/interpret/looser.ts`, `src/interpret/translate-result.ts`, `src/interpret/translate-result.test.ts`, the solver site of a tag on `-m` (`src/interpret/read-terms.ts`, `src/interpret/normalize.ts`, `src/interpret/translate-links.ts`), their tests, and the pending claims at `src/grammar/causation/because.ts:388`, `:396`, `:411`, `:412`, `src/grammar/dependents/hinges.ts:610`, `:615` and `src/grammar/pronouns/tags.ts:589`.

## Open files

- none

## Facts

**The probes, as they answer today.** `tmp/scratch/probe-start.txt` holds them for `node scripts/reading.mjs probe`.

| After | Asked | Today | Wanted |
|-------|-------|-------|--------|
| `zazozon vowurol herol blarl zalazun vehohel.` | the same with `herom` | *unknown* | *yes* |
| `zazozon welazem gadamul. zazozon gadamul hahom blarl zalazun veruvol.` | `zazozon welazem gadamul hahom blarl zalazun veruvol.` | *yes* | *unknown* |
| `zazozon vowurol welazem hadurom hahom blarl zalazun veruvol.` | `zazozon vowurol hahom blarl zalazun veruvol.` | *unknown* | *yes* |
| `zazozon zwal dalazun vayebel. zahelan dwam vayebel.` | `zahelan dazozon vayebel.` | *yes* | *unknown* |
| `zuwen thagor vowurol.` | `zuwen thagom vowurol.` | *unknown* | *unknown*, add the test |
| `zewal gawethal.` | `zewal gawethal blazozon.` | *unknown* | *unknown*, add the test |
| `zodozel gubulel vowurol. zwozel veruvol.` | `zodozel gubulel veruvol.` | *unknown* | *unknown*, already in `src/interpret/translate-groups.test.ts` |

**The claims that wait.**

- `because.ts` `:388` and `:396` want `herom` from `herol`; `:411` and `:412` want `gerom` from `gerol`, as a predicate and on a noun (`zalazun dowurol gerol … vayebel.`). The key of both is `overlay:clause_hinge:*:while.only`, the class `detail:time`.
- `hinges.ts:610` wants the last row of `hadurom` with the degree word before the event's own frame (`zazozon welazem hadurom vowurol hahom …`), and `:615` the *so very* tired line.
- `tags.ts:589` wants `dwam` to name Azozon's part and not Azozon.

**The functions C3 calls.**

- `src/interpret/looser.ts`, called by `sameDetailWords` of `src/interpret/match.ts`, holds the exact forms that say their looser twins: `export function looserDetail(query: Detail, target: Detail): boolean`. It passes only the keys of `HOOK_DETAILS` (`hookJob:extraNoun`, `hookJob:span`), so *only while* and *while* need a case of their own there. The rule's sentence is `because-and-iff.md#closed-hinges`: "A closed hinge keeps its own reading and adds *and B is the only one*."
- `src/interpret/translate-result.ts` (59 lines) writes the result hinge: `export function resultHinge(f: Frame): boolean`, `export function resultAlone(frames: Frames): boolean` and `export function soResult(tr: Translator, reading: Reading, frames: Frames, heads: { text: string; claim: Claim; sign: 1 | -1; body?: Literal[] }[], body: Literal[], ctx: Ctx): true | Why`. Its header says that a degree word "adds nothing to the link", which the *so very* tired line changes for an event that was told without the degree.
- A tag's link has the key `slot:tag` (`read-terms.ts:920`); `normalize.ts:282` and `read-terms.ts:64` already part a tag on `-m` from the others for a pair of tags.

**The checks.**

- The full `verify` at the end of phase 1 failed on one cause, the stale `docs/meta/grammar-exceptions.md`. After `npm run grammar-exceptions -- --write`, the test it named, `grammar-exceptions -- --check` and `verify -- --changed` passed. The full `verify` was not run again.
- The `--harness` record of the fork is saved (`tmp/state/engine-diff.json`), and no `engine-diff -- --diff` has run yet. Expect the parser's lines in it: `thugem` or `thevum` with a hand count in a later clause, `blrel` after NOTIONAL and MAY, an arrow root with `th` and `e` off `/ɡ/` and `/h/`, and a gravity root with a reach vowel.
- `npm run claims` passed whole after C1. After C2 only the claims of `viewpoint.md#gravity` and `dated-channel.md#counting-from-now` were tried by name.
- A claim C3 changes needs a reader that did not write it (`docs/meta/grammar-tables.md#claims-stamps`). Every claim changed so far is stamped.

**What the parser does now.** The scope `mainClause` is gone. The rejection ids `landmarkLateralSlot` and `labelReachGravity` are new, as is the hosted job `anyDate` (a date, or `blrel`), which MAY and NOTIONAL have; PLAN and WANT keep `date`.

## Decisions settled

- The story's decisions 1 and 3, as its `## Decisions settled` gives them.
- Decision 2 (`guwaxawethal`) is blocking by the story's audit, with a medium pick. No other line waits on it, so it is sent on as an idea and the story goes on (`conducting.md#check-items`). Autonomous.
- `blrel` after MAY is taken, as after NOTIONAL (`dated-channel.md#counting-from-now`: after either, "a date dates the event too"). After PLAN it stays refused, as after WANT (`want-and-decide.md#whose-intention`). Autonomous, Following the design.
- Decision 3 covers every reach vowel, `e` with a landmark included (`gabuhothel blohahal`), and the axis root `evuho` with *up* and *down*. Part of the ledger line of decision 3.
