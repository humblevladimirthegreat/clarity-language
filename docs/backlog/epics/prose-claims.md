# Claims for the rule sentences

**Status:** READY, 2026-12-24. Written from the trial's idea of that day. The user asked for this epic on 2026-12-24, with three parts: claims for the rule sentences the trial left, a claim for what does not follow from a sentence, and rows that quote whole sentences. Story `claims-not-follow.md` landed 2026-12-27. Story `claims-beginner.md` landed 2026-12-27. Story `claims-intermediate-first.md` landed 2026-12-27. Story `claims-intermediate-rest.md` landed 2026-12-27. Story `claims-advanced.md` landed 2026-12-27, the last.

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

A **rule sentence** is a prose sentence of a stage page that names a form in backticks, that a row quotes, and that speaks of a whole group with one of *any*, *every*, *all*, *always*, *never*, *no*, *only*, *none* or *each*. `npm run grammar-rows -- --claims` lists them, and says which have no claim and no [`noise` verdict](../../meta/grammar-tables.md#verdicts), a verdict that they state no rule. On 2026-12-27 it left 600. The four `claims-` stories that write claims wrote them all, so none is left:

| Pages | Sentences left |
|---|---|
| Beginner | none, from 220 |
| Intermediate, *Names and spelling* to *Feelings and choices* | none, from 160 |
| Intermediate, *Quoting and mentioning* to the review | none, from 149 |
| Advanced | none, from 71 |

272 were quoted by a row that refuses a sentence. The row already names the rejection and holds a sentence that the parser refuses, so its claim starts from there: `refused`, by that id, with the group in place of the one word.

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
- **A change to the parser or the solver runs every claim it can reach.** That work is split into parts that run beside each other, one part for each 400 claims of the parser or 50 of the solver, so that no part takes longer than the build's slowest other job. Memory allows 2 parts for the parser and 5 for the solver, and past that each part takes more claims.

With nothing kept, on 2026-12-27. The first two rows are from a build with another story's tests beside it, the next three from after `claims-beginner`, the four after them from after `claims-intermediate-first`, the next six from builds of `claims-intermediate-rest`, with other sessions' builds beside them, and the last three from the build that ended `claims-advanced`:

| Job | Claims | Parts | Time |
|---|---|---|---|
| the parser's | 360 | 1 | 75 s |
| the solver's | 124 | 3 | 136, 140 and 144 s |
| the parser's, alone on the machine | 1,026 | 2 | 25 and 52 s |
| the solver's, alone on the machine | 487 | 4 | 75, 88, 92 and 94 s |
| the solver's, with four other workers beside it | 466 | 4 | 104, 115, 119 and 132 s |
| the parser's, alone on the machine | 2,300 | 2 | 85 and 128 s |
| the solver's, alone on the machine | 1,197 | 4 | 468, 492, 515 and 516 s |
| the solver's, once a question cost less, with another story's full tests beside it | 1,200 | 4 | 134, 144, 145 and 145 s |
| the same, alone on the machine | 1,200 | 4 | 83, 92, 93 and 94 s |
| `docs:publish`, the slowest other job | | | 157 s |
| the parser's, before this story made it faster | 3,403 | 2 | 237 and 239 s |
| the solver's, in the same build | 1,535 | 4 | 215, 215, 225 and 227 s |
| `docs:publish`, in the same build | | | 177 s |
| the parser's, at the story's end | 3,403 | 2 | 137 and 145 s |
| the solver's, in the same build | 1,535 | 5 | 145, 149, 149, 153 and 161 s |
| `docs:publish`, in the same build | | | 167 s |
| the parser's, at the end of `claims-advanced` | 4,006 | 2 | 156 and 165 s |
| the solver's, in the same build | 1,658 | 5 | 150, 153, 154, 157 and 167 s |
| `docs:publish`, in the same build | | | 182 s |

A claim costs by the words it tries, 3 to 5 ms each for the solver, and a claim about one form tries one. That is why `claims-beginner` brought four times the claims in no more time.

`claims-intermediate-first` wrote 13 claims a sentence, where `claims-beginner` wrote five, and most ask about a whole group of words. The solver's went from 27,300 words to about 116,000, and its parts took three times as long as the build's slowest other job. Memory allows no more parts, so the story made a question cost a third of what it did, with every answer the same:

- **Clingo gets only the rules that can fire** (`liveProgram`, `src/interpret/live-rules.ts`). Reading the others was most of a call: 1 ms in place of 4.5.
- **One call finds the clash-free worlds and what holds in them** (`inWorlds`, `src/interpret/solve-clingo.ts`), where it took two.
- **A text that one person says is parsed once,** where the claims, the log and the question parsed it three times (`saidBy`, `src/interpret/log.ts`).
- **The next question is read while Clingo works on the last** (`trySolved`, `src/grammar/claims.ts`).

`claims-intermediate-rest` found both jobs over that one. On a machine that other sessions share, the processors are full, so more parts alone changed nothing, and each part had to cost less:

- **A parse costs half.** A word is classified and checked once, not in every sentence (`classifyOnce`, `src/parse/classify.ts`; `enforceWord`, `src/parse/enforce-word.ts`), and the walks over a parse that only look for words build no lists. Every tool that parses gains.
- **A fork gets its claims at once.** The parent waits until they have gone out before it starts its own part. They had gone out bit by bit between its claims, a minute late.
- **A process tries the next claim while Clingo answers the last one's questions.** That took a quarter off the solver's parts.
- **The solver's claims that ask of the same texts stay in one process,** which reads each text once. That took off another quarter.
- **The parts are dealt by how much their claims ask,** not in turn (`dealByWeight`, `scripts/lib/claims-shard.ts`).

It also found that such a build held 18.3 GB, just under the 18.7 GB at which the memory guard stops it. A word that is no word kept its whole parse alive, 70 KB each (`src/forms/word.ts`), and a fork was sent every word with its reading. The build now holds 16.8 to 17.0 GB, with one process more for the solver and one less for the word test.

`claims-advanced` wrote 603 more claims for the parser and 123 for the solver, and changed nothing in how they run. With no pass kept (`BUILD_NO_CACHE=1 CLAIMS_NO_CACHE=1 npm run build`), its slowest part took 167 s, where `docs:publish` took 182 and `test` 188. The parser's job as a whole took 196 s and was the last of the build to end, since it finds every claim's words before its parts start and checks the sentences once they are done. Those checks take 9 s on a quiet machine and could run beside the parts, as `follow-ups.md` says.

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

### By `claims-intermediate-first`

The 31 pages from *Names and spelling* to *Feelings and choices* have 2,107 new claims for 161 sentences, about 13 for each, where Beginner has five: a sentence on lists, resumes or say words names many forms, and each gets its frame. No sentence got a `noise` verdict. Readers that wrote none of the claims compared each sentence with its own, in up to five rounds, since a claim for an *only* or a *never* kept leaving out one more thing that it rules out. A sentence with several kinds counts in each:

| Kind | Sentences | Claims |
|---|---|---|
| `works`: the parser takes every word | 116 | 498 |
| `refused`: the parser refuses every word | 75 | 687 |
| `given`: the solver says it follows | 96 | 475 |
| `notFollows`: the solver says it is open, or ruled out | 82 | 238 |
| `worksIn`: what one frame takes, the other takes | 11 | 89 |
| `untestable`: a part no tool can check | 96 | 120 |

The wording was false in these places, and all are fixed:

| Page | The sentence said | What was wrong | Now |
|---|---|---|---|
| [Word shape](../../grammar/intermediate/phonotactics.md#phonotactics-word-shape) | every content word of Beginner had a role letter, a root and one of four endings | a citation (`azozol`) and the greeting have no role letter | *apart from a citation* |
| [Place-name roots](../../grammar/intermediate/place-name-roots.md#place-name-roots) | a country root takes any of the endings | 23 of the 260 have no word for their people, so no `-m` word (`agango`) | `-m` is for a root with that sense, and [countries and traditions](../../grammar/intermediate/proper-names.md#countries-traditions) says *if it has one* |
| [The same, or basically the same](../../grammar/intermediate/label-reach.md#identity-endings) | identity is `gorel` or `gorem` plus a `/b/` label | a plain `/b/` word is refused (`zalazun gorel bazozon.`) | *a following `bl-` label* |
| [Showing your tone](../../grammar/intermediate/tone-marks.md#showing-your-tone) | each mark can appear at most twice | a sentence can have one on each word; the limit is of one stack | *in a stack* |
| [Stand-in vowels](../../grammar/intermediate/stand-in-vowels.md#stand-in) | a stand-in takes no `-x` | `varnx`, which Advanced teaches, is a word | *a stand-in on `/z/`, `/d/` or `/b/`* |
| [Stand-in vowels](../../grammar/intermediate/stand-in-vowels.md#stand-in) | the unpicked marker goes on a stand-in | only one in `-rm` takes it | *on an `-rm` stand-in* |
| [Stand-in vowels](../../grammar/intermediate/stand-in-vowels.md#stand-in), two sentences | `-rm` says the next sentence is only the gist, or not the only thing | whoever says `-rl` says `-rm` too, and the page tells you to use it when you're not sure | *may be only the gist*; [stand-in roles](../../grammar/advanced/stand-in-roles.md#stand-in-roles) says the same |
| [Pointing back](../../grammar/intermediate/stand-in-vowels.md#stand-in-back), three sentences | a stand-in takes only `/z/`, `/d/` and `/b/`, and `/v/`, `/y/` and `/x/` take none of its endings | `varn` is a stand-in, and `vowurorl` and `xahorl` are pinned resumes | each now speaks of a stand-in in `-rl`, `-rm` or `-rth` |
| [The topic pronoun](../../grammar/intermediate/topic.md#topic-pronoun) | only an `/x/` word changes the topic | a goodbye clears it | *or a goodbye* |
| [English words for *the same one again*](../../grammar/intermediate/resume-sense.md#how-english-approximates-r) | every resume takes the most recent word with its stem | a pinned one skips a word of the other sense | *every resume on plain `-r`* |
| [One sense of a root](../../grammar/intermediate/resume-sense.md#resume-sense), two sentences | a pinned resume with no earlier word of its sense means the one you both know, and after a name it is no sentence | both hold only for a name with the same stem | *unless an earlier word with its stem is a name*, and *a pin on its stem* |
| [A word for the whole list](../../grammar/intermediate/list-structure.md#a-word-for-the-whole-list) | an adjective right after the join word, with `om` after it, belongs to every item | with `-x` it is about the list as one unit, and after `zol` it is the scale | *an adjective without `-x`*, *right after `zal`* |
| [Respectively](../../grammar/intermediate/list-structure.md#respectively) | `wubam` goes before an `a` join on `-l` or `-m` | the parser refuses it before `blal`, `thal` and `xal` | the joins are named; `blal` waits for the user (below) |
| [Respectively](../../grammar/intermediate/list-structure.md#respectively) | `wohevem` goes only on the tie `zoem` or a hooked join on `-m` | it goes on `doem`, `boem`, `voem` and `goem` too | they are named |
| [List verbs](../../grammar/intermediate/list-verbs.md#list-verbs) | a list verb's vowel with `-r` is a join word | six of the ten have two vowels, and `vaer` is no word | *two vowels take no `-r`* |
| [Verb-phrase and clause forms](../../grammar/intermediate/verb-and-stance-joins.md#vp-clause-forms) | when the subject is a list, each of them does each act | with `zel` one acts, and with `zul` nobody does | *an* and *list* |
| [Stance join before `blarl`](../../grammar/intermediate/verb-and-stance-joins.md#stance-join-before-barl) | only a hinge can stand before the join | `thubom`, which is no hinge, can too | *can take `blarl`, as a hinge can* |
| [Closed hinges](../../grammar/intermediate/because-and-iff.md#closed-hinges) | a hinge with `-l` adds *and B is the only one* | `thahul` adds a fault | *a closed hinge* |

These wait for the user, with 24 `pending` claims. The page says the sensible thing in each, but for `glohevem`:

| Page | The page says | What differs |
|---|---|---|
| [Respectively](../../grammar/intermediate/list-structure.md#respectively) | `wubam` pairs two lists | the parser: it refuses `wubam blal`, *like Ahelan and the cat respectively* (`zazozon zalazun zal hehugom blahelan blogozel wubam blal vowurol.`). The page names only the joins it takes, so no claim is `pending` |
| [Respectively](../../grammar/intermediate/list-structure.md#respectively) | no other `/w/` word goes before a join word, and `wohevem` goes before a hooked join on `-m` | the parser: on `/h/` it is the other way round: it takes `welazem hexam blohahal` and refuses `wohevem hexam blohahal`. It refuses `wubam glal` and names no rule |
| [Sentence linkers](../../grammar/intermediate/sentence-linkers.md#sentence-linkers) | only turn words or a discourse hook come before a linker or a topic word | the parser: it takes a greeting with a time offer there (`azozoxan xezem …`). It refuses a second `/x/` word and names no rule |
| [Stand-in vowels](../../grammar/intermediate/stand-in-vowels.md#stand-in) | `gohevem` goes right after an `-rm` stand-in, or `glohevem` right before it | the parser: it refuses both on a `bl-` stand-in (`hewem blarm gohevem …`). No `bl-` noun takes a `gl-` word before it, so for `glohevem` the page may be the side to change |
| [The kind itself](../../grammar/intermediate/universals-domains.md#kind-reference) | adjectives said of the kind stay singular | the parser: it takes `-x` on a joined one (`zuan gogozel guzemel gerulolx gal.`) |
| [Result](../../grammar/intermediate/more-hinges.md#result-hinge) | the first event led to the second, and a degree word says that it did *by being so much* | the solver: with a degree word on an `/h/` word it does not say that the walk led to the run, and with none it says that the amount did |
| [The six polar words](../../grammar/intermediate/polar-inventory.md#the-six-polar-words) | `yual` and `yoel` leave the question open | the solver: it does, but counts the question as a part it left out, and a claim takes no *unknown* beside one |
| [A return](../../grammar/intermediate/topic.md#topic-return) | a return sets the topic | the solver: after a return to a name (`xazozor`) it no longer knows who `zalen` is |
| [Naming with a tag](../../grammar/intermediate/tag-pronouns.md#naming-with-a-tag) | `zwam` is what A did, not A | the solver: it takes A's share for A |
| [Collective adjectives](../../grammar/intermediate/collectives.md#adjectives-g) | a pile can be heavy when no single box is | the solver: it takes the pile for one of the boxes, so the two clash |
| [Closed hinges](../../grammar/intermediate/because-and-iff.md#closed-hinges), three sentences | *only while* still says *while*, on a noun too | the solver: it answers *unknown* to `herom` after `herol`, and to `gerom` after `gerol` |
| [Whose stake](../../grammar/intermediate/for-a-sake.md#whose-stake) | a sake word with no `/b/` is about your sake | the solver: after `zewal gawethal.` it says *yes* to `zewal gawethal blazozon.` |

What the solver can't answer yet, and what the parser takes or refuses beside these, is in `follow-ups.md`.

### By `claims-intermediate-rest`

The 30 pages from *Quoting and mentioning* to the review have 1,402 new claims for 149 sentences, about 9 for each. No sentence got a `noise` verdict. A reader that wrote none of the claims compared each sentence with its own, in two rounds at most. A sentence with several kinds counts in each:

| Kind | Sentences | Claims |
|---|---|---|
| `works`: the parser takes every word | 137 | 441 |
| `refused`: the parser refuses every word | 90 | 543 |
| `given`: the solver says it follows | 82 | 181 |
| `notFollows`: the solver says it is open, or ruled out | 79 | 154 |
| `worksIn`: what one frame takes, the other takes | 6 | 9 |
| `untestable`: a part no tool can check | 73 | 74 |

The wording was false in these places, and all are fixed:

| Page | The sentence said | What was wrong | Now |
|---|---|---|---|
| [Ending marks (second slot, after the role letter)](../../grammar/intermediate/number-markers.md#ending-marks-second-slot-after-pos) | a hedged named number is written with `@` only, as on spans | a span takes both marks (`d~@[onuren alazun]`) | *though a span takes both* |
| [Marker (not written as `r` + a vowel)](../../grammar/intermediate/number-markers.md#marker-not-written-as-r-v) | a `_` label never takes a sign | `d_-3` is the negative label that Advanced teaches | *At this stage, a `_` label takes no sign* |
| [Number markers and endings](../../grammar/intermediate/number-markers.md#body) | in a long value, each group after the first has exactly three digits | a label's fields and a rank's places take any length (`g#2,3`) | *a long amount* |
| [Percent and percentage points](../../grammar/intermediate/measures-and-percent.md#percent-and-percentage-points) | only a `ra` or `ru` number takes a percent | an error bound on `/w/` takes one too (`w+-5%`), which Advanced teaches | *At this stage, only …* |
| [A number as a place on a scale](../../grammar/intermediate/number-roles.md#number-as-degree) | only the ordinal marker gives a new reading | with no digits the count marker gives one too (`wrar`) | *With digits, only the ordinal marker …* |
| [Counting time from now](../../grammar/intermediate/dated-channel.md#counting-from-now) | `thevum` takes only a minus offset, and `thagom` only a plus | both take an offset of zero | *Of the two signs, …* |
| [Counting time from now](../../grammar/intermediate/dated-channel.md#counting-from-now) | the other stance words take no date | WANT and a stance as-of take one | *apart from WANT and a stance as-of* |
| [What belongs to the holder](../../grammar/intermediate/holder.md#what-the-holder-covers) | a new `/x/` sentence is yours again | only a clause joined on is; a new sentence on a linker keeps the holder | *A clause joined on with an `/x/` clause join* |
| [Point back (`er` / `ar` / `ur` / `or`)](../../grammar/intermediate/in-clause-hooks.md#hook-resume), three sentences | a hook with `-r` has no noun on its right and takes the latest landmark | a range hook on `-r` has one, and a stacked hook looks first for the landmark its own vowels named | *A hook that points back with `-r`*, *a one-vowel hook*, *the four hooks above* |
| [Opening a sentence with a hook](../../grammar/intermediate/discourse-hooks.md#discourse) | a hook on `-n` has no reading there | it has one with a `bl-` word after it (`an blahelan …`) | *With no `bl-` word right after it, …* |
| [Which compound](../../grammar/intermediate/compound-families.md#which-family-is-this) | a direction root takes only `e` after `th`, and needs its landmark | *up* and *down* are direction words, and take any reach vowel and no landmark | *An arrow root, the root of a compass heading* |
| [Frequency scale (`hral`)](../../grammar/intermediate/comparative-arity.md#frequency-scale) | only digitless `hral` sets the scale | `hram`, `hran` and `hrar` do too | *whatever its ending* |

These wait for the user, with 15 `pending` claims, one of them on a page claimed before. Where the solver differs, the page says the sensible thing:

| Page | The page says | What differs |
|---|---|---|
| [Second-hand and further (`th#N`)](../../grammar/intermediate/evidentiality.md#hand-depth) | `th#N` with LIVE or MEMORY is not used | the parser: it refuses the two together in the main clause alone, and takes them in a dependent sentence and in a joined clause (`zazozon vowurol xam zalazun thevum throdol vudurul.`) |
| [Imagining a scene (*as if*)](../../grammar/intermediate/notional.md#notional-as-if-framing) | only a date goes in `/b/` right after NOTIONAL, and `blrel` is a date | the parser: it refuses `theyum blrel` as a number label, and `blrel` after MAY and PLAN the same way, though it takes it after a channel |
| [The landmark's own front](../../grammar/intermediate/viewpoint.md#landmark-facing) and [Which compound](../../grammar/intermediate/compound-families.md#which-family-is-this) | an arrow root with `th` and `e` always takes a landmark in a `bl-` word | the parser: off `/ɡ/`, `gl-` and `/h/` it takes the word with none (`zewuhothel vehohel.`), and no `bl-` word could name one there. Refuse the word off those letters (recommended, medium), or let the page say that it stands only there |
| [Can and can't](../../grammar/beginner/can-and-cant.md#can-be-role-ability) | the ability vowel on a role compound works only on `/ɡ/` | the parser: it takes one on `bl-` too (`hewem blwuzagebexal`) |
| [Four hooks between phrases, closed and open](../../grammar/intermediate/in-clause-hooks.md#in-clause) | with `em`, B is one of several possible replacements, and with `el` the whole of it | the solver: after `em` it says *yes* to `el` |
| [Parallel chains](../../grammar/intermediate/in-clause-hooks.md#parallel-chains) | each later hook pairs with the chain's first A | the solver: after `el` or `em` it pairs the next hook with B. The rule may not be meant for an A that B replaces |
| [Reach across scenes (`e`, `a`, pairs)](../../grammar/intermediate/role-parts.md#reach) | a pointer with `-l` is a new one, with no part in the earlier event | the solver: it takes the new dog for the one that walked |
| [Between, across, around](../../grammar/intermediate/locative-relations.md#locative-relations) | a plural is one landmark: *between trains* is between them together | the solver: it says that whoever sits between trains sits between a train |
| [Same-role words](../../grammar/intermediate/same-role-words.md#same-role-words) | each later hook of a chain goes with A | the solver: after `am … al …` it says *yes* to B with the later hook |

About 30 reasons on Beginner and Intermediate pages had called a refusal untestable because the parser gives it no rejection id. A claim can now say [that a word is none](../../meta/grammar-tables.md#claims-no-word), so they are claims. Five are left, on words that are refused only for where they stand.

What the solver can't answer yet, and what the parser takes or refuses beside these, is in `follow-ups.md`.

### By `claims-advanced`

The Advanced pages have 758 new claims for their last 71 sentences, about 11 for each. No sentence got a `noise` verdict. A reader that wrote none of the claims compared each sentence with its own, in two rounds at most, and four claims still say less than their sentence, as `follow-ups.md` lists. A sentence with several kinds counts in each:

| Kind | Sentences | Claims |
|---|---|---|
| `works`: the parser takes every word | 68 | 241 |
| `refused`: the parser refuses every word | 54 | 333 |
| `notFollows`: the solver says it is open, or ruled out | 35 | 84 |
| `given`: the solver says it follows | 25 | 38 |
| `worksIn`: what one frame takes, the other takes | 9 | 24 |
| `untestable`: a part no tool can check | 37 | 38 |

None has only an `untestable` claim. Six more claims are on [opaque and loan words](../../grammar/beginner/spans.md#loans), for a sentence that is no rule sentence.

The wording was false in eight sentences, and all are fixed:

| Page | The sentence said | What was wrong | Now |
|---|---|---|---|
| [Which hook](../../grammar/advanced/hooked-joins.md#hooked-joins-hooks) | a hook on `-m` is a looser version of its `-l` relation | `om` *used by* is no looser `ol` | *except `om`*, here and in [hook prefixes](../../grammar/advanced/hook-compounds.md#hook-prefixes) |
| [Numeric prefixes](../../grammar/advanced/numeric-derivation.md#numeric-derivation-page) | the word is a kind of its root | a quasi-friend is no friend, and a word that says *void of fear* names no fear | *it names the kind* |
| [Hyperbole sense](../../grammar/advanced/numeric-derivation.md#hyperbole-sense) | a digit before a bare `wa` or `wu` makes the comic number | zero is a digit too, and `zramowaxaram` is a total wipe | *a nonzero digit* |
| [The umpteenth place](../../grammar/advanced/special-values.md#the-umpteenth-place-toward-the-end-or-the-start) | a digitless exponent sits in its own group, with no `ye` there | the parser takes a decimal before it on purpose (`grabayezawal`, *1.5 gazillion*) | *ends its number: no `ye` comes after it* |
| [From the end](../../grammar/advanced/stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo) | any marker can stand with no digits | the error bound can't (`wrual grazal`) | *the markers you already know* |
| [Verbs that name a speech act](../../grammar/advanced/stand-in-roles.md#speech-act-verbs) | the sentence after the verb opens with any word a sentence opens with | a plain `/b/`, `/y/` or `/x/` word is refused there | the three are named |
| [A whole sentence as the subject](../../grammar/advanced/stand-in-roles.md#sentence-as-subject) | a `/ɡ/` word goes before any stand-in | `blarl` is one, and takes none | *on `/z/`, `/d/` or `/b/`* |
| [Editorial close and close-all](../../grammar/advanced/span-nesting.md#close-forms-complete-editorial-close-all) | a doubled `#` or a stray `\|` among the words is refused | `<…>` takes both as spelling (`d<abezum##>`) | *among the words of a cite or an aside* |

These wait for the user, with 14 `pending` claims:

| Page | The page says | What differs |
|---|---|---|
| [Hook compounds](../../grammar/advanced/hook-compounds.md#hook-compounds) | the word on the left is one the dictionary has | the parser: it takes `vowuromul`, though *walk* has no `vowurom` |
| [A longer count of parts](../../grammar/advanced/numeric-derivation.md#longer-part-count) | a body of a thousand or more is said in groups | the parser: it takes one run with no `the` too (`dragemomomoxobewom`), as a free number may have. The page may be the side to change. The [other claim on this sentence](#found) is `row-quotes-whole`'s |
| [The umpteenth place](../../grammar/advanced/special-values.md#the-umpteenth-place-toward-the-end-or-the-start) | a number with a digitless exponent takes no `yo` or `yu` | the parser: it takes both (`grabayowal`, `grabayuwul`) |
| [The wiped rank](../../grammar/advanced/special-values.md#ordinal-rank-annihilated-0e) | `xromowal` is the one zero with a digitless exponent under `/x/` | the parser: it takes `xromowul` too, which no page reads |
| [From the end](../../grammar/advanced/stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo) | `#-` takes no digitless exponent | the parser: it takes one after any digit but 0 and 1 (`gruogewal`) |
| [Verbs that name a speech act](../../grammar/advanced/stand-in-roles.md#speech-act-verbs), two sentences | no plain `/b/` word stands right after the verb, and any other word that opens a sentence can | the parser: it takes a `/b/` stand-in there (`varn barl`), and after a verb with a subject it refuses a `/ɡ/` word before a stand-in (`zodozel varn gamahum zarl …`) |
| [Editorial close and close-all](../../grammar/advanced/span-nesting.md#close-forms-complete-editorial-close-all) | `\|` closes every span still open, and a mark goes just inside the bracket | the parser: `\|` doesn't close an open `<…>`, and a mark right after an inner bracket is refused where one after a space is taken |
| [Allowed joins by role letter](../../grammar/advanced/join-limits.md#allowed-joins-by-pos) | `valx` is *do nothing together* | the solver: it reads `val`, so it rules out what one of them does alone |
| [Endings and items](../../grammar/advanced/hooked-joins.md#hooked-joins-endings) | `zexor blohahal` ranks highest at the house | the solver: it says that this one ranks highest of all |

The 59 `pending` claims of the stories before are as they were, so 73 wait in all. The idea `rulings-pending-claims.md` lists every one with an example and the side that looks wrong, since this file goes when its last story lands.

What the solver can't answer yet, and what the parser takes or refuses beside these, is in `follow-ups.md`.

## Open decisions
<a id="open-decisions"></a>

None.
