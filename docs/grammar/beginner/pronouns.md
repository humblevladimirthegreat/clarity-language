---
band: beginner
checkpoint:
  path: 8
  status: exists
  setting: a kitchen
  introduces: >-
    Whole-stem **-r**, also for *who / that / which* (a sentence, then **-r**); role pointers (`zwuzer`, `dwuder`, `dwuzor`, `zwuzar`); specials **`uwe` / `awa` / `aya`**
    (when the *role* is the point); inclusive *we* **`aya`**
  notes: >-
    Do **not** test associative **-x** here (plurality Beginner). Default people still house names; specials only when
    testing specials
movedFrom:
  - from: /pronouns.html#beginner
  - from: /roles.html#role-pointers-family
    to: role-pointers
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #resume-r: 3 construction homes, 4 interpreter classes, 8 discourse slot cells, 27 grammar row cites (src/grammar/)
- #role-pointers: 7 construction homes, 2 rejections, 2 interpreter classes, 8 discourse slot cells, 33 grammar row cites (src/grammar/)
- #themself: 1 construction home, 1 rejection, 6 grammar row cites (src/grammar/)
- #the-other-one: 1 construction home, 6 grammar row cites (src/grammar/)
- #whoever-it-was: 1 construction home, 9 grammar row cites (src/grammar/)
- #a-new-one: 1 construction home, 2 rejections, 17 grammar row cites (src/grammar/)
- #share: 1 construction home, 2 rejections, 11 grammar row cites (src/grammar/)
- #special-pronouns: 3 closed words, 1 interpreter class, 8 grammar row cites (src/grammar/)
- #generic-pronoun: 1 rejection, 1 closed word, 8 grammar row cites (src/grammar/)
- #beginner-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- pronouns.md
-->

# Pronouns

A pronoun stands in for a noun. English *he*, *she*, *it*, and *they* point back to someone or something already named, while *I*, *you*, and *one* stand in for a person without naming anyone. You already write the endings `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a [citation](word-endings.md) and on content words. Ageben points back with the fourth ending, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: write the role letter for the word’s role in this sentence, then the earlier word’s whole stem, then `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. For someone in a recent sentence, a shorter role pointer names them by the part they played instead.


### Resume with **-r** {#resume-r}
<a id="resume-r-beginner"></a>
<!-- Agent summary: resume = role letter (role in the new sentence) + antecedent's whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; means the most recent word with that stem (`zazozon vowurol. zazozor vehohel.`); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = the content is not in this word, it was said earlier. Common noun: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} again = a new one (`zodozel vowurol. zodozel vehohel.` = a second dog), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = the same one, English *the* (`zodozel vowurol. zodozer vehohel.`); no separate article. Role letter may differ from the antecedent's (`dodozel`, then `zodozer`). *The guard who sits* (which one, by a clause) → the clause as its own sentence, then resume the noun with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in its role there (`zagayul vehohel. zazozon vezuyol bagayur.` = Azozon talks to the guard who sits); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} again = a second guard, so the pair says nothing about which one; no *who / that / which* word. Two-root word resumes with its whole stem: `debahehar` the bedroom; `debaher` = the bed, never a bedroom. No earlier match → the one you both know (`zodozer vowurol.`; a name too, even one the lexicon doesn't list), so `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can open a conversation. Reaches back across topic changes to the last goodbye (`word-endings.md#greeting`), never past it; quoted words neither reach out nor are reached. One line: key = the stem, selector = the latest word with it, window = the conversation since the last goodbye, fallback = the one you both know. Cue: `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} ≈ resume. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #resume-r | rows 75bdf3bf7b9a | prose 1d2278ca0adb | confirmed by agent 2026-12-21, prose unchanged
rows: 5 (src/grammar/pronouns/resume.ts)
row word.ending.resume | word | allowed
  slot: -r
  reads: link | key ending:resume
  also cites: pronouns.md#resume-r, pronouns.md#resume-r, universals-domains.md#not-every, universals-domains.md#not-every
  accept: zazozon vowurol. zazozor vehohel.
  teach: zazozon vowurol. zazozor vehohel. ; zodozel vowurol. zodozer vehohel. ; zodozer vowurol. ; zogozel vowurol. zogozer guzemel.
row resolve.content.bound | binding | allowed
  slot: -r
  depends on: antecedent
  reads: link | key anaphor:content
  prefer: realizer pronounLeaf
  solve: fn recastActionOf | holds(involving(T, E)) :- holds(T), on(Id).
  solve: fn recastUnderwayOf | holds(sameevent(T, E)) :- holds(T), on(Id).
  also cites: pronouns.md#resume-r, pronouns.md#resume-r, pronouns.md#resume-r, resume-sense.md#how-english-approximates-r, resume-sense.md#how-english-approximates-r, resume-sense.md#how-english-approximates-r, resume-sense.md#resuming-in-a-different-role, resume-sense.md#resuming-in-a-different-role, pronouns.md#resume-r, pronouns.md#resume-r, pronouns.md#resume-r, pronouns.md#resume-r, pronouns.md#resume-r, pronouns.md#resume-r, resume-sense.md#how-english-approximates-r, resume-sense.md#how-english-approximates-r, resume-sense.md#how-english-approximates-r, resume-sense.md#resume-sense, resume-sense.md#resume-sense, resume-sense.md#resume-sense, resume-sense.md#resuming-in-a-different-role, resume-sense.md#resuming-in-a-different-role, resume-sense.md#resuming-in-a-different-role, resume-sense.md#resuming-in-a-different-role, resume-sense.md#resuming-in-a-different-role, resume-sense.md#resuming-in-a-different-role, resume-sense.md#resuming-in-a-different-role, resume-sense.md#resuming-in-a-different-role, resume-sense.md#resuming-in-a-different-role, proper-names.md#multipart-names, collectives.md#reciprocal, proper-names.md#multipart-names, resume-sense.md#resume-sense, resume-sense.md#resume-sense, collectives.md#reciprocal
  accept: zazozon vowurol. zazozor vehohel.
  teach: zazozon vowurol. zazozor vehohel. ; zodozel vowurol. zodozer vehohel. ; zazozon dodozel vayebel. zodozer veruvol. ; zazozon debahehal vayebel. zalazun debahehar vayebel. ; zazozon welazem gugowul. zalazun welazer gerulol. ; zazozon welazem gelazem. zalazun welazer gugowul. ; zalazun vowurol thohem blerulal. zazozon vowurol thoher. ; zazozon vehohel. zalazun vazozor. ; zagayul vehohel. zazozon vezuyol bagayur. ; zalazun vowurol. zazozon vowuror. ; zazozon dogozel vayebel. zazozon dodozel vayeber. ; zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozerm vayebel. ; zazozon dodozel gerulol vayebel. zalazun dar godozer gubulel vayebel. ; zalazun vowurol. zazozon dowuror vayebel. ; zalazun vowurol. zalazur dodozel vayebel howuror. ; zazozon gugowul. zalazun dugowur vayebel. ; zazozon zalazun zal dazozor vayebel.
row resolve.content.unbound | binding | allowed
  slot: -r
  depends on: none
  reads: link | key anaphor:content
  prefer: realizer pronounLeaf
  also cites: pronouns.md#resume-r, pronouns.md#resume-r, pronouns.md#resume-r, pronouns.md#resume-r, resume-sense.md#resume-sense, pronouns.md#resume-r, pronouns.md#resume-r, pronouns.md#resume-r, pronouns.md#resume-r, resume-sense.md#resume-sense
  accept: zodozer vowurol.
  teach: zodozer vowurol. ; zazozon debahehal vayebel. zalazun debaher vayebel. ; zazozon vowurol. zazozor dodozerm vayebel.
row resolve.number.bound | binding | allowed
  slot: -r
  depends on: antecedent
  reads: link | key anaphor:number
  also cites: number-markers.md#number-endings
  accept: zalazun dragel vayebel. zazozon drager vayebel.
  teach: zalazun dragel vayebel. zazozon drager vayebel. ; zazozon d_7 vayebel. zalazun d=_7 vayebel.
row resolve.role.bound | binding | allowed
  slot: -r
  depends on: antecedent
  reads: link | key anaphor:role
  also cites: roles.md#roles
  accept: zazozon vehohel. zwuzehoher vowurol.
  teach: zazozon vehohel. zwuzehoher vowurol. ; zalazun voguyol. zazozon dwudoguyor vayebel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #resume-r | rows f48d90e11543 | prose 1d2278ca0adb | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/roles/core.ts)
row resolve.role.unbound | binding | allowed
  slot: -r
  depends on: none
  reads: link | key anaphor:role
  also cites: roles.md#this-instance-r, roles.md#the-extra-b-party-b, roles.md#beginner-english-to-ageben, roles.md#this-instance-r, roles.md#the-extra-b-party-b
  accept: zwuzeduyor vezuvel.
  teach: zwuzeduyor vezuvel. ; zwuzoguyor vezuvel. ; zwubezuyor veruvol.
-->

Once you've named a person or thing, the next sentence can point back to them instead of naming them fresh. The word you point back to is the **antecedent**. Write the role letter for the role the new word has, then the antecedent's **whole stem** (everything between its role letter and its ending), then `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. A word built this way is a resume, and it means the most recent word with that same stem. (cue: think of `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as *resume*: you pick the earlier word up again)

