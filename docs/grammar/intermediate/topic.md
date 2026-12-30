---
band: intermediate
checkpoint:
  path: 55
  status: exists
  setting: a book club
  introduces: >-
    `/x/` introduce / return / clear; topic pronoun **`alen`**; what a topic change leaves alone; groups as topic; asking
    about the topic
  notes: >-
    No Beginner slot. Recycle = all Beginner + `tag-pronouns.md` (tags) and pronouns Beginner (role pointers)
movedFrom:
  - from: /topic.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #topic: 1 rejection, 7 discourse slot cells, 37 grammar row cites (src/grammar/), 2 word test quotes (word-test-lists.ts), 1 solver law quote (solver-laws/lists.ts)
- #topic-pronoun: 1 construction home, 2 rejections, 1 closed word, 1 interpreter class, 1 discourse slot cell, 144 grammar row cites (src/grammar/)
- #topic-resets: 5 grammar row cites (src/grammar/)
- #topic-return: 54 grammar row cites (src/grammar/)
- #topic-groups: 1 construction home, 5 grammar row cites (src/grammar/)
- #topic-dependents: 1 overlay row, 1 discourse slot cell, 13 grammar row cites (src/grammar/)
- #topic-question: 22 grammar row cites (src/grammar/)
- #intermediate-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- topic.md
-->

# Topic {#discourse-topic}

English *now, about Azozon…*, *speaking of dogs…*, and *so, back to Azozon…* say what the talk is about from here on, and a later *he* or *it* is taken to mean that person or thing. Ageben marks this with a word of its own, and what the talk is about is called the **topic**. This page shows how to set, return to, and clear a topic, the one pronoun that means it, what a change of topic resets, and how a topic works with groups, dependent clauses, and questions. Pointing back at someone already named, without setting what the talk is about, is in [pronouns](/pronouns).

### Topic {#topic}
<!-- Agent summary: topic = set only by an `/x/` word opening a sentence (`/x/` + noun + its ending); named first, subject, *as for* set none (`zazozon vowurol.` sets none, `xazozon zazozon vowurol.` sets Azozon). Conversation starts with none. Introduce: `/x/` word on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance}, not one of the six sentence linkers (`xazozon`, `xodozel`, `xazozoln`): a first mention, the noun's ending picks its reading as on any content word; any compound (`xazozoxalazun`, `xuwedaxubudal`, `xwuzeduyol`), the same adjectives as any noun (`xodozel gadamul`), and a hook with its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun (`xodozel om blazozon`), never a hook that starts a clause: its time goes after the main clause (`xodozel zodozer vezuvel ul blarl zalazun vowurol.`); may stand alone (`xazozon.`), with no question word (`yel`, `yem`) before it: a lone topic word announces and does not ask (*And Azozon?* → `zalazun vowurol. yel zazozon zam.`, topic unchanged). Return: `/x/` + whole stem of an earlier word + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`xazozor`, `xwuzeduyor`), the displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} of knowing.md#ending-traits (already in play); the earlier word need not be a noun: after a verb, adjective, `/w/` word or adverb the return makes that doing, quality, degree or manner the topic (`zazozon vowurol. zalazun veruvol. xowuror zazozon dodozel vayebel.` = back to that walk). Clear: `xevewom` / `xavedam` → no topic until the next introduce or return. Persists through clause joins, other linkers, agenda numbering; a goodbye clears. Place: sentence start in your own talk or a quote; never after a clause join, in a dependent or an aside. One topic at a time: ending a side topic or new frame doesn't restore the old one → return with `xazozor`. Person topics `xuwen`, `xawan`, `xayan`, `xeyen`: fixed to that person (or the address set) when set. Topic word needs no voice of its own; speech move unchanged. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #topic | rows 6df6a2507120 | prose ab4ab27f1557 | confirmed by agent 2026-12-29, prose changed
rows: 1 (src/grammar/questions/polar.ts)
row reserved.topicOnlyQuestion | predicate | closed | rejects topicOnlyQuestion
  predicate: enforceVerbless (kept as code)
  decision: D-31
  advice: For a throwaway *And you?* after a sentence, ask `yel zazozon zam.`, which leaves the topic where it was.
  accept: xazozon.
  teach: xazozon.
  reject: yel xazozon.
