# Handoff: solver-wrong-answers

**Status:** IN PROGRESS, 2026-12-25, phase 3 done (C1, C2, C3).
**Landable cut:** C3: D5 holds through it, and the truth check marks nothing as known; the word test still marks the lines of C4 and C5.

## Work map

- D1 (every line of `solver-testing.md#known` answers as its *Should be*, is off the list with a page sentence, or is with the user): C1, C2 and C3 done, C4, C5, C6 open. C7 takes the lines off the epic's table.
- D2 (neither check marks a line as known): the truth check marks none since C2; C4 and C5 take the lines left of `KNOWN_WORDS`. Open.
- D3 (a word the solver cannot use is reported left out): each cluster, for its own words; holds for the words of C2 and C3. Open.
- D4 (a solver test for each fix; `npm run sweep -- --diff` loses no right answer): holds for C1, C2 and C3; each cluster left. Open.
- D5 (the full truth check prints no difference): holds since C2.
- D6 (`npm run build`): C7. Open.
- D7 (`npm run verify -- --since origin/main`): C7. Open.

Clusters:

- C1 (D1, D2, D5): landable. Done in phase 1: closed lists and *everyone*.
- C2 (D1, D2, D5): landable. Done in phase 2: the hooks between two phrases, `ul` and a name after a sentence, and the listed times of `hal` and `hual`, `hual ul` included.
- C3 (D1, D2, D3): landable. Done in phase 3: words that add to a claim (marks), hedges, likelihoods beside a channel, error bounds, and a person with their people.
- C4 (D1, D2): landable. Join endings and vowels: `zar`, `vur`, `zan`, `dal` and `dar`, `vuel`, `dal dul`, `gul … gal`, `derl zar`, and the three *not just* lines. About 80k.
- C5 (D1, D2): landable. Stand-in vowels and endings, hooked joins, `xam al` against `xam el`, `xun`, `xuon hal`, and the date after `haram`. About 100k; split at the hooked joins when it does not fit.
- C6 (D1, D3): landable. The audit's **Solver** lines that still answer wrong with nothing reported. About 100k by slices.
- C7 (D6, D7): landable. The epic's table, `solver.md`, the full checks. About 40k.

Forecast: 5 phases at preflight. C2 and C3, each sized at about 80k, took a whole phase each, so count C4, C5 and C6 as a phase each, C7 with C6 if it fits: about 6 in all.

## Done items that hold

- D5: `npm run truth-check` at the end of phase 2: 7532 questions, 0 differences, `KNOWN` empty.

D1's lines of C1, C2 and C3, and their part of D4, hold too (`src/interpret/translate-closed.test.ts`, `src/interpret/translate-phrase-hooks.test.ts`, `src/interpret/translate-marks.test.ts`). At the end of phase 3: `npm run word-test` 0 failures, `npm run truth-check` 0 differences, and `sweep -- --diff` loses no right answer.

## Closed files

- `src/interpret/translate-closed.ts`
- `src/interpret/translate-closed.test.ts`
- `src/truth-check/world.ts`
- `src/truth-check/rules.ts`
- `src/truth-check/known.ts`
- `src/interpret/translate-phrase-hooks.ts`
- `src/interpret/translate-phrase-hooks.test.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/hooks/discourse.ts`
- `src/grammar/restrictors/core.ts`
- `src/interpret/translate-marks.ts`
- `src/interpret/translate-marks.test.ts`
- `src/interpret/solve-marks.ts`
- `src/interpret/translate-phase.ts`
- `src/interpret/translate-phase.test.ts`
- `src/interpret/translate-cause.ts`
- `src/interpret/translate-cause.test.ts`
- `src/interpret/translate-say.ts`
- `src/interpret/translate-dropped.ts`
- `src/interpret/translate-steps.ts`
- `src/grammar/knowing/channels.ts`
- `src/grammar/causation/core.ts`
- `src/grammar/residue/phase.ts`
- `src/grammar/every-program.ts`

## Clusters left

