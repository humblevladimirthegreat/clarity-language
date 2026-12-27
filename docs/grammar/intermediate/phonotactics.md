---
band: intermediate
checkpoint:
  path: 41
  status: skip
  notes: "Not translation: word shape, like `phonology.md`"
movedFrom:
  - from: /phonology.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #phonotactics-word-shape: 10 grammar row cites (src/grammar/)
- #phonotactics: 18 grammar row cites (src/grammar/)
- #number-word-exception: 33 grammar row cites (src/grammar/)
- #syllabic-l: 7 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- phonotactics.md
-->

# Word shape {#word-shape}

This page lays out the full shape of a content word, part by part. It then gives the one exception, the number word, and the one beat you say with no vowel letter.

### Phonotactics (word shape)
<a id="phonotactics"></a>
<!-- Agent summary: content word = one lowercase word (a capital reads as its lowercase letter, phonology#phonology), parts in this order: role letter; optional `l`{data-form=none} after `g`{data-form=form.roleLetter.adjective} (`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}, adjective before its noun) or after `b`{data-form=form.roleLetter.extraNoun} (`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, hosted extra noun); root(s), each V(CV)+; mid-word `x`{data-form=form.wordMark.compoundSeam} = compound seam; mid-word `th`{data-form=form.wordMark.reachSeam} = `th`{data-form=form.wordMark.reachSeam} seam, three families: sake + vowel (`thunatham`), other root + reach vowel or stack (label reach, `gonumuthul`), direction root + facing person (the one whose left or front it names; viewpoint lateral); dictionary compound = one stem, no `x`{data-form=form.wordMark.compoundSeam}; ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; optional plural `-x`{data-form=form.pluralMark.plural} after the ending; a stand-in ends `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen}. Edge table = every word edge and every mid-word close: word-final `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} (one of a name), `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural} / `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} / `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} / `-lnx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance+form.pluralMark.plural}, `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} (stand-in or pinned resume), `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} (stand-in pointing back), `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed} (names a kind of content); mid-word only `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} before `x`{data-form=form.wordMark.compoundSeam} (hook prefix's `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} zone; approximate numeric prefix), `m`{data-form=form.letter.labialNasal} or `r`{data-form=form.letter.approximant} before `x`{data-form=form.wordMark.compoundSeam} (hooked join: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} zone or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} point-back), the syllabic `l`{data-form=none} of `blr`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted+'r'} / `blw`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted+form.wordMark.roleMarker} (a held beat, not a close), consonant runs in a place-name root. Any other consonant inside a word starts a syllable; `l`{data-form=none} and `r`{data-form=none} inside a root always have a vowel after them (`zobulol` = `z`{data-form=form.roleLetter.subject} + `obulo` + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}). One pronunciation per spelling. Vowel stack (some short grammar words) = two vowels side by side, two syllables, alphabetical order (`u`{data-form=none}, `a`{data-form=none}, `o`{data-form=none}, `e`{data-form=none}) → six: `ua`{data-form=none}, `uo`{data-form=none}, `ue`{data-form=none}, `ao`{data-form=none}, `ae`{data-form=none}, `oe`{data-form=none}. Each vowel keeps its pitch → the three `u`{data-form=none} stacks fall, the other three rise; a `u`{data-form=none} stack is usually the undo or set-aside member of its family; direction and vowels disagree → trust the vowels. `x`{data-form=form.roleLetter.joiner} at the start of a word = the continue prefix, not a compound seam. -->

Every content word you met in Beginner, apart from a [citation](/word-endings#citation-forms), had a role letter, a root, and one of the endings `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `zazozon` is `z`{data-form=form.roleLetter.subject} + `azozo` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. Some had another part as well, such as the `l`{data-form=none} of a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective or a plural `-x`{data-form=form.pluralMark.plural}. The table below gives the full shape, part by part in the order the parts come, so you can split any content word into its parts. However many parts it has, you write it as one lowercase word with no spaces. A capital in it means nothing extra: read it as the same letter in lowercase ([phonology](/phonology)).

<!-- cheat-sheet: sounds-spelling -->
| Ageben | Use | English |
|--------|-----|---------|
| Role letter | first letter | role in the clause (subject, verb, …) |
| Optional `l`{data-form=none} after `/ɡ/` | adjective before the noun | `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} looks ahead to the next noun |
| Optional `l`{data-form=form.wordMark.hosted} after `/b/` | [hosted extra noun](/clause#extra-nouns) | `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} completes the word right before it |
| Root(s) **V(CV)+** | content | start with a vowel; each later consonant starts a new syllable |
| Mid-word `x`{data-form=form.wordMark.compoundSeam} | productive compound seam | joins two roots inside one word |
| Mid-word `th`{data-form=form.wordMark.reachSeam} | `th`{data-form=form.wordMark.reachSeam} seam, three families | joins a sake to its stance vowel ([sakes](/sakes)), another root to a [reach vowel](/label-seams#reach-vowels) or stack, or a direction root to a facing person, the one whose left or front the word names (a viewpoint lateral) |
| Dictionary stem (no `x`{data-form=form.wordMark.compoundSeam}) | dictionary compound | one long simple-looking root (`ebaheha` *bedroom*) |
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | [word ending](/word-endings) | audible end of the content word |
| Optional `-x`{data-form=form.pluralMark.plural} | [plural](/plurality) after the ending | the last letter of the word (every word edge is in the table below) |
| Stand-in `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} | [dependent clauses](/dependents#dependent-clauses) | word-final `rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} |

Here are words from Beginner split that way. Between them they use every row of the table:

| Word | Parts | Example |
|------|-------|---------|
| `glonumul` | `g`{data-form=form.roleLetter.adjective} + `l`{data-form=none} + `onumu` + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | *angry*, before its noun: `glonumul zodozel` *an angry dog* |
| `blazozon` | `b`{data-form=form.roleLetter.extraNoun} + `l`{data-form=form.wordMark.hosted} + `azozo` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | *Azozon*, completing the word right before it: `hewem blazozon` *like Azozon* |
| `zodozexohahal` | `z`{data-form=form.roleLetter.subject} + `odoze` + `x`{data-form=form.wordMark.compoundSeam} + `ohaha` + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | *a dog house*, two roots with one role letter and one ending |
| `thunatham` | `th`{data-form=form.roleLetter.stance} + `una` + `th`{data-form=form.wordMark.reachSeam} + `a`{data-form=form.vowelSeries.open} + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | *that serves autonomy*, a sake root joined to its stance vowel |
| `zebahehal` | `z`{data-form=form.roleLetter.subject} + `ebaheha` + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | *a bedroom*, a dictionary compound with no `x`{data-form=form.wordMark.compoundSeam} to split at |
| `zogozelx` | `z`{data-form=form.roleLetter.subject} + `ogoze` + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} + `-x`{data-form=form.pluralMark.plural} | *some cats*, with the plural `-x`{data-form=form.pluralMark.plural} after the ending |
| `darl` | `d`{data-form=form.roleLetter.object} + `a`{data-form=parser.STAND_IN_CONSTRUCTIONS.that} + `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} | *that …*, a stand-in for a dependent clause |

In `thunatham` the first `th`{data-form=form.roleLetter.stance} is the role letter and the second is the seam. You can tell them apart by position, because a seam is always in the middle of a word.

A `th`{data-form=form.wordMark.reachSeam} seam comes in three families. After a sake it takes the stance vowel, as in `thunatham`. After another root it takes a reach vowel or a stacked pair of them, as in `gonumuthul` *angry this time*. After a direction root it takes a facing person, which makes a viewpoint lateral (a later page teaches it).

A syllable ends with a consonant at the end of the word, and in the middle of a word only in the few places the next table lists. It gives every way a word can end and every consonant that may close a syllable inside a word:

| Edge | Where | What it is |
|------|-------|------------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | word-final | the [word ending](/word-endings) |
| `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} | word-final | one of a name: one thing the name applies to, in place of `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} |
| `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural} / `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} / `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} / `-lnx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance+form.pluralMark.plural} | word-final | the [plural](/plurality) `-x`{data-form=form.pluralMark.plural} after the ending |
| `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} | word-final | a stand-in for a [dependent clause](/dependents#dependent-clauses), or a resume pinned to one sense of a root (`-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} its concrete sense, `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} its abstract sense) |
| `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} | word-final | a stand-in that points back to a claim; the only word-final `th`{data-form=none} |
| `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed} | word-final | a word that names a kind of content (*a statement*, *a question*) rather than standing in for one |
| `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} before `x`{data-form=form.wordMark.compoundSeam} | mid-word | after the hook vowels of a hook prefix (a hook joined to a stem by `x`{data-form=form.wordMark.compoundSeam}), where `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} gives the hook's looser `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} reading, the zone (*near* rather than *at*) <!-- D-57 --> |
| `m`{data-form=none} before `x`{data-form=form.wordMark.compoundSeam} | mid-word | after the number body of a numeric prefix (a number joined to a root by `x`{data-form=form.wordMark.compoundSeam}), where `m`{data-form=none} makes the number approximate (*about three*) <!-- D-57 --> |
| `m`{data-form=form.letter.labialNasal} or `r`{data-form=form.letter.approximant} before `x`{data-form=form.wordMark.compoundSeam} | mid-word | after the hook vowels of a hooked join (a hook joined to a join by `x`{data-form=form.wordMark.compoundSeam}, bounding who counts): `m`{data-form=form.letter.labialNasal} for the hook's `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} zone, `r`{data-form=form.letter.approximant} to point back to a landmark already named <!-- design-decisions: Hooked joins --> |
| `l`{data-form=none} of `blr`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted+'r'} / `blw`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted+form.wordMark.roleMarker} | mid-word | a syllabic `l`{data-form=none} (below), a beat of its own held like a vowel, so it closes nothing <!-- D-51 --> |
| Consonant runs | mid-word | inside a place-name root, kept from the English name |