> `zazozon vowurol. zazozor vehohel.`
>
> z-Azozon | v-walk . z-←Azozon | v-sit
>
> "Azozon walks. Azozon sits."

`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} says the word's content isn't in the word itself, because it was said earlier.

With a common noun, the ending says whether you mean the same one. `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is the ending of a [first mention](word-endings.md#concrete-l), so a second `zodozel` is a new dog:

> `zodozel vowurol. zodozel vehohel.`
>
> z-dog | v-walk . z-dog | v-sit
>
> "A dog walks. A dog sits." (a second dog)

Change the second ending to `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and it's the dog that walked:

> `zodozel vowurol. zodozer vehohel.`
>
> z-dog | v-walk . z-←dog | v-sit
>
> "A dog walks. The dog sits."

**Compare with:** English uses *the* for a kind already in the conversation (*A dog walks. **The** dog sits.*). Ageben has no separate article, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} does that job.

The role letter is the word's role in the new sentence, so it doesn't have to match the antecedent's. Here the dog is the one seen, and then the one running:

> `zazozon dodozel vayebel. zodozer veruvol.`
>
> z-Azozon | d-dog | v-see . z-←dog | v-run
>
> "Azozon sees a dog. The dog runs."

This is also how you say which person or thing you mean with a clause, as English does with *who*, *that*, or *which* (*the guard who sits*). Instead of a *who / that / which* word ([which person or thing](dependents.md#which-noun)), say the clause first as a sentence of its own, then pick the guard up with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in whatever role the next sentence needs:

> `zagayul vehohel. zazozon vezuyol bagayur.`
>
> z-guard | v-sit . z-Azozon | v-tell | b-←guard
>
> "A guard sits. Azozon talks to the guard."

Together they say what English says with *Azozon talks to the guard who sits.* The guard is `zagayul` where it's named and `bagayur` where it's picked up, each with the letter of its role in that sentence.

**Compare with:** `zagayul vehohel. zazozon vezuyol bagayul.` ends the second guard on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, so it's a new one: *A guard sits. Azozon talks to a guard.* The pair doesn't say which guard Azozon talks to.

A word built from two roots resumes with its whole stem too. `debahehar` is *the bedroom*:

> `zazozon debahehal vayebel. zalazun debahehar vayebel.`
>
> z-Azozon | d-bedroom | v-see . z-Alazun | d-←bedroom | v-see
>
> "Azozon sees a bedroom. Alazun sees the bedroom."

When nothing earlier matches, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} means the one you both already know (*the dog*, meaning the household's dog). So `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can appear even in the first sentence of a conversation.

> `zodozer vowurol.`
>
> z-←dog | v-walk
>
> "The dog walks." (the dog you both know)

That's also what you get when you cut a two-root stem short. `debaher` is *the bed* and never points at a bedroom, and here nobody has mentioned a bed:

> `zazozon debahehal vayebel. zalazun debaher vayebel.`
>
> z-Azozon | d-bedroom | v-see . z-Alazun | d-←bed | v-see
>
> "Azozon sees a bedroom. Alazun sees the bed." (the bed you both know)

A name works the same way, even one the lexicon doesn't list, such as a new person's or a pet's.

A resume looks back through the whole conversation, across any change of topic, but never past a [goodbye](word-endings.md#greeting): after one, it finds only what was said since, or else the one you both know. Quoted words are kept apart the same way, so a resume inside a quote finds only what the quote says, and one outside it never finds a word inside it. In short, a resume looks for its stem, takes the latest word that has it, looks back as far as the last goodbye, and with nothing there means the one you both already know.

### Role pointers {#role-pointers}
<!-- Agent summary: role pointer = role letter (role in this sentence) + `wu`{data-form=form.wordMark.roleMarker+form.vowelSeries.close} + part consonant (role letter the person had in the earlier event: `z`{data-form=form.roleLetter.subject} doer, `d`{data-form=form.roleLetter.object} the one it happens to, `b`{data-form=form.roleLetter.extraNoun} the one told) + pointer vowel + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; the word ends there. Shorter than a resume. Resume = the usual form; role pointer = a run of sentences about the same people, and *the other one* (`a`{data-form=form.letter.openVowel}). Vowel `e`{data-form=form.letter.frontVowel} = the latest sentence with someone in that part: `zwuzer`, `zwuder`, `zwuber`. Part consonant finds the person, role letter says their role now: `zazozon dalazun vayebel. zwuzer veruvol.` = Azozon runs; `zazozon dalazun vayebel. zwuder veruvol.` = Alazun runs; `zazozon dalazun vayebel. zahelan dwuder vayebel.` = Ahelan sees Alazun. A sentence with nobody in that part does not count (`verulal.` has no doer). Looks back across turns, paragraphs, other speakers and topic changes; only a goodbye stops it, and quoted words neither reach out nor are reached. One line: key = the part consonant, selector = the vowel's sentence, window = the conversation since the last goodbye, fallback = none (not a sentence). Only sentences count, not event nouns. Takes associative `-x`{data-form=form.pluralMark.plural} like a name. No earlier sentence with someone in that part → not a sentence. Only `/z/`, `/d/`, `/b/` hold a participant, so no pointer on `/ɡ/`, `/h/`, `/w/`, `/th/` (*does so*, *such* = whole-stem `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}). Vowel cues: `e`{data-form=form.letter.frontVowel} pick the one (the latest), `a`{data-form=form.letter.openVowel} add another (the other one), `o`{data-form=form.letter.backVowel} own (this sentence), `u`{data-form=form.letter.closeVowel} not said (unsaid); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = who it is isn't in this word. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #role-pointers | rows 9afa3676913f | prose 8397db945052 | confirmed by agent 2026-12-23, prose unchanged
rows: 11 (src/grammar/pronouns/pointers.ts)
form pointer | set parser.WORD_XFAMILY_CONSTRUCTIONS
row word.xFamily.pointer | word | allowed
  template: [word] PoS:z|d|b scope:wu part:z|d|b|h|g|th|w|y|x|v vowel:e|a|o|u ending:r|l|m plural:x?
  reads: link | key xFamily:pointer
  also cites: pronouns.md#role-pointers, pronouns.md#role-pointers, pronouns.md#role-pointers, pronouns.md#role-pointers
  accept: zazozon vowurol. zwuzer vehohel.
  teach: zazozon vowurol. zwuzer vehohel.
row resolve.pointer.bound | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  reads: link | key anaphor:pointer
  prefer: realizer pronounLeaf
  also cites: pronouns.md#role-pointers, pronouns.md#role-pointers
  accept: zazozon dalazun vayebel. zwuder veruvol.
  teach: zazozon dalazun vayebel. zwuder veruvol. ; zazozon dalazun vayebel. zahelan dwuder vayebel.
row pointer.scope.close | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  accept: zazozon vowurol. zwuzer vehohel.
  teach: zazozon vowurol. zwuzer vehohel.
row pointer.part.subject | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: pronouns.md#role-pointers
  accept: zazozon dalazun vayebel. zwuzer veruvol.
  teach: zazozon dalazun vayebel. zwuzer veruvol.
row pointer.part.object | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: pronouns.md#role-pointers
  accept: zazozon dalazun vayebel. zwuder veruvol.
  teach: zazozon dalazun vayebel. zwuder veruvol.
row pointer.part.extraNoun | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: pronouns.md#role-pointers
  accept: zazozon vezuyol balazun. zwuber veruvol.
  teach: zazozon vezuyol balazun. zwuber veruvol.
row pointer.vowel.front | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: pronouns.md#role-pointers, pronouns.md#role-pointers, pronouns.md#role-pointers
  accept: zazozon vowurol. verulal. zwuzer vehohel.
  teach: zazozon vowurol. verulal. zwuzer vehohel.
row pointerSlot | word | allowed | rejects pointerSlot
  slot: z|d|b
  accept: zazozon vowurol. zwuzer vehohel.
  teach: zazozon vowurol. zwuzer vehohel.
  reject: zazozon vowurol. vwuzer.
row pointerUnbound | predicate | allowed | rejects pointerUnbound
  depends on: antecedent
  bind: pointer unbound
  also cites: pronouns.md#role-pointers, pronouns.md#role-pointers, pronouns.md#role-pointers, pronouns.md#role-pointers, pronouns.md#role-pointers, pronouns.md#role-pointers, pronouns.md#role-pointers, topic.md#topic-resets, spans-as-words.md#span-noun, spans-as-words.md#span-noun, spans-as-words.md#span-noun, spans-as-words.md#span-noun, topic.md#topic-resets
  accept: zazozon vowurol. zwuzer vehohel.
  teach: zazozon vowurol. zwuzer vehohel. ; xazozon zalen dalazun vayebel. xodozel zwuder dalen vayebel. ; zalazun d[azozon] vezuyol. zahelan dwuder varuyol.
  reject: zazozon vowurol th(zalazun dodozel vayebel). zahelan dwuder vayebel.
row reserved.pointerSlot | word | open | rejects pointerSlot
  slot: v|g|w|th
  note: No participant in these slots; *does so* and *such* are whole-stem **-r**.
  advice: For *does so* or *such*, resume the whole stem with **-r**.
  also cites: pronouns.md#role-pointers
  reject: zazozon vowurol. vwuzer.
row reserved.pointerSlot.turn | word | closed | rejects pointerSlot
  slot: y|x
  decision: D-24
  advice: Name the stem in a call or a topic return (`yazozor`, `xazozor`).
  reject: zazozon vowurol. ywuzer zalazun vehohel.
-->

English *they* can point back to someone from a recent sentence without repeating their name. A **role pointer** does this in Ageben by naming the part the person played in an earlier event: the doer, the one it happened to, or the one told. It's shorter than a resume, because it doesn't spell the stem again. The resume is the usual way to point back, and a role pointer is for a run of sentences about the same people and for *the other one*, which you meet below.

> `zazozon vowurol. zwuzer vehohel.`
>
> z-Azozon | v-walk . z-←episode-agent.same | v-sit
>
> "Azozon walks. They sit."

`zwuzer` has five pieces, and every role pointer is built from the same five, in this order:

| Piece | What it says |
|-------|--------------|
| Role letter | The person’s role in this sentence |
| `wu`{data-form=form.wordMark.roleMarker+form.vowelSeries.close} | The `u`{data-form=form.vowelSeries.close} after `w`{data-form=form.wordMark.roleMarker} is this episode: the latest act is enough. It is the same `u`{data-form=form.vowelSeries.close} as in role compounds, where other vowels reach further; a role pointer always uses `u`{data-form=form.vowelSeries.close} |
| **Part consonant** | The role letter they had in the earlier event |
| **Pointer vowel** | Which event: `e`{data-form=form.letter.frontVowel} *pick the one* (the latest), `a`{data-form=form.letter.openVowel} *add another* (the other one), `o`{data-form=form.letter.backVowel} *own* (this sentence), `u`{data-form=form.letter.closeVowel} *not said* (unsaid) |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | The ending, as on a resume: who it is isn't in this word, and the vowel says where to find them |

So `zwuzer` is `z`{data-form=form.roleLetter.subject}, `wu`{data-form=form.wordMark.roleMarker+form.vowelSeries.close}, `z`{data-form=form.roleLetter.subject}, `e`{data-form=form.letter.frontVowel}, `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and its two `z`{data-form=form.roleLetter.subject}s mean different things. The first is the role letter: they're the subject of *sit*. The second is the part consonant: they were the doer of *walk*. `wu`{data-form=form.wordMark.roleMarker+form.vowelSeries.close} is the same in every role pointer on this page. The part consonant is one of three role letters:

| Part consonant | Part in the earlier event | Where it sat |
|----------------|---------------------------|--------------|
| `z`{data-form=form.roleLetter.subject} | the doer | `/z/` |
| `d`{data-form=form.roleLetter.object} | the one it happens to | `/d/` |
| `b`{data-form=form.roleLetter.extraNoun} | the extra party (*the one told*) | `/b/` |

A pointer points at a participant, and only `/z/`, `/d/` and `/b/` hold one, so there is no pointer on `/ɡ/`, `/h/`, `/w/` or `/th/` (*does so* and *such* are whole-stem `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}).

