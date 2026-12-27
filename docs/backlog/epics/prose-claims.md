# Claims for the rule sentences

**Status:** READY, 2026-12-24. Written from the trial's idea of that day. The user asked for this epic on 2026-12-24, with three parts: claims for the rule sentences the trial left, a claim for what does not follow from a sentence, and rows that quote whole sentences. Story `claims-not-follow.md` landed 2026-12-27. Story `claims-beginner.md` landed 2026-12-27.

**Related:** [claims](../../meta/grammar-tables.md#claims), [cites and verdicts](../../meta/grammar-tables.md#verdicts), `src/grammar/claims.ts`, `src/lint/claim-sentences.ts`, `src/lint/grammar-absolutes.ts`, `npm run grammar-rows -- --claims`, `npm run claims`.

**Order:** every story but the first waits for `claims-match-sentences.md`, a lone story, which settles how a claim is written and compared with its sentence.

**Areas:** `language`, `tooling`

**Design authority:** none. No form gains, loses or changes a reading. A claim that turns out false changes the wording, or waits for the user (`#false`).

## Problem

A **claim** is typed data in a grammar file that says what a page's sentence says, and the build tries it on every word the sentence speaks of. The trial (`prose-claims-trial.md`) wrote claims for the 163 sentences that say one thing works like another. Five were false, and nobody had known of three of them.

The build checks no other rule sentence, only the examples beside it. So *never*, *only* or *every* can be wrong there with nothing to show it, and a learner who trusts one builds a wrong sentence.

Two gaps in the checks themselves came out of the trial:

- **What does not follow.** Half of the 24 sentences with a part that no claim can state say what a form leaves open: *says nothing about who does it*. No kind of claim says that.
- **Rows that quote part of a sentence.** Of the 2,035 quotes that rows take from stage pages, 345 stop inside a sentence, so an exception in the rest goes unseen. In 57 the words left out can limit the rule. The row on [right-close](../../grammar/beginner/joins.md#right-close) quotes *The join applies to every item right before it*, and the page goes on *back to the last fence*.

## Goals

- A rule sentence that speaks of a whole group is true of that group, and stays true when the grammar or the page changes.
- A new rule sentence is checked when it is written.
- Checking costs nothing on an edit that changes no claim, and never becomes the slowest part of the build.

## Non-goals

- Claims for every sentence that names a form. There are 7,236 on the stage pages, and most teach by example. In the trial's sample of 40, 13 said something a tool could check, and 11 of those 13 were already quoted by a row.
- The recipe track, the Claritish track and the cheat sheets.
- Ruling on the false claims that are marked `pending`.

## Which sentences
<a id="sentences"></a>

A **rule sentence** is a prose sentence of a stage page that names a form in backticks, that a row quotes, and that speaks of a whole group with one of *any*, *every*, *all*, *always*, *never*, *no*, *only*, *none* or *each*. `npm run grammar-rows -- --claims` lists them, and says which have no claim and no [`noise` verdict](../../meta/grammar-tables.md#verdicts), a verdict that they state no rule. On 2026-12-27 it left 600, and once `claims-beginner` had written its own, 380:

| Pages | Sentences left |
|---|---|
| Beginner | none, from 220 |
| Intermediate, *Names and spelling* to *Feelings and choices* | 160 |
| Intermediate, *Quoting and mentioning* to the review | 149 |
| Advanced | 71 |

272 are quoted by a row that refuses a sentence. The row already names the rejection and holds a sentence that the parser refuses, so its claim starts from there: `refused`, by that id, with the group in place of the one word.

For each with no claim, `--claims` prints the rows that quote it, with their rejection ids and witnesses, so that nobody looks them up one at a time.

## What does not follow
<a id="not-follow"></a>

A sixth kind of claim says that the solver must **not** answer *yes*. It has two frames and a third that guards it:

| Part | For *Azozon wishes for sitting, whoever sits* |
|---|---|
| what is said | `zazozon valom dorl ….` |
| what does not follow | `zazozon valom dorl zazozon ….` |
| what it does follow from | `zazozon valom dorl zazozon ….` |

- **The claim says which answer it means.** *Unknown* is for a sentence that leaves something open (*says nothing about who sits*). *No* is for one that rules it out (*leaves the listener out*).
- **The third frame shows that the solver can read the question.** It must answer *yes* there. Without it, a question that the solver can't read would pass. Here it is the question itself, said as a statement.
- **No other answer passes.** The solver answers *beyond* when a sentence is outside what it reads.

Tried on 2026-12-24 with `follows` (`src/interpret/solve-questions.ts`): `zazozon valom dorl vehohel.` gives *unknown* for `zazozon vehohel.`, and `zazozon vehohel.` gives *yes*. `claims-not-follow` made 14 of the 18 reasons that said only what does not follow into claims. One is *almost never*: `zazozon vowurol wruwul hal.` rules out `zazozon vowurol hal.`, which the solver answers with *no*. The other 4 say why it can't answer. How to write one is in [what does not follow](../../meta/grammar-tables.md#claims-not-follow).

## Rows quote whole sentences
<a id="quotes"></a>

A row's quote is one or more whole sentences of its section, as a claim's is (`quoteProblem`). A script widens each quote that stops inside a sentence. Rows that each quote one clause of a sentence, such as the three endings of [already and still](../../grammar/beginner/already-still-yet.md#stage-of-change), then all quote the same one.

43 quotes are table rows or run over several sentences. For a table, the whole row counts as the sentence. For a list item, the item does.

**Reading the ones that can limit a rule.** Someone reads each quote whose left-out words can limit the rule, 57 by the trial's count, and asks whether the row says as much as its sentence. A row that says less is a difference between a page and a row, and it is [settled](../../meta/grammar-tables.md#settling) as any other.

## Time
<a id="time"></a>

The claims are two build jobs: the parser's (`npm run claims`) and the solver's (`npm run claims -- --solver`). With every pass kept each takes seconds.

- **An edit that changes no claim runs none,** the solver's included, and a changed claim runs alone ([when claims run](../../meta/grammar-tables.md#claims-words)).
- **A change to the parser or the solver runs every claim it can reach.** That work is split into parts that run beside each other, one part for each 400 claims of the parser or 50 of the solver, so that no part takes longer than the build's slowest other job. Memory allows 2 parts for the parser and 4 for the solver, and past that each part takes more claims.

With nothing kept, on 2026-12-27. The first two rows are from a build with another story's tests beside it, and the rest from after `claims-beginner`:

| Job | Claims | Parts | Time |
|---|---|---|---|
| the parser's | 360 | 1 | 75 s |
| the solver's | 124 | 3 | 136, 140 and 144 s |
| the parser's, alone on the machine | 1,026 | 2 | 25 and 52 s |
| the solver's, alone on the machine | 487 | 4 | 75, 88, 92 and 94 s |
| the solver's, with four other workers beside it | 466 | 4 | 104, 115, 119 and 132 s |
| `docs:publish`, the slowest other job | | | 157 s |

A claim costs by the words it tries, about 13 ms each for the solver, and a claim about one form tries one. That is why four times the claims take no longer.

`claims-beginner` wrote five claims a sentence, a third of them the solver's. At that rate the 380 sentences left add about 2,000 claims, and about 600 of the solver's. The parser's still fit in 2 parts. The solver's then take over 200 s, longer than `docs:publish`, and may pass it in `claims-intermediate-rest`. So each story reads the job's last line, which gives the time of each part, and the idea `solver-claims-cost.md` says what would make a question cheaper.

## Once a page has all its claims
<a id="gate"></a>

A page whose rule sentences all have claims is listed as claimed, as a judged page is listed for its verdicts. The build then fails on a rule sentence of that page with neither a claim nor a `noise` verdict, and prints what `--claims` prints for it. Without this the pages drift back as they are edited. It means that whoever writes a new *every* or *never* on a claimed page also writes its claim.

## When a claim is false
<a id="false"></a>

As the trial did it: when the wording is wrong, the page changes, with every row message that says the same. When the parser looks wrong, the claim is `pending` with its reason, and the user rules. A second claim guards the words that do hold.

Each story lists its false sentences under `#found`, so that the user can rule on them in one place. A `pending` one is also named in the story's last report.

## Stories
<a id="stories"></a>

| Story | Builds |
|---|---|
| `row-quotes-whole` | whole-sentence quotes for rows, and the reading of those that can limit a rule |
| `claims-not-follow` | the sixth kind, the list of rule sentences, the page gate, and the time |
| `claims-beginner` | claims for the Beginner pages |
| `claims-intermediate-first` | claims for Intermediate, *Names and spelling* to *Feelings and choices* |
| `claims-intermediate-rest` | claims for Intermediate, *Quoting and mentioning* to the review |
| `claims-advanced` | claims for the Advanced pages, and the close |

## What was found
<a id="found"></a>

### By the trial

Two sentences had the wrong wording, and it is fixed. [Here and there](../../grammar/beginner/here-there.md#place-indefinites) named `bar` as *somewhere*, where only `el blar` is a sentence. [Sentence linkers](../../grammar/intermediate/sentence-linkers.md#continue-x-overview), with the message and advice of `choiceJoinOpens`, told the reader to join the clauses in one sentence, which `xer` refuses.

Three wait for the user. The parser and the page differ, and each claim is `pending`:

| Page | The sentence says | The parser |
|---|---|---|
| [Topic](../../grammar/intermediate/topic.md#topic) | a topic word takes the same adjectives and hooks as any noun | refuses every adjective (`xodozel gadamul zalen vezuvel.`) and a hook with a stand-in clause. *Now, about the tired dog* is a natural thing to say, so the parser may be the side to change |
| [Everything](../../grammar/beginner/joins.md#everything-ua) | a new-one pointer can follow a noun | refuses one after a noun on a pronoun's root, such as `duwel` *a microphone*. The parser looks wrong: it reads the root alone |
| [Locative relations](../../grammar/intermediate/locative-relations.md#locative-relations) | a hook and a relation root take their landmark the same way | takes a tag on `-l` after a hook (`al blwal`) and not after a relation root (`hegalom blwal`). The parser looks wrong: its message asks for the host that stands there |

How the trial's 163 sentences came out, where a sentence with several kinds counts in each:

| Kind | Sentences | Claims |
|---|---|---|
| `works`: the parser takes every word | 111 | 178 |
| `given`: the solver says it follows | 46 | 75 |
| `worksIn`: what one frame takes, the other takes | 31 | 47 |
| `refused`: the parser refuses every word | 7 | 8 |
| `untestable`: a part no tool can check | 24 | 24 |

Only 5 have nothing but an `untestable` claim. A reason for one can be wrong too: one of 25 said that the solver could not answer a question that it does answer.

### By `claims-match-sentences`

That story wrote the trial's claims anew, each on the whole group its sentence speaks of. Five more sentences turned out false, all in the wording, and all are fixed. No new claim is `pending`, and the three above still are.

| Page | The sentence said | What was wrong | Now |
|---|---|---|---|
| [One bearer of a name](../../grammar/intermediate/proper-names.md#name-instance--ln) | an `-ln` word calls *like any `/y/` word on `-n`* | `yan` and `yaen` end in `n` and are no words | *like any name on `/y/`* |
| [Counts](../../grammar/beginner/numbers.md#counts) | a count after a noun is what the sentence says, *as any `/ɡ/` word after a noun is* | `gorel` is no sentence without its `bl-` word, nor `gal` without a list | *as any adjective after a noun is* |
| [Stacked markers](../../grammar/advanced/stacked-markers.md#stacked-markers) | an error bound grades the number after it, *as any `/w/` word grades the word after it* | a restrictor, a join relation and an as-of word on `/w/` grade nothing | *as any degree word grades the word after it* |
| [Which family is this?](../../grammar/intermediate/compound-families.md#which-family-is-this) | *after any other root*, a second root says whose facing is meant | only a direction root takes one | *after a direction root* |
| [A word for the whole list](../../grammar/intermediate/list-structure.md#a-word-for-the-whole-list) | a hook and its noun can belong to *one item the same way* as an adjective, just after an example with the adjective on the first item | a hook on any item but the last is refused (`listHookNotLast`), as the page says further down | *to the last item alone in the same way* |

### By `row-quotes-whole`

That story read the 26 sentences whose left-out words could limit their row. The rows now say as much as each of them. One waits for the user, since either way out changes what the parser accepts or how it reads a form. Its sentence is `pending` in `src/grammar/numeric-prefixes.ts`:

| Page | The sentence says | The parser |
|---|---|---|
| [A longer count of parts](../../grammar/advanced/numeric-derivation.md#longer-part-count) | a body of a thousand or more is said in groups, each after the first with three digits, and `#1,000` before a root is *a thousandth* (`zrobathemomomoxobewom`) | takes a rank body with a group of any length (`zrobathegexobewom`), since in a [free rank](../../grammar/intermediate/digitless-exponents.md#nested-rank) a comma opens a place within a place: `g#2,3` is seat 2 in row 3, and a thousandth is `g#1000`. The parser follows the free rank, so the prefix page may be the side to change: *a thousandth draft* is then `zrobamomomoxobewom`, which already parses and reads *1000th* |

Another was a rule that the page left out: a hook with `-r` may [come before the verb](../../grammar/intermediate/in-clause-hooks.md#hook-resume), except `aer`. The page now says so.

### By `claims-beginner`

The 220 sentences of the Beginner pages have 1,148 claims, about five for each. No sentence got a `noise` verdict. Readers that wrote none of the claims compared each sentence with its own, and most of what they found was a claim that said less than its sentence. A sentence with several kinds counts in each:

| Kind | Sentences | Claims |
|---|---|---|
| `works`: the parser takes every word | 157 | 339 |
| `refused`: the parser refuses every word | 88 | 285 |
| `notFollows`: the solver says it is open, or ruled out | 86 | 197 |
| `given`: the solver says it follows | 81 | 166 |
| `worksIn`: what one frame takes, the other takes | 16 | 42 |
| `untestable`: a part no tool can check | 110 | 119 |

Three have nothing but an `untestable` claim: [which letters take no `l`](../../grammar/beginner/clause.md#role-letters), [a root with no abstract](../../grammar/beginner/word-endings.md#abstract-m) and [the urge `a` with no landmark](../../grammar/beginner/how-you-feel.md#urge-landmark).

Twelve sentences were false in their wording, and all are fixed:

| Page | The sentence said | What was wrong | Now |
|---|---|---|---|
| [Speech act](../../grammar/beginner/speech-moves.md#speech-act-statement-question-command) | every act word is `y`, a vowel and `-l` | `yom` is a soft command | *every act word on this page* |
| [Standing behind or offering softly](../../grammar/beginner/firm-soft.md#firm-or-soft-act) | every turn has an act word that says which it is | a call alone (`yalazun.`) is a turn, and `yam` ends in `-m` | *every turn with a body*, and *so far* for the shape |
| [Extra noun](../../grammar/beginner/hooks.md#extra-noun) | two landmarks before `blul` are both denied, *as with any `u` join* | `zur` denies neither | *any `u` join except on `-r`* |
| [One time or a practice](../../grammar/beginner/roles.md#one-time-or-a-practice) | a role compound always has *one of these vowels* | `zwazeduyol` has another reach vowel | *a reach vowel* |
| [Right-close fence](../../grammar/beginner/joins.md#right-close) | a `/ɡ/` word right after the join describes every item before it | with `garolemx` they share it as a group, and after `zoel` neither item has to have it | *a plain `/ɡ/` word right after `zal`* |
| [Unspecified member](../../grammar/beginner/joins.md#unspecified-member-r-phrase) | `-r` goes only on a join with one vowel | `thuar` is a word | *here `-r` goes only …* |
| [Equatives](../../grammar/beginner/comparatives.md#equatives-oe-shared-scale) | the marker goes only before `zoem` | it goes before `thomam` too | *of the joins on this page* |
| [Generic pronoun](../../grammar/beginner/pronouns.md#generic-pronoun) | the pronoun takes no number | it takes a kin number (`zeyen growagel`) | *no number that counts or ranks* |
| [Role letters](../../grammar/beginner/clause.md#role-letters) | a verb names no relation for a `bl-` word | a verb on `the` does (`venumuthel blalazun`) | *a plain verb* |
| [Ordinals](../../grammar/beginner/numbers.md#ordinals) | only a number has a consonant after its first letters | `blazozon` has one | *no other word has an `r` there* |
| [Whose (`om`)](../../grammar/beginner/social-ties.md#genitive) | `om` can't start a sentence | the short reply `om blazozon.` does | *a full sentence* |
| [Short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies) | only `thelom` keeps to the sentence before | `thelol` and `thelor` do too | *whatever its ending* |

Fifteen sentences wait for the user, with 17 `pending` claims. The parser differs from seven of them and the solver from eight:

| Page | The page says | What differs |
|---|---|---|
| [Role letters](../../grammar/beginner/clause.md#role-letters), [adjectives before the noun](../../grammar/beginner/left-bound-adjectives.md#left-bound-adjectives), [a property](../../grammar/beginner/predication.md#property-is-adj) | a plain `/ɡ/` word right after the verb has no reading | the parser takes it when a noun follows (`vowurol gonumul zodozel.`) or a `bl-` word does (`zalazun vudurul gadamul blazozon.`), and reads it as said of the subject |
| [Dependent clauses](../../grammar/beginner/dependents.md#dependent-clauses) | the words before `darl` go in any order | the parser refuses an `/h/` or `/th/` word right before it (`zazozon vayebel hazedam darl …`, `standInHost`) |
| [Because, although](../../grammar/beginner/dependents.md#hinges) | `hezem blarl` always has a sentence after it | the parser takes `hezem bl_7.` and `hezem blrogel` with none |
| [A new one](../../grammar/beginner/pronouns.md#a-new-one), *Compare with* | after a common noun, `dw-` says the same as the noun written out | the parser refuses it after `duwel` *a microphone*. It is the fault that the trial found on [everything](../../grammar/beginner/joins.md#everything-ua): it reads the root alone |
| [Short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies) | a reply such as `welazem` describes the one `/ɡ/`, `/h/` or `/th/` word before it | the parser finds none when that word is a compound (`gagebexazozol`) or a restrictor (`hal`) |
| [Short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies) | *no* after a denial takes the denial away | when a noun is denied (`zul`, `dul`), the solver finds the claim both true and false |
| [A new one](../../grammar/beginner/pronouns.md#a-new-one), two sentences | `-l` copies the noun and none of its describing words | the solver makes the new dog red too |
| [Person-role `-x`](../../grammar/beginner/plurality.md#person-role-x) | `awanx` means only the people addressed | after a call to one person, the solver takes it for that one and their associates |
| [Opaque and loan words](../../grammar/beginner/spans.md#loans), [a span's role](../../grammar/beginner/spans.md#pos) | `@` marks a name, and no mark is the foreign word | the solver reads `d<koala>` and `d@<koala>` as one thing |
| [Endings of a plan](../../grammar/beginner/intention.md#endings-how-much-of-the-plan-is-worked-out), [what changes](../../grammar/beginner/review.md#beginner-what-changes) | `thagor` is only a direction, and `thagom` has its steps laid out | the solver says that `thagom` follows from `thagor` |

What the solver can't answer yet, and what the parser takes or refuses beside these, is in `follow-ups.md`.

## Open decisions
<a id="open-decisions"></a>

None.
