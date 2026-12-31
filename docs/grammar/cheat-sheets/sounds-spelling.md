---
pageClass: cheat-sheet
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost (src/english-helper/load.ts)
Inbound links: npm run page-refs -- cheat-sheets/sounds-spelling.md
-->

<PrintButton />

# Sounds and spelling cheat sheet {#sounds-spelling-cheat-sheet}

This sheet summarizes [phonology](/phonology). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## Letters {#letters}

Each letter has one sound, and native text is lowercase. Two vowels in a row are two syllables. `th`{data-form=none} is one letter written with two characters, and there is no `t`. `y`{data-form=none} is always a consonant.

### Vowels {#vowels}

| Letter | Say | Like | Pitch | Stage |
|--------|-----|------|-------|-------|
| [`u`{data-form=none}](/phonology#vowels) | /ʉ/ | *you* (without the *y*) | high | B |
| [`a`{data-form=none}](/phonology#vowels) | /ä/ | *spa* | low | B |
| [`o`{data-form=none}](/phonology#vowels) | /o̞/ | *Cambodia* (no glide) | mid-low | B |
| [`e`{data-form=none}](/phonology#vowels) | /e̞/ | *bet* | mid-high | B |

Vowel pitch is optional and adds no meaning; when sound and pitch disagree, go by the sound. [Stress](/phonology#rhythm-and-stress) is loudness, never pitch. Exact pitches: `a`{data-form=none} 0, `o`{data-form=none} +3, `e`{data-form=none} +5, `u`{data-form=none} +7 semitones ([vowel pitch values](/singability#vowel-pitch-values), A).

### Consonants and their names {#consonants}

The name is what you say when you [spell a word aloud](/letter-names#letter-names). The unvoiced sound is fine for style; prefer the voiced one so you can hold a note.

| Letter | Say | Like | Unvoiced | Name | Stage |
|--------|-----|------|----------|------|-------|
| [`b`{data-form=none}](/phonology#consonants) | /b/ | *be* | /p/ | `bu`{data-form=form.letterName.labialStop} | B |
| `d`{data-form=none} | /d/ | *do* | /t/ | `de`{data-form=form.letterName.alveolarStop} | B |
| `g`{data-form=none} | /ɡ/ | *go* | /k/ | `go`{data-form=form.letterName.velarStop} | B |
| `h`{data-form=none} | /ɦ/ | *ahead* | /h/ | `ha`{data-form=form.letterName.glottalFricative} | B |
| `z`{data-form=none} | /z/ | *zoo* | /s/ | `zu`{data-form=form.letterName.alveolarFricative} | B |
| `v`{data-form=none} | /v/ | *vie* | /f/ | `ve`{data-form=form.letterName.labiodentalFricative} | B |
| `r`{data-form=none} | /ɹ/ | *red* | | `ro`{data-form=form.letterName.approximant} | B |
| `l`{data-form=none} | /l/ | *lie* | | `la`{data-form=form.letterName.lateral} | B |
| `n`{data-form=none} | /n/ | *no* | | `nu`{data-form=form.letterName.alveolarNasal} | B |
| `m`{data-form=none} | /m/ | *me* | | `me`{data-form=form.letterName.labialNasal} | B |
| `th`{data-form=none} | /ð/ | *this* | /θ/ | `tho`{data-form=form.letterName.dentalFricative} | B |
| `w`{data-form=none} | /w/ | *we* | | `wa`{data-form=form.letterName.labialGlide} | B |
| `y`{data-form=none} | /j/ | *yes* | | `yu`{data-form=form.letterName.palatalGlide} | B |
| `x`{data-form=none} | /ʒ/ | *vision* (not English *x*) | /ʃ/ | `xe`{data-form=none} | B |

Rows are in alphabetical order: the ten digit letters first (1 to 9, then 0), then the other consonants. The vowels come last and name themselves (`u`{data-form=none}, `a`{data-form=none}, `o`{data-form=none}, `e`{data-form=none}). Pause between names: `ogoze` is `a`{data-form=none} `go`{data-form=form.letterName.velarStop} `o`{data-form=none} `zu`{data-form=form.letterName.alveolarFricative} `o`{data-form=none}. A letter you talk about in a clause is a [mention](/spans-as-words#mention), read by its name.

<PageBreak />

## Word shape {#word-shape}

### Edges and syllables {#edges}

| Rule | Example | Stage |
|------|---------|-------|
| [A content word ends in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/phonology#word-edges), the audible end | `azozon` = *a-zo-zon* | B |
| [Inside a word, a consonant starts a syllable](/phonology#word-edges) and never closes one | `odozel` = *o-do-zel* | B |
| [Roots are vowel-first](/phonotactics#phonotactics): V(CV)+, a vowel then consonant-vowel pairs | `zobulol` = `z`{data-form=form.roleLetter.subject} + `obulo` + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | I |
| [Place-name root](/place-name-roots#place-name-roots) with no cluster: seven letters, ends `n`{data-form=form.letter.alveolarNasal} + vowel | `azabanan` *Japan* | I |
| [Place-name root](/place-name-roots#place-name-roots) that keeps a cluster | `avranzan` *France* | I |
| [A root's last two letters hint at its kind and job](/root-tails#root-tails) | `ogoze` *cat*: `z`{data-form=form.letter.alveolarFricative} a creature, `e`{data-form=form.letter.frontVowel} one whole thing | B |

### Parts of a word, in order {#parts-in-order}

| Part | What it is | Stage |
|------|------------|-------|
| [Role letter](/phonotactics#phonotactics) | first letter: the word's job in the clause | I |
| Optional `l`{data-form=form.wordMark.hosted} after `/ɡ/` | [adjective before the noun](/left-bound-adjectives#left-bound-adjectives) | B |
| Optional `l`{data-form=form.wordMark.hosted} after `/b/` | [`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}](/clause#extra-nouns): completes the word right before it | B |
| Root(s) | vowel-first; a [dictionary compound](/phonotactics#phonotactics) is one long root (`ebaheha` *bedroom*); a root after a root is joined by mid-word `x`{data-form=form.wordMark.compoundSeam} ([compounds](/compounds)) | I |
| Mid-word `th`{data-form=form.wordMark.reachSeam} | the `th`{data-form=form.wordMark.reachSeam} seam: [reach](/label-seams#reach-vowels), [sakes](/sakes), [viewpoint](/viewpoint#a-side-of-a-facing-person) | I |
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the [word ending](/word-endings) | B |
| `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} | [one of a name](/proper-names#name-instance--ln) | I |
| `-x`{data-form=form.pluralMark.plural} | [plural / associates](/plurality), after the ending | B |
| `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} | [stand-in or pinned resume](/dependents#dependent-clauses) | I |
| `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} | [pointing back](/stand-in-vowels#stand-in-back): the only word-final `th`{data-form=none} | I |

Word-initial `x`{data-form=form.roleLetter.joiner} is the [continue](/speech-moves#continue-x) prefix, not a compound seam.

### Number words {#number-words}

| Rule | Example | English | Stage |
|------|---------|---------|-------|
| [A role letter followed by `r`{data-form=form.letter.approximant} starts a number word](/phonotactics#number-word-exception) | `gragel` | *three* (`g`{data-form=form.roleLetter.adjective} + `ra`{data-form=form.numberMarker.plus} + `ge`{data-form=form.digit.three} + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) | I |
| [Counting from the end](/phonotactics#number-word-exception) is spoken `ruo`{data-form=form.numberMarker.rankFromEnd} before the digits | | | I |

<PageBreak />

### Digit syllables and letter names {#digit-names}

Ten letters also start a [digit syllable](/numbers#counts); the table is under [letter names](/letter-names#letter-names). The letter's name uses the opposite vowel (`a`{data-form=none}↔`u`{data-form=none}, `o`{data-form=none}↔`e`{data-form=none}), so naming a letter is not counting.

| Letter | Digit | Name | Stage |
|--------|-------|------|-------|
| [`b`{data-form=none}](/letter-names#letter-names) | `ba`{data-form=form.digit.one} (1) | `bu`{data-form=form.letterName.labialStop} | I |
| `d`{data-form=none} | `do`{data-form=form.digit.two} (2) | `de`{data-form=form.letterName.alveolarStop} | I |
| `g`{data-form=none} | `ge`{data-form=form.digit.three} (3) | `go`{data-form=form.letterName.velarStop} | I |
| `h`{data-form=none} | `hu`{data-form=form.digit.four} (4) | `ha`{data-form=form.letterName.glottalFricative} | I |
| `z`{data-form=none} | `za`{data-form=form.digit.five} (5) | `zu`{data-form=form.letterName.alveolarFricative} | I |
| `v`{data-form=none} | `vo`{data-form=form.digit.six} (6) | `ve`{data-form=form.letterName.labiodentalFricative} | I |
| `r`{data-form=none} | `re`{data-form=form.digit.seven} (7) | `ro`{data-form=form.letterName.approximant} | I |
| `l`{data-form=none} | `lu`{data-form=form.digit.eight} (8) | `la`{data-form=form.letterName.lateral} | I |
| `n`{data-form=none} | `na`{data-form=form.digit.nine} (9) | `nu`{data-form=form.letterName.alveolarNasal} | I |
| `m`{data-form=none} | `mo`{data-form=form.digit.zero} (0) | `me`{data-form=form.letterName.labialNasal} | I |

## Singing {#singing}

| Feature | What it means | Stage |
|---------|---------------|-------|
| [One vowel per letter](/singability#word-shapes-that-are-easy-to-sing) | stacked vowels are separate syllables | A |
| [No stress in spelling](/singability#word-shapes-that-are-easy-to-sing) | rhythm may stress a beat | A |
| [Voiced preferred](/singability#word-shapes-that-are-easy-to-sing) | unvoiced is style only | A |
| [Vowel pitch in song](/singability#one-note) | dropped: the melody owns the pitch | A |
| [Legal clusters](/singability#word-shapes-that-are-easy-to-sing) | `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}; `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, with a [syllabic `l`{data-form=form.wordMark.hosted}](/phonotactics#syllabic-l) before `r`{data-form=form.letter.approximant} / `w`{data-form=form.wordMark.roleMarker}; role letter + `r`{data-form=form.letter.approximant} (number) or + `w`{data-form=form.wordMark.roleMarker} (tag); at the [word edges](/phonotactics#phonotactics), `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural} `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural}; `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance}; `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}; `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} before `x`{data-form=form.wordMark.compoundSeam} mid-word; clusters in a [place-name root](/place-name-roots#place-name-roots) | A |
