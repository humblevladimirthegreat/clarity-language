---
pageClass: cheat-sheet
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table is a paradigm block whose rows hold code-span forms, italic English and section links, for the English helper (src/english-helper/load.ts)
Inbound links: npm run page-refs -- cheat-sheets/sounds-spelling.md
-->

<PrintButton />

# Sounds and spelling cheat sheet {#sounds-spelling-cheat-sheet}

This sheet summarizes [phonology](/phonology). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## Letters {#letters}

Each letter has one sound, and native text is lowercase. Two vowels in a row are two syllables. `th` is one letter written with two characters, and there is no `t`. `y` is always a consonant.

### Vowels {#vowels}

| Letter | Say | Like | Pitch | Stage |
|--------|-----|------|-------|-------|
| [`u`](/phonology#vowels) | /ʉ/ | *you* (without the *y*) | high | B |
| [`a`](/phonology#vowels) | /ä/ | *spa* | low | B |
| [`o`](/phonology#vowels) | /o̞/ | *Cambodia* (no glide) | mid-low | B |
| [`e`](/phonology#vowels) | /e̞/ | *bet* | mid-high | B |

Vowel pitch is optional and adds no meaning; when sound and pitch disagree, go by the sound. [Stress](/phonology#rhythm-and-stress) is loudness, never pitch. Exact pitches: `a` 0, `o` +3, `e` +5, `u` +7 semitones ([vowel pitch values](/singability#vowel-pitch-values), A).

### Consonants and their names {#consonants}

The name is what you say when you [spell a word aloud](/letter-names#letter-names). The unvoiced sound is fine for style; prefer the voiced one so you can hold a note.

| Letter | Say | Like | Unvoiced | Name | Stage |
|--------|-----|------|----------|------|-------|
| [`b`](/phonology#consonants) | /b/ | *be* | /p/ | `bu` | B |
| `d` | /d/ | *do* | /t/ | `de` | B |
| `g` | /ɡ/ | *go* | /k/ | `go` | B |
| `h` | /ɦ/ | *ahead* | /h/ | `ha` | B |
| `z` | /z/ | *zoo* | /s/ | `zu` | B |
| `v` | /v/ | *vie* | /f/ | `ve` | B |
| `r` | /ɹ/ | *red* | | `ro` | B |
| `l` | /l/ | *lie* | | `la` | B |
| `n` | /n/ | *no* | | `nu` | B |
| `m` | /m/ | *me* | | `me` | B |
| `th` | /ð/ | *this* | /θ/ | `tho` | B |
| `w` | /w/ | *we* | | `wa` | B |
| `y` | /j/ | *yes* | | `yu` | B |
| `x` | /ʒ/ | *vision* (not English *x*) | /ʃ/ | `xe` | B |

Rows are in alphabetical order: the ten digit letters first (1 to 9, then 0), then the other consonants. The vowels come last and name themselves (`u`, `a`, `o`, `e`). Pause between names: `ogoze` is `a` `go` `o` `zu` `o`. A letter you talk about in a clause is a [mention](/spans-as-words#mention), read by its name.

<PageBreak />

## Word shape {#word-shape}

### Edges and syllables {#edges}

| Rule | Example | Stage |
|------|---------|-------|
| [A content word ends in `-l`, `-m`, `-n`, or `-r`](/phonology#word-edges), the audible end | `azozon` = *a-zo-zon* | B |
| [Inside a word, a consonant starts a syllable](/phonology#word-edges) and never closes one | `odozel` = *o-do-zel* | B |
| [Roots are vowel-first](/phonotactics#phonotactics): V(CV)+, a vowel then consonant-vowel pairs | `zobulol` = `z` + `obulo` + `-l` | I |
| [Place-name root](/place-name-roots#place-name-roots) with no cluster: seven letters, ends `n` + vowel | `azabanan` *Japan* | I |
| [Place-name root](/place-name-roots#place-name-roots) that keeps a cluster | `avranzan` *France* | I |
| [A root's last two letters hint at its kind and job](/root-tails#root-tails) | `ogoze` *cat*: `z` a creature, `e` one whole thing | B |

### Parts of a word, in order {#parts-in-order}

| Part | What it is | Stage |
|------|------------|-------|
| [Role letter](/phonotactics#phonotactics) | first letter: the word's job in the clause | I |
| Optional `l` after `/ɡ/` | [adjective before the noun](/left-bound-adjectives#left-bound-adjectives) | B |
| Optional `l` after `/b/` | [`bl-`](/clause#extra-nouns): completes the word right before it | B |
| Root(s) | vowel-first; a [dictionary compound](/phonotactics#phonotactics) is one long root (`ebaheha` *bedroom*); a root after a root is joined by mid-word `x` ([compounds](/compounds)) | I |
| Mid-word `th` | the stance seam: [reach](/label-seams#reach-vowels), [sakes](/sakes), [viewpoint](/viewpoint#a-side-of-a-facing-person) | I |
| `-l` / `-m` / `-n` / `-r` | the [word ending](/word-endings) | B |
| `-ln` | [one of a name](/proper-names#name-instance--ln) | I |
| `-x` | [plural / associates](/plurality), after the ending | B |
| `-rl` / `-rm` | [stand-in or pinned resume](/dependents#dependent-clauses) | I |
| `-rth` | [pointing back](/stand-in-vowels#stand-in-back): the only word-final `th` | I |

Word-initial `x` is the [continue](/speech-moves#continue-x) prefix, not a compound seam.

### Number words {#number-words}

| Rule | Example | English | Stage |
|------|---------|---------|-------|
| [A role letter followed by `r` starts a number word](/phonotactics#number-word-exception) | `gragel` | *three* (`g` + `ra` + `ge` + `-l`) | I |
| [Counting from the end](/phonotactics#number-word-exception) is spoken `ruo` before the digits | | | I |

<PageBreak />

### Digit syllables and letter names {#digit-names}

Ten letters also start a [digit syllable](/numbers#counts); the table is under [letter names](/letter-names#letter-names). The letter's name uses the opposite vowel (`a`↔`u`, `o`↔`e`), so naming a letter is not counting.

| Letter | Digit | Name | Stage |
|--------|-------|------|-------|
| [`b`](/letter-names#letter-names) | `ba` (1) | `bu` | I |
| `d` | `do` (2) | `de` | I |
| `g` | `ge` (3) | `go` | I |
| `h` | `hu` (4) | `ha` | I |
| `z` | `za` (5) | `zu` | I |
| `v` | `vo` (6) | `ve` | I |
| `r` | `re` (7) | `ro` | I |
| `l` | `lu` (8) | `la` | I |
| `n` | `na` (9) | `nu` | I |
| `m` | `mo` (0) | `me` | I |

## Singing {#singing}

| Feature | What it means | Stage |
|---------|---------------|-------|
| [One vowel per letter](/singability#word-shapes-that-are-easy-to-sing) | stacked vowels are separate syllables | A |
| [No stress in spelling](/singability#word-shapes-that-are-easy-to-sing) | rhythm may stress a beat | A |
| [Voiced preferred](/singability#word-shapes-that-are-easy-to-sing) | unvoiced is style only | A |
| [Vowel pitch in song](/singability#one-note) | dropped: the melody owns the pitch | A |
| [Legal clusters](/singability#word-shapes-that-are-easy-to-sing) | `gl-`; `bl-`, with a [syllabic `l`](/phonotactics#syllabic-l) before `r` / `w`; role letter + `r` (number) or + `w` (tag); at the [word edges](/phonotactics#phonotactics), `-lx` `-mx` `-nx` `-rx`; `-ln`; `-rl` `-rm` `-rth`; `m` or `r` before `x` mid-word; clusters in a [place-name root](/place-name-roots#place-name-roots) | A |
