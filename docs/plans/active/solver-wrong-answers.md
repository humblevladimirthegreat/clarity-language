# Handoff: solver-wrong-answers

**Status:** IN PROGRESS, 2026-12-24, phase 1 done (C1).
**Landable cut:** C1: no whole Done item holds through it; it takes 22 of the 32 marks of `src/truth-check/known.ts` off.

## Work map

- D1 (every line of `solver-testing.md#known` answers as its *Should be*, is off the list with a page sentence, or is with the user): C1 done, C2, C3, C4, C5, C6 open. C7 takes the lines off the epic's table.
- D2 (neither check marks a line as known): C2 takes the 10 marks left in `src/truth-check/known.ts`; C3, C4, C5 take the lines of `KNOWN_WORDS`. Open.
- D3 (a word the solver cannot use is reported left out): each cluster, for its own words. Open.
- D4 (a solver test for each fix; `npm run sweep -- --diff` loses no right answer): holds for C1; each cluster left. Open.
- D5 (the full truth check prints no difference): C2. Open.
- D6 (`npm run build`): C7. Open.
- D7 (`npm run verify -- --since origin/main`): C7. Open.

Clusters:

- C1 (D1, D2, D5): landable. Done in phase 1: closed lists and *everyone*.
- C2 (D1, D2, D5): landable. `el` between phrases, `ul` after a sentence, and the listed times of `hal` and `hual`. About 70k.
- C3 (D1, D2, D3): landable. Words that add to a claim and change the program in nothing: live and memory channels, the stance estimate `th+50`, the vowel on WANT, PLAN and DECISION, the lasting phase words, CAUSE before a hinge, `zuwenx`, and the degrees `wamezem`, `waburom`, `wruabal`. About 80k.
- C4 (D1, D2): landable. Join endings and vowels: `zar`, `vur`, `zan`, `dal` and `dar`, `vuel`, `dal dul`, `gul … gal`, `derl zar`, and the three *not just* lines. About 80k.
- C5 (D1, D2): landable. Stand-in vowels and endings, hooks inside a phrase, hooked joins, `xun`, `xuon hal`, and the date after `haram`. About 113k; split at the hooked joins when it does not fit.
- C6 (D1, D3): landable. The audit's **Solver** lines that still answer wrong with nothing reported. About 100k by slices.
- C7 (D6, D7): landable. The epic's table, `solver.md`, the full checks. About 40k.

Forecast: 5 phases (C1; C2 and C3; C4; C5; C6 and C7), the story's size. Phase 1 kept to it.

## Done items that hold

None whole. C1's part of D1, D2, D4 and D5 holds (`src/interpret/translate-closed.test.ts`, the truth check's log).

## Closed files

- `src/interpret/translate-closed.ts`
- `src/interpret/translate-closed.test.ts`
- `src/truth-check/world.ts`
- `src/truth-check/rules.ts`

## Clusters left

1. C2 (D1, D2, D4, D5): `src/interpret/translate.ts` (`body`, the heads), `src/interpret/translate-links.ts` (`excepted`, the discourse hooks), `src/interpret/translate-body.ts` (`restrictorBody`), `src/grammar/hooks/in-clause.ts`, `src/grammar/hooks/discourse.ts`, `src/grammar/restrictors/core.ts`, `src/truth-check/known.ts`.
2. C3 (D1, D2, D3, D4): `src/interpret/translate-say.ts`, `src/interpret/translate-phase.ts`, `src/interpret/translate-cause.ts`, `src/interpret/translate-steps.ts`, `src/interpret/translate-dropped.ts`, `src/interpret/word-test-lists.ts`, `src/interpret/solve-questions.ts`.
3. C4 (D1, D2, D4): `src/interpret/translate-body.ts`, `src/interpret/translate.ts`, `src/interpret/translate-conditions.ts` (`notOne`), `src/interpret/read-joins.ts`, `src/interpret/solve-questions.ts`, `src/interpret/word-test-lists.ts`.
4. C5 (D1, D2, D4): `src/interpret/translate-links.ts`, `src/interpret/translate-next-sentence.ts`, `src/interpret/match.ts`, `src/interpret/word-test-lists.ts`.
5. C6 (D1, D3, D4): `src/interpret/translate-links.ts`, `src/interpret/reply-clause.ts`, `src/interpret/match.ts`, `src/interpret/value.ts`.
6. C7 (D6, D7): `docs/backlog/epics/solver-testing.md`, `docs/meta/solver.md`, `docs/backlog/ideas/unassigned-audit/bugs-met.md`.

## Open files

- `src/truth-check/known.ts`: the 10 marks left are `{A} el {B} {P}.` and `{A} {P} el {Q}.` (said and asked), `zual {P}. ul {A}.`, `zual {K} {P}. ul {A}.`, and `{A} {P} {T} hal.` and `{A} {P} {T} hual.` (said and asked). C2 takes them all off.
- `src/interpret/word-test-lists.ts`: `KNOWN_WORDS` is untouched. The mark of `zazozon zalazun zam vowurol.` still covers other sentences, though its epic line is right; C4 finds what it still covers (`gal` and `gam` make one claim by the *Endings on a join* box of the joins page, so they go to the harmless list) and takes it off.
- `docs/meta/solver.md`: no text on the closed-list rule yet; C7 adds it under *Encoding*.

## Facts

