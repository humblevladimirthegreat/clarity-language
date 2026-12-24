# Solver testing: every word counts, and every short answer is checked

**Status:** READY, 2026-12-24. Written at the user's request of 2026-12-24, who asked how to test the solver exhaustively, chose an epic over the word test alone, and asked for its stories to have priorities. Story `solver-truth-check.md` landed 2026-12-24.
**Related:** the [solver](../../meta/solver.md) and its [jobs](../../meta/solver-jobs.md); the self-answer check of `npm run sweep` ([self-answer.ts](../../../src/interpret/self-answer.ts), [accounting-walk.ts](../../../src/interpret/accounting-walk.ts)); [translate.ts](../../../src/interpret/translate.ts); the [grammar rows](../../meta/grammar-tables.md); the [test caches](../../meta/test-caches.md). The lone story `prose-claims-trial` gives a page sentence a claim, whose meaning kind asks this solver.
**Areas:** `engine`, `language`
**Design authority:** *none*. No spelling and no taught reading changes. A row gains a field that states when its sentence is true, taken from the page sentence it quotes. Where a page leaves that open, [settling a difference](../../meta/grammar-tables.md#settling) decides who settles it.

## Problem

The solver gives wrong answers and says nothing. An audit of unassigned forms met them by chance, and each was run again on 2026-12-24 ([known wrong answers](#known)).

- **The check there is asks each sentence about itself.** The sweep says a sentence and asks the same sentence back, so a word the solver drops is dropped on both sides and the answer is *yes*.
- **A part left out is not always reported.** `translate()` lists what it could not use (`left`), and an *unknown* with such a line is honest. The wrong answers have no such line.
- **Rows are tested one at a time, by examples someone thought of.** Nothing tries the combinations.

## Goals

- A word that changes a sentence's meaning never goes unnoticed without a report.
- For every construction with a plain true or false, the solver's answer to every short question is compared with an answer worked out another way.
- A new row or a new word in a set is tested without anyone writing a case for it.
- Verification stays short: a check runs only when something it depends on changed.

## Non-goals

- A proof for sentences of any length or worlds of any size.
- A second solver for people to use. The truth check is slow and small on purpose.
- Making the solver answer more. An *unknown* with a reported part is a gap, listed and never a failure.

## The word test
<a id="word-test"></a>

For each full example sentence the translator takes whole, take one word away, or swap it for another member of its set, and translate again. If the sentence still parses and the program is the same, the solver did not notice the word. That fails, unless the translation reports the part or a list names the word as harmless.

- **It compares programs and never solves,** so it is fast. A prototype of 2026-12-24 tried 5,243 removals over 2,228 sentences in about 12 seconds, and 148 went unnoticed. They are not sorted: some are harmless, such as one of two names after a denied list.
- **Swaps find what removals miss.** `zar` for `zal` gives the same program (*one of the two walks*, *both walk*), and so do `haxal` for `hal` and `hual blazurom` for `hual`.
- **The harmless list is typed data:** a `Slot` (`src/grammar/types.ts`), the swap or removal it covers, and a reason that quotes the page. An entry that covers nothing fails.

## The truth check
<a id="truth-check"></a>

A **small world** has a few people, a few acts and a few times, and says of each person whether they do each act at each time. All of them can be listed. A sentence is then true in some and false in others, and the right answer to a question is a count:

| Of the worlds where the statement is true | Right answer |
|---|---|
| the question is true in all | `yes` |
| it is true in none | `no` |
| it is true in some | `unknown` |
| there are no such worlds | a clash |

An `unknown` from the solver where the count says `yes` or `no` is a gap when a part is reported left out, and a failure when none is.

### A truth rule
<a id="truth-rule"></a>

A construction row gains `truth`: patterns of sentences and when each is true, as typed literals.

```ts
/** When a sentence is true in a small world. `Who`, `Act` and `When` name gaps of the pattern or fixed members of the world. */
type Truth =
  | { does: Act; who: Who; when?: When }
  | { not: Truth }
  | { all: readonly Truth[] } | { some: readonly Truth[] } | { oneOf: readonly Truth[] }
  | { every: Var; of: Group; holds: Truth } | { any: Var; of: Group; holds: Truth };

type TruthRule = { cite: Cite; says: string; truth: Truth };
```

- **The sentence and its truth come from the rule together,** so no parser, reader or solver has a part in the expected answer, and a fault in any of the three shows.
- **It is written from the page.** Whoever writes a rule reads the quoted section and not the row's `solve` field, or it would copy the solver's mistake. The quote is one or more whole sentences.
- **Every row with a `solve` field has a `truth`,** or a reason it has none: a feeling, a promise or politeness is not true or false of a small world. [The laws](#laws) test those.
- **The checker imports nothing from the solver** (`src/interpret/translate*`, `solve*`), and a test holds that.

### Pairs
<a id="pairs"></a>

A gap for a sentence can hold another rule's sentence, and a statement can be two sentences. So the check builds every pair of rules that the parser accepts together, one inside or after the other. That is where combinations no page shows are tried.

## The laws
<a id="laws"></a>

Some things hold of any answer, whatever the words mean, so they need no truth rule and reach feelings, promises and sakes:

- **Names:** swapping two people's names everywhere swaps nothing else in the answer.
- **Order:** two statements that point at nothing in each other give the same answers in either order.
- **More said:** a statement about someone and something new takes away no `yes` and no `no`, unless a rule of the grammar says that later words withdraw earlier ones.
- **Same and different:** a row's `same` pairs answer every question alike, and its `differ` pairs answer some question differently.
- **Clashes:** a clash does not depend on which side came first.

## When the checks run
<a id="when"></a>

The user asked on 2026-12-24 that new checks run only when they need to.

- **The word test** is a build job of its own. It reads no page prose, and its inputs are the example sentences, the grammar rows, the word lists and the translator.
- **The truth check and the laws** have a short part in `npm test`, one sentence for each rule, and a full run as a command. A result is kept for each rule, keyed by the rule and what the solver is built from, so a changed rule runs alone and a change to the solver runs them all.
- **The full run** is asked of a story that changes the solver or a `truth` field, in its Definition of Done, and of nobody else.

## Known wrong answers
<a id="known"></a>

Each line is one case of a file given to `node scripts/reading.mjs probe FILE`, run on 2026-12-24. No part was reported left out then. `solver-word-test` has since made the translation report the word at fault (reason `dropped`) in the lines with `wamezem hal`, `waburom`, `wruabal`, `z<kimchi>`, `zazozon dal vayebel.`, `zalazun dedal dehedel dal dul vozedal.`, `zazedal gerulol gamezem gul gelazem gal.` and `doxar bluwen vuzuvem.`; their answers are still wrong. Read the cited section before changing anything: a line may be a reading the page allows.

The truth check (`npm run truth-check`) added the lines after the one with `zazozon varuyol xam al zalazun vehohel.` on 2026-12-24. Each is the line of one mark in `src/truth-check/known.ts`, as the line `zazozon el zalazun vowurol.` ? `zazozon vowurol.` is, and it stands for all the wrong answers its mark covers. Together the 32 marks cover 875 of 7,532 questions. Most come from few causes: a closed list (`zal`, `val`, `zel`, `vel`, `zael`, `vael`) shuts nobody out, `zual` covers no one person, `el` between two phrases reads as its first phrase, and `ul zazozon.` after a sentence says its claim of Azozon.

| Statement | Question | The solver | Should be | Page |
|---|---|---|---|---|
| `zuvayal vowurol. ul zalazun.` | `zalazun vowurol.` | yes | unknown | `hooks.md#discourse-hooks` |
| `zual gogozel vezuvel. ul zazozon.` | `zazozon vezuvel.` | yes | unknown | `hooks.md#discourse-hooks` |
| `zazozonx ul zazozor vowurol.` | `zazozon vowurol.` | yes | unknown | `hooks.md` |
| `zazozonx vowurol. ul zazozor vowurol vul.` | | clash | no clash | `hooks.md#discourse-hooks` |
| `zazozon vowurol hual ul hanurul.` | `zazozon hanurul vowurol.` | yes | unknown | `hooks.md` |
| `zazozon el zalazun vowurol.` | `zazozon vowurol.` | yes | no | `hooks.md` |
| `zazozon el zalazun vowurol.` | `zalazun vowurol.` | unknown | yes | `hooks.md` |
| `zazozon zalazun zar vowurol.` | `zazozon vowurol.` | yes | unknown | `joins.md` |
| `zalazun haram henam bl_#22,7 vudurul.` | `zalazun haram vudurul.` | yes | unknown | `as-of.md#as-of` |
| `zazozon vozuyel haxal blozulul. zazozon vozuyel.` | | clash | no clash | `hooked-joins.md` |
| `gagugom zerl zalazun vezuyol.` | `gagugom zarl zalazun vezuyol.` | yes | unknown | `stand-in-vowels.md` |
| `zazozon vehohel. xezem xun zazozor vowurol.` | `zazozon vowurol.` | yes | no | `sentence-linkers.md` |
| `zazozon vozuyel. xuon hal zazozor vozuyel.` | | clash | no clash | `sentence-linkers.md` |
| `zazozon thevum vowurol.` | `zazozon thugem vowurol.` | yes | unknown | `knowing.md#live-vs-memory` |
| `zazozon thevum vowurol. zazozon thugem vowurol vul.` | | clash | no clash | `knowing.md#live-vs-memory` |
| `verulal thubol th+50.` | `verulal.` | yes | unknown | `number-roles.md#number-as-stance-by-marker` |
| `zuwen thalor vowurol.` | `zuwen thalol vowurol.` | yes | unknown | `want-and-decide.md#want` |
| `zuwen thagor vowurol.` | `zuwen thagol vowurol.` | yes | unknown | `intention.md#plan-predict` |
| `zuwen thoger vowurol.` | `zuwen thogel vowurol.` | yes | unknown | `want-and-decide.md#decision-revisability` |
| `zazozon huvur vowurol.` | `zazozon huvul vowurol.` | yes | unknown | `already-still-yet.md#stage-of-change` |
| `zazozon vowurol thahum blerulal.` | `zazozon vowurol thewom thahum blerulal.` | yes | unknown | `cause.md#mechanism` |
| `zuwen vowurol.` | `zuwenx vowurol.` | yes | unknown | `plurality.md#person-role-x` |
| `zazozon vowurol hal.` | `zazozon vowurol wamezem hal.` | yes | unknown | `very-and-slightly.md#grading-a-quality` |
| `zazozon waburom godozel.` | `zazozon godozel.` | yes | unknown | `very-and-slightly.md#grading-a-quality` |
| `zazozon dogozelx wruabal grazal vayebel.` | `zazozon dogozelx grazal vayebel.` | yes | unknown | `stacked-markers.md#stacked-markers` |
| `glegol z<kimchi> gamezem.` | `z<kimchi> gamezem.` | yes | unknown | `spans-as-words.md#mention` |
| `zazozon zalazun zam vowurol.` | `zazozon zalazun zal vowurol.` | yes | unknown | `joins.md#join-endings` |
| `zazozon dal vayebel.` | `zazozon dar vayebel.` | yes | no | `joins.md#standalone-phrase` |
| `zazozon vowurol vur.` | `zazozon vowurol vul.` | yes | unknown | `joins.md#unspecified-member-r-phrase` |
| `zazozon vowurol vul.` | `zazozon vowurol vuel.` | yes | unknown | `rank-joins.md#invert-u-stacks` |
| `zalazun zahelan zan dedal vozedal.` | `zalazun zahelan zal dedal vozedal.` | yes | unknown | `set-joins.md#named-phrase-n` |
| `zalazun dedal dehedel dal dul vozedal.` | `zalazun dedal dehedel dul dul vozedal.` | yes | unknown | `set-joins.md#and-or-and-denying-a-whole-list` |
| `zazedal gerulol gamezem gul gelazem gal.` | `zazedal gelazem.` | no | yes | `list-structure.md#fence-nesting` |
| `zazozon vanam derl zar vowurol.` | `zazozon vanam derl zur vowurol.` | yes | unknown | `fill-ask-roles.md#fill-ask-arity` |
| `zazozon vezuyol darm zalazun vehohel.` | `zazozon vezuyol darl zalazun vehohel.` | yes | unknown | `stand-in-vowels.md#stand-in` |
| `zazozon vowurol thovam blarl zalazun vehohel.` | `zazozon vowurol thovam blurl zalazun vehohel.` | yes | unknown | `stand-in-vowels.md#stand-in` |
| `zazozon vozuyel haxual blozulul.` | `zazozon vozuyel hual.` | yes | unknown | `hooked-joins.md#hooked-joins-time` |
| `doxar bluwen vuzuvem.` | `duxar bluwen vuzuvem.` | yes | unknown | `hooked-joins.md#hooked-joins-hooks` |
| `zazozon varuyol xam al zalazun vehohel.` | `zazozon varuyol xam el zalazun vehohel.` | yes | unknown | `hooks.md#discourse-hooks` |
| `zazozon vowurol.` | `zalazun zahelan zal vowurol.` | unknown | no | `joins.md#join-endings` |
| `zazozon vowurol.` | `zazozon vozuyel vezuvel val.` | unknown | no | `joins.md#and-lists-a` |
| `zazozon vowurol.` | `zazozon zal vowurol.` | yes | unknown | `joins.md#standalone-phrase` |
| `zazozon vowurol.` | `zazozon vowurol val.` | yes | unknown | `joins.md#standalone-phrase` |
| `zazozon vowurol.` | `zalazun zahelan zel vowurol.` | unknown | no | `joins.md#join-endings` |
| `zazozon vowurol.` | `zazozon vozuyel vezuvel vel.` | unknown | no | `set-joins.md#and-or-and-denying-a-whole-list` |
| `zazozon vowurol.` | `zazozon vowurol vozuyel vael.` | yes | unknown | `set-joins.md#and-or-and-denying-a-whole-list` |
| `zazozon vowurol.` | `zazozon zalazun zael vowurol.` | yes | unknown | `set-joins.md#and-or-and-denying-a-whole-list` |
| `zazozon vowurol.` | `zazozon el zalazun vowurol.` | unknown | no | `hooks.md#instead-el` |
| `zazozon vowurol.` | `zazozon vowurol el vozuyel.` | unknown | no | `hooks.md#instead-el` |
| `zazozon zalazun zal vowurol.` | `zahelan vowurol.` | unknown | no | `joins.md#join-endings` |
| `zazozon vowurol vozuyel val.` | `zazozon vezuvel.` | unknown | no | `joins.md#and-lists-a` |
| `zazozon zal vowurol.` | `zalazun vowurol.` | unknown | no | `joins.md#standalone-phrase` |
| `zazozon vowurol val.` | `zazozon vozuyel.` | unknown | no | `joins.md#standalone-phrase` |
| `zazozon zalazun zel vowurol.` | `zahelan vowurol.` | unknown | no | `joins.md#join-endings` |
| `zazozon vowurol vozuyel vel.` | `zazozon vezuvel.` | unknown | no | `set-joins.md#and-or-and-denying-a-whole-list` |
| `zazozon vowurol vozuyel vael.` | `zazozon vezuvel.` | unknown | no | `set-joins.md#and-or-and-denying-a-whole-list` |
| `zazozon zalazun zael vowurol.` | `zahelan vowurol.` | unknown | no | `set-joins.md#and-or-and-denying-a-whole-list` |
| `zual vowurol.` | `zazozon vowurol.` | unknown | yes | `joins.md#everything-ua` |
| `zazozon zual vowurol.` | `zalazun vowurol.` | unknown | yes | `joins.md#everything-ua` |
| `zazozon vowurol el vozuyel.` | `zazozon vowurol.` | yes | no | `hooks.md#instead-el` |
| `zual vowurol. ul zazozon.` | `zazozon vowurol.` | yes | unknown | `hooks.md#discourse-hooks` |
| `zual gebayol vowurol. ul zazozon.` | `zazozon vowurol.` | yes | unknown | `hooks.md#discourse-hooks` |
| `zual vowurol. ul zazozon vowurol vul.` | `zalazun vowurol.` | unknown | yes | `hooks.md#discourse-hooks` |
| `zazozon zalazun zam vowurol.` | `zahelan zual vowurol.` | unknown | yes | `joins.md#everything-ua` |
| `zazozon vowurol vul.` | `zual vowurol.` | unknown | no | `joins.md#everything-ua` |
| `zazozon vowurol vozuyel vam.` | `zazozon vowurol vozuyel vel vul.` | unknown | yes | `set-joins.md#and-or-and-denying-a-whole-list` |
| `zazozon vowurol herulal hal.` | `zazozon vowurol hal.` | unknown | no | `restrictors.md#only-when-never-hal` |
| `zazozon vowurol hal.` | `zazozon vowurol herulal hal.` | unknown | no | `restrictors.md#only-when-never-hal` |
| `zazozon vowurol hal.` | `zazozon vowurol herulal hual.` | unknown | no | `restrictors.md#always-hual` |
| `zazozon vowurol herulal hual.` | `zazozon vowurol hal.` | unknown | no | `restrictors.md#always-hual` |

**No page teaches these three directly.** A `u` join after a list its own join has closed denies the whole list (`set-joins.md#and-or-and-denying-a-whole-list`), and `zal` after one item is *just*, so the two together would be *not just*. The solver answers `no` to each question, as if the act itself were denied: `zazozon vowurol val vul.` (`zazozon vowurol.`), `zahelan zal zul vozuyel.` (`zahelan vozuyel.`), `zodozel gelazem gal gul.` (`zodozel gelazem.`).

`hual blazurom` (*every day*) is the lone story `every-day-and-per-day`'s, so no story here changes it.

## Stories
<a id="stories"></a>

| Story | Part | After | Priority |
|-------|------|-------|----------|
| `solver-word-test` | `#word-test`: removals and swaps over every example, and the harmless list | none | 1 |
| `solver-truth-check` | `#truth-check`, `#truth-rule`: the small worlds, the `truth` field, and rules for *and*, *or*, *not*, *only*, *except*, *every* and *instead* | none | 2 |
| `solver-wrong-answers` | `#known`: the known wrong answers, fixed | `solver-word-test`, `solver-truth-check` | 3 |
| `solver-truth-pairs` | `#pairs`: every pair of rules | `solver-wrong-answers` | 4 |
| `solver-truth-rest` | `#truth-rule`: a `truth` or a reason for every row the solver reads | `solver-truth-pairs` | 5 |
| `solver-laws` | `#laws`: the general laws | `solver-truth-check` | 6 |

## Open decisions

None.