1. C4 (D1, D2, D4; over 100k by `outline --cluster` when `translate.ts` is read whole, so read that file by slices): `src/interpret/translate-body.ts`, `src/interpret/translate.ts`, `src/interpret/translate-conditions.ts` (`notOne`), `src/interpret/read-joins.ts`, `src/interpret/solve-questions.ts`, `src/interpret/word-test-lists.ts`.
2. C5 (D1, D2, D4): `src/interpret/translate-links.ts`, `src/interpret/translate-next-sentence.ts`, `src/interpret/match.ts`, `src/interpret/word-test-lists.ts`.
3. C6 (D1, D3, D4): `src/interpret/translate-links.ts`, `src/interpret/reply-clause.ts`, `src/interpret/match.ts`, `src/interpret/value.ts`.
4. C7 (D6, D7): `docs/backlog/epics/solver-testing.md`, `docs/meta/solver.md`, `docs/backlog/ideas/unassigned-audit/bugs-met.md`.

## Open files

- `src/interpret/word-test-lists.ts`: `KNOWN_WORDS` holds three blocks: *A join's ending and vowel* (C4), *A stand-in* and *A hook* (C5). The mark of `zazozon zalazun zam vowurol.` still covers other sentences, though its epic line is right; C4 finds what it still covers (`gal` and `gam` make one claim by the *Endings on a join* box of the joins page, so they go to the harmless list) and takes it off.
- `docs/meta/solver.md`: no text yet on the closed-list rule, on a hook between phrases (row 99) or on the `except(T, O)` markers (row 15); C7 adds them under *Encoding*. C3 added the *Marks* section and the two clash rules with `not apart(…)`.
- `src/interpret/match.ts`, `src/interpret/value.ts`, `src/interpret/solve-questions.ts`, `src/interpret/translate.ts`, `src/interpret/translate-links.ts`: C3's edits are done; the clusters left that name them add their own.

## Facts

