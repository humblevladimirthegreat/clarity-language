---
pageClass: cheat-sheet
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost (src/english-helper/load.ts)
Inbound links: npm run page-refs -- cheat-sheets/word-shape-clause.md
-->

<PrintButton />

# Word shape and clause cheat sheet {#word-shape-clause-cheat-sheet}

This sheet summarizes [word endings](/word-endings), [the clause](/clause), [predication](/predication), and [mid-word `x`{data-form=form.wordMark.compoundSeam}](/compounds). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## Word shape {#word-shape}

In a sentence: **role letter + root + ending**. As a [citation](/word-endings#citation-forms): root + ending. A [greeting](/word-endings#greeting) is `SELFn.`

### Endings {#endings}

| Ending | Means | Example | English | Stage |
|--------|-------|---------|---------|-------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | [first mention, everyday kind](/word-endings#concrete-l) | `azozol` | *swan* | B |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | [first mention, published abstract](/word-endings#abstract-m) | `azozom` | *grace* | B |
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | [a name](/word-endings#named-n-beginner) | `azozon` | *Azozon* | B |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | [the same one again](/pronouns#resume-r) | `zazozor` | *Azozon* (again) | B |
| `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} | [one of a name](/proper-names#name-instance--ln) | `dazozoln` | *an Azozon* | I |
| `-lnx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance+form.pluralMark.plural} | [some of a name](/proper-names#name-instance--ln) | `dazozolnx` | *some Azozons* | I |
| `-x`{data-form=form.pluralMark.plural} after any of these | [associates, or a group](/plurality#associative) | `zazozonx` | *Azozon and associates* | B |

### What `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names, by role {#n-by-role}

`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} says the thing bears the name; the [role](/proper-names#proper-name--n) says the job.

| Role | `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} there | Stage |
|------|--------------|-------|
| `/z/` `/d/` `/b/` | [a named person, place, work, or brand](/proper-names#proper-name--n) | I |
| `/v/` | a named event or rite | I |
| `/ɡ/` | a named style or brand | I |
| `/w/` | a named scale or grade | I |
| `/h/` | a named standard or frame | I |
| `/y/` | [call this named person](/proper-names#proper-name--n) | I |

### Names of more than one word {#long-names}

| Shape | Example | English | Stage |
|-------|---------|---------|-------|
| [Full name](/proper-names#multipart-names): given name, then family name on `/ɡ/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | `zalon golowon vowurol.` | *Alon Olowon walks.* | I |
| [Full name](/proper-names#multipart-names) as a citation, and its resume | `alon golowon`; `zalon golowon`; `zalor` | *Alon Olowon*; *Alon* (the same person) | I |
| [Hyphenated name](/proper-names#multipart-names): roots joined by mid-word `x`{data-form=form.wordMark.compoundSeam} | `zaloxolowon vowurol.` | *Aloxolowon walks.* | I |
| [One of a full name](/proper-names#name-instance--ln) | `zaloln golowon` | *someone named Alon Olowon* | I |
| [Titled phrase](/proper-names#titled-phrases): `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on the hook, join, or span that packages it | `dedudal en dogudal` | *Coffee-Instead-of-Tea* (a cafe) | I |
| [Country and tradition](/proper-names#countries-traditions) on `azabana` | `azabanan` / `gazabanam` / `dazabanal` | *Japan* / *Japanese* / *a Japanese flag* | I |

<PageBreak />

## Reading mid-word `x`{data-form=form.wordMark.compoundSeam} {#x}

After the role letter, look at both sides of the *first* `x`{data-form=form.wordMark.compoundSeam}. A role word is not one of these: it opens with `w`{data-form=form.wordMark.roleMarker}, a reach vowel, and a part consonant (`zwuzeduyol`, `zwuzer`).

<!-- cheat-sheet: word-shape-clause -->
| Left of `x`{data-form=form.wordMark.compoundSeam} | Right of `x`{data-form=form.wordMark.compoundSeam} | Reading | Example | Stage |
|-----------------|------------------|---------|---------|-------|
| [full root](/compound-families#families-by-shape) | full root | one ordinary compound | `zuwedaxubudal` *peanut butter*; `zaloxolowon` (a hyphenated name) | B |
| [name](/conversation-length#conversation-length) | `a`{data-form=form.vowelSeries.open} / `o`{data-form=form.vowelSeries.back} / `e`{data-form=form.vowelSeries.front} / `u`{data-form=form.vowelSeries.close}, then `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | conversation length | *Azozon, I have time* | I |
| [longer root](/compound-families#families-by-shape) | `a`{data-form=form.vowelSeries.open} / `e`{data-form=form.vowelSeries.front} / `o`{data-form=form.vowelSeries.back} / `u`{data-form=form.vowelSeries.close} | [ability](/can-and-cant#ability) | *can't sing right now* | I |
| [hook vowels](/hook-compounds#hook-prefixes), maybe `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | a stem | hook prefix | `guoxuvuvul` *anti-fighting*; `gamxohalal` *mid-ocean* | A |
| [hook vowels](/hooked-joins#hooked-joins), maybe `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | a join: vowels and an ending | hooked join, landmark after it | `zexual blohahal` *everyone at the house* | A |

Mid-word `th`{data-form=form.wordMark.reachSeam} is another family: a sake root and a vowel (`guwathal`), any other root and a vowel ([label reach](/label-seams#reach-vowels)), or a direction root and a facing person (`gewuhothazozon`). After a sake root, root-shaped letters are always the emotion tail.

### One thing or two {#one-or-two}

<!-- cheat-sheet: word-shape-clause -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [two words](/compounds#compound-vs-separate) | two things, or a property marked another way | `zohowel zurewel zam` *a hammer and a wrench*; `zodozel gobulol` *a blue dog* | B |
| [`x`{data-form=form.wordMark.compoundSeam} in the middle](/compounds#compound-vs-separate) | one thing; both roots audible | `gagamaxolamal` *in love* (the crush kind); `zuwedaxubudal` *peanut butter*; `zazozoxalazun` (one person) | B |
| [dictionary word](/compounds#compound-vs-separate) | one familiar kind, one entry | `zerulalogobal` *raincoat*; `zoheleboral` *doorbell* | B |

A dictionary compound joins its two roots with the left root's ending (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} everyday, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract), never `x`{data-form=form.wordMark.compoundSeam}. If the pairing is not listed, join them with `x`{data-form=form.wordMark.compoundSeam} or use two words.

<!-- cheat-sheet: word-shape-clause -->
| Ageben | English | Stage |
|--------|---------|-------|
| [`zoheleboral`](/compounds#dictionary-compounds) | *doorbell* | B |
| [`zuzahalanal`](/compounds#dictionary-compounds) | *textbook* | B |
| [`zerulalogobal`](/compounds#dictionary-compounds) | *raincoat* | B |
| [`zahuyayel`](/tail-suffixes#tail-suffixes) | *friend* (*hug* + a person tail, no second root) | A |
| [`zebahehal`](/tail-suffixes#tail-suffixes) | *bedroom* (*bed* + a place tail) | A |

With more pieces, keep the English order in one word, with the kind as the last root (`zogudaxedudaxowulan` *Coffee-Tea-Water*, one named shop).

<PageBreak />

### Conversation length {#conversation-length}

Name + `x`{data-form=form.wordMark.compoundSeam} + one vowel + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, on a greeting or a call. A name with this vowel is a bid, your offer of how much time you have. At arrival it says how long you expect to talk; at departure, how soon you leave. The lesser bid sets the shared limit.

<!-- cheat-sheet: word-shape-clause -->
| Form | At arrival | At departure | Stage |
|------|------------|--------------|-------|
| [`SELFxan`](/conversation-length#conversation-length) | open-ended: *we can stay* | none | I |
| [`SELFxon`](/conversation-length#conversation-length) | a few minutes | leaving soon | I |
| [`SELFxen`](/conversation-length#conversation-length) | one slot: *one ask or comment* | about to leave | I |
| [`SELFxun`](/conversation-length#conversation-length) | passing | leaving right now | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Arriving](/conversation-length#conversation-length) | `SELFxan.` | *I have time; we can stay.* | I |
| [Calling with a bid](/conversation-length#conversation-length) | `yalazuxon.` | *Alazun, I have a few minutes.* | I |
| [The other bid](/conversation-length#conversation-length) | `alazuxen.` | *Alazun here. I only have time for one thing.* | I |
| [Leaving soon](/conversation-length#conversation-length) | `SELFxon.` | *I'm leaving soon.* | I |

## The clause {#clause}

### Role letters {#role-letters}

From the [role letters](/clause#role-letters) table.

| Letter | Job | Stage |
|--------|-----|-------|
| [`/z/`](/clause#role-letters) | subject: who acts | B |
| `/d/` | direct object: who is acted on | B |
| `/b/` | extra noun: recipient, or the piece after a relation word | B |
| `/v/` | verb: the action | B |
| `/ɡ/` | adjective: a property of the noun before it | B |
| `/w/` | extra detail on the next `/ɡ/`, `/h/`, or `/th/` word | B |
| `/h/` | adverb: how, when, where | B |
| `/th/` | stance: how sure, how known, why, as if | B |

Calls and the words that connect a sentence to the one before it use [`/y/`](/speech-moves) and [`/x/`](/dependents).

<PageBreak />

### Default order and moving words {#order}

| Rule | Example | English | Stage |
|------|---------|---------|-------|
| [Subject, verb](/clause#who-acts-and-the-action) | `zodozel vowurol.` | *A dog walks.* | B |
| [Subject, object, verb](/clause#direct-object-d) | `zodozel dogozel vayebel.` | *A dog sees a cat.* | B |
| [`/h/` and `/th/` go anywhere](/clause#adverbs-h) | `zodozel hadurom vowurol.` | *A dog walks hastily.* | B |
| [Leave out the subject](/no-subject#no-subject): nobody is named as the doer | `dazozon vayebel.` | *Azozon was seen.* | B |
| [Moving words keeps who did what](/clause#direct-object-d) | `dogozel zodozel vayebel.` | *A dog sees a cat.* | B |
| [Default order by speech act](/speech-moves#act-word-order): question verb second, command verb first, prohibition verb late | `yel zazozon vabuvul dubogal.` · `yol vabuvul dubogal.` · `yul dubogal vabuvul.` | *Does Azozon punch the box?* · *Punch the box!* · *Don't punch the box.* | B |
| [Fill-ask: blank first](/questions#fill-ask) | `yel dar zazozon vayebel.` | *What does Azozon see?* | B |
| [Contrast one word with `&`](/tone-marks#emphasis-and-clefts) | `&zazozon dogozel vayebel.` · `zazozon &dogozel vayebel.` · `zazozon dogozel &vayebel.` | *It was Azozon who saw the cat.* · *It's a cat that Azozon sees.* (not something else) · *Azozon sees the cat.* (rather than doing something else to it) | I |
| [Cleft with no contrast: plain sentence](/tone-marks#emphasis-and-clefts) | `zazozon dogozel vayebel.` | *It's a cat that Azozon sees.* (answering *what?*) | I |

### Describing words {#describing}

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Adjective after the noun](/clause#adjectives-ɡ) | `zodozel gonumul vowurol.` | *An angry dog walks.* | B |
| [Adjective before the noun](/left-bound-adjectives#left-bound-adjectives): `l`{data-form=form.wordMark.hosted} after `/ɡ/` | `glonumul zodozel` | *an angry dog* | B |
| [Detail on an adjective](/clause#adjective-detail-w) | `zodozel welazem gonumul vowurol.` | *A very angry dog walks.* | B |
| [Stance on the whole claim](/clause#stance-th) | `thevemem zodozel vowurol.` | *I doubt a dog is walking.* | B |

<PageBreak />

### Degree words {#degree}

| Slot | Words | English | Stage |
|------|-------|---------|-------|
| [`/w/`](/very-and-slightly#grading-a-quality), before an adjective or adverb | `welazem` | *very* | B |
| | `wohalal` | *extremely* | I |
| | `wamezem` | *slightly* | I |
| | `wadowem` | *quite* | I |
| | `wuhuram` | *completely* | I |
| | `waburom` | *sort of* | I |
| [`/h/`](/very-and-slightly#grading-the-action), on the verb | `haburom` | *kind of* | I |
| [`/h/`](/restrictors#again), on the verb | `herugom` | *again* | B |

### The extra noun `/b/` {#extra-noun}

Tell the two jobs apart by the word right before the `/b/` word.

| Right before `/b/` | Job | Example | English | Stage |
|--------------------|-----|---------|---------|-------|
| a `/ɡ/`, `/h/`, or `/th/` word | [completes that word](/clause#extra-nouns) (the host) | `hewem blazozon` | *like Azozon* | B |
| anything else | [who receives](/clause#extra-nouns) (at most one) | `zazozon vezuyol balazun.` | *Azozon tells Alazun.* | B |
| a host, with `/w/` first | [`/w/` stays before the host](/clause#extra-nouns) | `welazem hewem blazozon` | *very like Azozon* | B |
| a host's `/b/`, then `/ɡ/` | [describes the extra noun](/longer-chains#complex-chaining) | `zagayul gorel blazozon guzemel` | *a guard who is the same person as sleepy Azozon* | I |
| two relations on one noun | [put one before with `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}](/longer-chains#complex-chaining) | `glorel blazozon zagayul gorel blebayol` | *a guard who is both Azozon and the police officer* | I |

A [hook](/longer-chains#complex-chaining) followed by `/b/` means *in* / *at* / *for*, not the person who receives.

<PageBreak />

## Predication {#predication}

Ageben has no word for *is*. The kind of claim comes from the pattern.

### Saying what someone is {#is}

| Job | Pattern | Example | English | Stage |
|-----|---------|---------|---------|-------|
| [Quality](/predication#classification-property) | noun + `/ɡ/` | `zazozon gamahum.` | *Azozon is challenging.* | B |
| [Belonging](/predication#classification-property) | noun + `/ɡ/` on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | `zazozon gazabanam.` | *Azozon is Japanese.* | B |
| [Kind or role](/predication#classification) | noun + kind on `/ɡ/` | `zazozon godozel.` | *Azozon is a dog.* | B |
| [In the middle of an event](/predication#in-progress) | noun + event root on `/ɡ/` | `zazozon gowurol.` | *Azozon is walking.* | B |
| [Something exists](/predication#existence) | a new noun + `vuzuvem` | `zodozel vuzuvem.` | *There is a dog.* | B |
| [Same person](/predication#identity) | `gorel` + `/b/`, side by side | `zalazun gorel blazozon.` | *Alazun is Azozon.* (one person, two names) | B |
| [Same one again](/predication#identity) | `gorel`, no `/b/` | `zalazun danal gorel varuyol.` | *Alazun is writing the same book.* (the book already mentioned) | B |
| [Basically the same](/label-reach#identity-endings) | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | `zalazun gorem blazozon` | *Alazun is basically Azozon.* | I |
| [Basically the same one again](/label-reach#identity-endings) | `gorem`, no `/b/` | `zahelan danal gorem varuyol.` | *Ahelan is writing basically the same book.* | I |
| [Not the same](/label-reach#identity-endings) | `gul` after the pair | `zalazun gorel blazozon gul` | *Alazun is not Azozon.* | I |
| [The one who is Azozon](/label-reach#identity-endings) | inside a noun phrase | `zeyel gorel blazozon` | *the person who is Azozon* | I |

A noun plus a `/ɡ/` word is a [property](/predication#existence) whatever the noun's ending: `zodozel gelazem.` is *A dog is big*, and `zodozer gelazem.` is *The dog is big*. A new noun still introduces its thing.

### Hedging, denying, commanding {#packaging}

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Not](/label-reach#how-firmly-a-kind-holds) | `zazozon godozel gul.` | *Azozon is not a dog.* | I |
| [Always](/label-reach#how-firmly-a-kind-holds) | `zazozon godozel hual` | *Azozon is always a dog.* | I |
| [Never](/label-reach#how-firmly-a-kind-holds) | `zazozon godozel gul hual` | *Azozon is never a dog.* | I |
| [Sort of](/label-reach#how-firmly-a-kind-holds) | `zazozon waburom godozel.` | *Azozon is something of a dog.* | I |
| [Be ADJ!](/more-turn-words#command-property) | `yol guyulom.` | *Be careful!* | I |
| [Don't be ADJ](/more-turn-words#command-property) | `yul` + `/ɡ/` | | I |

<PageBreak />

### How far a label reaches {#label-reach}

Root, mid-word `th`{data-form=form.wordMark.reachSeam}, a reach vowel, then the ending. It goes on `/ɡ/`, `/z/`, `/d/`, `/b/`, `/v/`, and `/h/`. A [role word](/label-seams#reach-role) writes the same vowels right after its `w`{data-form=form.wordMark.roleMarker}.

| Vowel | Reach | Example | English | Stage |
|-------|-------|---------|---------|-------|
| [`thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close}](/label-seams#reach-occasion) | this episode | `zazozon venumuthul.` | *Azozon said something untrue this once.* | I |
| [`tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back}](/label-seams#reach-occupation) | a practiced role | `zazozon venumuthol.` | *Azozon says untrue things as their craft.* | I |
| [`the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}](/label-seams#reach-relative) | this pair (`/b/` follows) | `zazozon gulayethem blalazun.` | *Azozon is a stranger to Alazun.* | I |
| [`tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open}](/label-seams#reach-type) | a type across scenes | `zalazun ganomuthal.` | *Alazun is an anxious type.* | I |

[Stacked reach](/label-seams#reach-stacks): pairs that start with `u`{data-form=form.vowelSeries.close} read like *everything but* (every scene, the second vowel set aside); the others read like hooks (*over*, *using*, *toward*).

| Vowel | Reach | English | Stage |
|-------|-------|---------|-------|
| `thae`{data-form=form.wordMark.reachSeam+form.vowelSeries.openFront} | the situation, not the person (*over*) | *angry, but it's the situation* | I |
| `thao`{data-form=form.wordMark.reachSeam+form.vowelSeries.openBack} | using the role for a purpose | *playing the teacher* | I |
| `thoe`{data-form=form.wordMark.reachSeam+form.vowelSeries.backFront} | toward the role | *becoming a teacher* | I |
| `thua`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeOpen} | type, except this episode | *a teacher type, except this time* | I |
| `thue`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeFront} | type, except this pair | *a teacher type, except with Alazun* | I |
| `thuo`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeBack} | as themselves, not in that role | *not as a teacher* (off duty) | I |

## Don't mix up {#dont-mix-up}

| This | vs | That |
|------|----|------|
| `zazozon godozel.` *Azozon is a dog* ([kind](/predication#classification)) | | `zalazun gorel blazozon.` *Alazun is Azozon* ([one person, two labels](/predication#identity)) |
| `hewem blazozon` *like Azozon* ([`/b/` completes a host](/clause#extra-nouns)) | | `zazozon vezuyol balazun.` *Azozon tells Alazun* ([`/b/` receives](/clause#extra-nouns)) |
| `zodozel vuzuvem.` *There is a dog* ([it is there](/predication#existence)) | | `zodozel gelazem.` *A dog is big* ([what it is like](/predication#existence)) |
| `zazozon vowurol.` *Azozon walks* ([the verb](/clause#who-acts-and-the-action)) | | `zazozon gowurol.` *Azozon is walking* ([under way](/predication#in-progress)) |
| `dazozon vayebel.` *Azozon was seen* ([no subject named](/no-subject#no-subject)) | | `zeyel zar` *someone did it* ([an unnamed someone](/joins#unspecified-member-r-phrase)) |
| `dazozol` *a swan* ([`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}](/proper-names#proper-name--n)) | | `dazozoln` *an Azozon* ([`-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance}: one of the name](/proper-names#name-instance--ln)) |
| `zerulalogobal` *raincoat* ([a dictionary word](/compounds#dictionary-compounds)) | | `zuwedaxubudal` *peanut butter* ([glued with `x`{data-form=form.wordMark.compoundSeam}](/compounds#compound-vs-separate)) |
