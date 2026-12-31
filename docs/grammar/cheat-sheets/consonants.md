---
pageClass: cheat-sheet
outline: false
movedFrom:
  - from: /exceptions-cheatsheet.html
    note: Public URL after moving exceptions-cheatsheet.md into cheat-sheets/, then folding Exceptions into consonants.md.
  - from: /cheat-sheets/exceptions.html
    note: Public URL after folding the Exceptions cheat sheet into consonants.md.
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- #role-letters: a table headed Letter gives each role letter in a code span and its job, wording before a colon, for flashcard letter lines (src/flashcards-letters.ts)
- tables: each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost (src/english-helper/load.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Inbound links: npm run page-refs -- cheat-sheets/consonants.md
-->

<PrintButton />

# Consonants cheat sheet {#consonants-cheat-sheet}

How consonants are reused. Sounds, names, and digit syllables are on [Sounds and spelling](/cheat-sheets/sounds-spelling). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## Role letters {#role-letters}

From the [role letters](/clause#role-letters) table. `/y/` and `/x/` start a turn or keep one going.

| Letter | Job | Attach | Stage |
|--------|-----|--------|-------|
| [`/z/`](/clause#role-letters) | subject: who acts | head | B |
| `/d/` | direct object: who is acted on | head | B |
| `/b/` | extra noun: recipient, or the piece after a relation word | free; `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} binds left, to its host | B |
| `/v/` | verb: the action | head | B |
| `/ɡ/` | adjective: a property of the noun | binds left, to the noun before it | B |
| `/w/` | extra detail on the next `/ɡ/`, `/h/`, or `/th/` word | binds right, to that word | B |
| `/h/` | adverb: how, when, where | free | B |
| `/th/` | stance: how sure, how known, why, as if | free | B |
| [`/y/`](/speech-moves#turn-y) | turn: call, reaction, or speech act | — | B |
| [`/x/`](/speech-moves#continue-x) | continue: glue this sentence to the last one | — | B |

A `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective binds right, to the noun after it ([adjectives before the noun](/left-bound-adjectives#left-bound-adjectives)).

On [role pointers](/pronouns#role-pointers) and [role compounds](/roles#role-compounds), the same letters name a part in an earlier event: `z`{data-form=form.roleLetter.subject} the doer, `d`{data-form=form.roleLetter.object} the one it happens to, and `b`{data-form=form.roleLetter.extraNoun} the extra party.

## Endings {#endings}

A content word's last letter is `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. An optional [`-x`{data-form=form.pluralMark.plural}](/plurality#associative) after it marks associates or a group.

Shown on one root, `azozo`. From [word endings](/word-endings#concrete-l) and [resume](/pronouns#resume-r). On a content word `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} pick which reading of the root the lexicon gives, and that choice is the **content scale**. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} means the same one again.

| Ending | Means | Example | English | Stage |
|--------|-------|---------|---------|-------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | [first mention, everyday kind](/word-endings#concrete-l) | `azozol` | *swan* | B |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | [first mention, published abstract](/word-endings#abstract-m) | `azozom` | *grace* | B |
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | [a name](/word-endings#named-n-beginner) | `azozon` | *Azozon* | B |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | [the same one again](/pronouns#resume-r) | `zazozor` | *Azozon* (again) | B |
| `-x`{data-form=form.pluralMark.plural} after any of these | [associates, or a group](/plurality#associative) | `zazozonx` | *Azozon and associates* | B |

<PageBreak />

### Ending traits {#ending-traits}
<a id="scales"></a>
<a id="ending-tree"></a>

On a grammar word, such as a stance word, a pointer or a pronoun, each ending brings one **trait** that predicts the word's meaning before its page explains it. A joint in the middle of a later word (`x`{data-form=form.wordMark.compoundSeam}, `mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.wordMark.compoundSeam}, `rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.wordMark.compoundSeam}), where two parts of the word are joined, carries `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} over with the same trait. The content scale is not a trait: it is the lexicon's choice on an ordinary content word.

| Trait | Ending | What it predicts | Example | Stage |
|-------|--------|------------------|---------|-------|
| [pinned](/knowing#ending-traits) | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | fixed and exact: the settled end on a [stance word](/knowing#settled-to-passing), [a new one](/pronouns#a-new-one) on a pointer; later also a closed list, lasting, binding | `thomal` *may, I'll find out*, `dwudel` *one* (a new one), [`gorel`](/label-reach#identity-endings) *is the same as* | B |
| [open](/knowing#ending-traits) | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | loose: the middle, approximate, maybe more; the one to say [when unsure](/knowing#when-unsure) | `thomam` *may, we'll see*, [`gorem`](/label-reach#identity-endings) *is basically the same as* | B–I |
| [displaced](/knowing#ending-traits), on a stance or act word | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | held only for now: the passing end of the [settled-to-passing scale](/knowing#settled-to-passing) | `thomar` *may, who knows* | B |
| [displaced](/knowing#ending-traits), on a word that refers | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the content is not in this word: said earlier ([resume](/pronouns#resume-r)) or left unsaid ([role pointer](/pronouns#role-pointers)) | `zodozer` *the dog* (again), `zwuzur` *whoever did it* | B |
| [designated](/knowing#ending-traits) | `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | one fixed individual or a structure taken as one unit: a [name](/word-endings#named-n-beginner) or [title](/proper-names#titled-phrases); a [special](/pronouns#special-pronouns), [generic](/pronouns#generic-pronoun) or [topic](/topic#topic-pronoun) pronoun; a [stand-in](/stand-in-roles#speech-act-verbs)'s kind of content; a join made a [list verb](/list-verbs#list-verbs) or a [join-relation](/join-relations#join-relations) | `zazozon` *Azozon*, `zuwen` *I*, `zeyen` *one*, `zalen` *the topic*, `darn` *a statement*, `van` *include*, `gan` *including* | B–A |
| [content scale](/word-endings), not a trait | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | on an ordinary content word, which lexicon reading: concrete, published abstract, or a name; on a [country or tradition root](/proper-names#countries-traditions) the concrete sense is its symbol and the abstract belonging to its people | `azozol` *swan*, `azozom` *grace*, `azozon` *Azozon*; `dazabanal` *a Japanese flag*, `gazabanam` *Japanese* | B–I |

<PageBreak />

### Exceptions {#ending-exceptions}
<a id="n-not-a-name"></a>

On these words the ending does not follow its trait. Each row links the section that teaches the reading.

| Word | Reads | Reason | Stage |
|------|-------|--------|-------|
| `zwuzem` | [share](/pronouns#share): *what they did* | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} names a part of a participant, not a looser one | B |
| `zodozerm` | [one sense](/resume-sense#resume-sense) of a resumed root: *the loyalty you both know* | the `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the content scale's abstract meaning | I |
| `xan` | [clause sequence](/clause-sequence#clause-sequence): *and then* | the only `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} that designates nothing a learner can see | B |
| `zem` | [menu](/joins#choice-e): *optional*, the listener may pick none | *optional* is plain `zem` only; on [inverted menus](/rank-joins#invert-u-stacks) `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the list open | B |
| `zuem` | [standalone](/set-joins#set-joins-with-one-item-or-none): *anything offered* | every other standalone `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} says *as far as I know*; with `zem`, the two exceptions on a [join's endings](/joins#join-endings) | I |
| `aor` | [range](/ranges#ranges) hook: *whose turn it is now* | on the other range hooks `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is one member not named | I |
| `om` | [hook](/extra-noun-hooks#extra-noun-stacked-vowels-and-loose-m): *used by* (*B's*) | the other `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} hooks name a setting | B |
| `hrawum`, `hruwum` | [felt effort](/special-values#special-number-as-verb-and-adverb): *managed to, just*, *tried hard and didn't quite* | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} reports the effort, not a softer margin | A |
| `yemel`, `yalazun` | [reaction](/speech-moves#interjections-reactions): *What a surprise!*; [call](/speech-moves#vocative): *Alazun!* | a `/y/` root word keeps its root's endings, and `/y/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes a call | B |

## Other jobs {#other-jobs}

The same letter can do a different **letter job**: where it sits in the word picks the job.

| Letter | Where | Job | Stage |
|--------|-------|-----|-------|
| [`l`{data-form=form.wordMark.hosted}](/left-bound-adjectives#left-bound-adjectives) after `/ɡ/` | `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} | adjective before the noun | B |
| [`l`{data-form=form.wordMark.hosted}](/clause#extra-nouns) after `/b/` | `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} | completes the host right before it | B |
| [`w`{data-form=form.wordMark.roleMarker}](/pronouns#role-pointers) | after the role letter | closed word: pointer, tag, role compound, say word | B–I |
| [`th`{data-form=form.wordMark.reachSeam}](/label-seams#reach-vowels) mid-word | after the root | `th`{data-form=form.wordMark.reachSeam} seam: [reach](/label-seams#reach-vowels), [sakes](/sakes#word-shape), [viewpoint](/viewpoint#a-side-of-a-facing-person) | I |
| [`x`{data-form=form.wordMark.compoundSeam}](/compounds) mid-word | between roots | two roots, one word | B |
| [`/x/`](/speech-moves#continue-x) first | | continue / sentence glue | B |
| [`-x`{data-form=form.pluralMark.plural}](/plurality#associative) last | after the ending | associates or a group | B |
| [`r`{data-form=form.letter.approximant}](/phonotactics#number-word-exception) after a role letter | `gragel` | starts a number word | I |

`th`{data-form=form.letter.dentalFricative} is one letter. Digit letters also start [digit syllables](/letter-names#letter-names).

<PageBreak />

## Root-tail kinds {#root-kinds}

A root's last consonant suggests the kind of thing. From [root tails](/root-tails#root-tails). The tail is a memory aid only: the grammar doesn't read it. Each kind **echoes** a letter job: it points at a job that letter already has.

| Letter | Kind | Example | Echo | Stage |
|--------|------|---------|-----------------|-------|
| `z`{data-form=form.letter.alveolarFricative} | creatures | `ogoze` *cat* | [`/z/`](/clause#role-letters) who acts | B |
| `y`{data-form=form.letter.palatalGlide} | people | `eboyo` *baby* | [`/y/` + name](/speech-moves#vocative) calls someone | B |
| `m`{data-form=form.letter.labialNasal} | mind and feeling | `evemu` *fear* | [`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}](/word-endings#abstract-m) abstract | B |
| `b`{data-form=form.letter.labialStop} | body and what goes on it | `aheba` *hand* | [`/b/`](/clause#role-letters) the extra piece | B |
| `v`{data-form=form.letter.labiodentalFricative} | doing, playing, moving | `eruvo` *run* | [`/v/`](/clause#role-letters) the action | B |
| `h`{data-form=form.letter.glottalFricative} | places and fixtures | `ohaha` *house* | [`/h/`](/clause#role-letters) where | B |
| `l`{data-form=form.letter.lateral} | nature and raw stuff | `edalo` *tree* | [`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}](/word-endings#concrete-l) concrete | B |
| `d`{data-form=form.letter.alveolarStop} | food, drink, kitchen | `alede` *apple* | [`/d/`](/clause#role-letters) what is done to | B |
| `w`{data-form=form.letter.labialGlide} | tools | `anewu` *knife* | [`/w/`](/clause#role-letters) detail on the next word (cue: *with*) | B |
| `g`{data-form=form.letter.velarStop} | signs and marks | `ewugu` *warning* | [`/ɡ/`](/clause#role-letters) a mark on something | B |
| `r`{data-form=form.letter.approximant} | counting, time, money | `ugoro` *clock* | `r`{data-form=form.letter.approximant} after a role letter starts a [number](/numbers#counts) | B |
| `n`{data-form=form.letter.alveolarNasal} | titles, paper, named sports | `unona` *newspaper*, `ezuna` *soccer* | [`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}](/word-endings#named-n-beginner) the name ending | B |
