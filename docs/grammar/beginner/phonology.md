---
band: beginner
checkpoint:
  path: 1
  status: skip
  notes: not translation
movedFrom:
  - from: /phonology.html#beginner
  - from: /singability.html#thinking-sounds
    to: thinking-sounds
  - from: /speech-moves.html#thinking-sounds
    to: thinking-sounds
  - from: /singability.html#rhythm-and-stress
    to: rhythm-and-stress
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (4): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #phonology: 1 grammar row cite (src/grammar/)
- #vowels: 9 grammar row cites (src/grammar/)
- #opposite-vowels: 1 grammar row cite (src/grammar/)
- #vowel-pitch: 1 grammar row cite (src/grammar/)
- #consonants: 9 grammar row cites (src/grammar/)
- #word-edges: 6 construction homes, 2 interpreter classes, 5 grammar row cites (src/grammar/)
- #rhythm-and-stress: 6 grammar row cites (src/grammar/)
- #thinking-sounds: 5 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- phonology.md
-->

# Phonology {#phonology}

Phonology is how a language sounds: this page teaches you to sound out Ageben. Each letter sounds the same every time, except that many consonants have a voiced and an unvoiced version, and the two count as the same letter. A **syllable** is one beat with one vowel, and it ends with a consonant only at the end of a word, so you can hear where words stop. Every syllable takes an even beat, and a word is stressed on its first one. When you need a moment to think, you fill the pause with a held sound.

Write native Ageben in lowercase. A capital means nothing extra, so read it as the same letter in lowercase. Two vowel letters in a row are two syllables: say each vowel as its own beat.

<!-- Sync: the IPA in the vowel and consonant tables must match LETTER_IPA in src/tts/phonemes.ts. Change both together. -->

### Vowels
<!-- Agent summary: Four vowel letters, each with one sound in every word: `u`{data-form=none} /ʉ/ (*you* without the *y*), `o`{data-form=none} /o̞/ (steady, no slide toward *oo*), `a`{data-form=none} /ä/ (*spa*), `e`{data-form=none} /e̞/ (*bet*). Opposite pairs: `u`{data-form=none} ↔ `a`{data-form=none} (tongue high ↔ low, centered; lips rounded ↔ relaxed), `o`{data-form=none} ↔ `e`{data-form=none} (tongue back ↔ front, same height; lips rounded ↔ spread); some forms swap a vowel for its opposite. Where the four vowels give four meanings → `u`{data-form=none} undoes or means none, the opposite end from `a`{data-form=none}. Pitch, optional and with no meaning of its own: `a`{data-form=none} low, `o`{data-form=none} mid-low, `e`{data-form=none} mid-high, `u`{data-form=none} high; each is measured up from the home note (the note of `a`{data-form=none}, any comfortable one). The rising order `a`{data-form=none} `o`{data-form=none} `e`{data-form=none} `u`{data-form=none} is the **order series** (first to fourth), which later pages count in. Two vowels together → a pair starting with `u`{data-form=none} falls in pitch, the other pairs the grammar uses rise; the fall echoes the undo. Sound and pitch disagree → trust the sound. Feeling → louder, not higher. -->

In English, a vowel letter's sound depends on the letters around it: the *a* in *cat*, *cake* and *call* is three different sounds. Ageben has four vowel letters, and each one has the same sound in every word, so once you know the four sounds you can read any word aloud from its spelling.

The **IPA** column spells each sound in the International Phonetic Alphabet, and its button plays a recording. The cue words are pronounced as in Standard American English.