Pointer vowel `e`{data-form=form.letter.frontVowel} picks the latest sentence that had someone in that part. `zwuzer` is *the latest doer*, as subject; `dwuder` is *the latest one something happened to*, as object. (cue: `e`{data-form=form.letter.frontVowel} is *pick the one*: the latest)

Each of the other three vowels has its own section below. After the pointer vowel and the ending, the word ends.

When an earlier sentence has two people in it, the part consonant picks between them. After *Azozon sees Alazun*, the doer is Azozon and the one seen is Alazun:

> `zazozon dalazun vayebel. zwuzer veruvol.`
>
> z-Azozon | d-Alazun | v-see . z-←episode-agent.same | v-run
>
> "Azozon sees Alazun. They run." (Azozon)

> `zazozon dalazun vayebel. zwuder veruvol.`
>
> z-Azozon | d-Alazun | v-see . z-←episode-patient.same | v-run
>
> "Azozon sees Alazun. They run." (Alazun)

`b`{data-form=form.roleLetter.extraNoun} finds the one told in the same way:

> `zazozon vezuyol balazun. zwuber veruvol.`
>
> z-Azozon | v-tell | b-Alazun . z-←episode-recipient.same | v-run
>
> "Azozon talks to Alazun. They run." (Alazun)

A pointer can move someone to a new role: in the last two examples, the one seen and the one told each became the one who runs. The new role can also match the old one. Here the one seen is seen again:

