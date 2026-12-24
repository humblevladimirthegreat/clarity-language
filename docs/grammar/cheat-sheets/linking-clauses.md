---
pageClass: cheat-sheet
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table is a paradigm block whose rows hold code-span forms, italic English and section links, for the English helper (src/english-helper/load.ts)
Inbound links: npm run page-refs -- cheat-sheets/linking-clauses.md
-->

<PrintButton />

# Linking clauses cheat sheet {#linking-clauses-cheat-sheet}

This sheet summarizes [dependents](/dependents) and [relations](/relations). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## A sentence that fills a role {#dependents}

Ageben has no *who / that / which*. For a noun, write [two sentences](/pronouns#resume-r). For a whole clause in a role, end the main sentence on a **stand-in** and write the clause right after it. Don't open that clause with `/y/`. With no `/z/` word, it [says nothing about who does it](/no-subject#no-subject).

### Stand-ins {#stand-ins}

The vowel is the kind of content, the same four vowels as the act words. `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} is the whole content, `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} leaves it open.

<!-- cheat-sheet: linking-clauses -->
| Stand-in | Content | `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} pinned | `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} open | Stage |
|----------|---------|----------------|--------------|-------|
| [`a`{data-form=parser.STAND_IN_CONSTRUCTIONS.that}](/stand-in-vowels#stand-in) | a statement | `darl` *that …* | `darm` *that …* (gist) | B |
| [`o`{data-form=parser.STAND_IN_CONSTRUCTIONS.to}](/stand-in-vowels#stand-in) | an instruction | `dorl` *to …* | `dorm` *to …* (open) | I |
| [`e`{data-form=parser.STAND_IN_CONSTRUCTIONS.whether}](/stand-in-vowels#stand-in) | a question | `derl` *whether …* | `derm` *whether …* (open) | B |
| [`u`{data-form=parser.STAND_IN_CONSTRUCTIONS.lest}](/stand-in-vowels#stand-in) | something to avoid | `durl` *that not / lest …* | `durm` *lest …* (open) | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [That-clause](/dependents#dependent-clauses) | `zazozon vezuyol balazun darl zodozel veruvol.` | *Azozon tells Alazun that the dog runs.* | B |
| [Whether](/dependents#dependent-clauses) | `zazozon vayebel derl zalazun vowurol.` | *Azozon sees whether Alazun walks.* | B |
| [Told to](/stand-in-vowels#stand-in) | `zazozon vezuyol balazun dorl vehohel.` | *Azozon tells Alazun to sit.* | I |
| [Told not to](/stand-in-vowels#stand-in) | `zazozon vezuyol balazun durl vehohel.` | *Azozon tells Alazun not to sit.* | I |
| [Own subject, no one told](/stand-in-vowels#stand-in) | `zazozon valom dorl zazozon vehohel.` | *Azozon wishes to sit.* | I |
| [Join inside the clause](/stand-in-vowels#stand-in): `xel` | `zazozon vayebel derl zalazun vowurol xel zahelan veruvol.` | *Azozon sees whether Alazun walks or Ahelan runs.* | I |

The vowels match the act words: `yal` statement, `yol` command, `yel` question, `yul` avoid.

After `dorl` / `dorm` or `durl` / `durm` filling `/d/`, when the outer sentence has one plain `/b/` (the person told), the one told is the doer of a clause with no `/z/`. Everywhere else, a clause with no `/z/` says nothing about who does it, so write the `/z/` to say who. The clause runs to the end of the written sentence.

<PageBreak />

### Pointing back {#back}

`-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} points back at content already said, so nothing follows it. The vowel picks the kind, and the word stands for the most recent content of that kind.

<!-- cheat-sheet: linking-clauses -->
| Stand-in | Points back to | English | Stage |
|----------|----------------|---------|-------|
| [`darth`](/stand-in-vowels#stand-in-back) | the last statement | *so* / *that* | I |
| [`derth`](/stand-in-vowels#stand-in-back) | the last question | *that question* | I |
| [`dorth`](/stand-in-vowels#stand-in-back) | the last instruction | *that (instruction)* | I |
| [`durth`](/stand-in-vowels#stand-in-back) | the last *not* / *lest* content | *not* (*I hope not*) | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Say so](/stand-in-vowels#stand-in-back) | `zalazun vehohel. zazozon vezuyol darth.` | *Alazun sits. Azozon says so.* | I |

Other role letters work the same: `blarth` after a hinge, `zarth` as the subject. No stand-in on `/ɡ/`, `/h/`, `/w/`, or `/th/`.

### Verbs and subjects that take a sentence {#stand-in-roles}

A stand-in with `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed} is a fixed word for the kind of content its vowel names. On `/v/` the next sentence is the content.

<!-- cheat-sheet: linking-clauses -->
| Ageben | Takes | English | Stage |
|--------|-------|---------|-------|
| [`varn`](/stand-in-roles#speech-act-verbs) | a statement | *state…* | A |
| [`vern`](/stand-in-roles#speech-act-verbs) | a question | *question…* | A |
| [`vorn`](/stand-in-roles#speech-act-verbs) | an instruction | *command…* | A |
| [`vurn`](/stand-in-roles#speech-act-verbs) | something to avoid | *prohibit…* | A |
| [`vaorn`](/stand-in-roles#speech-act-verbs) | accepts a statement | *confirm that…* | A |
| [`vuorn`](/stand-in-roles#speech-act-verbs) | rejects a statement | *deny that…* | A |
| [`vaern`](/stand-in-roles#speech-act-verbs) | accepts a proposed action | *agree to…* | A |
| [`vuern`](/stand-in-roles#speech-act-verbs) | rejects a proposed action | *decline to…* | A |
| [`vuarn`](/stand-in-roles#speech-act-verbs) | rejects the premise | *dispute the premise that…* | A |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Confirm](/stand-in-roles#speech-act-verbs) | `zazozon vaorn zalazun vehohel.` | *Azozon confirms that Alazun sits.* | A |
| [Decline](/stand-in-roles#speech-act-verbs) | `zazozon vuern zazozon vehohel.` | *Azozon declines to sit.* | A |
| [It is … that](/stand-in-roles#sentence-as-subject) | `gamahum zarl zazozon vowurol.` | *It is hard for Azozon to walk.* | A |
| [Nested](/nested-dependents#nested-dependents) | `zazozon guzemel thahum blarl zalazun vowurol thahum blarl zahelan vezuvel.` | *Azozon is sleepy because Alazun walks because Ahelan sleeps.* (Ahelan's sleep is why Alazun walks) | A |

<PageBreak />

### Times with a noun {#time-nouns}

Put an event or period in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after the time hinge. *Until*: lasts up to the endpoint; *by*: done at the endpoint or sooner. On a noun, swap `/h/` for `/ɡ/`.

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [During](/dependents#time-hinges) | `zazozon vowurol herom blozulul.` | *Azozon walks during the thunderstorm.* | B |
| [After](/dependents#time-hinges) | `zazozon vehohel halam blozulul.` | *Azozon sits after the thunderstorm.* | B |
| [By](/dependents#by-deadline) | `zazozon vowurol huvahum blozulul.` | *Azozon walks by the time of the thunderstorm.* (done no later than that) | B |
| [A noun in time](/more-hinges#time-hinge-on-noun) | `zalazun dowurol galam blozulul vayebel.` | *Alazun sees the walk after the thunderstorm.* (*after the thunderstorm* says which walk) | I |

On a noun: `gerom` *during*, `gabam` *before*, `galam` *after*, `garum` *until*, `guvahum` *by*. *Since* is [*from* on a time](/hooks#since).

<PageBreak />

## Because, if, although {#hinges}

A **hinge** names the link and takes the stand-in `blarl` as its `/b/`. Keep the pair last, then the dependent sentence. Hinges use the abstract `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. *Because* and *if* are stance, so `/th/`; the rest describe the event, so `/h/`. A noun in `/b/` in place of `blarl` works too (*despite Alazun*); on a noun, swap the letter to `/ɡ/`.

<!-- cheat-sheet: linking-clauses -->
| Ageben | English | Stage |
|--------|---------|-------|
| [`thahum blarl`](/dependents#hinges) | *because* | B |
| [`thohem blarl`](/causation#if) | *if* | B |
| [`thebem blarl`](/causation#only-if) | *only if* | B |
| [`thewum blarl`](/causation#only-if) | *if and only if* | B |
| [`thovam blarl`](/dependents#hinges) | *so that* / *in order to* | B |
| [`thezem blarl`](/dependents#hinges) | *although* / *even though* | B |
| [`hezem blarl`](/dependents#hinges) | *whereas* | B |
| [`herom blarl`](/dependents#hinges) | *while* | B |
| [`harum blarl`](/dependents#hinges) | *until* | B |
| [`huvahum blarl`](/dependents#hinges) | *by the time* | B |
| [`habam blarl`](/dependents#hinges) | *before* | B |
| [`halam blarl`](/dependents#hinges) | *after* | B |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Because](/dependents#hinges) | `zazozon vozuyel thahum blarl zalazun vowurol.` | *Azozon sings because Alazun walks.* | B |
| [If, on a command](/causation#if) | `yol vowurol thohem blarl zalazun vehohel.` | *If Alazun sits, walk.* | B |
| [Despite, with a noun](/dependents#hinges) | `zazozon vowurol thezem blalazun.` | *Azozon walks despite Alazun.* | B |
| [So that](/dependents#so-that) | `zuwen vowurol thovam blarl zalazun vehohel.` | *I walk so that Alazun sits.* | B |
| [In order to](/dependents#so-that): name the doer again | `zuwen vowurol thovam blarl zuwen vehohel.` | *I walk in order to sit.* | B |
| [So as not to](/stand-in-vowels#stand-in): `blurl` for `blarl` | `zuwen vowurol thovam blurl zuwen vehohel.` | *I walk so as not to sit.* | I |
| [Unless](/stand-in-vowels#stand-in): `blurl` for `blarl` | `zazozon vowurol thohem blurl zalazun vezuvel.` | *Azozon walks unless Alazun sleeps.* | I |
| [So … that](/more-hinges#result-hinge): the result happened | `zazozon welazem gadamul hahom blarl zazozor vezuvel.` | *Azozon is so tired that they sleep.* | I |
| [As soon as](/dependents#time-hinges) | `zazozon vowurol wadurom halam blarl zalazun vehohel.` | *Azozon walks as soon as Alazun sits.* | B |

<PageBreak />

## Keep the same speech move going {#continue}

A **linker** is an `/x/` word that opens the next sentence under the same speech act, with no act word of its own. Linkers use the abstract `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Any other `/x/` word sets the [topic](/topic#topic). A linker and a topic word don't share a sentence.

<!-- cheat-sheet: linking-clauses -->
| English | Ageben | Stage |
|---------|--------|-------|
| [*therefore*](/speech-moves#continue-x) | `xahom` | B |
| [*however*](/sentence-linkers#sentence-linkers) | `xezem` | I |
| [*meanwhile*](/sentence-linkers#sentence-linkers) | `xugorom` | I |
| [*next*](/sentence-linkers#sentence-linkers): clears the topic | `xevewom` | I |
| [*but*](/sentence-linkers#sentence-linkers): a harder push-back than *however* | `xugohum` | I |
| [*by the way*](/sentence-linkers#sentence-linkers): clears the topic | `xavedam` | I |

Three take `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for a firm link.

<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`xahol`](/sentence-linkers#sentence-linkers) | the next claim follows necessarily | *it follows that* | I |
| [`xezel`](/sentence-linkers#sentence-linkers) | the contrast stands | *nevertheless* / *even so* | I |
| [`xugohul`](/sentence-linkers#sentence-linkers) | the last claim is blocked and replaced | *on the contrary* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Therefore](/speech-moves#continue-x) | `zodozel vowurol. xahom zogozel veruvol.` | *A dog walks. Therefore a cat runs.* | B |
| [On the contrary](/sentence-linkers#sentence-linkers) | `zalazun vezuvel vul. xugohul zalazun veruvol.` | *Alazun isn't sleeping. On the contrary, Alazun is running.* | I |
| [Topic, then linker](/sentence-linkers#sentence-linkers) | `xazozon. xezem zalazun veruvol.` | *Now, about Azozon. However, Alazun runs.* | I |
| [A command that needs the one before](/sentence-linkers#sentence-linkers) | `yol vehohel. xan vowurol.` | *Sit. And then walk.* (if you can't sit, you don't walk) | I |
| [Linker in a new turn](/sentence-linkers#sentence-linkers) | `zazozon vehohel. yem xevewom zawan vowurol.` | *Azozon sits. So, do you want to walk?* | I |

Linkers come only at the start of a sentence. They never follow a [clause join](/joins#clause-joins) and never open the sentence after a stand-in. For writing and speech rhythm across all of these, see [what carries past a period](/sentence-linkers#past-a-period).

## Hosted relations {#relations}

The relation word takes the other noun as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it. Use `/h/` on an event and `/ɡ/` on a noun, and an optional `/w/` degree word right before the relation word. With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a joined subject, the other members are the target (*alike*).

### Like, for, on behalf of {#like-for}

<!-- cheat-sheet: linking-clauses -->
| Event / noun | Use | English | Stage |
|--------------|-----|---------|-------|
| [`hewem` / `gewem`](/relations#likeness) | resemblance to a model | *like* | B |
| [`hewel` / `gewel`](/relations#like-nothing-else) | the model and nothing else | *like … and nothing else* | I |
| [`heham` / `geham`](/relations#exchange) | the other side of a swap | *in exchange for* | B |
| [`hanem` / `ganem`](/relations#proxy) | acting for someone, with their authority | *on behalf of* | B |

<PageBreak />

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Like, on an event](/relations#likeness) | `zazozon hewem bladozal vowurol.` | *Azozon walks like a duck.* | B |
| [Like, on a noun](/relations#likeness) | `zohahal gewem blazozon` | *a house like Azozon's* | B |
| [Like an event](/relations#likeness): `blarl` | `zazozon vowurol hewem blarl zadozal vazuvol.` | *Azozon walks the way a duck swims.* | B |
| [Alike](/relations#likeness) | `zazozon zalazun zal gewem.` | *Azozon and Alazun are alike.* | B |
| [Exactly like](/relations#exactly-like) | `zazozon wuhuram hewem bladozal vowurol.` | *Azozon walks exactly like a duck.* | I |
| [In exchange](/relations#exchange) | `zazozon danal heham blohowel veham.` | *Azozon trades a book for a hammer.* | B |
| [On behalf of](/relations#proxy) | `zazozon hanem blalazun vezuyol.` | *Azozon speaks on behalf of Alazun.* | B |

### Where, around, between {#locative}

Plain *in*, *on*, *at*, *from*, *toward* are [hooks](/extra-noun-hooks#extra-noun-intermediate); write the source before the goal. *Between*, *across*, *around*, *past*, *along*, *opposite*, and *beyond* need a root.

<!-- cheat-sheet: linking-clauses -->
| Event / noun | Use | English | Stage |
|--------------|-----|---------|-------|
| [`hedam` / `gedam`](/locative-relations#locative-relations) | between two landmarks (one joined `/b/`) | *between* | I |
| [`hohom` / `gohom`](/locative-relations#locative-relations) | from one edge to the far edge | *across* | I |
| [`hevam` / `gevam`](/locative-relations#locative-relations) | on all sides of one landmark | *around* | I |
| [`hegalom` / `gegalom`](/locative-relations#path-and-far-side) | comes near the landmark and goes on | *past* | I |
| [`herahom` / `gerahom`](/locative-relations#path-and-far-side) | following the long side of the landmark | *along* | I |
| [`havunam` / `gavunam`](/locative-relations#path-and-far-side) | facing the landmark with a gap between | *opposite* | I |
| [`huzurum` / `guzurum`](/locative-relations#path-and-far-side) | on the far side from the speaker | *beyond* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Between](/locative-relations#locative-relations) | `zalazun vehohel hedam bledavol blezahol bal.` | *Alazun sits between a train and a station.* | I |
| [Across](/locative-relations#locative-relations) | `zazozon vowurol hohom blezahol.` | *Azozon walks across the station.* | I |
| [Around](/locative-relations#locative-relations) | `zogozelx vehohel hevam bledavol.` | *Cats sit around a train.* | I |
| [Past](/locative-relations#path-and-far-side) | `zazozon vowurol hegalom blohahal.` | *Azozon walks past a house.* | I |
| [Along](/locative-relations#path-and-far-side) | `zalazun veruvol herahom bledavol.` | *Alazun runs along a train.* | I |
| [Opposite](/locative-relations#path-and-far-side) | `zahelan vehohel havunam blazozon.` | *Ahelan sits opposite Azozon.* | I |
| [Across from](/locative-relations#path-and-far-side) | `zahelan vehohel havunam blazozon hohom blezahol.` | *Ahelan sits across the station from Azozon.* | I |
| [Beyond](/locative-relations#path-and-far-side) | `zalazun vehohel huzurum blezahol.` | *Alazun sits beyond the station.* | I |
| [Up the hill](/viewpoint#viewpoint-vs-landmark) | `zazozon vowurol herahom blamahul habuhol.` | *Azozon walks up the mountain.* | I |
| [From, toward](/locative-relations#locative-relations) | `zazozon ul blezahol vowurol oel bledavol.` | *Azozon walks from a station toward a train.* | I |
| [Out of, in](/locative-relations#locative-relations) | `zalazun ual blohahal veruvol al bledavol.` | *Alazun runs out of a house into a train.* | I |

<PageBreak />

### Of {#of}

English *of* names how one noun relates to another. The `/b/` is what comes after *of*.

<!-- cheat-sheet: linking-clauses -->
| Event / noun | Use | English | Stage |
|--------------|-----|---------|-------|
| [`hobom` / `gobom`](/of-relations#of-relations) | a piece that makes up the whole | *part of* | I |
| [`hadam` / `gadam`](/of-relations#of-relations) | filling of a vessel | *contents of* | I |
| [`hulom` / `gulom`](/of-relations#of-relations) | the material | *made of* | I |
| [`huvam` / `guvam`](/of-relations#of-relations) | what an image or model shows | *of* (depiction) | I |
| [`hehugom` / `gehugom`](/of-relations#of-relations) | what a work or act is about | *about* | I |
| [`haham` / `gaham`](/of-relations#of-relations) | origin | *from* (origin) | I |
| [`gozowum`](/of-relations#of-relations) | a portion cut from a whole | *a piece of* / *a slice of* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Part of](/of-relations#of-relations) | `zazozon dahebal gobom blalazun vayebel.` | *Azozon sees one of Alazun's hands.* | I |
| [Contents of](/of-relations#of-relations) | `zazozon dedodal gadam bledudal vayebel.` | *Azozon sees a teapot full of tea.* | I |
| [Made of](/of-relations#of-relations) | `zazozon dohahal gulom blulol vayebel.` | *Azozon sees a house made of wood.* | I |
| [From](/of-relations#of-relations) | `zalazun gaham blazahol vowurol.` | *Alazun, who is from the city, walks.* | I |
| [A piece of](/of-relations#of-relations): substance first | `zazozon dobodel gozowum vayebel.` | *Azozon sees a piece of bread.* | I |

### Social ties {#social}

Put the tie root on `/ɡ/` with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, then the other person in `/b/`.

<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`gamayam` + `/b/`](/social-ties#social-relations) | companion of `/b/` | *friend of* | B |
| [`gegobom` + `/b/`](/social-ties#social-relations) | the one `/b/` answers to | *boss of* | B |
| [`gohuyam` + `/b/`](/social-ties#social-relations) | partner of `/b/` | *partner of* | B |
| [`gabolem` + `/b/`](/social-ties#social-relations) | the one `/b/` looks after | *in the care of* | B |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Friend of](/social-ties#social-relations) | `zalazun gamayam blazozon.` | *Alazun is Azozon's friend.* | B |
| [Friends](/social-ties#social-relations) | `zazozon zalazun zal gamayam.` | *Azozon and Alazun are friends.* | B |
| [In the care of](/social-ties#social-relations) | `zalazun gabolem blazozon.` | *Alazun is in Azozon's care.* | B |

<PageBreak />

### As of {#as-of}

Whose-now, the "now" a clause is measured from, is the moment of speaking unless you move it. `henam` claims the moment as real; `hunom` names it as a placeholder that you are not claiming. `/h/` covers the clause, `/ɡ/` one noun, `/w/` the adjective right after, `/th/` the stances. A clause takes one pair (the *as-of* word and the moment in the `/b/` after it); to keep the same whose-now, repeat the word with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and no `/b/`.

<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`henam` / `genam` / `wenam`](/as-of#as-of) | a real now | *as of* (dated ledger) | A |
| [`hunom` / `gunom` / `wunom`](/as-of#as-of) | a placeholder now | *as of* (placeholder now) | A |
| [`henar` / `genar` / `wenar`, `hunor` / `gunor` / `wunor`](/as-of#as-of) | resume that whose-now | *same books* | A |

<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`thenam`](/as-of#stance-as-of) | stances as of a real now | *I thought / I felt (then)* | A |
| [`thunom`](/as-of#stance-as-of) | stances as of a now you are not claiming | *I would think / I'd feel* | A |
| [`thenar` / `thunor`](/as-of#stance-as-of) | resume that stance-now | *still as I saw it then* | A |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [As of a date](/as-of#as-of) | `zalazun haram henam bl_#22,7 vudurul.` | *As of 22 July, Alazun had left and was still gone.* | A |
| [Resume the same now](/as-of#as-of) | `zalazun haram henam bl_#22,7 vudurul. xazozon haram henar vowurol.` | *…As of that same day, Azozon's walk still counted too.* | A |
| [Stance then](/as-of#stance-as-of) | `zalazun thenam bl_#22,7 thomam vudurul.` | *On 22 July, I thought Alazun might leave.* | A |
| [Back then](/as-of#stance-as-of) | `zalazun thenam blrul thomam vudurul.` | *Back then, I thought Alazun might leave.* | A |

<PageBreak />

## Same root as {#roots}

Each hinge, linker, and relation word is the abstract sense of an ordinary root. Use the picture to remember it.

| Forms | Same root as | Stage |
|-------|--------------|-------|
| [`thahum`](/dependents#hinges) *because*, [`thohem`](/causation#if) *if*, [`thebem`](/causation#only-if) *only if*, [`thewum`](/causation#only-if) *if and only if* | `ahul` 🧱, `ohel` 🚪, `ebel` 🧻, `ewul` 🔐 | B |
| [`thezem`](/dependents#hinges) *although*, [`hezem`](/dependents#hinges) *whereas* | `ezel` 🦓 | B |
| [`herom`](/dependents#hinges) *while*, [`harum`](/dependents#hinges) *until*, [`huvahum`](/dependents#hinges) *by the time* | `erol` ♊, `arul` ⏲️, `uvahul` 🏁 | B |
| [`habam`](/dependents#hinges) *before*, [`halam`](/dependents#hinges) *after*, [`thovam`](/dependents#hinges) *so that* | `abal` 🎒, `alal` ⌛, `oval` 🥅 | B |
| [`xahom`](/sentence-linkers#sentence-linkers), [`xezem`](/sentence-linkers#sentence-linkers), [`xugorom`](/sentence-linkers#sentence-linkers) | `ahom` ➡️, `ezem` 🦓, `ugorom` 🕰️ | I |
| [`xevewom`](/sentence-linkers#sentence-linkers), [`xugohum`](/sentence-linkers#sentence-linkers), [`xavedam`](/sentence-linkers#sentence-linkers) | `evewom` 🎞️, `ugohum` 🚧, `avedam` 🍟 | I |
| [`hewem`](/relations#likeness) *like*, [`heham`](/relations#exchange) *in exchange for*, [`hanem`](/relations#proxy) *on behalf of* | `ewel` 🪞, `ehal` 💱, `anel` 🪪 | B |
| [`hedam`](/locative-relations#locative-relations) *between*, [`hohom`](/locative-relations#locative-relations) *across*, [`hevam`](/locative-relations#locative-relations) *around* | `edal` 🥪, `ohol` 🌉, `eval` 🎠 | I |
| [`hegalom`](/locative-relations#path-and-far-side) *past*, [`herahom`](/locative-relations#path-and-far-side) *along* | `egalol` ☄️, `erahol` 🛤️ | I |
| [`havunam`](/locative-relations#path-and-far-side) *opposite*, [`huzurum`](/locative-relations#path-and-far-side) *beyond* | `avunal` 🏐, `uzurul` 🌇 | I |
| [`hobom`](/of-relations#of-relations) *part of*, [`hadam`](/of-relations#of-relations) *contents of*, [`hulom`](/of-relations#of-relations) *made of* | `obol` 🦴, `adal` 🫙, `ulol` 🪵 | I |
| [`haham`](/of-relations#of-relations) *from*, [`gozowum`](/of-relations#of-relations) *a piece of*, [`huvam`](/of-relations#of-relations) *of* (depiction) | `ahal` 🗾, `ozowul` 🪚, `uval` 🎎 | I |
| [`hehugom`](/of-relations#of-relations) *about* | `ehugol` #️⃣ | I |
| [`gamayam`](/social-ties#social-relations) *friend*, [`gegobom`](/social-ties#social-relations) *boss*, [`gohuyam`](/social-ties#social-relations) *partner*, [`gabolem`](/social-ties#social-relations) *care* | `amayal` *Mrs Claus*, `egobol` *crown*, `ohuyal` *holding hands*, `abolel` *house plant* | B |
| [`henam`](/as-of#as-of) *as of* (ledger), [`hunom`](/as-of#as-of) *as of* (placeholder) | `enal` 📒, `unol` 🔖 | A |

## Don't mix up {#dont-mix-up}

| This | vs | That |
|------|----|------|
| `darl` *that …* ([a statement as content](/dependents#dependent-clauses)) | | `derl` *whether …* ([a question as content](/dependents#dependent-clauses)) |
| `dorl` *to …* ([an instruction](/stand-in-vowels#stand-in)) | | `durl` *not to …* ([something to avoid](/stand-in-vowels#stand-in)) |
| `darl` *that …* ([points forward](/dependents#dependent-clauses)) | | `darth` *so* ([points back](/stand-in-vowels#stand-in-back)) |
| `thovam blarl` *so that* ([your aim, not claimed](/dependents#so-that)) | | `hahom blarl` *so … that* ([the result happened](/more-hinges#result-hinge)) |
| `thohem blarl` *if* ([a condition](/causation#if)) | | `derl` *whether* ([an open question](/dependents#dependent-clauses)) |
| `xahom` *therefore* ([starts a sentence](/speech-moves#continue-x)) | | `thezem blarl` *although* ([attaches a clause](/dependents#hinges)) |
| `hewem` *like* ([resembles, and is real](/relations#likeness)) | | `hewel` *like, and nothing else* ([the only model](/relations#like-nothing-else)) |
| `gadam` *contents of* ([what a vessel holds](/of-relations#of-relations)) | | `al` *in* ([a place hook](/extra-noun-hooks#extra-noun-intermediate)) |
| `hanem` *on behalf of* ([an agent](/relations#proxy)) | | `heham` *in exchange for* ([the other half of a swap](/relations#exchange)) |
| `henam` *as of* ([a dated now](/as-of#as-of)) | | `halam` *after* ([a time for the event](/dependents#time-hinges)) |
