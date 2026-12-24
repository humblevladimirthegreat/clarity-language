# Handoff: solver-truth-check

**Status:** IN PROGRESS, 2026-12-24, phase 1 done: the `truth` field, the checker and its command (C1, C2) are built; no target word has a rule yet.
**Landable cut:** C2: D1, D3, D4, D5, D6 and D7 hold through it.

Builds `solver-testing.md#truth-check` and `#truth-rule`. The user settled both open decisions on 2026-12-24, each as (a).

## Work map

- D1, the `truth` field, its type, the row check, the respelling and the type test: C1, holds
- D2, a `truth` on the row of each target word: C3, open (drafted below; only the plain sentence and the kind have theirs)
- D3, the command: C2, holds
- D4, an `unknown` as a gap or a difference: C1, holds
- D5, the import test: C1, holds
- D6, a `truth` wrong on purpose is caught: C1, holds
- D7, one sentence for each rule in `npm test`, and a kept result for each rule: C2, holds
- D8, each difference on a line of `solver-testing.md#known`, and its mark: C3, open
- D9, the section of `docs/meta/solver.md`: C4, open (written in C2; C3 adds the sentence on a mark's count)
- D10, `npm run build`: C4, open
- D11, `npm run verify -- --since origin/main`: C4, open

Clusters:

- C1 (D1, D4, D5, D6): landable.
- C2 (D3, D7): landable.
- C3 (D2, D8): landable.
- C4 (D9, D10, D11): landable.

## Done items that hold

- D1: `src/truth-check/truth-check.test.ts` (the type, the row check), `src/forms/retie.test.ts` and `src/retie/retie-tokens.test.ts` (a pattern respelled); `npm run grammar-rows -- --lint` passes with two rules on rows
- D3: `npm run truth-check`, `scripts/truth-check.ts`
- D4, D5, D6: `src/truth-check/truth-check.test.ts`
- D7: `src/truth-check/truth-rules.test.ts` and `scripts/lib/truth-check-run.test.ts`

## Closed files

- `src/truth-check/truth.ts`, `src/truth-check/world.ts`, `src/truth-check/rules.ts`, `src/truth-check/compare.ts`, `src/truth-check/ask.ts`, `src/truth-check/row-check.ts`, `src/truth-check/truth-check.test.ts`
- `scripts/truth-check.ts`, `scripts/lib/truth-check-run.ts`, `scripts/lib/truth-check-run.test.ts`, `scripts/lib/claims-run.ts`, `scripts/grammar-rows.ts`
- `src/grammar/types.ts`, `src/grammar/stamp.ts`, `src/lint/claim-sentences.ts`, `src/grammar/claims.test.ts`, `src/forms/retie.test.ts`, `src/retie/retie-tokens.test.ts`
- `src/grammar/clause/core.ts`, `src/grammar/predication/core.ts`, `docs/meta/grammar-tables.md`, `AGENTS.md`

## Clusters left

1. **C3, the rules and the known marks** (D2, D8). In this order:
   - The pages, by the two user decisions, each with its agent summary (`agentText` on the row that owns the sentence) and its stamp confirmed:
     - `docs/grammar/beginner/hooks.md:166-209` (`#except-ul`), after *What you say about A then holds for A with B taken out.*: whether it also holds for B is left open, so a speaker who means that it doesn't says so.
     - `docs/grammar/beginner/joins.md:889-896` (`#join-endings`), after *`zazozon zalazun zal` is Azozon and Alazun, and nobody else.*: the sentence the drafted `zel` rule quotes, word for word, *`zazozon zalazun zel` is exactly one of the two, and nobody else.* Or change the rule's quote with it.
     - `docs/grammar/beginner/joins.md` (`#everything-ua`), after *An item before it, in the same role, is the one thing left out: *everything but* that item.*: the sentence says nothing of that item.
   - The rows: put each drafted rule of **Facts** in its row as `truth: [ … ]`, on the line before the row's `status:`. A script that finds the row by its id does it without reading the rows. `src/grammar/joins/lists.ts:43-228`, `src/grammar/joins/structure.ts:463-480`, `src/grammar/joins/clauses.ts:76-173`, `src/grammar/joins/universals.ts:97-131`, `src/grammar/restrictors/core.ts:28-94`, `src/grammar/hooks/in-clause.ts:72-149`, `src/grammar/hooks/discourse.ts:472-555`.
   - `src/truth-check/known.ts`, `src/truth-check/truth-rules.test.ts` and `docs/meta/solver.md`: see **Open files**.
   - `docs/backlog/epics/solver-testing.md:98-145`: the four `ul` lines whose *Should be* is `no` become `unknown` (decision 1); a line for each mark, except `zazozon el zalazun vowurol.` ? `zazozon vowurol.`, which the table has; and a sentence above the table that a line of the truth check stands for all the wrong answers its mark covers.
   - Then `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` (a `truth` is in the golden of the expanded rows), `npm run page-readers -- --write`, `npm run grammar-rows -- --check` and `npm run truth-check`.
2. **C4, the landing** (D9, D10, D11). Read `docs/meta/solver.md#truth-check` once against what C3 built. Then the build, the full verify and the landing.

## Open files

- `src/truth-check/known.ts`: `KNOWN` is empty; paste the marks of **Facts**. Give each entry of `wrong` a `cases` number, how many differences of that rule and kind the run finds, and let `againstKnown` report a number that rose or fell as it reports a stale mark, with the new number. Without it, a new wrong answer of a marked rule and kind is hidden. `src/truth-check/truth-rules.test.ts` tests `againstKnown` on made-up marks (its last test), which gain the number too; the short tests use `covers` and `lineCase` alone and need no number.
- `docs/meta/solver.md`, `#truth-gaps`: one sentence on that number.

## Facts

**The check.** `truthRules(GRAMMAR_SOURCES)` gives every rule with its file and row. `casesOf(statement, questions)`, `checkRules(statements, questions, ask)`, `compare`, `foundText` and the types `Found`, `Reply` and `Verdict` are in `compare.ts`; `Known`, `KNOWN`, `covers`, `isLine`, `lineCase` and `againstKnown` in `known.ts`; `askSolver(tables)` in `ask.ts`; `ruleProblems`, `fillPattern`, `questionSeats` and `FIRST_SEATS` in `rules.ts`. `runTruthCheck(rules, ask, solverKey, kept)` is in `scripts/lib/truth-check-run.ts`.

**The type.** `Truth` is `{ does, who, when? }`, `{ isA: "K", who }`, `{ not }`, `{ all }`, `{ some }`, `{ oneOf }`, `{ open }`, and `{ every | any: "X" | "Y" | "W", of, but?, holds }` with `of` one of `people`, `K`, `acts`, `times`. `open` is new beside the epic's sketch: a part the sentence names and leaves open, such as the claim *instead* takes back.

**The words.** `{A}` and `{B}` are `zazozon` and `zalazun`, the unnamed person `zahelan`; the acts `vowurol`, `vozuyel`, `vezuvel`; `{K}` is `gebayol` (`geyel` means *person*, so it is no kind here); `{T}` is `herulal`.

**No engine reads `truth`.** It is left out of the claims' and the solver's key (`SAID`, `claims-run.ts`) and of the section stamps (`WORDS_ONLY`, `stamp.ts`), and a page's row block does not show it.

**The drafted rules,** by row, held to the finished checker on 2026-12-24. Every one passes the row check, except that the first `zel` rule quotes the sentence `#join-endings` still has to gain. Check the rules of `joinSeries.and`, `joinSeries.not`, `joinSeries.everythingBut` and `word.reading.restrictor` against their quotes once more, since phase 1 saw those rows' `solve:` lines before it drafted them.

```ts
// joinSeries.and
        { says: "{A} {B} zal {P}.", truth: { all: [{ does: "P", who: "A" }, { does: "P", who: "B" }, { every: "X", of: "people", but: ["A", "B"], holds: { not: { does: "P", who: "X" } } }] }, cite: { anchor: "joins.md#join-endings", quote: "`zazozon zalazun zal` is Azozon and Alazun, and nobody else." } },
        { says: "{A} {P} {Q} val.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "A" }, { every: "Y", of: "acts", but: ["P", "Q"], holds: { not: { does: "Y", who: "A" } } }] }, cite: { anchor: "joins.md#and-lists-a", quote: "Closed `-l`, as above, means these are the only items." } },
        { says: "{A} {B} zam {P}.", truth: { all: [{ does: "P", who: "A" }, { does: "P", who: "B" }] }, cite: { anchor: "joins.md#and-lists-a", quote: "Open `-m` means there may be others, and the translations show that as *(and possibly more)*:" } },
        { says: "{A} {P} {Q} vam.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "A" }] }, cite: { anchor: "joins.md#and-lists-a", quote: "Open `-m` means there may be others, and the translations show that as *(and possibly more)*:" } },
        { says: "{A} zal {P}.", truth: { all: [{ does: "P", who: "A" }, { every: "X", of: "people", but: ["A"], holds: { not: { does: "P", who: "X" } } }] }, cite: { anchor: "joins.md#standalone-phrase", quote: "`zazozon zal` adds Azozon and nobody else: *just Azozon*." } },
        { says: "{A} {P} val.", truth: { all: [{ does: "P", who: "A" }, { every: "Y", of: "acts", but: ["P"], holds: { not: { does: "Y", who: "A" } } }] }, cite: { anchor: "joins.md#standalone-phrase", quote: "Closed `-l` says that item is the whole list, and open `-m` leaves room for others:" } },
        { says: "{A} zam {P}.", truth: { does: "P", who: "A" }, cite: { anchor: "joins.md#standalone-phrase", quote: "Closed `-l` says that item is the whole list, and open `-m` leaves room for others:" } },
        { says: "zal {P}.", truth: { every: "X", of: "people", holds: { not: { does: "P", who: "X" } } }, cite: { anchor: "joins.md#standalone-phrase", quote: "`zal` alone adds nothing: *nothing*." } },
// joinSeries.orExactlyOne
        { says: "{A} {B} zel {P}.", truth: { all: [{ oneOf: [{ does: "P", who: "A" }, { does: "P", who: "B" }] }, { every: "X", of: "people", but: ["A", "B"], holds: { not: { does: "P", who: "X" } } }] }, cite: { anchor: "joins.md#join-endings", quote: "`zazozon zalazun zel` is exactly one of the two, and nobody else." } },
        { says: "{A} {P} {Q} vel.", truth: { all: [{ oneOf: [{ does: "P", who: "A" }, { does: "Q", who: "A" }] }, { every: "Y", of: "acts", but: ["P", "Q"], holds: { not: { does: "Y", who: "A" } } }] }, cite: { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "`e` alone is still at most one, and closed `-l` is pick one. Put `vel` in place of `vael` and both at once is ruled out:" } },
// joinSeries.andOr
        { says: "{A} {P} {Q} vael.", truth: { all: [{ some: [{ does: "P", who: "A" }, { does: "Q", who: "A" }] }, { every: "Y", of: "acts", but: ["P", "Q"], holds: { not: { does: "Y", who: "A" } } }] }, cite: { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "It says that at least one of them is true, without saying how many." } },
        { says: "{A} {B} zael {P}.", truth: { all: [{ some: [{ does: "P", who: "A" }, { does: "P", who: "B" }] }, { every: "X", of: "people", but: ["A", "B"], holds: { not: { does: "P", who: "X" } } }] }, cite: { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "It says that at least one of them is true, without saying how many." } },
        { says: "{A} {B} zaem {P}.", truth: { some: [{ does: "P", who: "A" }, { does: "P", who: "B" }] }, cite: { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "`zedudal zogudal zaem` is *tea and/or coffee (and possibly more)*: at least one of the two listed items still holds, and other items may be added." } },
// joinSeries.not
        { says: "{A} {P} vul.", truth: { not: { does: "P", who: "A" } }, cite: { anchor: "joins.md#negation-u", quote: "One item before `zul` is *not X*, two are *neither A nor B*, and more are *none of these*; the join alone (`zul` / `zum`) is *no*." } },
        { says: "{A} zul {P}.", truth: { not: { does: "P", who: "A" } }, cite: { anchor: "joins.md#negation-u", quote: "One item before `zul` is *not X*, two are *neither A nor B*, and more are *none of these*; the join alone (`zul` / `zum`) is *no*." } },
        { says: "{A} {B} zul {P}.", truth: { all: [{ not: { does: "P", who: "A" } }, { not: { does: "P", who: "B" } }] }, cite: { anchor: "joins.md#negation-u", quote: "One item before `zul` is *not X*, two are *neither A nor B*, and more are *none of these*; the join alone (`zul` / `zum`) is *no*." } },
        { says: "{A} {P} {Q} vul.", truth: { all: [{ not: { does: "P", who: "A" } }, { not: { does: "Q", who: "A" } }] }, cite: { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "When the verbs come straight before it, `vul` denies each verb:" } },
        { says: "{A} {P} {Q} val vul.", truth: { not: { all: [{ does: "P", who: "A" }, { does: "Q", who: "A" }] } }, cite: { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "When English would deny a list as a whole (*not both*), close the list with its own join, then add a `u` join after it." } },
        { says: "{A} {B} zal zul {P}.", truth: { not: { all: [{ does: "P", who: "A" }, { does: "P", who: "B" }] } }, cite: { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "When English would deny a list as a whole (*not both*), close the list with its own join, then add a `u` join after it." } },
        { says: "{A} {P} {Q} vel vul.", truth: { not: { oneOf: [{ does: "P", who: "A" }, { does: "Q", who: "A" }] } }, cite: { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "When their own `val` or `vel` closes them first, `vul` denies what that inner list says:" } },
        { says: "zual {K} zul {P}.", truth: { any: "X", of: "K", holds: { not: { does: "P", who: "X" } } }, cite: { anchor: "universals-domains.md#not-every", quote: "The last two come to the same thing: if not every cat sleeps, some cat stays awake." } },
// scope.joinSeries.not.kind
        { says: "zul {K} {P}.", truth: { every: "X", of: "K", holds: { not: { does: "P", who: "X" } } }, cite: { anchor: "universals-domains.md#universals-domains-generics", quote: "*No cat* has the same shape, with the denying join `zul` in the place of `zual`:" } },
// joinSeries.everythingBut
        { says: "zual {P}.", truth: { every: "X", of: "people", holds: { does: "P", who: "X" } }, cite: { anchor: "joins.md#everything-ua", quote: "To say *everything* or *everyone*, write a join on its own with two vowels, `u` then `a`: `zual`." } },
        { says: "{A} zual {P}.", truth: { every: "X", of: "people", but: ["A"], holds: { does: "P", who: "X" } }, cite: { anchor: "joins.md#everything-ua", quote: "An item before it, in the same role, is the one thing left out: *everything but* that item." } },
        { says: "zual {K} {P}.", truth: { every: "X", of: "K", holds: { does: "P", who: "X" } }, cite: { anchor: "universals-domains.md#universals-domains-generics", quote: "For English *every cat*, write the *everything* join `zual` and put the kind right after it, as an adjective on `/ɡ/`." } },
        { says: "zual {K} {P}. {A} {K}.", truth: { all: [{ every: "X", of: "K", holds: { does: "P", who: "X" } }, { isA: "K", who: "A" }] }, cite: { anchor: "universals-domains.md#universals-domains-generics", quote: "For English *every cat*, write the *everything* join `zual` and put the kind right after it, as an adjective on `/ɡ/`." } },
// word.reading.restrictor
        { says: "{A} {P} {T} hal.", truth: { all: [{ does: "P", who: "A", when: "T" }, { every: "W", of: "times", but: ["T"], holds: { not: { does: "P", who: "A", when: "W" } } }] }, cite: { anchor: "restrictors.md#only-when-never-hal", quote: "It comes last, the way a [join](joins.md) word comes after its items, and its closed `-l` means what it means on a join: the list is complete, so these are all the times the claim holds." } },
        { says: "{A} {P} hal.", truth: { every: "W", of: "times", holds: { not: { does: "P", who: "A", when: "W" } } }, cite: { anchor: "restrictors.md#only-when-never-hal", quote: "The list of times is empty and still closed, so there's no time when the claim holds, and bare `hal` means *never*:" } },
        { says: "{A} {P} hual.", truth: { every: "W", of: "times", holds: { does: "P", who: "A", when: "W" } }, cite: { anchor: "restrictors.md#always-hual", quote: "It covers every time, including whatever time a plain sentence is about, so *Ahelan always sings* and *Ahelan doesn't sing* can't both be true." } },
        { says: "{A} {P} {T} hual.", truth: { every: "W", of: "times", but: ["T"], holds: { does: "P", who: "A", when: "W" } }, cite: { anchor: "restrictors.md#always-hual", quote: "The excepted times are left out, not denied: the sentence claims nothing about rainy days, so whether Azozon walks in the rain is left open." } },
// hookJob.clause
        { says: "{A} el {B} {P}.", truth: { all: [{ not: { does: "P", who: "A" } }, { does: "P", who: "B" }] }, cite: { anchor: "hooks.md#instead-el", quote: "A, on the left, is what you named or expected first, and B, on the right, is what really belongs in that role." } },
        { says: "{A} {P} el {Q}.", truth: { all: [{ not: { does: "P", who: "A" } }, { does: "Q", who: "A" }] }, cite: { anchor: "hooks.md#instead-el", quote: "A, on the left, is what you named or expected first, and B, on the right, is what really belongs in that role." } },
        { says: "zual ul {A} {P}.", truth: { every: "X", of: "people", but: ["A"], holds: { does: "P", who: "X" } }, cite: { anchor: "hooks.md#except-ul", quote: "What you say about A then holds for A with B taken out." } },
// hook.replace
        { says: "{A} {P}. el {B} {P}.", truth: { all: [{ does: "P", who: "B" }, { open: { does: "P", who: "A" } }] }, cite: { anchor: "hooks.md#discourse-hooks", quote: "After `el` the new claim replaces the old one, so use the same `el …` for *actually* when you correct what someone expected." } },
        { says: "{A} {P}. el {A} {Q}.", truth: { all: [{ does: "Q", who: "A" }, { open: { does: "P", who: "A" } }] }, cite: { anchor: "hooks.md#discourse-hooks", quote: "After `el` the new claim replaces the old one, so use the same `el …` for *actually* when you correct what someone expected." } },
// hook.except
        { says: "zual {P}. ul {A}.", truth: { every: "X", of: "people", but: ["A"], holds: { does: "P", who: "X" } }, cite: { anchor: "hooks.md#discourse-hooks", quote: "It takes out only the people or things it names, in the same role as in that claim, and the rest of the claim still stands." } },
        { says: "zual {K} {P}. ul {A}.", truth: { every: "X", of: "K", but: ["A"], holds: { does: "P", who: "X" } }, cite: { anchor: "hooks.md#discourse-hooks", quote: "It takes out only the people or things it names, in the same role as in that claim, and the rest of the claim still stands." } },
        { says: "zual {P}. ul {A} {P} vul.", truth: { all: [{ every: "X", of: "people", but: ["A"], holds: { does: "P", who: "X" } }, { not: { does: "P", who: "A" } }] }, cite: { anchor: "hooks.md#discourse-hooks", quote: "Everyone else in the family still walks, so the two sentences never contradict each other." } },
```

**What they find:** 7,532 questions, about 50 seconds with nothing kept; 875 differences and 121 gaps. The 32 marks below cover every difference. In 25 of them the other side of the line is a plain sentence. Most come from few causes: a closed list (`zal`, `val`, `zel`, `vel`, `zael`, `vael`) shuts nobody out, `zual` covers no one person, `el` between two phrases reads as the first, and a front `ul` with `zual` is read as if it were not there.

```ts
  { says: "{A} {B} zal {P}.", where: "asked", wrong: [{ count: "no", solver: "unknown" }, { count: "unknown", solver: "yes" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol.", asked: "zalazun zahelan zal vowurol." } },
  { says: "{A} {P} {Q} val.", where: "asked", wrong: [{ count: "no", solver: "unknown" }, { count: "unknown", solver: "yes" }], line: { said: "zazozon vowurol.", asked: "zazozon vozuyel vezuvel val." } },
  { says: "{A} zal {P}.", where: "asked", wrong: [{ count: "unknown", solver: "yes" }, { count: "no", solver: "unknown" }, { count: "no", solver: "yes" }], line: { said: "zazozon vowurol.", asked: "zazozon zal vowurol." } },
  { says: "{A} {P} val.", where: "asked", wrong: [{ count: "unknown", solver: "yes" }, { count: "no", solver: "unknown" }, { count: "no", solver: "yes" }], line: { said: "zazozon vowurol.", asked: "zazozon vowurol val." } },
  { says: "{A} {B} zel {P}.", where: "asked", wrong: [{ count: "no", solver: "unknown" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol.", asked: "zalazun zahelan zel vowurol." } },
  { says: "{A} {P} {Q} vel.", where: "asked", wrong: [{ count: "no", solver: "unknown" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol.", asked: "zazozon vozuyel vezuvel vel." } },
  { says: "{A} {P} {Q} vael.", where: "asked", wrong: [{ count: "unknown", solver: "yes" }, { count: "no", solver: "unknown" }, { count: "no", solver: "yes" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol.", asked: "zazozon vowurol vozuyel vael." } },
  { says: "{A} {B} zael {P}.", where: "asked", wrong: [{ count: "unknown", solver: "yes" }, { count: "no", solver: "unknown" }, { count: "no", solver: "yes" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol.", asked: "zazozon zalazun zael vowurol." } },
  { says: "{A} el {B} {P}.", where: "asked", wrong: [{ count: "no", solver: "unknown" }, { count: "yes", solver: "unknown" }, { count: "unknown", solver: "no" }, { count: "yes", solver: "no" }], line: { said: "zazozon vowurol.", asked: "zazozon el zalazun vowurol." } },
  { says: "{A} {P} el {Q}.", where: "asked", wrong: [{ count: "no", solver: "unknown" }, { count: "yes", solver: "unknown" }, { count: "unknown", solver: "no" }], line: { said: "zazozon vowurol.", asked: "zazozon vowurol el vozuyel." } },
  { says: "{A} {B} zal {P}.", where: "said", wrong: [{ count: "no", solver: "unknown" }, { count: "no", solver: "yes" }, { count: "unknown", solver: "yes" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon zalazun zal vowurol.", asked: "zahelan vowurol." } },
  { says: "{A} {P} {Q} val.", where: "said", wrong: [{ count: "no", solver: "unknown" }, { count: "unknown", solver: "yes" }, { count: "no", solver: "yes" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol vozuyel val.", asked: "zazozon vezuvel." } },
  { says: "{A} zal {P}.", where: "said", wrong: [{ count: "no", solver: "unknown" }, { count: "unknown", solver: "yes" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon zal vowurol.", asked: "zalazun vowurol." } },
  { says: "{A} {P} val.", where: "said", wrong: [{ count: "no", solver: "unknown" }, { count: "unknown", solver: "yes" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol val.", asked: "zazozon vozuyel." } },
  { says: "{A} {B} zel {P}.", where: "said", wrong: [{ count: "no", solver: "unknown" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon zalazun zel vowurol.", asked: "zahelan vowurol." } },
  { says: "{A} {P} {Q} vel.", where: "said", wrong: [{ count: "no", solver: "unknown" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol vozuyel vel.", asked: "zazozon vezuvel." } },
  { says: "{A} {P} {Q} vael.", where: "said", wrong: [{ count: "no", solver: "unknown" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol vozuyel vael.", asked: "zazozon vezuvel." } },
  { says: "{A} {B} zael {P}.", where: "said", wrong: [{ count: "no", solver: "unknown" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon zalazun zael vowurol.", asked: "zahelan vowurol." } },
  { says: "zual {P}.", where: "said", wrong: [{ count: "yes", solver: "unknown" }, { count: "no", solver: "unknown" }], line: { said: "zual vowurol.", asked: "zazozon vowurol." } },
  { says: "{A} zual {P}.", where: "said", wrong: [{ count: "yes", solver: "unknown" }, { count: "no", solver: "unknown" }], line: { said: "zazozon zual vowurol.", asked: "zalazun vowurol." } },
  { says: "{A} el {B} {P}.", where: "said", wrong: [{ count: "no", solver: "yes" }, { count: "yes", solver: "unknown" }, { count: "no", solver: "unknown" }, { count: "unknown", solver: "yes" }, { count: "yes", solver: "no" }, { count: "unknown", solver: "no" }], line: { said: "zazozon el zalazun vowurol.", asked: "zazozon vowurol." } },
  { says: "{A} {P} el {Q}.", where: "said", wrong: [{ count: "no", solver: "yes" }, { count: "yes", solver: "unknown" }, { count: "no", solver: "unknown" }, { count: "unknown", solver: "yes" }, { count: "yes", solver: "no" }, { count: "unknown", solver: "no" }], line: { said: "zazozon vowurol el vozuyel.", asked: "zazozon vowurol." } },
  { says: "zual {P}. ul {A}.", where: "said", wrong: [{ count: "unknown", solver: "yes" }, { count: "yes", solver: "unknown" }, { count: "no", solver: "unknown" }, { count: "no", solver: "yes" }, { count: "unknown", solver: "no" }], line: { said: "zual vowurol. ul zazozon.", asked: "zazozon vowurol." } },
  { says: "zual {K} {P}. ul {A}.", where: "said", wrong: [{ count: "unknown", solver: "yes" }, { count: "unknown", solver: "no" }], line: { said: "zual gebayol vowurol. ul zazozon.", asked: "zazozon vowurol." } },
  { says: "zual {P}. ul {A} {P} vul.", where: "said", wrong: [{ count: "yes", solver: "unknown" }, { count: "no", solver: "unknown" }, { count: "yes", solver: "no" }, { count: "unknown", solver: "no" }], line: { said: "zual vowurol. ul zazozon vowurol vul.", asked: "zalazun vowurol." } },
  { says: "{A} zual {P}.", where: "asked", wrong: [{ count: "yes", solver: "unknown" }, { count: "no", solver: "unknown" }], line: { said: "zazozon zalazun zam vowurol.", asked: "zahelan zual vowurol." } },
  { says: "zual {P}.", where: "asked", wrong: [{ count: "no", solver: "unknown" }], line: { said: "zazozon vowurol vul.", asked: "zual vowurol." } },
  { says: "{A} {P} {Q} vel vul.", where: "asked", wrong: [{ count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol vozuyel vam.", asked: "zazozon vowurol vozuyel vel vul." } },
  { says: "{A} {P} {T} hal.", where: "said", wrong: [{ count: "no", solver: "unknown" }], line: { said: "zazozon vowurol herulal hal.", asked: "zazozon vowurol hal." } },
  { says: "{A} {P} {T} hal.", where: "asked", wrong: [{ count: "no", solver: "unknown" }], line: { said: "zazozon vowurol hal.", asked: "zazozon vowurol herulal hal." } },
  { says: "{A} {P} {T} hual.", where: "asked", wrong: [{ count: "no", solver: "unknown" }, { count: "yes", solver: "unknown" }], line: { said: "zazozon vowurol hal.", asked: "zazozon vowurol herulal hual." } },
  { says: "{A} {P} {T} hual.", where: "said", wrong: [{ count: "no", solver: "unknown" }], line: { said: "zazozon vowurol herulal hual.", asked: "zazozon vowurol hal." } },
```

Approach check: preflight: kept, each rule is a page's own sentence turned into data, and the one checker is the general change.

## Decisions settled

- **Whether *except* denies the one it takes out** (the user, 2026-12-24): (a), left open everywhere, as with `hual`. The drafted rules follow it.
- **Whether a closed *or* or *not* list speaks of people it does not name** (the user, 2026-12-24): (a), a closed *or* list shuts everyone else out, and a denied list says nothing of the others. The drafted rules follow it.
- **A line of `#known` stands for one rule the solver gets wrong, said or asked** (autonomous, code shape, medium). D8 says each difference is a line. The run finds 875, most of them one fault met by many questions, and a table of that length would tell the story that fixes them nothing. So 32 marks each have a line, and the count in each mark keeps a new difference from hiding under it.
- **A closed *and* list shuts everyone else out** (autonomous, following the grammar, high). `joins.md#join-endings`: *Pinned -l: the claim is exact and the list is complete. `zazozon zalazun zal` is Azozon and Alazun, and nobody else.*
- ***Not both* denies only that both hold** (autonomous, following the grammar, high). `set-joins.md#and-or-and-denying-a-whole-list` calls it *not both*, and its table gives `vel vul` as *not exactly one of*.
- ***Instead* between two phrases denies the first** (autonomous, following the grammar, high). `hooks.md#instead-el`: *B, on the right, is what really belongs in that role.* The epic's table agrees.
- ***Instead* at the front of a sentence withdraws the claim before it and does not deny it** (autonomous, following the grammar, medium). `hooks.md#discourse-hooks`: *After `al` you stand behind both claims. After `el` the new claim replaces the old one.*
- **A bare *everyone* covers each person the talk names** (autonomous, following the grammar, medium). `hual` works like `zual` and covers *whatever time a plain sentence is about* (`restrictors.md#always-hual`).
- **A world may hold no member of a kind** (autonomous, code shape, medium). No page says that *every cat* claims there is a cat.
- **The plain sentence and the kind have their rules on their own rows,** `sentence.unit.vpCoord` and `sentence.unit.predicate` (autonomous, code shape, high), so the checker holds no rule of its own.
