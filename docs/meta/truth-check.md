# The truth check and the laws

<!-- retie: skip -->

Two checks of the [solver](solver.md)'s answers, for whoever changes or runs one: the truth check counts the right answer over small worlds, and the laws hold of any answer.

## The truth check
<a id="truth-check"></a>

The truth check (`src/truth-check/`, `npm run truth-check`) finds the wrong answers the solver gives without saying so. It works the right answer out another way, by counting small worlds, and compares. A **small world** has four people, the speaker among them, four acts, three times and two kinds of person. It says who does which act when and to whom, who is of a kind, and how much of one scale each person has. One of the times is the one a plain sentence is about, and one comes before it. A kind may have no member. A world also says how things may be otherwise: `may` is so in one of three ways, the world's own among them, and `if … then` holds in all three. All the worlds can be listed, so the right answer to a question is a count over the worlds where the statement is true:

| The question is | Right answer |
|---|---|
| true in all of them | `yes` |
| true in none | `no` |
| true in some | `unknown` |
| asked where there are none | `clash` |

A statement and its question name at most three people and three acts between them (`NAMED` in `src/truth-check/world.ts`), so one of each is always left unnamed: that is what tells *A and B walk* from *everyone walks*. The check says the sentence of each rule, then asks the sentences of all of them, about the members it named and one it did not. It imports nothing from the solver but the calls in `src/truth-check/ask.ts`, what follows and what clashes, and a test holds that.

### Writing a `truth`
<a id="truth-rules"></a>

A construction row holds its rules in `truth`: `says`, a pattern of one sentence or two; `truth`, when it is true, typed by `Truth` in `src/truth-check/truth.ts`; and `cite`, one or more whole sentences of the page that say so.

```ts
{ says: "{A} zal {P}.", truth: { all: [{ does: "P", who: "A" }, { every: "X", of: "people", but: ["A"], holds: { not: { does: "P", who: "X" } } }] }, cite: … }
```