-->

A topic is set by an `/x/` word at the start of a sentence: `/x/`, then the thing the talk is about, then its ending. That's the only way to set one. Being named first, being the subject, and [*as for*](/clause#adverbs-h) do not set one, so a listener or a tool can tell at every point what the topic is. An `/x/` word can introduce a topic, return to one, or clear it:

<!-- cheat-sheet: people-pointing -->
| Ageben | Use | English |
|--------|-----|---------|
| `xazozon` | introduce a person | *now, about Azozon* |
| `xodozel` | introduce a kind | *now, about a dog* |
| `xazozor` | return to an earlier topic: whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | *back to Azozon* |
| `xevewom` / `xavedam` | clear the topic ([linkers](sentence-linkers.md#sentence-linkers)) | *next* / *by the way* |

Six rules say what the topic is at any point in a talk:

1. **No topic at the start.** A conversation opens with none.
2. **Introduce.** An `/x/` word on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, or `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} that is not one of the six sentence linkers makes its noun the topic. It is a first mention, so the noun's ending picks its reading as on any content word.
3. **Return.** `/x/` + the whole stem of an earlier word + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} makes that thing the topic again. The `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is the displaced ending of the [ending traits](/knowing#ending-traits): the thing is already in play.
4. **Clear.** `xevewom` and `xavedam` each open a new frame. After either there is no topic until the next introduce or return.
5. **Persist.** The topic holds until rule 2, 3, or 4 changes it. Clause joins, other linkers, and agenda numbering (numbering the points of a talk: *point 3*, or a sub-point under it) do not change it. A goodbye ends the conversation and clears it.
6. **Where.** A topic word opens a sentence in your own talk, or in a quote. It never follows a clause join and never sits inside a dependent or an aside.

Naming Azozon first, as the subject, sets no topic. Here's the same sentence without the `/x/` word and with it:

> `zazozon vowurol.`
>
> z-Azozon | v-walk
>
> "Azozon walks."

> `xazozon zazozon vowurol.`
>
> x-Azozon | z-Azozon | v-walk
>
> "Now, about Azozon: Azozon walks."

A conversation that opens with the first sentence still has no topic after it. After the second, Azozon is the topic until another introduce, a return, or a clear changes that.

The next run introduces Azozon, clears the topic with `xavedam`, and returns with `xazozor`:

> `xazozon zazozon vowurol. xavedam zodozel veruvol. xazozor zazozon vehohel.`
>
> x-Azozon | z-Azozon | v-walk . x-by-the-way | z-dog | v-run . x-←Azozon | z-Azozon | v-sit
>
> "Now, about Azozon: Azozon walks. By the way, a dog runs. Back to Azozon: Azozon sits."

The middle sentence has no topic. Every return is explicit: only one topic is held at a time, so ending a side topic or a new frame doesn't bring the old one back. You name it again with `xazozor`.

Because a topic word's noun keeps its own ending, the topic need not be a person or a name: `xodozel` is *now, about a dog*, and on `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} the topic is one thing a name applies to (`xazozoln` *now, about an Azozon*, [one of a name](/proper-names#name-instance--ln)). Any [compound](/compounds) works the same way: a hyphenated name (`xazozoxalazun`), a noun pair (`xuwedaxubudal` *now, about peanut butter*), or a [role compound](/roles#role-compounds) (`xwuzeduyol` *now, about people who teach*; `xwuzeduyor` returns to it).

A topic word takes the same adjectives as any noun (`xodozel gadamul` *now, about a tired dog*). It takes a hook with its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun too (`xodozel om blazozon` *now, about Azozon's dog*). A hook that starts a clause, such as [`ul blarl` *since*](/hooks#since), can't come right after a topic word. It says when something happens, so put it after the main clause:

> `xodozel zodozer vezuvel ul blarl zalazun vowurol.`
>
> x-dog | z-←dog | v-sleep | [from | bl-that-clause] | z-Alazun | v-walk
>
> "Now, about a dog: it has been sleeping since Alazun walked."

A return can go back to a word that is not a noun. After a verb, an adjective, a `/w/` word, or an adverb, the return makes that doing, quality, degree, or manner the topic, as a thing you can go on to talk about:

> `zazozon vowurol. zalazun veruvol. xowuror zazozon dodozel vayebel.`
>
> z-Azozon | v-walk . z-Alazun | v-run . x-←walk | z-Azozon | d-dog | v-see
>
> "Azozon walks. Alazun runs. Back to that walk: Azozon sees a dog."

After `xowuror` the topic is Azozon's walk, not Azozon.

A topic word may also stand alone as a whole sentence, to announce a topic before you say anything about it:

> `xazozon.`
>
> x-Azozon
>
> "Now, about Azozon."

A lone topic word announces and does not ask, so don't put a question word (`yel`, `yem`) before it. To ask *And Azozon?* after a sentence, name Azozon with the join `zam` in a question of its own, as in [`zalazun vowurol. yel zazozon zam.`](polar-inventory.md#yes-no-with-single-item-standalone), which leaves the topic where it was.

`/x/` takes the speaker, listener, interlocutors, or people in general like any noun: `xuwen` *now, about me*, `xawan` *now, about you*, `xayan` *now, about the two of us*, `xeyen` *now, about people in general*. The topic is fixed to that person (or the address set) at the moment it is set, so it is still the same person when the other speaker takes a turn.

A topic word marks the change of topic by itself, and no other word is needed for that. The speech act stays the same, because a topic word after a period keeps the speech act of the sentence before it ([what carries past a period](sentence-linkers.md#past-a-period)).

### The topic pronoun {#topic-pronoun}
<!-- Agent summary: topic pronoun = `ale` *star* + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} in `/z/` / `/d/` / `/b/`: `zalen` topic as subject, `dalen` as object, `balen` as extra noun; one word for *he* / *her* / *it*, only the role letter changes; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = designated, the topic as one unit; a thing topic works the same. Topic sees itself: `xazozon zalen dalen vayebel.` (`dwuzor` still works); the topic's: `xazozon zodozel om blalen vowurol.`, always `blalen` after `om`, whatever role the owned thing has. After `xawan`, both speakers say `zalen` for the same person. Dropped subject is never the topic: `xazozon dalazun vayebel.` leaves out who sees → write `zalen` when the topic is the doer (`xazozon zalen dalazun vayebel.`). Never a topic word or a resume: `xalen`, `xaler`, `zaler` are not sentences; same topic afresh → `xazozor`. No topic set → `zalen` is not a sentence; a quote keeps its own topic, so in a cite with no `/x/` word inside it is the quoted speaker's unshown topic, never yours (quote-contents.md#topic-quotes). One line: key = the topic, selector = the current one, window = the topic stretch, fallback = none. `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} keep the ordinary senses: `zalel` a star, `zalem` visibility. Another subject leaves the topic alone (`xazozon zalen vowurol. zalazun veruvol. zalen vehohel.`); `xavedam` clears it → `xazozor` before the next `zalen`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #topic-pronoun | rows 0ecfc2f9e29d | prose 74aa8dcce8fd | confirmed by agent 2026-12-29, prose changed
rows: 3 (src/grammar/topic.ts)
form ale
row resolve.topic.bound | binding | allowed
  slot: z|d|b root ale -n
  depends on: antecedent
  reads: link | key anaphor:topic
  also cites: topic.md#topic, topic.md#topic-return, topic.md#topic-question, topic.md#topic-dependents, topic.md#topic-groups, universals-domains.md#generic-neighbors
  accept: xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol.
  teach: xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol. ; xodozel zazozon dalen vayebel. zalen veruvol. zazozor vehohel. ; xodozel gadamul zalen vezuvel. ; xazozon zalen vowurol. zalazun veruvol. zalen vehohel. ; xazozon zalen dalen vayebel. ; xazozon zodozel om blalen vowurol. ; xazozon zalenx vowurol. ; zazozon dodozel vayebel. xodozer zalen veruvol. ; xalazun zazozon vezuyol darl zalen vowurol.
row topicUnbound | predicate | allowed | rejects topicUnbound
  bind: topic unbound
  also cites: topic.md#topic, topic.md#topic-return, sentence-linkers.md#sentence-linkers, topic.md#topic-dependents, topic.md#topic-question
  accept: xazozon zalen vowurol.
  teach: xazozon zalen vowurol. ; zazozon vowurol. zalazun veruvol. xazozor zalen vehohel.
  reject: hehugom blazozon zalazun vowurol. zalen veruvol. (topicUnbound)
row topicOfTopic | word | open | rejects topicOfTopic
  slot: z|d|b|x root ale -r ; x root ale -n
  note: The topic pronoun is the topic itself, so there is nothing to set or return to.
  advice: To set the same topic afresh, name it again with `xazozor`; for the topic in a role write `zalen`, `dalen` or `balen`.
  also cites: tag-pronouns.md#naming-with-a-tag
  accept: zalel vowurol.
  reject: xalen. (topicOfTopic)
-->

English refers back to the topic with *he*, *her*, *it*, and so on, changing the word with the role. Ageben has one topic pronoun: **`ale`** *star* with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, in `/z/`, `/d/`, or `/b/`. Only the role letter changes: `zalen` is the topic as subject, `dalen` as object, and `balen` as extra noun. Its `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is the designated ending: the topic, taken as one unit. With it you can keep talking about the topic in any role without repeating its name. (cue: same root as `alel` *star*: the topic is the star of the talk)

In this run Azozon is the topic. The first and third sentences have `zalen`, and the second has `balen`:

> `xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol.`
>
> x-Azozon | z-TOPIC | d-Alazun | v-see . z-←Alazun | v-tell | b-TOPIC . z-TOPIC | v-run
>
> "Now, about Azozon: Azozon sees Alazun. Alazun tells Azozon. Azozon runs."

A thing works as a topic the same way, here with `dalen`:

> `xodozel zazozon dalen vayebel. zalen veruvol. zazozor vehohel.`
>
> x-dog | z-Azozon | d-TOPIC | v-see . z-TOPIC | v-run . z-←Azozon | v-sit
>
> "Now, about a dog: Azozon sees it. It runs. Azozon sits."

Adjectives on the topic word describe that same thing, so here it's a tired dog that sleeps:

> `xodozel gadamul zalen vezuvel.`
>
> [x-dog | g-tired] | z-TOPIC | v-sleep
>
> "Now, about a tired dog: it sleeps."

With Azozon as the topic, *Azozon sees themself* is `xazozon zalen dalen vayebel.` (`dwuzor` still works), and *Azozon's dog walks* is `xazozon zodozel om blalen vowurol.` For *the topic's*, the word after `om` is always `blalen`, whatever role the owned thing has. A topic that is a person, such as the listener or the speaker, takes the same pronoun. After `xawan` *now, about you*, both speakers say `zalen` for the same person, because the topic was fixed to that person when it was set.

A sentence with a [dropped subject](/no-subject#no-subject) has no `/z/` word, and it says nothing about who acted. The missing subject is never read as the topic. Here's a sentence about Alazun being seen, without `zalen` and with it:

> `xazozon dalazun vayebel.`
>
> x-Azozon | d-Alazun | v-see
>
> "Now, about Azozon: Alazun is seen."

> `xazozon zalen dalazun vayebel.`
>
> x-Azozon | z-TOPIC | d-Alazun | v-see
>
> "Now, about Azozon: Azozon sees Alazun."

So write `zalen` whenever the topic is the doer.

The topic pronoun means the topic itself, so it is never a topic word or a resume: `xalen`, `xaler` and `zaler` are not sentences. To set the same topic afresh, name it again with `xazozor`. On `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} the star root keeps its ordinary senses: `zalel` *a star*, `zalem` *visibility*.

Because `zalen` means whatever the topic is, you need to know which words change the topic. Only an `/x/` word or a goodbye does. A sentence with another subject doesn't change the topic, so the `zalen` in the last sentence here is still Azozon:

> `xazozon zalen vowurol. zalazun veruvol. zalen vehohel.`
>
> x-Azozon | z-TOPIC | v-walk . z-Alazun | v-run . z-TOPIC | v-sit
>
> "Now, about Azozon: Azozon walks. Alazun runs. Azozon sits."

A topic pronoun with no topic set is not a sentence. Quoted words follow from that, and a later page covers them: a quote keeps its own topic, so in a cite with no `/x/` word inside the brackets, `zalen` is the quoted speaker's own topic, which the cite doesn't show, and never yours. In short, the topic pronoun looks for the topic, takes the current one, lasts until the topic changes or is cleared, and with no topic set isn't a sentence. `xavedam` clears the topic, so after a side topic you return explicitly before the next `zalen`:

> `xazozon zalen vowurol. xavedam zodozel veruvol. xazozor zalen vehohel.`
>
> x-Azozon | z-TOPIC | v-walk . x-by-the-way | z-dog | v-run . x-←Azozon | z-TOPIC | v-sit
>
> "Now, about Azozon: Azozon walks. By the way, a dog runs. Back to Azozon: Azozon sits."

### What a topic change leaves alone {#topic-resets}
<!-- Agent summary: introduce, return, clear each start a new topic stretch = the sentences from that change to the next one; the change sets only the topic. Carries on across it: role pointers (`zwuder` reaches across, only a goodbye ends it: `xazozon zalen dalazun vayebel. xodozel zwuder dalen vayebel.` = Alazun sees the dog), whole-stem `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, agenda numbering (`x#N`, outline depth; one item may hold several topics), speech move and line of talk (a topic word after a period keeps the prior speech act: `yel zodozel vowurol. xazozon zazozon veruvol.` = both asked). -->

Introduce, return, and clear each start a new **topic stretch**: the run of sentences from that change to the next one. A topic change sets only the topic. The table shows what carries on past it, so you know what a pointer word can still reach:

| State | Carries on? | Why |
|-------|-------------|-----|
| [Role pointers](/pronouns#role-pointers) | yes | `zwuzer` *the latest doer* and `zwuzar` *the other one* reach across a topic change; only a goodbye ends them. |
| Whole-stem `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | yes | It reaches back through the whole conversation. |
| Agenda numbering (`x#N`, outline depth) | yes | Agenda items sit above topics; one item may hold several. |
| Speech move, line of talk | yes | They track the move and the line of talk, not people. A topic word after a period (`xazozon …`) follows the period's rest and keeps the prior speech act. |

Here a question's act carries into the topic sentence, so both sentences ask:

> `yel zodozel vowurol. xazozon zazozon veruvol.`
>
> y-question | z-dog | v-walk . x-Azozon | z-Azozon | v-run
>
> "Does the dog walk? Now, about Azozon: does Azozon run?"

A role pointer such as `zwuder` names someone by the part they played in an earlier event, and a topic change doesn't stop it. Here `zwuder` still reaches Alazun, the one seen in the sentence before the change:

> `xazozon zalen dalazun vayebel. xodozel zwuder dalen vayebel.`
>
> x-Azozon | z-TOPIC | d-Alazun | v-see . x-dog | z-←episode-patient.same | d-TOPIC | v-see
>
> "Now, about Azozon: Azozon sees Alazun. Now, about a dog: Alazun sees it."

### Return versus introduce {#topic-return}
<!-- Agent summary: both set the topic; they differ as displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (already in play) vs a first mention (new). The listener should hear something new → `xazozon`; the listener should hear a way back → `xazozor`, which picks the same person. Kinds: `xodozel` = a dog new to the talk, `xodozer` = the dog from before; only the return reaches the earlier thing (`zazozon dodozel vayebel. xodozer zalen veruvol.` = that dog runs; `zazozon dodozel vayebel. xodozel zalen veruvol.` = a new dog runs). `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a linker stem = ordinary resume of the latest earlier linker of that stem (`xahor` after `xahom`), sets no topic; topic return only as its fallback with no such linker (sentence-linkers.md#sentence-linkers). A return makes no claim but sets the topic: leave it out → `zalen` is someone else, or has no topic (not a sentence). -->

A return and an introduce both set the topic. They differ as any displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} differs from a first mention: the return picks up something already in play, and the introduce brings in something new.

<!-- cheat-sheet: people-pointing -->
| Ageben | Topic | English |
|--------|-------|---------|
| `xazozon` | Azozon | *now, about Azozon* (a name picks out the same person either way) |
| `xazozor` | Azozon, the one mentioned before | *back to Azozon* |
| `xodozel` | *a* dog, new to the talk | *now, about a dog* |
| `xodozer` | *the* dog from before | *back to the dog* |

For names, the two pick the same person: choose by what the listener should hear, something new or a way back. For kinds, only the return reaches the earlier thing. Watch the ending of the topic word after Azozon sees a dog:

> `zazozon dodozel vayebel. xodozer zalen veruvol.`
>
> z-Azozon | d-dog | v-see . x-←dog | z-TOPIC | v-run
>
> "Azozon sees a dog. Back to the dog: it runs."

> `zazozon dodozel vayebel. xodozel zalen veruvol.`
>
> z-Azozon | d-dog | v-see . x-dog | z-TOPIC | v-run
>
> "Azozon sees a dog. Now, about a dog: it runs."

On a linker's stem, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is an ordinary resume of the latest earlier [sentence linker](sentence-linkers.md#sentence-linkers) with that stem (`xahor` after `xahom`) and sets no topic; the topic return is its fallback when there is no such linker.

A return makes no claim by itself, but it does set the topic, so leaving it out changes who `zalen` is, or leaves `zalen` with no topic, which is not a sentence. In the next run no topic is set before the return, so without `xazozor` the `zalen` would have none:

> `zazozon vowurol. zalazun veruvol. xazozor zalen vehohel.`
>
> z-Azozon | v-walk . z-Alazun | v-run . x-←Azozon | z-TOPIC | v-sit
>
> "Azozon walks. Alazun runs. Back to Azozon: Azozon sits."

### Groups as the topic {#topic-groups}
<!-- Agent summary: `-x`{data-form=form.pluralMark.plural} as in plurality.md#associative: on the topic word the group is the topic (`xazozonx`, `xodozelx`; `xazozorx` returns to the group); `zalen` then = the group (`xazozonx zalen vowurol.`). On the pronoun (`zalenx`) that one word is a group, the topic stays the same (`xazozon zalenx vowurol.` = Azozon and associates walk, topic still Azozon). -->

`-x`{data-form=form.pluralMark.plural} on the topic word makes the [group](/plurality#associative) the topic (`xazozonx`, `xodozelx`), and `xazozorx` returns to the group. `zalen` then means the group.

> `xodozelx zazozon dalen vayebel.`
>
> x-dog-x | z-Azozon | d-TOPIC | v-see
>
> "Now, about some dogs: Azozon sees them."

`-x`{data-form=form.pluralMark.plural} on the pronoun (`zalenx`) makes that one word a group, and the topic stays as it was. Watch which word carries the `-x`{data-form=form.pluralMark.plural}:

> `xazozonx zalen vowurol.`
>
> x-Azozon-x | z-TOPIC | v-walk
>
> "Now, about Azozon and associates: they walk."

> `xazozon zalenx vowurol.`
>
> x-Azozon | z-TOPIC-x | v-walk
>
> "Now, about Azozon: Azozon and associates walk."

After the first, the group is the topic, so a later `zalen` means all of them. After the second, the topic is still Azozon.

### Topic words and dependents {#topic-dependents}
<!-- Agent summary: a topic word cannot sit inside a dependent (the sentence after a stand-in `darl`, `derl`, `dorl`, `durl`, `barl`): a topic change is your own act on the conversation, dependent content is not asserted by you. Instead: content about X in one sentence → `hehugom` + `/b/` *as for* inside the dependent (scene for that clause only, no reset); change the topic, then report → the `/x/` word first (`xalazun zazozon vezuyol darl zalen vowurol.`); report someone's own topic change → quote their wording. A quote keeps its own topic, which does not carry into yours. An aside uses your stretch, never changes the topic; real side topic → end the sentence, `xavedam`. Reading the topic inside a dependent is fine: `zalen` there resolves to your current topic. Clause join ≠ dependent, but no topic word after one either → change the topic after a period. -->

A [dependent](/dependents#dependent-clauses) is the sentence after a stand-in (`darl`, `derl`, `dorl`, `durl`, `barl`), and it belongs to the outer sentence. A topic word can't sit inside one: a topic change is something you yourself do to the conversation, but the content of a dependent is not something you assert yourself. Change the topic before the outer sentence, or set the scene for one clause with *as for*:

| Want | Use |
|------|-----|
| Content about X, in one sentence | `hehugom` + `/b/` *as for* inside the dependent: sets the scene for that clause only, no reset |
| Change the topic, then report | the `/x/` word first: `xalazun zazozon vezuyol darl zalen vowurol.` *Now, about Alazun: Azozon says that Alazun walks.* |
| Report someone's own topic change | quote their wording |

In the next run *as for* sets the scene for the clause Azozon reports. Nothing is reset, so the `zalen` in the last sentence is still Azozon:

> `xazozon zalen vezuyol darl hehugom blalazun zodozel veruvol. zalen vehohel.`
>
> x-Azozon | z-TOPIC | v-tell | d-that-clause | [h-about | bl-Alazun] | z-dog | v-run . z-TOPIC | v-sit
>
> "Now, about Azozon: Azozon says that, as for Alazun, a dog runs. Azozon sits."

A quote is someone else's talk, so it keeps its own topic, which does not carry over into yours. An aside uses your stretch and never changes the topic. For a real side topic, end the sentence and use `xavedam`.

You can still refer to the topic from inside a dependent: `zalen` inside the content is your current topic. In the table's second row, the `zalen` after `darl` is your topic, Alazun, not a topic of Azozon's.

A clause join is not a dependent, but it keeps the clauses in one written sentence, so a topic word cannot follow one either: change the topic after a period.

### Asking about the topic {#topic-question}
<!-- Agent summary: ask *about what?* = `hehugom` + fill-ask blank `blar`: `zazozon vezuyol. yel hehugom blar.`; with a say act `hehugom` reads *about*, not *as for*. Natural answer = a lone `/x/` introduce or return (`xodozel`, `xazozor`), which sets the topic for both speakers. English *topic* jobs: the discourse topic → `/x/` (only `/x/` sets the topic); setting the scene for one sentence → `hehugom` *as for*; contrasting one phrase → `&`; ranking among others → `zal` / `zom` / `zol`. -->

To ask what the talk is about, ask *about what?*: `hehugom`, then the fill-ask blank `blar`. With an act of saying, `hehugom` tells what the saying is about, so here it reads *about* rather than *as for*. The natural answer is a lone `/x/` introduce or return, which sets the topic for both speakers.

> `zazozon vezuyol. yel hehugom blar.`
>
> z-Azozon | v-tell . y-question | [h-about | bl-wh]
>
> "Azozon talks." "About what?"

An answer of `xodozel` *now, about a dog* introduces a topic, and `xazozor` *back to Azozon* returns to one.

**Compare with:** English *topic* covers several jobs, and each has its own form in Ageben. Only `/x/` sets the topic:

| Job | Ageben |
|-----|--------|
| The discourse topic | `/x/` |
| Setting the scene for one sentence | `hehugom` *as for* |
| Contrasting one phrase | `&` ([tone marks](tone-marks.md#emphasis-and-clefts)) |
| Ranking among others | `zal` / `zom` / `zol` |

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a book club

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *as for* | `hehugom` | #️⃣ from *hash*: a heading mark |
| *by the way* | `xavedam` | 🍟 from *fries*: a side dish, not the main course |
| *topic* | `alen` | ⭐ from *star*: the star of the talk |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *I* | `uwen` |
| *you* | `awan` |
| *write* | `varuyol` |
| *see* | `vayebel` |
| *tell* | `vezuyol` |
| *book* | `anal` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Now, about Azozon: Azozon writes. Alazun sees Azozon.*

::: details Show answer
`xazozon zalen varuyol. zalazun dalen vayebel.`

x-Azozon | z-TOPIC | v-write . z-Alazun | d-TOPIC | v-see
:::

**2.** *Alazun writes about the book.*

::: details Show answer
`hehugom blanal zalazun varuyol.`

[h-about | bl-book] | z-Alazun | v-write
:::

**3.** *Now, about some books: Azozon sees them.*

::: details Show answer
`xanalx zazozon dalen vayebel.`

x-book-x | z-Azozon | d-TOPIC | v-see
:::

**4.** *Now, about me: I write.*

::: details Show answer
`xuwen zalen varuyol.`

x-speaker | z-TOPIC | v-write
:::

**5.** *Now, about Alazun: Azozon says that Alazun writes.*

::: details Show answer
`xalazun zazozon vezuyol darl zalen varuyol.`

x-Alazun | z-Azozon | v-tell | d-that-clause | z-TOPIC | v-write
:::

**6.** *Azozon writes. Alazun tells. Back to Azozon: Azozon writes.*

::: details Show answer
`zazozon varuyol. zalazun vezuyol. xazozor zalen varuyol.`

z-Azozon | v-write . z-Alazun | v-tell . x-←Azozon | z-TOPIC | v-write
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `xalazun zalen varuyol. xavedam zazozon danal vayebel. xalazur zalen vezuyol.`

::: details Show answer
x-Alazun | z-TOPIC | v-write . x-by-the-way | z-Azozon | d-book | v-see . x-←Alazun | z-TOPIC | v-tell

*Now, about Alazun: Alazun writes. By the way, Azozon sees a book. Back to Alazun: Alazun tells.*
:::

**2.** `zazozon vezuyol. yel hehugom blar.`

::: details Show answer
z-Azozon | v-tell . y-question | [h-about | bl-wh]

*Azozon talks. About what?* / *What are we talking about?*
:::

**3.** `xawan zalen varuyol.`

::: details Show answer
x-listener | z-TOPIC | v-write

*Now, about you: you write.*
:::

**4.** `xazozon zalen danal vayebel.`

::: details Show answer
x-Azozon | z-TOPIC | d-book | v-see

*Now, about Azozon: Azozon sees a book.*
:::

**5.** `xanal zazozon dalen vayebel.`

::: details Show answer
x-book | z-Azozon | d-TOPIC | v-see

*Now, about a book: Azozon sees it.*
:::

**6.** `xazozonx zalen varuyol.`

::: details Show answer
x-Azozon-x | z-TOPIC | v-write

*Now, about Azozon and associates: they write.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Back to the book.* (the book already named) `xanar.` or `xanal.`

::: details Show answer
`xanar.`

x-←book

A return uses **-r**; **`xanal`** would introduce a book, a new one.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Now, about Azozon: Azozon sees Alazun.* <!-- lint: error -->`xazozon dalazun vayebel.`

::: details Show answer
`xazozon zalen dalazun vayebel.`

x-Azozon | z-TOPIC | d-Alazun | v-see

A dropped subject is never the topic: write **`zalen`** when the topic is the one who sees.
:::

## See also

- Pointing back: [Pronouns](/pronouns)
- Sentence linkers: [Sentence linkers](sentence-linkers.md#sentence-linkers)