> `zazozon dalazun vayebel. zahelan dwuder vayebel.`
>
> z-Azozon | d-Alazun | v-see . z-Ahelan | d-←episode-patient.same | v-see
>
> "Azozon sees Alazun. Ahelan sees them." (Alazun)

A sentence with nobody in that part doesn't count. *It rains* has no doer, so `zwuzer` reaches past it:

> `zazozon vowurol. verulal. zwuzer vehohel.`
>
> z-Azozon | v-walk . v-rain . z-←episode-agent.same | v-sit
>
> "Azozon walks. It rains. They sit."

A pointer can point back across turns and paragraphs, through what other speakers said, and across a change of topic. Only a [goodbye](word-endings.md#greeting) stops it. Quoted words are kept apart: a pointer inside a quote finds only a sentence the quote holds, and one outside it never finds a sentence inside it. Only sentences count, not nouns that name an event: a storm named as a noun gives a pointer no doer to find.

A pointer takes associative `-x`{data-form=form.pluralMark.plural} (the ending in *Azozon and associates*) like a name. If no earlier sentence has someone in that part, the pointer points at nothing, and the whole thing isn't a sentence. In short, a pointer looks for the part its consonant names, takes the sentence its vowel picks, looks back as far as the last goodbye, and with nothing there isn't a sentence.

### Themself (`o`{data-form=form.letter.backVowel}) {#themself}
<!-- Agent summary: pointer vowel `o`{data-form=form.letter.backVowel} = this sentence's own event (reflexive): `zazozon dwuzor vayebel.` = Azozon sees themself. vs `e`{data-form=form.letter.frontVowel}, which looks in an earlier sentence: `zalazun vowurol. zazozon dwuzer vayebel.` = Azozon sees Alazun; `zalazun vowurol. zazozon dwuzor vayebel.` = Azozon still sees themself. Other role letters work too: `zazozon vezuyol bwuzor.` = talks to themself. A pointer never points at its own role: `zwuzor` as the subject is not a sentence. Cue: `o`{data-form=form.letter.backVowel} = own (this sentence). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #themself | rows bab64771d552 | prose 111fc392efc0 | confirmed by agent 2026-12-23, prose unchanged
rows: 2 (src/grammar/pronouns/pointers.ts)
form pointer | set parser.WORD_XFAMILY_CONSTRUCTIONS
row pointer.vowel.back | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: pronouns.md#themself, pronouns.md#themself
  accept: zazozon dwuzor vayebel.
  teach: zazozon dwuzor vayebel. ; zalazun vowurol. zazozon dwuzor vayebel. ; zazozon vezuyol bwuzor.
row pointerOwnSlot | predicate | allowed | rejects pointerOwnSlot
  depends on: antecedent
  bind: pointer ownSlot
  also cites: pronouns.md#themself
  accept: zazozon dwuzor vayebel.
  teach: zazozon dwuzor vayebel.
  reject: zwuzor dazozon vayebel.
-->

English *herself* / *himself* / *themself* (a reflexive) point back to someone in the same sentence. Pointer vowel `o`{data-form=form.letter.backVowel} does that: it picks *this* sentence's own event, so a pointer as the object can name this sentence's doer. (cue: `o`{data-form=form.letter.backVowel} is *own*: this sentence)

> `zazozon dwuzor vayebel.`
>
> z-Azozon | d-←episode-agent.self | v-see
>
> "Azozon sees themself."

`e`{data-form=form.letter.frontVowel} looks in an earlier sentence, and `o`{data-form=form.letter.backVowel} stays in this one. Put *Alazun walks* first, and `dwuzer` is Alazun while `dwuzor` is still Azozon:

> `zalazun vowurol. zazozon dwuzer vayebel.`
>
> z-Alazun | v-walk . z-Azozon | d-←episode-agent.same | v-see
>
> "Alazun walks. Azozon sees them." (Alazun)

> `zalazun vowurol. zazozon dwuzor vayebel.`
>
> z-Alazun | v-walk . z-Azozon | d-←episode-agent.self | v-see
>
> "Alazun walks. Azozon sees themself."

The pointer doesn't have to be the object. Here the doer is also the one told:

> `zazozon vezuyol bwuzor.`
>
> z-Azozon | v-tell | b-←episode-agent.self
>
> "Azozon talks to themself."

A pointer never points at its own role: `zwuzor` as the subject would be the subject pointing at itself, so it isn't a sentence.

### The other one (`a`{data-form=form.letter.openVowel}) {#the-other-one}
<!-- Agent summary: pointer vowel `a`{data-form=form.letter.openVowel} = skip whoever had that part last, pick the nearest earlier sentence with someone else in that part (*the other one*). It skips a person, however many sentences in a row they have: after `zazozon vowurol. zalazun veruvol. zalazun vehohel.`, `zwuzar` = Azozon, `zwuzer` = Alazun. All three part consonants: `zwuzar`, `zwudar`, `zwubar` (`zazozon dalazun vayebel. zazozon dahelan vayebel. zwudar veruvol.` = Alazun runs). Cue: `a`{data-form=form.letter.openVowel} = add another (the other one). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #the-other-one | rows 0372d41ab501 | prose 60088ee13420 | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/pronouns/pointers.ts)
form pointer | set parser.WORD_XFAMILY_CONSTRUCTIONS
row pointer.vowel.open | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: pronouns.md#the-other-one, pronouns.md#the-other-one, pronouns.md#the-other-one, pronouns.md#the-other-one
  accept: zazozon vowurol. zalazun veruvol. zalazun vehohel. zwuzar vezuvel.
  teach: zazozon vowurol. zalazun veruvol. zalazun vehohel. zwuzar vezuvel. ; zazozon dalazun vayebel. zazozon dahelan vayebel. zwudar veruvol.
-->

English *the other one* skips the person you just mentioned. Pointer vowel `a`{data-form=form.letter.openVowel} does the same: it skips whoever had that part last and picks the nearest earlier sentence with someone *else* in that part. (cue: `a`{data-form=form.letter.openVowel} is *add another*: the other one)

> `zazozon vowurol. zalazun veruvol. zalazun vehohel. zwuzar vezuvel.`
>
> z-Azozon | v-walk . z-Alazun | v-run . z-Alazun | v-sit . z-←episode-agent.other | v-sleep
>
> "Azozon walks. Alazun runs. Alazun sits. The other one sleeps." (Azozon)

`a`{data-form=form.letter.openVowel} skips a person, however many sentences in a row that person has. Alazun is the doer twice here, and `zwuzar` passes both sentences to reach Azozon. With `e`{data-form=form.letter.frontVowel}, the same pointer stops at Alazun, the latest doer:

> `zazozon vowurol. zalazun veruvol. zalazun vehohel. zwuzer vezuvel.`
>
> z-Azozon | v-walk . z-Alazun | v-run . z-Alazun | v-sit . z-←episode-agent.same | v-sleep
>
> "Azozon walks. Alazun runs. Alazun sits. They sleep." (Alazun)

`a`{data-form=form.letter.openVowel} goes with the three part consonants above: `zwuzar`, `zwudar`, `zwubar`. Here `zwudar` skips Ahelan, the last one seen:

> `zazozon dalazun vayebel. zazozon dahelan vayebel. zwudar veruvol.`
>
> z-Azozon | d-Alazun | v-see . z-Azozon | d-Ahelan | v-see . z-←episode-patient.other | v-run
>
> "Azozon sees Alazun. Azozon sees Ahelan. The other one runs." (Alazun)

### Whoever it was (`u`{data-form=form.letter.closeVowel}) {#whoever-it-was}
<!-- Agent summary: pointer vowel `u`{data-form=form.letter.closeVowel} = the latest sentence that left that part unsaid; points at whoever filled it, without saying who (*whoever did it*): `dugedel vayebel. zwuzur veruvol.` The `e`{data-form=form.letter.frontVowel} rule turned around: `e`{data-form=form.letter.frontVowel} skips a sentence with nobody in that part, `u`{data-form=form.letter.closeVowel} looks for it (after `zazozon vowurol. dugedel vayebel.`, `zwuzer` = Azozon, `zwuzur` = whoever saw the cookie). Does not ask whether the verb could have that part: after *it rains*, `zwuzur` = whatever made it rain. Once used, `zwuzur` fills the subject like any noun, so a later `zwuzer` reaches it. Same three part consonants: `zwudur` = whatever it happened to. Cue: `u`{data-form=form.letter.closeVowel} = not said (unsaid). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #whoever-it-was | rows b7b288cc3bbb | prose 9d9dec835e85 | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/pronouns/pointers.ts)
form pointer | set parser.WORD_XFAMILY_CONSTRUCTIONS
row pointer.vowel.close | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  solve: fn Translator.term
  also cites: pronouns.md#whoever-it-was, pronouns.md#whoever-it-was, pronouns.md#whoever-it-was, pronouns.md#whoever-it-was, pronouns.md#whoever-it-was
  accept: dugedel vayebel. zwuzur veruvol.
  teach: dugedel vayebel. zwuzur veruvol. ; zazozon vowurol. dugedel vayebel. zwuzur veruvol. ; zazozon vayebel. zwudur veruvol.
-->

Sometimes an earlier sentence has the event but never says who took part. *The cookie got eaten* has no doer, and naming one would be a guess. Pointer vowel `u`{data-form=form.letter.closeVowel} picks the latest sentence that left that part unsaid and points at whoever filled it, without saying who. English: *whoever did it*. (cue: `u`{data-form=form.letter.closeVowel} is *not said*: unsaid)

> `dugedel vayebel. zwuzur veruvol.`
>
> d-cookie | v-see . z-←episode-agent.unsaid | v-run
>
> "The cookie is seen. Whoever saw it runs."

This is the `e`{data-form=form.letter.frontVowel} rule turned around: `e`{data-form=form.letter.frontVowel} skips a sentence with nobody in that part, and `u`{data-form=form.letter.closeVowel} looks for exactly that sentence. Put a named doer one sentence further back, and `zwuzer` goes past the cookie sentence to that person:

> `zazozon vowurol. dugedel vayebel. zwuzer veruvol.`
>
> z-Azozon | v-walk . d-cookie | v-see . z-←episode-agent.same | v-run
>
> "Azozon walks. The cookie is seen. They run." (Azozon)

`zwuzur` stops at the cookie sentence, and still doesn't say who that was:

> `zazozon vowurol. dugedel vayebel. zwuzur veruvol.`
>
> z-Azozon | v-walk . d-cookie | v-see . z-←episode-agent.unsaid | v-run
>
> "Azozon walks. The cookie is seen. Whoever saw it runs."

It doesn't matter whether the verb could have that part: *it rains* also leaves its doer unsaid, so `zwuzur` right after it is *whatever made it rain*.

Once used, `zwuzur` fills the subject like any noun, so a later `zwuzer` reaches it (*they*, still unnamed):

> `dugedel vayebel. zwuzur veruvol. zwuzer vehohel.`
>
> d-cookie | v-see . z-←episode-agent.unsaid | v-run . z-←episode-agent.same | v-sit
>
> "The cookie is seen. Whoever saw it runs. They sit." (the one who ran)

`u`{data-form=form.letter.closeVowel} goes with the same three part consonants. `zwudur` is *whatever it happened to*, when no sentence said what:

> `zazozon vayebel. zwudur veruvol.`
>
> z-Azozon | v-see . z-←episode-patient.unsaid | v-run
>
> "Azozon sees. Whatever was seen runs."

### A new one (-l) {#a-new-one}
<!-- Agent summary: pointer + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (the first-mention ending) = a new one of the kind the pointer reaches, English *one*; pointer + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = the same one. `zazozon dugedel vayebel. zalazun dwudel vayebel.` = Alazun sees one too (a different cookie); `zazozon dugedel vayebel. zalazun dwuder vayebel.` = Alazun sees it (the same cookie). `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} copies only the noun, never its describing words: a `/ɡ/` word after the pointer gives a new property (`gubulel` after `dwudel`: a black one) or repeats the old one (`gerulol` after `dwudel`: a red one). Same meaning in a yes/no question. Vowels `e`{data-form=form.letter.frontVowel}, `a`{data-form=form.letter.openVowel}, `o`{data-form=form.letter.backVowel} and every part consonant (`zodozel vowurol. zwuzel veruvol.` = another one runs); no reading with `u`{data-form=form.letter.closeVowel}, none after a special pronoun. After a name: a new thing that name applies to; after a joined list: a new group of the same make-up. Common noun: writing it out (`dugedel`) says the same as `dwudel`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #a-new-one | rows 793c219ead9a | prose 6e9ccc62c6c3 | confirmed by agent 2026-12-23, prose unchanged
rows: 3 (src/grammar/pronouns/pointers.ts)
form pointer | set parser.WORD_XFAMILY_CONSTRUCTIONS
row pointer.new | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS} -l
  prefer: realizer pronounLeaf
  also cites: pronouns.md#a-new-one, pronouns.md#a-new-one, pronouns.md#a-new-one, role-parts.md#reach, pronouns.md#a-new-one, pronouns.md#a-new-one, pronouns.md#a-new-one, pronouns.md#a-new-one, pronouns.md#a-new-one, pronouns.md#a-new-one, pronouns.md#a-new-one, pronouns.md#a-new-one, pronouns.md#a-new-one, spans-as-words.md#span-noun, role-parts.md#reach, spans-as-words.md#span-noun
  accept: zazozon dugedel vayebel. zalazun dwudel vayebel.
  teach: zazozon dugedel vayebel. zalazun dwudel vayebel. ; zazozon dodozel gerulol vayebel. zalazun dwudel gubulel vayebel. ; zazozon dodozel gerulol vayebel. yel zalazun vayebel dwudel gubulel. ; zodozel vowurol. zwuzel veruvol. ; zodozel vowurol. zwozel veruvol. ; zazozon dodozel gerulol vayebel. zalazun dwudel gerulol vayebel. ; zazozon d<kimchi> vayebel. zalazun dwudel vayebel.
row reserved.pointerNewUnsaid | word | open | rejects pointerNewUnsaid
  slot: -l pointer u
  note: A new-one pointer copies a kind, and an unsaid filler has none.
  advice: Write the noun out (`dugedel`).
  also cites: pronouns.md#a-new-one
  reject: dugedel vayebel. zwuzul veruvol.
row reserved.pointerNewSpecial | word | open | rejects pointerNewSpecial
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS} -l
  depends on: antecedent
  predicate: enforcePointer (kept as code)
  note: A new-one pointer copies a kind, and a conversation role or the generic pronoun has none.
  advice: Write the noun out (`dugedel`).
  also cites: pronouns.md#a-new-one
  reject: zuwen vowurol. zwuzel veruvol.
-->

A pointer with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is the same one again. To say a *new* one of the same kind, English uses *one* (*Azozon sees a cookie. Alazun sees **one** too.*), and the second cookie is a different cookie. Write the same pointer with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, the ending of a first mention: a new thing, of the kind the pointer reaches.

> `zazozon dugedel vayebel. zalazun dwudel vayebel.`
>
> z-Azozon | d-cookie | v-see . z-Alazun | d-←episode-patient.same.new | v-see
>
> "Azozon sees a cookie. Alazun sees one too." (a different cookie)

With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in its place, Alazun sees the cookie Azozon saw:

> `zazozon dugedel vayebel. zalazun dwuder vayebel.`
>
> z-Azozon | d-cookie | v-see . z-Alazun | d-←episode-patient.same | v-see
>
> "Azozon sees a cookie. Alazun sees it." (the same cookie)

`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} copies only the noun, never the words that described it, so you can change the description. After a red dog, the pointer means only *a dog*, and a `/ɡ/` word after it gives the new property:

> `zazozon dodozel gerulol vayebel. zalazun dwudel gubulel vayebel.`
>
> z-Azozon | [d-dog | g-red] | v-see . z-Alazun | [d-←episode-patient.same.new | g-black] | v-see
>
> "Azozon sees a red dog. Alazun sees a black one."

To keep the old property, say it again on a `/ɡ/` word after the pointer:

> `zazozon dodozel gerulol vayebel. zalazun dwudel gerulol vayebel.`
>
> z-Azozon | [d-dog | g-red] | v-see . z-Alazun | [d-←episode-patient.same.new | g-red] | v-see
>
> "Azozon sees a red dog. Alazun sees a red one."

In a yes/no question, a pointer works like any other noun and keeps the same meaning:

> `zazozon dodozel gerulol vayebel. yel zalazun vayebel dwudel gubulel.`
>
> z-Azozon | [d-dog | g-red] | v-see . y-question | z-Alazun | v-see | [d-←episode-patient.same.new | g-black]
>
> "Azozon sees a red dog. Does Alazun see a black one?"

`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} takes pointer vowels `e`{data-form=form.letter.frontVowel}, `a`{data-form=form.letter.openVowel} and `o`{data-form=form.letter.backVowel}, and every part consonant. `zwuzel` is another one like the latest doer:

> `zodozel vowurol. zwuzel veruvol.`
>
> z-dog | v-walk . z-←episode-agent.same.new | v-run
>
> "A dog walks. Another one runs."

It has no reading with `u`{data-form=form.letter.closeVowel}, because an unsaid part has no kind to copy, and none after a special pronoun such as *I* or *you*. After a name, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is a new thing that name applies to, and after a joined list it's a new group of the same make-up.

**Compare with:** for a common noun, writing the noun out (`dugedel`) says the same as `dwudel`, and the pointer only saves repeating it.

### Share (-m) {#share}
<!-- Agent summary: pointer + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = a share: the participant's part in the event, not the participant (on a pointer `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} names a part, not a looser sense of the person); lets you praise or criticize an act without a claim about the person. `zazozon dalazun vabuvul. zahelan dwuzer vayebel.` = Ahelan sees them (Azozon); `zazozon dalazun vabuvul. zahelan dwuzem vayebel.` = sees what they did; `zazozon dalazun vabuvul. zahelan dwudem vayebel.` = sees what happened to Alazun. `zwuzem` the doing, `zwudem` what it was for the one it happened to, `zwubem` what reached the one told. Vowels `e`{data-form=form.letter.frontVowel}, `a`{data-form=form.letter.openVowel}, `u`{data-form=form.letter.closeVowel} as before (`zwuzam` what the other one did, `zwuzum` what was done, by whoever); `o`{data-form=form.letter.backVowel} has no reading with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}; no `-x`{data-form=form.pluralMark.plural}: a share is a part, not a set. vs a resumed event noun = the whole event with everyone in it (*that punch*). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #share | rows b0b8884824ec | prose 59038841233b | confirmed by agent 2026-12-23, prose unchanged
rows: 3 (src/grammar/pronouns/pointers.ts)
form pointer | set parser.WORD_XFAMILY_CONSTRUCTIONS
row pointer.share | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS} -m
  solve: fn Translator.term
  also cites: pronouns.md#share, pronouns.md#share, pronouns.md#share, pronouns.md#share, pronouns.md#share, pronouns.md#share, role-parts.md#reach, role-parts.md#reach
  accept: zazozon dalazun vabuvul. zahelan dwuzem vayebel.
  teach: zazozon dalazun vabuvul. zahelan dwuzem vayebel. ; zazozon dalazun vabuvul. zahelan dwudem vayebel. ; zazozon veduyol. zahelan dwuzem vayebel. ; zazozon veduyol. zahelan dwozem vayebel.