Any other consonant inside a word starts a syllable. <!-- D-56 --> `l`{data-form=none} and `r`{data-form=none} are endings too, so you might expect one in the middle of a word to close a syllable. Inside a root they always have a vowel after them, so they start a syllable there: `zobulol` is role letter `z`{data-form=form.roleLetter.subject}, root `obulo`, ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, said *zo-bu-lol*, and only the last `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is the ending. Each spelling has only one pronunciation.

Some short grammar words put two vowels side by side, a **vowel stack** (a join such as `ua`{data-form=parser.JOIN_SERIES.everythingBut}). A stack always puts its vowels in alphabetical order (`u`{data-form=none}, `a`{data-form=none}, `o`{data-form=none}, `e`{data-form=none}): `u`{data-form=none} comes first and `e`{data-form=none} comes last. That gives six stacks: `ua`{data-form=none}, `uo`{data-form=none}, `ue`{data-form=none}, `ao`{data-form=none}, `ae`{data-form=none}, and `oe`{data-form=none}. The two vowels stay two separate syllables.

Each vowel keeps its [pitch](/phonology#vowel-pitch) in a stack: `a`{data-form=none} is low, `o`{data-form=none} mid-low, `e`{data-form=none} mid-high, and `u`{data-form=none} high. That means you say a stack as two notes. Alphabetical order starts on the highest vowel, `u`{data-form=none}, goes to the lowest, `a`{data-form=none}, and then goes up through `o`{data-form=none} and `e`{data-form=none}, so some stacks fall and the others rise:

| Stack | Pitch | Contour |
|-------|-------|------|
| `ua`{data-form=none} | high → low | big fall |
| `uo`{data-form=none} | high → mid-low | medium fall |
| `ue`{data-form=none} | high → mid-high | small fall, high |
| `ao`{data-form=none} | low → mid-low | small rise, low |
| `ae`{data-form=none} | low → mid-high | medium rise |
| `oe`{data-form=none} | mid-low → mid-high | small rise, mid |

The three stacks that start with `u`{data-form=none} fall, and the other three rise (cue: a fall means `u`{data-form=none}). In grammar words a `u`{data-form=none} stack is usually the *undo* or *set aside* member of its family, so you can hear which side a stack is on from its direction alone, before the second vowel is clear. You've said one such pair already: `yaol` *yes* rises, and `yuol` *no* falls. Pitch is optional, so the direction only confirms what the vowels say; when the two disagree, trust the vowels.

**Related form:** an `x`{data-form=form.roleLetter.joiner} at the start of a word is not a compound seam. That word carries the [continue](/speech-moves#continue-x) prefix, which adds a sentence to the speech move you already started, as in `xahom` *therefore*. A seam `x`{data-form=form.wordMark.compoundSeam} always has a root on each side of it.

### Number-word exception {#number-word-exception}
<!-- Agent summary: number word = `r`{data-form=none} right after the role letter; ordinary words never have that cluster (their roots start with a vowel) → role letter + `r`{data-form=none} = a number is coming (`gonumul` angry vs `gragel` three). Marker = `ra`{data-form=form.numberMarker.plus}, `ru`{data-form=form.numberMarker.minus}, `re`{data-form=form.numberMarker.label} or `ro`{data-form=form.numberMarker.rank} (`ru`{data-form=form.numberMarker.minus} = below zero, taught later): `gragel` = `g`{data-form=form.roleLetter.adjective} + `ra`{data-form=form.numberMarker.plus} + digit `ge`{data-form=form.digit.three} + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. Count from the end: `#-` before the digits, spelled and spoken `ruo`{data-form=form.numberMarker.rankFromEnd}; its two vowels = two syllables. Code (marker `re`{data-form=form.numberMarker.label}): may hold letters as well as digits, spelled aloud one letter name at a time; its body may break the word shape two ways: a vowel letter after a short break written `'` (`zre'ebal`), and then two vowels side by side, even the same vowel twice (`zre'e'el`). A code never sounds like a root (role letter + `r`{data-form=none} comes first). `'` only inside a code. -->