- **C1's encoding** (`translate-closed.ts`). `closedLists(tr, reading, claim, ctx, verbs?)` writes, for a closed `a`, `e` or `ae` list in a `/z/`, `/d/` or `/b/` role with every member named, `holds(neg(T[X])) :- named(X), X!=m, on(Id).`; with a member no name tells apart, only `holds(only(T))`. `closedVerbs(tr)` runs in `finish()` and denies each other verb of the log. It writes nothing under a denial, a say word, MAY's choice, *respectively*, a hinge or a restrictor.
- `named(X)` holds of the names and literals of the log and of `else`, who stands for whoever the log does not name; `any(X)` adds the first mentions and all with a kind. Row 88 (`zual` with no kind) reads `any(X)`. `everyone(tr)` writes these facts only when a rule reads them. The act no one names is `elseact`; `namesElse(text)` keeps both out of a fill's answers.
- **The question side** (`solve-questions.ts`): `everyoneHits` holds a goal rule over `named` or `any` when it is held of each one; `settledList` answers a *pick one* list from its items; `bothRuledOut` answers *not both* when saying both items clashes. A new rule of a question's goal needs a branch in `ruleHits`, or the question stays *unknown* when it should be *yes*. An atom written around a claim, such as `residue(T)`, needs none: `shapeHits` matches it by shape.
- **The world of the truth check** has four people and four acts, three of them named at most (`NAMED`, `SIZE`).
- **C2's hooks between phrases** (`translate-phrase-hooks.ts`, row 99). `hookedClaims(tr, reading, frames, ctx)` gives the claims a sentence with `A HOOK B` makes; `framedReading` puts the first in `reading.claim`, and `claimReading` runs `body` once for each other, with `ctx.deny` for a denied one. `phraseHookOf(detail)` (`value.ts`) is the one reader of such a hook: `add`, `reword`, `instead`, `except`, or undefined for a name's `-n` hook and a same-role word. `detail()` never marks a hook that `bringsClaims` as written, so any place that writes one inside a term reports it `dropped`: beside a denial, MAY, a hinge, a restrictor, a universal or a say word, in a clause of a list, and in a sentence that is a term.
- `whole(T)`, `same(T)` and `several(T)`, beside a claim, are plain `holds` atoms, which `shapeHits` matches with no branch of its own.
- **C3's marks** (row 100, `translate-marks.ts`, `solver.md#marks`). A word that only adds to a claim writes `mark(Id, M) :- on(Id).` on its reading, and no term changes. `markRows(tr, reading, frames, ctx)` runs in `closeReading`; `Translation.marks` holds each reading's set. `marked(model, translation, question, hits)` (`solve-marks.ts`) drops a *yes* from a reading that lacks a mark of the question, in `follows`, `couldBe` and `fill`. The marks: `past`, `present`, `settled(W)`, `passing(W)`, `against(..)` around those, `mechanism`, `make(C)`, `degree(D)`, `mention(E)`, `with(P)`. To add one, add it to `marksOf`; the question side needs nothing. Use a mark when dropping the word leaves something still true, and a change of the term when it does not.
- **Two times never clash**: each generic clash rule ends in `not apart(P, P)` or `not apart(Q, P)`, and `timeRules(tr)` writes `apart` only when the log has both `past` and `present`. A claim with no time clashes with either.
- **Hedges** take something back, so they stay in the term: `hedgeOf(detail)` (`value.ts`) gives `almost`, `partly` (`waburom`), `bound` (`wruabal`) or `mention` (`glegol`), and `match()` refuses a hedged claim unless the question has the same hedge.
- `detailRange` (`translate-helpers.ts`) returns `{ values: [text, NumberValue][], range, text }`, and an error bound makes its count a range (`rng(v(4),v(6),oel)`).
- `exceptionsTo(tr, prior)` (`translate-links.ts`) lists the later sentences with an *except* hook on a reading. `exceptAnchor` uses it for `zazozonx vowurol. ul zazozor vowurol vul.`, which no longer clashes.
- A question with a channel or a restrictor and a blank (`yel zar thevum vowurol.`) is `beyond` in the fill job, so only `with(P)` reaches it there.
- The claim of `word-reach.md#reach-sizes` on degree words names `waburom` under `unanswered`, since *sort of strong* does not claim *strong*.
- `match.ts` (`takesFrom`): a claim with an `ul` or `el` hook never answers a question without that hook.
- `namesException` (`translate-links.ts`): a short sentence after `ul` whose verb is the sentence before's claims nothing.
- **Listed times** (row 15): the markers are `always(except(T, O))` and `never(except(T, O))`, T the claim without the times and O the times; a bare `always(T)` still holds the first for a question (`ruleHits`), and `brought` takes a goal's markers as what brings the clash rules that read them.
- `tr.beside` gives a phrase that a hook adds a place of its own, so two new nouns of one role get two constants.
- `zual ul zazozon vowurol.` (the hook inside the phrase) is left whole, reported `noRow`: an honest *unknown*, not on the epic's table.
- `zazozon varuyol xam al zalazun vehohel.` ? `… xam el zalazun vehohel.` still says *yes*: the question's `el` withdraws a clause of its own list, and nothing asks for that (`clauseList`, `translate-links.ts`).
- The sweep's one new miss, `zazozon veruvol el vowurol.` denied (`denied:unknown plain`, 13 to 14), is no lost answer: the sweep's denial, *doesn't run, walks instead*, does not deny the statement.
- The truth check's 123 gaps are questions the solver leaves *unknown* with a part reported, not differences.
- A new mark of the truth check goes in `KNOWN` of `src/truth-check/known.ts`, which is now empty; the check prints each change to make.
- `src/interpret/word-test.test.ts` uses `zazozon zalazun zam vowurol.` with `zar` for `zam` as a swap the solver misses. When C4 fixes `zar`, give that test another swap still missed.
- `src/grammar/claims-solved.test.ts` (35 s) asks the solver every claim of the grammar rows, and a changed rule can fail one: run it before the full `verify`.
- `npm run word-test` runs in no `verify -- --changed`; run it after each change to the translator.
- `npm run grammar-rows -- --check` exits 1 on `topic.md#topic-return` alone, a stale claim stamp in the branch's baseline and not this story's (logged in the follow-ups). A changed claim needs an `Explore` reader with `effort: low` before `--confirm-claims`.
- A `sweep -- --diff` line `self … asserted:unknown` that rises is a sentence that no longer answers itself: the question's rule is not matched by the statement's.
- The audit's **Solver** lines were run once on 2026-12-24, before C1. Nothing reported left out and the answer looks wrong, so C6 reads the page of each: `zazozon gelazem huwen.` ? `zazozon gelazem.`; `zalazun gonumuthal gul.` ? `zalazun gonumuthul.` and `zalazun venumuthal vul.` ? `zalazun venumuthul.` (*no* to the other reach); `zadurum gahul bludurum.` (no cause); after `yel zazozon vowurol.` the replies `yuol tholezem.`, `yuol hanurul.`, `yuol thahum blerulal.`, `yuol thebam.`, `yuol thugem.` clash with themselves, and `theguyom.` says yes; `zazozon vowurol thomam thul.` ? `zazozon vowurol.`; `zalazun vudurul thebam blugorum womam grugel.` ? `zalazun vudurul thebam blugorum.`; `azozon: yom vowurol.` / `alazun: thelom.` (*no* for everyone); `zahelan dwuduvuvul vayebel.` ? `zahelan dwuzuvuvul vayebel.`; `zazozon glegol d^@[odoze] varuyol.` ? the same without `glegol` (settled by C3's `mention` hedge: *unknown* both ways, so it is off the list); `zahelan vozuyel hrobal blomurol.` ? `zahelan vozuyel hrobal.`; `zahelan grodol bluzahal.` ? `zahelan grodol.`; `zahelan vudurul h_9 oer h_17.` and `… h_9 ual h_17.` ? `zahelan vudurul h_9.`; `zahelan veruvol bunobam grazal hrubal blugorum.` ? the bare distance; `zahelan vowurol hual h_9. zahelan vowurol vul.` (clash); `azozon: zuwen vowurol.` / `alazun: zwuzer vezuvel.` (both unknown).
- Reported now, so off the audit's list: `welazem` after `wamezem`, `yul xazozon.`, `yel zar vowurol. zal.`, `yemel …`, `!vowurol`, `zazozon zalazun zal gavunam.`, `zual om bluwen …`, `henam blal`, `wal gonumul`, `thahur blar`, `wodetham`, `thalom thul`, `zanal weyomazozon …`. Not a wrong answer: `zazozon vowurol. zazozorn vezuvel.` (a parse error now), `zazozon zalazun zol wal gonumul.` (*unknown*), `yel zawan vowurol.` / `vul.` (both *unknown*), `zodozel gadahom blebuvum gradol.` ? `zodozel gradol.` (*unknown*).
- The epic's line `zazozon zalazun zam vowurol.` ? `zahelan zual vowurol.` had *yes* as its *Should be*, from the check's three-person world. The right answer is *unknown*, by `joins.md#and-lists-a`: "Open `-m` means there may be others". C7 takes it off with that sentence.