row reserved.pointerShareSelf | word | open | rejects pointerShareSelf
  slot: -m pointer o
  note: A share is a part of an event, so it cannot be the very event it describes.
  advice: Use pointer vowel `e`, `a` or `u` (`zwuzem`).
  also cites: pronouns.md#share
  reject: zazozon dalazun vabuvul. zahelan dwuzom vayebel.
row reserved.pointerSharePlural | word | open | rejects pointerSharePlural
  slot: -m plural
  note: A share is a part, not a set.
  advice: For the group, use **-r** (`zwuzerx`).
  also cites: pronouns.md#share
  accept: zazozon dalazun vabuvul. zwuzerx vehohel.
  reject: zazozon dalazun vabuvul. zahelan dwuzemx vayebel.
-->

English often doesn't separate *what they did* from *who they are*. A pointer with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (a **share**) names the participant's *part* in the event, not the participant. On a pointer, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} has this reading of its own, not a looser sense of the person. That lets you talk about an act, to praise or criticize it, without making it a claim about the person. With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, what Ahelan sees here is a person:

> `zazozon dalazun vabuvul. zahelan dwuzer vayebel.`
>
> z-Azozon | d-Alazun | v-punch . z-Ahelan | d-←episode-agent.same | v-see
>
> "Azozon punches Alazun. Ahelan sees them." (Azozon)