When English says *how many* or *which place*, Ageben uses a [number word](/numbers). A number word puts `r`{data-form=none} right after the role letter. Ordinary words never have that cluster, because their roots start with a vowel, so a role letter followed directly by `r`{data-form=none} tells you a number is coming. Compare `gonumul` *angry* with `gragel` *three*: after the `g`{data-form=form.roleLetter.adjective}, the first word has the vowel that starts its root, and the second has `r`{data-form=none}.

The `r`{data-form=none} and the vowel after it are the marker, which is `ra`{data-form=form.numberMarker.plus}, `ru`{data-form=form.numberMarker.minus}, `re`{data-form=form.numberMarker.label}, or `ro`{data-form=form.numberMarker.rank}. You've used three of them: `ra`{data-form=form.numberMarker.plus} on a count (`gragel` *three*), `ro`{data-form=form.numberMarker.rank} on a rank (`grogel` *third*), and `re`{data-form=form.numberMarker.label} on a code (`gregel`, written `g_3`). `ru`{data-form=form.numberMarker.minus} marks a number below zero, which comes later. To count from the end, write `#-` before the digits; it is spelled and spoken `ruo`{data-form=form.numberMarker.rankFromEnd}. As in a vowel stack, the two vowels stay two separate syllables.

> `zogozelx gragel vuzuvem.`
>
> [z-cat-x | g-three] | v-exist
>
> "There are three cats."