## Decisions settled

- General fix or case by case (autonomous): one rule for each cause. C1's rule took 22 marks off.
- How many people a small world has (blocking, *Weaker checks*, accepted at high confidence; ledger line `solver-wrong-answers-1`, flagged): four of each, so one is always unnamed, as `solver.md#truth-check` says.
- A closed list with an unnamed member (autonomous, *Following the grammar*): it shuts out no named person, since *a dog* may be Azozon, and keeps its closing as `only(T)`.
- One mechanism for every word C3 fixes (autonomous): marks, not a term or a row for each word.
- The middle ending `-m` on WANT, PLAN, DECISION and a stage word writes no mark (autonomous, *Following the grammar*): `knowing.md#when-unsure` makes it the best guess of a speaker who is not sure, so a question on `-m` is answered by all three endings.
- A claim with no time does not answer a question with one, and still clashes with a denial of either time (autonomous, *Following the grammar*).
- The three *not just* lines (autonomous, *Combining readings*, high): the page settles them. `set-joins.md#and-or-and-denying-a-whole-list` says "When their own `val` or `vel` closes them first, `vul` denies what that inner list says", and `joins.md#standalone-phrase` says `val` on one item is *just* that item. So `zazozon vowurol val vul.` denies that he walks and does nothing else, and whether he walks is *unknown*. C4 carries it out; nothing goes to the user.