- **Write it from the page.** Read the quoted section with `npm run -s outline -- --prose PAGE#ID`, which leaves out the generated block of its rows, and never the row's `solve`: a rule copied from the solver passes with the solver's mistake in it. When the page leaves the truth of a sentence open, the rule waits, and the question is a [difference to settle](grammar-tables.md#settling).
- **The gaps** are `{A}` and `{B}` for people, `{P}` and `{Q}` for acts, `{K}` and `{J}` for the kinds and `{T}` for a time. A gap may give its word another role and then another ending: `{K:z}` is the kind as who acts, `{K:z:r}` the same resumed, and `{A:}` the bare stem. The truth names each gap of its pattern. What a sentence mentions and takes back, or says nothing of, goes in `open`, and a member left out of a range in `but`. An act and how, when or where it is done go in `event`, since *not walking at the house* leaves open whether someone walks.
- **What its question asks.** Asked as a question, a sentence asks for all it claims, unless a page says otherwise: a remark such as *it turns out* stays yours, and a channel asks what the answer rests on. Then the rule has `asks`, the truth the question asks for, with the page sentence that says so.
- **What its question takes for granted.** Whoever asks *does a cat sit?* takes a cat to be there. The rule then has `granted`, a truth that holds in the worlds the answer is counted in, with the page sentence that says so. A statement that leaves no such world (*there is no cat*) takes it back, and the answer is counted without it.
- **Which line.** On a row whose `solve` gives several rows of the translation table, each rule names its own as `line`, and so does each reason.
- **A reason** (`noTruth`) says what about the line is not true or false of a small world: a feeling, a promise or politeness is not, and a question claims nothing. It is never that the rule is hard to write.
- **One pattern has one rule.** `npm run grammar-rows -- --check` fails on a second rule for a pattern, a quote that is no whole sentence, a gap only one side has, a pattern that does not parse, a truth that holds in every world or in none, and a line with neither a rule nor a reason.

### Named facts
<a id="truth-facts"></a>

A plan, a view or a reason is no act, but a world can hold it or not. Such a claim is a **named fact** (`src/truth-check/facts.ts`), about a person, a claim or both: `{ fact: "says", who: "A", claim: { does: "P", who: "B" } }`. Nothing follows from a named fact but itself, so a rule states apart whatever else the sentence claims, and leaves out what it does not claim. For *A says that B walks* the right answer to *B walks?* is then `unknown`, and an answer that drops the saying shows as a difference. Saying and knowing are acts of the person's too (`act`), so *just walks* shuts them out. Use a fact of the table where one says the same, since two rules are held against each other only through one name; a new one goes under the heading of its subsystem.

### Pairs of rules
<a id="truth-pairs"></a>

The check then builds every pair of rules (`src/truth-check/pairs.ts`) and asks about each person and act the pair names, and one of each it does not. The run asks only some of these questions, unless it is the full run ([when to run it](#truth-run)).

- **One after the other** is the two sentences, and both truths hold.
- **One inside the other** puts the inner rule's phrase in a gap of the outer one: the act phrase of `{A} …` in an act gap, or the person phrase of `… {P}.` in a person gap. The truth comes from what each rule's word reaches.
- **What is left out** is counted: a sentence the parser refuses, by its rejection; a pair whose words would group another way, such as a list after another item; and one that a small world gives no truth, such as a kind said of one time and not another.
- **What a word reaches** is one line of the table in `src/truth-check/reach.ts`, with the page sentences it rests on. From the least to the most, a word is about its own act or noun, the event its two phrases share, how many times that event happens, the first phrase of its chain, the list it stands on, its clause, or the whole claim. Which adverbs take their place in text order comes from the rows (`rowsInTextOrder`), and the reach of everything else from the table alone, since the solver works from the rows.
- **Which word covers which** follows from the two lines. A clause is who acts and the act, and the word with the greater reach covers the other, so a sentence has one truth whichever rule it was built from. Of two equal ones, the word on who acts covers the one on the act, and in one role the earlier adverb or stance covers the later.
- **What a denial says of a phrase** is on its word's line too (`denied`). Of *instead* it denies B alone, and of *before* each of the two. The act's own join (`vul`) reaches no further than the act and the words right after it. So a list of who acts covers it, after a hinge or an *always* too: each one listed doesn't do the act, and whoever a closed list leaves out does (`DENIED_ACT`).
- **No pair has a branch of its own.** When the count is wrong, correct the line of the word, from its page. Where no page settles a pair, such as *instead* after a list that is no *and* list, the sentence keeps both truths.
- **What carries over** a period is settled too. A view or an imagined scene covers the sentences after it, so the speaker claims nothing of them. A word that points back takes the people or the act a phrase names, and neither the ones it shuts out nor its denial. The answer to a fill question says the question's whole act phrase again, but not its stance word (`inAnswer`).
- **A question of reach** is an answer that only one of a sentence's truths gives. The log lists it apart. It is the user's to settle, and it never fails the run.
- **A clash** is noticed when the solver reports it of the statement, or one question shows it. A clash reported of a statement that some world makes true is a difference.

A sentence two pairs build runs once. The world check of `src/truth-check/world.ts` looks for a world rather than listing them all, since a pair can speak of too many facts to list.

### Gaps and known wrong answers
<a id="truth-gaps"></a>

- **A gap** is an *unknown* where the count says more and the solver reports a part left out. That is honest, so it is listed in the run's log and never fails. With no part reported it is a difference, as any other wrong answer is.
- **A known wrong answer** has a mark in `src/truth-check/known.ts`: the rule whose sentence the solver gets wrong, whether said or asked, each way it answers wrong, and the shortest statement and question that show it. The mark covers that rule's wrong answers of those kinds and no others. When its line comes right, the check fails until the mark is taken off, and what the mark still covered shows as new.
- **The number of cases** on each way of answering wrong is how many questions of the full run it holds for, so a new wrong answer under an old mark shows. The full run fails when the number changes and prints the new one. A new rule changes it too, since every other rule's sentence is then asked about its own; when it rose for any other reason, find the new cases in the log before you raise it. A story that adds a rule leaves the numbers to the next full run.

### When to run it
<a id="truth-run"></a>

`npm test` asks one question after a sentence of each rule, and the line of each mark. The truth check is no build job. Run `npm run truth-check` in a story that changes the solver or a `truth`. It asks about 20,000 of the 586,000 questions (`src/truth-check/everyday.ts`), those that showed most faults of older solvers:

- **After one rule's sentence**, for each rule one question whose right answer is not *unknown*, and one in 14 of the rest.
- **After one rule inside another**, the last question whose right answer is *yes*, and one whose right answer is *no*.
- **After two sentences**, one question where they contradict each other, or where the answer follows from the two and from neither alone. Any other fault nearly always shows in one of the two rules alone.

Which question is drawn stays the same for one solver and changes with it.

**Never pass `--full` in a story that is not about running it.** The full run asks every question and checks the marks' numbers of cases. It takes most of an hour with the four processes, and it is the work of stories of its own: [`npm run full-check`](full-check.md) is the command that runs it. It finds what the shorter run mostly leaves out: a *yes* or a *no* where the right answer is *unknown*, and a claim made where a view or an imagined scene covers the second sentence.

**To ask less**, name what you are working on. While you write the rules of a few rows, `npm run truth-check -- --rows ID…` asks only the questions they are in, and no pairs; `--pairs-of ID…` asks only the pairs built with their rules, an even sample of 3000 when there are more. While you fix the answers after some pairs, `npm run truth-check -- --sentences FILE` asks only the pairs whose sentence the file lists, one a line, as the log spells them. None of them checks the marks.

**While a later cluster or phase will still change the solver,** run only those two, and `npm run solver-laws -- --sentences FILE`, on what the change touches: any change to the solver asks every question again. Run the truth check and [the laws](#laws) whole once, after the story's last solver change, and have the handoff say that they are still to come.

**Answers are kept.** The check keeps the solver's answers in `tmp/cache/truth-check.json`, by the rule's sentence and what the solver is built from. So a changed rule asks its own questions alone, a changed `truth` asks none and is counted again, and a change to the solver asks them all again. Four processes split the work, unless `--jobs` says otherwise: about a minute and a half, and 4 GB. The answers after a pair are kept the same way, so a changed rule asks the pairs it is in.

## The laws
<a id="laws"></a>

The laws (`src/solver-laws/`, `npm run solver-laws`) say what holds of any answer, whatever the words mean, so they reach the feelings, promises and sakes that have no `truth`. The run takes every example statement the translator takes whole, and the rows' `same` and `differ` pairs. It asks each statement's own question, and whether each person it names, and one it does not, does each of its acts. Where a row's text says a root on both `-l` and `-m`, it also asks each sentence that resumes the root with the word on either ending, since a resume in a question picks its sense anew.

| Law | What holds | Which statements |
|-----|------------|------------------|
| `names` | Two people's names swapped everywhere swap nothing else in the answers. | Each that names someone: its first two names, or its one name and a new one. |
| `order` | Two statements give the same answers in either order. | Each with the next three that share a root with it. |
| `more` | A statement about someone and something new takes away no *yes* and no *no*. | Each with the next one that shares no root with it, said after it and before it. |
| `same` | A row's `same` pair answers every question alike. | Every pair where both texts claim something. |
| `differ` | A row's `differ` pair answers some question differently. | The same. |
| `clashes` | A clash does not depend on which side came first. | Each with its own denial. |

- **Pointing at nothing.** `order` and `more` leave out a statement with a word that resumes something outside it, and one beside which a plain sentence reads otherwise, such as an imagined scene. The two of an `order` pair must each read beside the other as they do alone.
- **A gap** is an *unknown* with a part reported left out that the other side does not report, or for `differ` any part reported. It is listed in the log and never fails.
- **An exception** (`LAW_EXCEPTIONS` in `src/solver-laws/lists.ts`) is a rule of the grammar that breaks a law: the rows, pairs or words it covers, a reason, and whole sentences of the page. `npm test` holds each quote to its page. Only `differ` has any, for pairs that differ in what no question asks, or only in their word order:
  - how you know a claim: the channel, how strong it is, and whose view a bare claim goes on giving;
  - what an ending says beside the claim: what you will do about a guess, and what an imagined scene is for;
  - what stays yours in a question: an attitude and whether it covers a new noun, a surprise, what the event goes against, and a met, unmet or motive sake word on the clause (a prescription is what the question asks, row 77);
  - how a sentence goes with the talk: a hook at its front, a point's number and its topic;
  - what no short question can name: which word a denial sits on, which dog is meant, whether a list pointed back to is taken as one group, the listener's part in a soft *we*, and the part of an act a pointer picks once the statement is said;
  - *from X to Y* before the verb or with a half on each side of it, which the page gives one meaning.
- **A known break** (`KNOWN_BREAKS`) is a wrong answer not yet fixed, with the story that fixes it and two statements that show it. It is asked before the exceptions. Take its mark off with the fix.
- **An entry of either list that covers nothing** fails the full run.

`npm test` gives each law a wrong answer and asks a few cases of each from the rows. The full run is no build job: run `npm run solver-laws -- --jobs 9` once in a story that changes the solver, after its last solver change ([when to run it](#truth-run)). It takes about two and a half minutes. [`npm run full-check`](full-check.md) runs it too. While you fix some breaks, `--sentences FILE` asks only the cases whose statements the file lists, and `--law LAW` only one law's; neither checks for idle entries. The answers are kept in `tmp/cache/solver-laws.json` as the truth check keeps its own.