`gragel` is `g`{data-form=form.roleLetter.adjective} + `ra`{data-form=form.numberMarker.plus} + digit `ge`{data-form=form.digit.three} + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}.

A code (marker `re`{data-form=form.numberMarker.label}) may hold letters as well as digits, and you spell it aloud one letter name at a time. The part that holds them may break the ordinary word shape in two ways. A vowel letter comes after a short break, written **`'`**: `zre'ebal` is `z`{data-form=form.roleLetter.subject} + `re`{data-form=form.numberMarker.label} + `'e` + `ba`{data-form=form.digit.one} + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, the letter `e`{data-form=form.letter.frontVowel} and then the digit 1. Two vowels may then sit side by side, even the same vowel twice: `zre'e'el` spells the letter `e`{data-form=form.letter.frontVowel} twice, so one `e`{data-form=form.letter.frontVowel} comes right after another.

The role letter plus `r`{data-form=none} already tells you a number is coming, so a code never sounds like a root. You'll meet the `'` only inside a code.

### Syllabic `l`{data-form=none} {#syllabic-l}
<!-- Agent summary: a hosted extra noun writes `l`{data-form=form.wordMark.hosted} after its `b`{data-form=form.roleLetter.extraNoun}. Before a vowel → `bl`{data-form=none} is one ordinary start of a beat (`blazozon`). When the hosted word is a number (`r`{data-form=none} next) → the `l`{data-form=none} is a beat of its own, like the end of English *bottle*, and `r`{data-form=none} starts the next beat (`bragel` /bɹä.ɡe̞l/ vs `blragel` /bl̩.ɹä.ɡe̞l/ = *bl-ra-gel*). So no syllable inside the word ends on a consonant (the edge table counts it as a held beat, not a close), and the consonant that closes the last beat still ends the word. The only beat with no vowel letter; it can be held like a vowel. -->

A [hosted extra noun](/clause#extra-nouns), the `/b/` word that completes the relation word right before it, has `l`{data-form=form.wordMark.hosted} after its `b`{data-form=form.roleLetter.extraNoun}. Before a vowel, `bl`{data-form=none} is one ordinary start of a beat (`blazozon` /blä.zo̞.zo̞n/). A number word has no vowel there, because its `r`{data-form=none} comes next. When the hosted word is a number, say the `l`{data-form=none} as a beat of its own, like the end of English *bottle* <IpaPlay file="En-us-bottle.mp3" label="bottle" />. The `r`{data-form=none} then starts the next beat as usual.

The table sets a plain `/b/` number word beside the same word with the `l`{data-form=form.wordMark.hosted}. The dot in the second row marks where one beat ends and the next starts:

| Ageben | IPA |
|--------|-----|
| `bragel` | /bɹä.ɡe̞l/ |
| `blragel` | /bl̩.ɹä.ɡe̞l/ |

Spelled out beat by beat, `blragel` is *bl-ra-gel*.

Because the `l`{data-form=none} is a beat of its own, no syllable inside the word ends on a consonant. That's why the [table of word edges](#phonotactics) lists it as a held beat that closes nothing. As in [Phonology](/phonology#word-edges), the consonant that closes the last beat tells the listener the word has ended.

This is the only beat with no vowel letter. You can hold it as you would a vowel.

Audio of *bottle* is from Wikimedia Commons under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) by [Dvortygirl](https://commons.wikimedia.org/wiki/User:Dvortygirl).