- **C1's encoding** (`translate-closed.ts`). `closedLists(tr, reading, claim, ctx, verbs?)` writes, for a closed `a`, `e` or `ae` list in a `/z/`, `/d/` or `/b/` role with every member named, `holds(neg(T[X])) :- named(X), X!=m, on(Id).`; with a member no name tells apart, only `holds(only(T))`. `closedVerbs(tr)` runs in `finish()` and denies each other verb of the log. It writes nothing under a denial, a say word, MAY's choice, *respectively*, a hinge or a restrictor.
- `named(X)` holds of the names and literals of the log and of `else`, who stands for whoever the log does not name; `any(X)` adds the first mentions and all with a kind. Row 88 (`zual` with no kind) reads `any(X)`. `everyone(tr)` writes these facts only when a rule reads them. The act no one names is `elseact`; `namesElse(text)` keeps both out of a fill's answers.
- **The question side** (`solve-questions.ts`): `everyoneHits` holds a goal rule over `named` or `any` when it is held of each one; `settledList` answers a *pick one* list from its items; `bothRuledOut` answers *not both* when saying both items clashes. A new rule of a question's goal needs a branch in `ruleHits`, or the question stays *unknown* when it should be *yes*. An atom written around a claim, such as `residue(T)`, needs none: `shapeHits` matches it by shape. That is the cheap way for C3: write `holds(MARK(T))` beside the claim, on the statement and the question alike.
- **The world of the truth check** has four people and four acts, three of them named at most (`NAMED`, `SIZE`).
- To refresh the marks after a fix: `npm run truth-check`, then `npx --no-install tsx tmp/scratch/marks.ts` where that file still exists; it drops each mark whose line came right and rewrites the counts from the log. By hand, the check prints each change to make.
- `src/interpret/word-test.test.ts` uses `zazozon zalazun zam vowurol.` with `zar` for `zam` as a swap the solver misses. When C4 fixes `zar`, give that test another swap still missed.
- `src/grammar/claims-solved.test.ts` (35 s) asks the solver every claim of the grammar rows, and a changed rule can fail one: run it before the full `verify`.
- `npm run word-test` runs in no `verify -- --changed`; run it after each change to the translator.
- A `sweep -- --diff` line `self … asserted:unknown` that rises is a sentence that no longer answers itself: the question's rule is not matched by the statement's.
- The audit's **Solver** lines were run once on 2026-12-24, before C1. Nothing reported left out and the answer looks wrong, so C6 reads the page of each: `zazozon gelazem huwen.` ? `zazozon gelazem.`; `zalazun gonumuthal gul.` ? `zalazun gonumuthul.` and `zalazun venumuthal vul.` ? `zalazun venumuthul.` (*no* to the other reach); `zadurum gahul bludurum.` (no cause); after `yel zazozon vowurol.` the replies `yuol tholezem.`, `yuol hanurul.`, `yuol thahum blerulal.`, `yuol thebam.`, `yuol thugem.` clash with themselves, and `theguyom.` says yes; `zazozon vowurol thomam thul.` ? `zazozon vowurol.`; `zalazun vudurul thebam blugorum womam grugel.` ? `zalazun vudurul thebam blugorum.`; `azozon: yom vowurol.` / `alazun: thelom.` (*no* for everyone); `zahelan dwuduvuvul vayebel.` ? `zahelan dwuzuvuvul vayebel.`; `zazozon glegol d^@[odoze] varuyol.` ? the same without `glegol`; `zahelan vozuyel hrobal blomurol.` ? `zahelan vozuyel hrobal.`; `zahelan grodol bluzahal.` ? `zahelan grodol.`; `zahelan vudurul h_9 oer h_17.` and `… h_9 ual h_17.` ? `zahelan vudurul h_9.`; `zahelan veruvol bunobam grazal hrubal blugorum.` ? the bare distance; `zahelan vowurol hual h_9. zahelan vowurol vul.` (clash); `azozon: zuwen vowurol.` / `alazun: zwuzer vezuvel.` (both unknown).
- Reported now, so off the audit's list: `welazem` after `wamezem`, `yul xazozon.`, `yel zar vowurol. zal.`, `yemel …`, `!vowurol`, `zazozon zalazun zal gavunam.`, `zual om bluwen …`, `henam blal`, `wal gonumul`, `thahur blar`, `wodetham`, `thalom thul`, `zanal weyomazozon …`. Not a wrong answer: `zazozon vowurol. zazozorn vezuvel.` (a parse error now), `zazozon zalazun zol wal gonumul.` (*unknown*), `yel zawan vowurol.` / `vul.` (both *unknown*), `zodozel gadahom blebuvum gradol.` ? `zodozel gradol.` (*unknown*).
- The epic's line `zazozon zalazun zam vowurol.` ? `zahelan zual vowurol.` had *yes* as its *Should be*, from the check's three-person world. The right answer is *unknown*, by `joins.md#and-lists-a`: "Open `-m` means there may be others". C7 takes it off with that sentence.

## Decisions settled

- General fix or case by case (autonomous): one rule for each cause. C1's rule took 22 marks off.
- How many people a small world has (blocking, *Weaker checks*, accepted at high confidence; ledger line `solver-wrong-answers-1`, flagged): four of each, so one is always unnamed, as `solver.md#truth-check` says.
- A closed list with an unnamed member (autonomous, *Following the grammar*): it shuts out no named person, since *a dog* may be Azozon, and keeps its closing as `only(T)`.
- The three *not just* lines (autonomous, *Combining readings*, high): the page settles them. `set-joins.md#and-or-and-denying-a-whole-list` says "When their own `val` or `vel` closes them first, `vul` denies what that inner list says", and `joins.md#standalone-phrase` says `val` on one item is *just* that item. So `zazozon vowurol val vul.` denies that he walks and does nothing else, and whether he walks is *unknown*. C4 carries it out; nothing goes to the user.