| Ageben | IPA | Pitch | Cue |
|--------|-----|-------|-----|
| `u`{data-form=none} | /ʉ/ <IpaPlay file="Close_central_rounded_vowel.mp3" label="u" /> | high | *you* (without the *y*) |
| `o`{data-form=none} | /o̞/ <IpaPlay file="Mid_back_rounded_vowel.mp3" label="o" /> | mid-low | *Cambodia* (one steady sound that does not slide toward *oo*, like Spanish *todo*) |
| `a`{data-form=none} | /ä/ <IpaPlay file="Open_central_unrounded_vowel.mp3" label="a" /> | low | *spa* (like Spanish *casa*) |
| `e`{data-form=none} | /e̞/ <IpaPlay file="Mid_front_unrounded_vowel.mp3" label="e" /> | mid-high | *bet* |

Audio is from Wikimedia Commons under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). /ʉ/ and /ä/ are by [Denelson83](https://commons.wikimedia.org/wiki/User:Denelson83), and /e̞/ and /o̞/ by [TFighterPilot](https://commons.wikimedia.org/wiki/User:TFighterPilot).

#### Opposite vowels {#opposite-vowels}

The four vowels make two pairs of **opposites**: `u`{data-form=none} with `a`{data-form=none}, and `o`{data-form=none} with `e`{data-form=none}. Learn the pairs along with the sounds, because some forms are built by swapping a vowel for its opposite. Within a pair, your tongue moves along one line, and your lips are rounded for one of the two vowels.

| Pair | Tongue | Lips |
|------|--------|------|
| `u`{data-form=none} ↔ `a`{data-form=none} | high ↔ low, centered | rounded ↔ relaxed |
| `o`{data-form=none} ↔ `e`{data-form=none} | back ↔ front, same height | rounded ↔ spread |

To find `u`{data-form=none}, start from `a`{data-form=none}: keep the tongue centered, close the jaw, and round the lips. To find `o`{data-form=none}, start from `e`{data-form=none}: keep the jaw where it is, pull the tongue back, and round the lips.

For practice, say `a`{data-form=none} and then `u`{data-form=none}, back and forth, and check that your tongue stays centered.

The opposites matter for meaning too. Where a word gives you the four vowels to choose from, each with its own meaning, `u`{data-form=none} is the one that undoes or means none, at the opposite end from `a`{data-form=none}. Later pages show which set of four meanings each family of words uses.

#### Vowel pitch {#vowel-pitch}

You can also say each vowel on its own **pitch** (how high or low the note is), always the same one: `a`{data-form=none} is low, `o`{data-form=none} mid-low, `e`{data-form=none} mid-high, and `u`{data-form=none} high. The pitch tells a listener the same thing as the vowel's sound, so someone who only half-hears a vowel can still tell which one it was. Pitch is optional and adds no meaning of its own. When a vowel's sound and its pitch disagree, trust the sound.

In the order `a`{data-form=none}, `o`{data-form=none}, `e`{data-form=none}, `u`{data-form=none}, the pitch rises, and the opposites `a`{data-form=none} and `u`{data-form=none} are the furthest apart. This rising order is the **order series**: `a`{data-form=none} is first, `o`{data-form=none} second, `e`{data-form=none} third and `u`{data-form=none} fourth, and later pages count in this order. When two vowels stand together, a pair that starts with `u`{data-form=none} falls in pitch, and the other pairs the grammar uses rise, so the fall is a second sign of the undo that the `u`{data-form=none} already says. When you say a word with feeling, keep each vowel on its pitch and make the word louder, not higher.

Voices differ, so a vowel's pitch isn't a fixed note. It's how far the vowel sits above your **home note**, the note you say `a`{data-form=none} on, and any comfortable note works.

To practice, pick a pattern and a tempo below, and choose a home note that sits easily low in your speaking voice. Press **Play**. A voice sings each vowel and the vowel lights up: say it on the same note. The voice is plain on purpose, so copy its vowel and its pitch.

Matching a note takes practice at first, and it improves quickly. The vowels' sounds already tell them apart, so your Ageben is clear while you learn. With a microphone the drill can also listen and check you: [Pitch Practice](/pitch-practice#controls) explains each control.

<PitchDrill />

### Consonants
<!-- Agent summary: Fourteen consonant letters: `b`{data-form=none} `d`{data-form=none} `g`{data-form=none} `h`{data-form=none} `z`{data-form=none} `v`{data-form=none} `r`{data-form=none} `l`{data-form=none} `n`{data-form=none} `m`{data-form=none} `th`{data-form=none} `w`{data-form=none} `y`{data-form=none} `x`{data-form=none}. Eight have a voiced and an unvoiced sound that are the same letter: `b`{data-form=none} /b/ ≈ /p/, `d`{data-form=none} /d/ ≈ /t/, `g`{data-form=none} /ɡ/ ≈ /k/, `h`{data-form=none} /ɦ/ ≈ /h/, `z`{data-form=none} /z/ ≈ /s/, `v`{data-form=none} /v/ ≈ /f/, `th`{data-form=none} /ð/ ≈ /θ/, `x`{data-form=none} /ʒ/ ≈ /ʃ/. Prefer the voiced sound (a sung note can be held on it); the unvoiced one means the same. `r`{data-form=none} `l`{data-form=none} `n`{data-form=none} `m`{data-form=none} `w`{data-form=none} `y`{data-form=none} have one sound each. `x`{data-form=none} = the *si* of *vision*, not English *x*. `y`{data-form=none} is always a consonant. `th`{data-form=none} is one letter written with two characters, and there is no `t`. -->

Many consonants come in two versions: a **voiced** one, with your vocal cords buzzing (the *z* of *zoo*), and an unvoiced one without the buzz (the *s* of *sea*). In English the two are different sounds, so *zip* and *sip* are different words. Ageben treats them as the same letter. Prefer the voiced sound, because you can hold a sung note on it, and use the unvoiced one whenever you like its sound better: it means the same.
<!-- Consonant order is alphabet order: the ten digit letters in digit order (b d g h z v r l n m = 1–9, 0), then th w y x. The alphabet / letter-name recitation ends with the vowels u a o e, the same order as vowel stacks. -->

| Ageben | IPA | Cue | Unvoiced variant |
|--------|-----|-----|------------------|
| `b`{data-form=none} | /b/ <IpaPlay file="Voiced_bilabial_plosive.mp3" label="b" /> | *be* | /p/ <IpaPlay file="Voiceless_bilabial_plosive.mp3" label="unvoiced b" />, *pay* |
| `d`{data-form=none} | /d/ <IpaPlay file="Voiced_alveolar_plosive.mp3" label="d" /> | *do* | /t/ <IpaPlay file="Voiceless_alveolar_plosive.mp3" label="unvoiced d" />, *toe* |
| `g`{data-form=none} | /ɡ/ <IpaPlay file="Voiced_velar_plosive.mp3" label="g" /> | *go* | /k/ <IpaPlay file="Voiceless_velar_plosive.mp3" label="unvoiced g" />, *kite* |
| `h`{data-form=none} | /ɦ/ <IpaPlay file="Voiced_glottal_fricative.mp3" label="h" /> | *ahead* | /h/ <IpaPlay file="Voiceless_glottal_fricative.mp3" label="unvoiced h" />, *hat* |
| `z`{data-form=none} | /z/ <IpaPlay file="Voiced_alveolar_sibilant.mp3" label="z" /> | *zoo* | /s/ <IpaPlay file="Voiceless_alveolar_sibilant.mp3" label="unvoiced z" />, *sea* |
| `v`{data-form=none} | /v/ <IpaPlay file="Voiced_labiodental_fricative.mp3" label="v" /> | *vie* | /f/ <IpaPlay file="Voiceless_labiodental_fricative.mp3" label="unvoiced v" />, *fee* |
| `r`{data-form=none} | /ɹ/ <IpaPlay file="Alveolar_approximant.mp3" label="r" /> | *red* | |
| `l`{data-form=none} | /l/ <IpaPlay file="Alveolar_lateral_approximant.mp3" label="l" /> | *lie* | |
| `n`{data-form=none} | /n/ <IpaPlay file="Alveolar_nasal.mp3" label="n" /> | *no* | |
| `m`{data-form=none} | /m/ <IpaPlay file="Bilabial_nasal.mp3" label="m" /> | *me* | |
| `th`{data-form=none} | /ð/ <IpaPlay file="Voiced_dental_fricative.mp3" label="th" /> | *this* | /θ/ <IpaPlay file="Voiceless_dental_fricative.mp3" label="unvoiced th" />, *thin* |
| `w`{data-form=none} | /w/ <IpaPlay file="Voiced_labio-velar_approximant.mp3" label="w" /> | *we* | |
| `y`{data-form=none} | /j/ <IpaPlay file="Palatal_approximant.mp3" label="y" /> | *yes* | |
| `x`{data-form=none} | /ʒ/ <IpaPlay file="Voiced_palato-alveolar_sibilant.mp3" label="x" /> | *vision* (the *si*) | /ʃ/ <IpaPlay file="Voiceless_palato-alveolar_sibilant.mp3" label="unvoiced x" />, *shy* |

The table is in alphabet order: the ten letters that start a digit come first, then `th`{data-form=none}, `w`{data-form=none}, `y`{data-form=none}, `x`{data-form=none}. The letter names page, later, gives the whole alphabet.

Learn the table as two groups. Eight letters have both sounds: `b`{data-form=none}, `d`{data-form=none}, `g`{data-form=none}, `h`{data-form=none}, `z`{data-form=none}, `v`{data-form=none}, `th`{data-form=none} and `x`{data-form=none}. The other six, `r`{data-form=none}, `l`{data-form=none}, `n`{data-form=none}, `m`{data-form=none}, `w`{data-form=none} and `y`{data-form=none}, have one sound each.

Ageben has no letters *p*, *t*, *k*, *s* or *f*. English writes most of the eight letters' unvoiced sounds with letters like those, so think of *p*, *t*, *k*, *s* and *f* as other ways to say `b`{data-form=none}, `d`{data-form=none}, `g`{data-form=none}, `z`{data-form=none} and `v`{data-form=none}. A word is the same word whether you say its `d`{data-form=none} and `z`{data-form=none} as in *do* and *zoo* or as in *toe* and *sea*.

::: tip Remember
Two letters differ from English. `x`{data-form=none} is the sound in the middle of *vision*, never the *ks* of *box*. `y`{data-form=none} is always the consonant of *yes*, never a vowel as in *happy*. The rest sound the way their cue words show.
:::

`th`{data-form=none} is one letter written with two characters, so it never means `t` followed by `h`{data-form=none}.

Audio is from Wikimedia Commons under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) by [Peter Isotalo](https://commons.wikimedia.org/wiki/User:Peter_Isotalo), except /ɹ/ by [Erutuon](https://commons.wikimedia.org/wiki/File:Alveolar_approximant.ogg).

### Word edges
<!-- Agent summary: a content word ends in one of `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. Inside an ordinary word (no seam, prefix or kept cluster inside it) → a consonant only starts a syllable and never closes one: split just before each consonant (`azozon` = *a-zo-zon*, `odozel` = *o-do-zel*). The final consonant closes the last syllable and is the audible end of the word. -->

A consonant inside an ordinary word (one with no seam joining two parts, no prefix, and no consonant cluster kept from a foreign name) always starts a syllable and never closes one, so to split a word into beats, start a new beat just before each consonant. The last letter is different. A content word (a word built on a root, the part that carries its meaning, such as a noun or a verb) ends in one of four consonants, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and that consonant closes the last syllable.

`azozon` = *a-zo-zon*. `odozel` = *o-do-zel*.

In an ordinary word no other syllable ends in a consonant, so the closing consonant is the audible end of the word: a listener hears `azozon` stop at the `n`{data-form=none} of *zon*, and `odozel` at the `l`{data-form=none} of *zel*.

### Rhythm and stress {#rhythm-and-stress}
<!-- Agent summary: Every syllable about the same length, its vowel always full, never weakened to *uh*; many words differ by one vowel (`ogorol` *calendar*, `ugorol` *clock*). Light stress on the first syllable of every word, not marked in spelling (`azozon` /ˈä.zo̞.zo̞n/). Stress = loudness only, with a crisp start; the vowel keeps its pitch and the syllable its one beat (a stressed `a`{data-form=none} is loud and still low). Word boundaries: the closing consonant ends a word, the stressed first beat starts the next. Hold the final `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for a moment; in singing, end the note on it. -->

Give every syllable about the same length, and say its vowel in full however fast you talk. English weakens the vowel of an unstressed syllable to *uh*, as in the first and last *a* of *banana*. Don't weaken an Ageben vowel, because many words differ by one vowel (`ogorol` *calendar*, `ugorol` *clock*), and with weak vowels they would sound alike.

Stress the first syllable of every word, lightly. Every word is stressed in the same place, so spelling doesn't mark it. A word's closing consonant already tells a listener where it stops; the stressed beat tells them where the next word starts, so fast speech still divides into words.

`azozon` / ˈä.zo̞.zo̞n /, `odozel` / ˈo̞.do̞.ze̞l / (the mark ˈ sits before the stressed syllable, and a dot separates syllables)

Stress is loudness only: say the first syllable a little louder, with a crisp start. Its vowel keeps its own pitch and the syllable keeps its one beat, so a stressed `a`{data-form=none} is loud and still low. That makes the stressed syllable the lowest note of `azozon` and the highest note of `ugorol`. English raises and lengthens a stressed syllable, so practice stress as a drum accent: say the word on its vowel pitches, then say it again and tap the first beat louder.

At the end of a word, let the final `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} sound for a moment instead of clipping it. That consonant is often the only difference between two words, and all four are sounds you can hold. When you sing, end the note on it.

### Thinking sounds {#thinking-sounds}
<!-- Agent summary: Two pause sounds; neither is a word, neither is written. *Mmm* with lips closed = I am thinking it over → the listener waits. A held `a`{data-form=none}, `e`{data-form=none} or `o`{data-form=none} (any of them), at its own pitch = I know what I mean but cannot find the word → the listener may offer one. Never hold `u`{data-form=none}: it is the vowel that denies, so a held `u`{data-form=none} can sound like a *no*. -->

When you need a moment in the middle of speaking, English fills the gap with *um* or *uh*. Ageben has two sounds for that gap, and each tells the listener what would help. Neither is a word, and neither is written.

| Sound | Means | The listener | Cue |
|-------|-------|--------------|-----|
| *mmm*, lips closed | I am thinking it over | waits and leaves the silence | Lips closed: not ready to speak |
| A held `a`{data-form=none}, `e`{data-form=none} or `o`{data-form=none} (any of them), at its own pitch | I know what I mean but cannot find the word | may offer a word | Mouth open: the word is on its way |

Suppose someone asks you a question. If you're still working out your answer, hum *mmm*, and they'll leave you the time. If you have the answer and can't find one word of it, hold a vowel, and they may suggest the word.

Don't hold `u`{data-form=none}. It's the vowel Ageben uses to deny, so a held `u`{data-form=none} can sound like a *no*.

## See also

- Saying a word on its own, as a root plus an ending outside any sentence: [Word endings](word-endings.md)
- The first letter that tells a word's role in the sentence: [Role letters](clause.md#role-letters)
- Respelling an English name: [Lexicon](lexicon.md#respell)
- Numbers, with their own word shape and [digit syllables](numbers.md#counts): [Numbers](numbers.md)
- Talking about a letter itself inside a sentence: [Spans](spans.md)
- Mid-word `x`{data-form=form.wordMark.compoundSeam} and `th`{data-form=form.wordMark.reachSeam}: [Compounds](compounds.md)
