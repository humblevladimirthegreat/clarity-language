# Solver testing: every word counts, and every short answer is checked

**Status:** READY, 2026-12-24. Written at the user's request of 2026-12-24, who asked how to test the solver exhaustively, chose an epic over the word test alone, and asked for its stories to have priorities. Story `solver-truth-check.md` landed 2026-12-24. Stories `solver-wrong-answers.md` and `solver-truth-pairs.md` landed 2026-12-25. Story `solver-laws.md` landed 2026-12-25, and the faults it left are four stories, given their sizes and priorities the same day. Story `solver-group-words.md` landed 2026-12-25. Stories `solver-verb-senses.md` and `solver-question-ids.md` were added 2026-12-25 at the user's request, from two urgent follow-ups. Story `solver-verb-senses.md` landed 2026-12-26, and `solver-question-ids.md`, `solver-noun-endings.md`, `solver-every-order.md` and `solver-small-readings.md` the same day.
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

Two wrong answers that a page settles were found outside the checks on 2026-12-25, each a story: a verb on `-m` was the same act as the verb on `-l` (`solver-verb-senses`, fixed 2026-12-26, with tests in `src/interpret/sense.test.ts`), and a sentence of the log was taken for the question when their ids matched (`solver-question-ids`, fixed 2026-12-26, with tests in `src/interpret/solve-question-ids.test.ts`). No other is known among the plain questions. One point waits for the user: after `zual vowurol.` (*everyone walks*) the solver answers `zebayol vowurol.` (*does a police officer walk?*) with *yes*, and no page says whether *everyone* says that there is one. It is the fourth question of the idea `what-a-closed-list-and-instead-reach.md`, and `KNOWN` (`src/truth-check/known.ts`) marks its 22 answers. `solver-truth-rest` wrote the rules of the rows that had none, which showed 1,074 wrong answers with two causes in three in what a sake word, *already* and *no longer* mean in a question; each is fixed, with a test in `src/interpret/`. `solver-wrong-answers` fixed the 70 lines this section listed on 2026-12-24, the audit's among them, and the ones its work met; each fix has a test in `src/interpret/translate-*.test.ts` or `src/interpret/match-ranges.test.ts`. `KNOWN_WORDS` (`src/interpret/word-test-lists.ts`) is empty. A wrong answer a check finds from now on gets a mark there and a line here.

The [pairs](#pairs) first showed 66 sentences whose answers differed, and none is left. Most were the solver's faults: a list inside a list, *except* with more than names in it, and *instead* before a claim with no row. Each is fixed, with a test in `src/interpret/translate-unnamed.test.ts` or `src/interpret/translate-universals.test.ts`. Some were faults of the check itself.

With the rules `solver-truth-rest` wrote, there are 44,865 pairs, and they showed 567 sentences whose answers differed; none is left. The causes were *before* and *after* beside another list, a while clause beside anything but a bare claim, a closed list or *almost* in a second clause, a pointer at a list or an *instead*, a yes inside someone's view, and an act at a place; each has a test in `src/interpret/translate-*.test.ts`. About a third were faults of the check. In the sentences the log lists as *questions of reach* the pages do not settle the answer: the idea `what-a-closed-list-and-instead-reach.md` asks the user about them.

The [laws](#laws) first showed 281 breaks. *Names*, *more said* and *clashes* had none. The 19 of *order* had one cause, a claim that two sentences state and only the first answered for; the 11 of *same* had three, a range said from its other end, a part count written two ways, and a `gl-` adjective. Each is fixed, with a test in `src/interpret/`. Of the 251 of *different*, `LAW_EXCEPTIONS` (`src/solver-laws/lists.ts`) covers those a page rules, and `KNOWN_BREAKS` marked the rest for the stories below: which of two phrases covers the other, and five single readings, a date read as a time among them. One more mark came 2026-12-26 with a new pair of the row `word.family.say`: which of a say word and *contrary to* covers the other. `solver-every-order` fixed both questions of cover, with tests in `src/interpret/translate-universals.test.ts` and `src/interpret/translate-marks.test.ts`: *every dog sees a cat* no longer says that there is one cat they all see. An attitude and a new noun swapped are an exception, since the attitude is no part of what a question asks. `solver-group-words` fixed the ones on `-x`, with tests in `src/interpret/translate-groups.test.ts`: *a cat* no longer says *some cats*, nor *they sing* that they sing together. `solver-noun-endings` fixed a noun and an adjective on `-m`, with tests in `src/interpret/sense.test.ts`: *toward a bomb* no longer says *toward a catastrophe*. Two of its pairs differed only in which sense a resume had, which no question asked, so *different* now asks a resumed sentence with the word on each ending. `solver-small-readings` fixed four of the five single readings, with tests in `src/interpret/solve-small-readings.test.ts`: a date, *does the same with*, one of a title, and how long a sake lasts. The fifth, *from X to Y*, was no fault: `digit-strings.md#time` says the two halves may also sit on either side of the verb, with the same English, so the user kept the *yes* on 2026-12-26, and the pair is an exception. `KNOWN_BREAKS` is empty.

These came off the list because the page allows the solver's answer:

- `zazozon zalazun zam vowurol.` ? `zahelan zual vowurol.` is *unknown*: "Open `-m` means there may be others" (`joins.md#and-lists-a`).
- `zazozon vowurol val vul.` ? `zazozon vowurol.`, and the two like it, are *unknown*: "When their own `val` or `vel` closes them first, `vul` denies what that inner list says" (`set-joins.md#and-or-and-denying-a-whole-list`), and that list says *just walks* (`joins.md#standalone-phrase`).
- `zazozon gelazem huwen.` ? `zazozon gelazem.` is *yes*: an adverb "describes the action whichever word it's next to" (`clause.md#adverbs-h`), so it adds to the claim.
- `zadurum gahul bludurum.` ? `zadurum gahum bludurum.` is *unknown*: fault is the *because* hinge, "and you change only its ending" (`fault.md#fault`), and `gahul` is the plain word of its root.
- `zazozon vowurol thomam thul.` ? `zazozon vowurol.` is *yes*: "Azozon walks, and not just maybe" (`verb-and-stance-joins.md#stance-join-reach`).
- `theguyom.` (*hopefully*) after `yel zazozon vowurol.` answers *yes*: an attitude "does not change what is claimed" (`feelings.md#speaker-attitude`). The idea `what-hopefully-and-no-luckily-claim.md` asks whether *hopefully* should.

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
| `solver-group-words` | `#laws`: `-x` on a noun and on a verb | `solver-laws` | 7 |
| `solver-verb-senses` | `#known`: a verb on `-m` | none | 7.3 |
| `solver-question-ids` | `#known`: a question with the id of a sentence of the log | none | 7.6 |
| `solver-noun-endings` | `#laws`: a noun on `-m` | `solver-laws` | 8 |
| `solver-every-order` | `#laws`: which of two phrases covers the other | `solver-laws` | 9 |
| `solver-small-readings` | `#laws`: a date, *does the same with*, one of a title, *from X to Y*, how long a sake lasts | `solver-laws` | 10 |

## Open decisions

None.