With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, it's what that person did:

> `zazozon dalazun vabuvul. zahelan dwuzem vayebel.`
>
> z-Azozon | d-Alazun | v-punch . z-Ahelan | d-←episode-agent.same.part | v-see
>
> "Azozon punches Alazun. Ahelan sees what they did." (Azozon's punch, not Azozon)

Each part consonant names a different part: `zwuzem` is the doing, `zwudem` what it was for the one it happened to, and `zwubem` what reached the one told. In the same scene, `dwudem` is Alazun's part of the punch:

> `zazozon dalazun vabuvul. zahelan dwudem vayebel.`
>
> z-Azozon | d-Alazun | v-punch . z-Ahelan | d-←episode-patient.same.part | v-see
>
> "Azozon punches Alazun. Ahelan sees what happened to them." (what the punch was for Alazun)

Pointer vowels `e`{data-form=form.letter.frontVowel}, `a`{data-form=form.letter.openVowel} and `u`{data-form=form.letter.closeVowel} work as before: `zwuzam` is *what the other one did*, and `zwuzum` is *what was done, by whoever*. `o`{data-form=form.letter.backVowel} has no reading with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, because a share can't be part of the very event being described. A share takes no `-x`{data-form=form.pluralMark.plural} either: a share is a part, not a set.

**Compare with:** a resumed event noun names the whole event with everyone in it (*that punch*), and `zwuzem` names one person's part of it.

### Special pronouns {#special-pronouns}
<!-- Agent summary: closed roots name people by their part in this conversation; ordinary role letter + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, like a name. `uwe` speaker = *I* (`zuwen`), `awa` listener = *you* (`zawan` / `dawan`), `aya` interlocutors = speaker and addressees together, inclusive *we* (`zayan`). `zuwen dawan vayebel.` = I see you; `zawan duwen vayebel.` = you see me. `awa` = the person actually listening, never anyone at all (generic *you* → `eyen`). Own name where the name is the point (greeting, self-introduction, a mention that must mean you outside this conversation): `uwen` changes with each turn, a name does not. *I and my people* / *you all* / *X and associates* → `-x`{data-form=form.pluralMark.plural}, not `aya`. -->

English *I*, *you*, and *we* name people by their part in this conversation: who is speaking, who is being spoken to, or you-and-I together. Ageben names them with a few roots from a small fixed set (**closed roots**) instead of a proper name such as `zazozon` or `zalazun`. They take the ordinary role letter for their role in the clause, and in this use they end in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, like a name. Use **`uwe`** (*speaker*) and **`awa`** (*listener*) for *I* and *you*.

> `zuwen vowurol.`
>
> z-speaker | v-walk
>
> "I walk."

> `zuwen dawan vayebel.`
>
> z-speaker | d-listener | v-see
>
> "I see you."

English changes *I* to *me* for the object. Ageben changes the role letter, as on any noun:

> `zawan duwen vayebel.`
>
> z-listener | d-speaker | v-see
>
> "You see me."

`awa` is always the person actually listening, never *anyone at all*: English generic *you* has its own pronoun, taught in the next section.

Use your own name where the name is the point: a [greeting](word-endings.md#greeting) (your own name, said as hello), introducing yourself, or a mention that has to mean you outside this conversation, such as a note someone reads later. `uwen` means whoever is speaking, so it changes with each turn, and a name doesn't.

English *we* can mean “you and I” or “I and my people, not you.” Inclusive *we* (you and I) uses **`aya`**: the speaker and the people being addressed, together (**interlocutors**).

> `zayan vowurol.`
>
> z-interlocutors | v-walk
>
> "We walk." (you and I)

<!-- table-source: closed@pronouns.md#special-pronouns+closed@pronouns.md#generic-pronoun column=Ageben complete -->
<!-- cheat-sheet: people-pointing -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`uwen`** | speaker in this conversation (`zuwen` in subject slot) | *I*, *me* | `uwel` *microphone* | 🎤: the live voice of the person talking |
| **`awan`** | listener in this conversation (`zawan` / `dawan` in clause) | *you* | `awal` *headphones* | 🎧: the one receiving the sound |
| **`ayan`** | speaker and addressees together (`zayan` in subject slot) | *we* (you and I) | `ayal` *handshake* | 🤝: sharing the floor together |
| **`eyen`** | any person, as a rule (`zeyen` in subject slot) | *one*, generic *you*, *people* | `eyel` *person* | 🧑: a person in general |

**Compare with:** *I and my people* / *you all* / *Azozon and associates* use `-x`{data-form=form.pluralMark.plural}. Inclusive *you and I* is `aya`.

### Generic pronoun {#generic-pronoun}
<!-- Agent summary: generic pronoun = `eye` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} in `/z/`, `/d/` or `/b/` (`zeyen`): any person, as a rule, exceptions allowed; English *one*, generic *you*, *people*. Claims nothing about a particular individual or about the listener: `zeyen vezuvel.` = one sleeps vs `zawan vezuvel.` = you, the person listening, sleep. The speaker chooses between a general claim (`zeyen`) and their own experience. No number, no `-x`{data-form=form.pluralMark.plural}. Other endings keep their own senses: `eyel` a person (`zeyel vezuvel.` = a person sleeps), `eyem` humanity. Cue: same root as `eyel` *person*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #generic-pronoun | rows 136a874f84e0 | prose 60fad7632c24 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/pronouns/resume.ts)
form eye
row genericPlural | word | allowed | rejects genericPlural
  slot: z|d|b root eye -n plural ; -n plural +x right eye
  also cites: pronouns.md#generic-pronoun, pronouns.md#generic-pronoun
  accept: zeyen vezuvel.
  teach: zeyen vezuvel.
  reject: zeyenx vezuvel.
-->

English *one* and generic *you* (*one never knows*, *you feel awful when that happens*) say something about people in general, not about the person listening. Ageben gives that its own pronoun: **`eye`** *person* with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, in `/z/`, `/d/`, or `/b/`. It means any person, as a rule, with exceptions allowed. (cue: same root as `eyel` *person*: a person in general)

> `zeyen vezuvel.`
>
> z-ONE | v-sleep
>
> "One sleeps." / "You sleep." (people in general)

English *you* covers both meanings, and in Ageben you pick one. `zeyen` claims nothing about the listener. For the person actually listening, use `awa`:

> `zawan vezuvel.`
>
> z-listener | v-sleep
>
> "You sleep." (the person listening)

`zeyen` claims nothing about any other particular individual either, so a speaker has to choose between reporting their own experience and making a general claim.

The ending matters here. **`eyel`** *a person* and **`eyem`** *humanity* keep their own senses, so with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the sentence is about one person:

> `zeyel vezuvel.`
>
> z-person | v-sleep
>
> "A person sleeps."

The generic pronoun takes no number and no `-x`{data-form=form.pluralMark.plural}, because it already means people at large.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a kitchen

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *cook* | `vuguyol` | 🧑‍🍳 from *cook*, the person at the stove |
| *drink* | `vududal` | 🥤 |
| *cookie* | `ugedel` | 🍪 |
| *knife* | `anewul` | 🔪 |
| *punch* | `vabuvul` | 👊 |
| *listener* | `awan` | 🎧 from *headphones*: the one receiving the sound |
| *interlocutors* | `ayan` | 🤝 from *handshake*: sharing the floor together |
| *one* | `eyen` | 🧑 from *person*: a person in general |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *speaker* | `uwen` |
| *see* | `vayebel` |
| *find* | `vumewel` |
| *scream* | `vozumul` |
| *tell* | `vezuyol` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon drinks. They cook.*

::: details Show answer
`zazozon vududal. zwuzer vuguyol.`

z-Azozon | v-drink . z-←episode-agent.same | v-cook

**Also correct:** `zazozon vududal. zazozor vuguyol.`
:::

**2.** *Alazun finds a knife. Ahelan sees the knife.*

::: details Show answer
`zalazun danewul vumewel. zahelan danewur vayebel.`

z-Alazun | d-knife | v-find . z-Ahelan | d-←knife | v-see

**Also correct:** `zalazun danewul vumewel. zahelan dwuder vayebel.`
:::

**3.** *I see you.*

::: details Show answer
`zuwen dawan vayebel.`

z-speaker | d-listener | v-see
:::

**4.** *Alazun punches Ahelan. They scream.* (Ahelan)

::: details Show answer
`zalazun dahelan vabuvul. zwuder vozumul.`

z-Alazun | d-Ahelan | v-punch . z-←episode-patient.same | v-scream

**Also correct:** `zalazun dahelan vabuvul. zahelar vozumul.`
:::

**5.** *Azozon sees a cookie. Alazun finds one.*

::: details Show answer
`zazozon dugedel vayebel. zalazun dwudel vumewel.`

z-Azozon | d-cookie | v-see . z-Alazun | d-←episode-patient.same.new | v-find
:::

**6.** *We cook.* (you and I)

::: details Show answer
`zayan vuguyol.`

z-interlocutors | v-cook
:::

**7.** *Azozon finds the knife that Alazun sees.*

::: details Show answer
`zalazun danewul vayebel. zazozon danewur vumewel.`

z-Alazun | d-knife | v-see . z-Azozon | d-←knife | v-find
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zahelan vuguyol. zalazun vududal. zwuzar vozumul.`

::: details Show answer
z-Ahelan | v-cook . z-Alazun | v-drink . z-←episode-agent.other | v-scream

*Ahelan cooks. Alazun drinks. The other one screams.* (Ahelan)
:::

**2.** `dugedel vumewel. zwuzur vozumul.`

::: details Show answer
d-cookie | v-find . z-←episode-agent.unsaid | v-scream

*The cookie is found. Whoever found it screams.*
:::

**3.** `zalazun dazozon vabuvul. zahelan dwuzem vayebel.`

::: details Show answer
z-Alazun | d-Azozon | v-punch . z-Ahelan | d-←episode-agent.same.part | v-see

*Alazun punches Azozon. Ahelan sees what they did.* (Alazun's punch, not Alazun)
:::

**4.** `zeyen vozumul.`

::: details Show answer
z-ONE | v-scream

*One screams.* / *People scream.*
:::

**5.** `zazozon dwuzor vayebel.`

::: details Show answer
z-Azozon | d-←episode-agent.self | v-see

*Azozon sees themself.*
:::

**6.** `zazozon vezuyol bahelan. zwuber dugedel vuguyol.`

::: details Show answer
z-Azozon | v-tell | b-Ahelan . z-←episode-recipient.same | d-cookie | v-cook

*Azozon talks to Ahelan. They cook a cookie.* (Ahelan)
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon sees Alazun. They scream.* (Alazun) `zazozon dalazun vayebel. zwuder vozumul.` or `zazozon dalazun vayebel. zwuzer vozumul.`

::: details Show answer
`zazozon dalazun vayebel. zwuder vozumul.`

z-Azozon | d-Alazun | v-see . z-←episode-patient.same | v-scream

Alazun was the one seen, part **`d`{data-form=form.roleLetter.object}**; `zwuzer` is the doer, Azozon.
:::

**2.** *Azozon talks to Alazun. Ahelan sees them.* (Alazun) `zazozon vezuyol balazun. zahelan dwuber vayebel.` or `zazozon vezuyol balazun. zahelan dwuzer vayebel.`

::: details Show answer
`zazozon vezuyol balazun. zahelan dwuber vayebel.`

z-Azozon | v-tell | b-Alazun . z-Ahelan | d-←episode-recipient.same | v-see

Alazun was the one told, part **`b`{data-form=form.roleLetter.extraNoun}**; `dwuzer` is the doer, Azozon.
:::

#### Fix it {#beginner-fix-it}

**1.** *One drinks.* (anyone, as a rule) <!-- lint: error -->`zawan vududal.`

::: details Show answer
`zeyen vududal.`

z-ONE | v-drink

Generic *you* is **`eyen`**; **`awan`** is always the person actually listening.
:::
## See also
- [Person-role `-x`{data-form=form.pluralMark.plural}](plurality.md#clusivity): `-x`{data-form=form.pluralMark.plural}; address set vs associative
- Topic: [Topic](/topic)

