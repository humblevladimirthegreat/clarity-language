---
band: advanced
checkpoint:
  path: 111
  status: skip
  notes: "Not translation: voicing, pitch and speech edges, like `phonology.md`"
movedFrom:
  - from: /phonology.html#advanced
  - from: /singability.html#singability-constraints
    to: word-shapes-that-are-easy-to-sing
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #word-shapes-that-are-easy-to-sing: 8 grammar row cites (src/grammar/)
- #vowel-pitch-values: 17 grammar row cites (src/grammar/)
- #never-quiet: 3 grammar row cites (src/grammar/)
- #voice-and-certainty: 11 grammar row cites (src/grammar/)
- #speech-edges: 20 grammar row cites (src/grammar/)
- #audible-start: 5 grammar row cites (src/grammar/)
- #one-note: 7 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- singability.md
-->

# Voicing Ageben {#singing-and-speech-edges}

Ageben's word shapes keep it easy to sing, and each vowel has its own pitch above your home note. A few small words that change a claim are never said quietly, and a rise or fall in your voice adds nothing the words do not say. Silence counted in beats marks the sentence edges that have no word, a word that can only open a sentence makes a new one easy to hear, and a line sung on one note still says everything it says in speech.

### Word shapes that are easy to sing {#word-shapes-that-are-easy-to-sing}
<!-- Agent summary: word shapes chosen for singing; table = constraint, why it helps, how it is kept. One vowel per letter (stacked vowels = separate syllables); few clusters; voiced preferred (unvoiced = style only); no mid-word syllable-final consonant (roots V(CV)+; a consonant closes a syllable at the word edge, mid-word only in the few places of the word-shape table on the phonotactics page; the syllabic `l`{data-form=none} is a held beat); no lexical stress (same beat always, unwritten, music may move it; first syllable best on a strong beat); song drops vowel pitch; spelling = pronunciation; audible word edges (every content word and stand-in ends in one of the endings of that table). Word-start clusters: `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} (`glonumul zodozel`), `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, role letter + `r`{data-form=none} (number word: `zragel`), role letter + `w`{data-form=form.wordMark.roleMarker} (`zwan`); word-end and mid-word ones → the phonotactics word-edge table. -->

Ageben words are shaped so you can sing them quickly and hold them on a note. Each row gives one choice about word shape, why it helps a singer, and how Ageben keeps it:

| Constraint | Why it helps | How Ageben keeps it |
|------------|--------------|---------------------|
| One vowel per letter | Sliding from one vowel to another mid-note forces the mouth to change | Stacked vowels = separate syllables |
| Few consonant clusters (consonants with no vowel between) | Clusters are harder to say quickly | Ordinary shape is consonant-then-vowel at the start of a syllable; the few clusters are listed below and in the table of [word edges](/phonotactics#phonotactics) |
| Voiced preferred | Unvoiced `b`{data-form=none}, `d`{data-form=none}, `g`{data-form=none} (*p*, *t*, *k*) stop the note; singers often voice them anyway | Voiced preferred; unvoiced allowed as style only |
| No mid-word syllable-final consonant | Ending a syllable on a consonant breaks a held note | Roots run vowel, then consonant and vowel pairs (V(CV)+); a consonant closes a syllable at the word edge, and inside a word only in the few places listed in the table of [word edges](/phonotactics#phonotactics). The [syllabic `l`{data-form=none}](/phonotactics#syllabic-l) is a held beat, not a final consonant |
| No lexical stress | Music already places emphasis | Stress always falls on the same beat; spelling does not mark it, and music may move it. A word's first syllable sits best on a strong beat |
| Vowel pitch | A melody sets the pitch | Song drops [vowel pitch](/phonology#vowel-pitch); each vowel's sound alone says which vowel it is |
| Spelling = pronunciation | You do not memorize special readings | One path from letters to sound |
| Audible word edges | Song often removes speech pauses | Every content word and stand-in ends in one of the endings in the table of [word edges](/phonotactics#phonotactics) |

To learn the eight rows, take them in three groups. The first four are about the sounds inside a word: one vowel per letter, few clusters, voiced consonants, and no consonant closing a syllable mid-word. They keep a line quick to say and a held note unbroken.

The next two leave emphasis and pitch to the music: stress isn't written and may move to fit the beat, and in song you drop the vowel pitches. The last two are about reading and hearing words. Each spelling has one pronunciation, so there are no special readings to memorize. A content word or a stand-in ends in one of a short list of endings, so you can hear where it stops even when a song removes the pauses of speech.

These are the clusters a word may start with:

| Cluster | Where |
|---------|-------|
| `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} | Left-hanging |
| `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} | Hosted, with a [syllabic `l`{data-form=none}](/phonotactics#syllabic-l) before `r`{data-form=none} / `w`{data-form=form.wordMark.roleMarker} |
| Role letter + `r`{data-form=none} | A number word |
| Role letter + `w`{data-form=form.wordMark.roleMarker} | A [tag pronoun](/tag-pronouns#naming-with-a-tag), a [role compound](/roles#role-compounds), a [role pointer](/pronouns#role-pointers), or a say word (`zw`{data-form=form.roleLetter.subject+form.wordMark.roleMarker}, `dw`{data-form=form.roleLetter.object+form.wordMark.roleMarker}, `bw`{data-form=form.roleLetter.extraNoun+form.wordMark.roleMarker}, `gw`{data-form=form.roleLetter.adjective+form.wordMark.roleMarker}, `hw`{data-form=form.roleLetter.adverb+form.wordMark.roleMarker}, `yw`{data-form=form.roleLetter.act+form.wordMark.roleMarker}, and `blw`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted+form.wordMark.roleMarker} on a hosted role word) |

You'll meet them as `glonumul zodozel` *an angry dog*, the number word `zragel` *three*, and the tag pronoun `zwan`. The clusters at the end of a word, and the few consonants that may close a syllable inside one, are all in the table of [word edges](/phonotactics#phonotactics). Two things follow for a singer: inside a word you rarely have to stop a held note on a consonant, and the consonant at the end of a word tells the listener where the word stops.

Try singing a short Ageben line quickly at a high but comfortable pitch:

`zazozon gamahum.`

/ zä.zo̞.zo̞n ɡä.mä.ɦʉm /

Now try a line that isn't Ageben. It has vowels that slide into each other, clusters, and consonants that stop the sound mid-word. It's only a little harder to speak, but much harder to hold on a note:

/ seiɹ ˈʈʂuɹt tis ˈheb.ɡiɹn fuofts /

### Vowel pitch values {#vowel-pitch-values}
<!-- Agent summary: vowel pitch = semitones above your home note (the note you say `a`{data-form=none} on), not a fixed note: `a`{data-form=none} 0, `o`{data-form=none} +3, `e`{data-form=none} +5, `u`{data-form=none} +7 (scale degrees 1, ♭3, 4, 5; piano D♯3, F♯3, G♯3, A♯3 = the finger code's vowel keys with D♯3 as home). Match the steps, not the notes: `zazozon` = 0, +3, +3; `gamahum` = 0, 0, +7. One pentatonic scale → any two pitches sound well together. `a`{data-form=none}–`u`{data-form=none} a fifth (7); `u`{data-form=none}–`o`{data-form=none} (closest pair by ear) 4; `o`{data-form=none}–`e`{data-form=none}, `e`{data-form=none}–`u`{data-form=none} 2. Helps most inside a sentence, and inside a two-vowel word, which has its own rise or fall: `yaol` rises, `yuol` falls. Drift lower over a long sentence carries nothing while neighboring vowels keep their order. Whisper → no pitch, the vowel's sound alone. Syllabic `l`{data-form=none}: fixed +4, between `o`{data-form=none} and `e`{data-form=none}, never copies a neighbor. -->

You've already met each vowel's own [pitch](/phonology#vowel-pitch): `a`{data-form=none} low, `o`{data-form=none} mid-low, `e`{data-form=none} mid-high, `u`{data-form=none} high, each measured from your home note, the note you say `a`{data-form=none} on. This table gives the exact size of each step. The steps are counted in semitones above your home note and not as fixed notes, since voices differ by an octave or more:

| Vowel | Semitones above home note | Scale degree | Piano |
|-------|---------------------------|--------------|-------|
| `a`{data-form=none} | 0 | 1 | D♯3 |
| `o`{data-form=none} | +3 | ♭3 | F♯3 |
| `e`{data-form=none} | +5 | 4 | G♯3 |
| `u`{data-form=none} | +7 | 5 | A♯3 |

The piano keys are the [finger code](finger-code.md#piano)'s vowel keys, with D♯3 as the home note. Match the steps between the vowels, not the notes. Whatever note you start from, you say `zazozon` on 0, +3, +3 and `gamahum` on 0, 0, +7.

The four pitches belong to one pentatonic (five-note) scale, so any two sound well together, and a line said on its vowel pitches sounds like music. The opposite pair `a`{data-form=none} and `u`{data-form=none} is a fifth (seven semitones) apart. `u`{data-form=none} and `o`{data-form=none}, the two rounded vowels and the closest pair by ear, are four semitones apart. The two-semitone steps, from `o`{data-form=none} to `e`{data-form=none} and from `e`{data-form=none} to `u`{data-form=none}, are between vowels that already differ in lip or tongue position.

A listener hears your pitch against your own range, so it helps most inside a sentence. It also helps inside a word with two vowels, because that word has its own rise or fall: `yaol` *yes* rises from `a`{data-form=none} to `o`{data-form=none}, and `yuol` *no* falls from `u`{data-form=none} to `o`{data-form=none}. Your voice may drift lower over a long sentence. The drift carries nothing, as long as neighboring vowels keep their order. A whisper has no pitch, so in a whisper the vowel's sound alone says which vowel it is.

The [syllabic `l`{data-form=none}](/phonotactics#syllabic-l), the `l`{data-form=none} you say as a beat of its own in `blr`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted+'r'} and `blw`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted+form.wordMark.roleMarker}, has a fixed pitch of +4 semitones, between `o`{data-form=none} and `e`{data-form=none}. It keeps that pitch whatever vowels are next to it.

### Words never said quietly {#never-quiet}
<!-- Agent summary: give these words full stress and a clear pitch on each vowel, even when the words around them are light: the `u`{data-form=parser.JOIN_SERIES.not} joins (negation; missing one flips the claim: `zazozon vowurol.` vs `zazozon vowurol vul.`); MAY and its follow-up endings (missing one makes a guess sound certain: `zazozon thomam vowurol.`); how you know and how strong the evidence is (missing one hides where the claim came from); the kind of *can't* (missing one turns *not right now* into *not ever*). -->

English speakers often say small words weakly, even the ones that change the meaning: *can* and *can't* often differ by one weak sound, and *I think* is usually mumbled. In Ageben, give these words their full stress and a clear [pitch on each vowel](#vowel-pitch-values), the vowel's own step above your home note, even when the words around them are light:

| Words | Why |
|-------|-----|
| Negation: the `u`{data-form=parser.JOIN_SERIES.not} joins ([negation](/joins#negation-u)) | Missing one flips the claim |
| [MAY](/knowing#may) and its follow-up endings | Missing one makes a guess sound certain |
| [How you know](/evidentiality#evidentiality) and [how strong the evidence is](/evidentiality#evidence-strength) | Missing one hides where the claim came from |
| The kind of *can't* ([ability](/can-and-cant#ability)) | Missing one turns *not right now* into *not ever* |

Negation shows why. These two sentences differ by one short word at the end:

> `zazozon vowurol.`
>
> z-Azozon | v-walk
>
> "Azozon walks."

> `zazozon vowurol vul.`
>
> z-Azozon | [v-walk | v-not]
>
> "Azozon doesn't walk."

A listener who misses `vul` has heard a complete sentence that says the opposite. MAY is like that too: take `thomam` out of `zazozon thomam vowurol.` *Azozon may be walking*, and what's left is the first sentence, which sounds certain.

### Voice and certainty {#voice-and-certainty}
<!-- Agent summary: only the words and the written tone marks carry meaning. Asking = the act word `yel` (`yel zazozon vowurol.`); how firmly you stand behind a claim = the act word's ending, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} stand behind, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} offer (`yam zazozon vowurol.`), the pinned and open ending traits (knowing.md#ending-traits), unlike a `/y/` root word such as the reaction `yemel`, which keeps its root's endings; how sure you are = MAY (`zazozon thomam vowurol.`). Pitch carries two things only: each vowel's own pitch, and the `?` mark, which raises a word's whole range. An unwritten rise or fall adds nothing: a statement said with a rising voice is still a statement (`zazozon vowurol.`), and a firm `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} claim said hesitantly is still firm. Listening: go by the words; a voice that rises at the end is not hedging, a confident voice is not evidence. -->

In English, how you say a sentence can change what it means: a rise at the end can turn a statement into a question, and a hesitant voice makes a claim sound like a guess. In Ageben, only the words and the written [tone marks](/tone-marks#showing-your-tone) carry meaning. Say this sentence with a rising voice, and it's still a statement:

> `zazozon vowurol.`
>
> z-Azozon | v-walk
>
> "Azozon walks."

To ask, to offer the claim softly, or to guess, you change the words. A question takes the act word `yel`. How firmly you stand behind a claim is the ending on the [act word](/firm-soft#firm-or-soft-act): with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you stand behind it, and with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you offer it. These are the pinned and open [ending traits](/knowing#ending-traits), which a `/y/` word built on a root doesn't take: there the ending is the root's own, as in the [reaction](/speech-moves#interjections-reactions) `yemel`. How sure you are is [MAY](/knowing#may), the stance word that says something could be so:

> `yel zazozon vowurol.`
>
> y-question | z-Azozon | v-walk
>
> "Does Azozon walk?"

> `yam zazozon vowurol.`
>
> y-soft-statement | z-Azozon | v-walk
>
> "For what it's worth, Azozon walks."

> `zazozon thomam vowurol.`
>
> z-Azozon | th-MAY | v-walk
>
> "Azozon may be walking."

Pitch carries two things only: each [vowel's own pitch](#vowel-pitch-values), and the `?` mark, which raises a word's whole range. A rise or fall that isn't written adds nothing, and a firm `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} claim said hesitantly is still firm.

Listen the same way: go by the words. A speaker whose voice naturally rises at the end isn't hedging, and a confident voice isn't evidence.

### Speech edges {#speech-edges}
<!-- Agent summary: pitch belongs to the vowels → sentence edges are marked by words and by time. Almost every edge is a word the listener hears: a join, an `/x/` word, a `/y/` word that opens a new turn. Two edges have no word, a period and a scope island (a chunk in braces); mark them with silence counted in beats (every syllable = one beat). Break = the next beat comes half a beat late; rest = one whole silent beat. Period → rest (`yel zodozel vowurol. zogozel veruvol.`). Island → break before, one tight phrase, break after (`zazozon { hogugem zodozel gerulol } vayebel.`). Table, smallest → largest: word (louder first syllable, ending held); list item, join that ends a list, soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} statement or answer → nothing extra; `/x/` continue, stand-in hang → no rest; linker or topic word after a period, new `/y/` turn → the period's rest, and the word says which. A list needs no voice of its own: a second word with the same role letter already signals it (`zedudal zogudal zul`). Song: a period = a rest or a held note; an island = its own short phrase. -->

Pitch belongs to the vowels, so the edges of a sentence are marked by words and by time. Almost every edge is a word the listener hears: a join, an `/x/` word, a `/y/` word that opens a new turn. Two edges have no word: a period, and a scope island (a chunk in braces, so a word inside applies only to that chunk). You mark those two with silence, counted in beats. Every syllable is one beat, so a listener hears the silence as rhythm:

- a **break**: the next beat comes half a beat late;
- a **rest**: one whole silent beat.

A period takes a rest. Here you leave one silent beat between `vowurol` and `zogozel`:

> `yel zodozel vowurol. zogozel veruvol.`
>
> y-question | z-dog | v-walk . z-cat | v-run
>
> "Does the dog walk? The cat runs."

An island takes a break on each side, and you say what's inside as one tight phrase. Here `hogugem` comes half a beat late, and so does `vayebel`:

> `zazozon { hogugem zodozel gerulol } vayebel.`
>
> z-Azozon | SCOPE[h-possibility | [z-dog | g-red]] | v-see
>
> "Azozon saw what was possibly a red dog."

The table lists every edge, from smallest to largest:

| Edge | Voice | Taught in |
|------|-------|-----------|
| Word | Louder first syllable, ending held | [rhythm and stress](phonology.md#rhythm-and-stress) |
| Item in a list, before the join word | Nothing extra | [right-close fence](/joins#right-close) |
| Join word that ends a list | Nothing extra: the join word is heard | [right-close fence](/joins#right-close) |
| Soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} statement or answer | Nothing extra: the `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is heard | [periods](/sentence-linkers#past-a-period) |
| Scope island | Break before, one tight phrase, break after | [scope islands](/scope-islands#scope-islands) |
| `/x/` continue, stand-in hang | No rest: the sentence goes on | [periods](/sentence-linkers#past-a-period) |
| Period | Rest | [periods](/sentence-linkers#past-a-period) |
| Linker or topic word after a period | The period's rest; the `/x/` word says which | [periods](/sentence-linkers#past-a-period), [topic](/topic#topic) |
| New `/y/` turn | The period's rest; the `/y/` word is heard | [periods](/sentence-linkers#past-a-period) |

Most of the rows add no silence. A word edge is the louder first syllable and the held ending you use on every word. A list, the join that ends it, and a soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} take nothing extra, and an `/x/` word that continues the sentence or a stand-in hang takes no rest, because the sentence goes on. The silences are the two you've seen: the breaks around an island, and the rest at a period. A linker, a topic word or a new `/y/` turn after a period comes after that same rest, and the word itself tells the listener which of them it is.

A list needs no voice of its own, even though the join word comes last: a second word with the same role letter already tells a listener that a list is under way before the join arrives. In `zedudal zogudal zul` *neither tea nor coffee*, that second word is `zogudal`.

In song, a period takes a rest or a held note, and you sing an island as its own short phrase.

### Starting a sentence audibly {#audible-start}
<!-- Agent summary: a listener may miss the rest at a period, especially in singing or with free word order. When that could happen, begin the next sentence with a word that can only start one: `yaol` *yes* / `yuol` *no*, the name of the person you address (`yalazun`), or the statement word `yal` (`zazozon vowurol. yal zalazun veruvol.` = the same two statements as `zazozon vowurol. zalazun veruvol.`). -->

In writing, the period shows where one sentence ends and the next begins. In speech the period is a rest, one silent beat, and a listener may miss it, especially in singing or with free word order. In these two sentences, the rest is all that marks where the second one starts:

> `zazozon vowurol. zalazun veruvol.`
>
> z-Azozon | v-walk . z-Alazun | v-run
>
> "Azozon walks. Alazun runs."

When the rest could be missed, begin the next sentence with a word that can only start one. The statement word `yal` is one. A period already marks a statement, so adding `yal` doesn't change the meaning:

> `zazozon vowurol. yal zalazun veruvol.`
>
> z-Azozon | v-walk . y-statement | z-Alazun | v-run
>
> "Azozon walks. Alazun runs."

`yaol` *yes*, `yuol` *no*, and the name of the person you address, such as `yalazun`, can only start a sentence too.

### Singing on one note {#one-note}
<!-- Agent summary: every distinction is spelled in letters → a line sung on a single pitch says everything it says in speech. Song drops vowel pitch: sing each vowel on the melody's note; a melody may follow the vowel pitches, but no song has to. In song, voice each tone mark with how you shape the note: `!` accent (a stronger attack, louder); `?` a lighter attack, slightly late (in speech it raises the word: `?zazozon vowurol.`); `%` short and detached; `&` held for its full length; `;` smooth and connected, softer. -->

Every distinction Ageben makes is spelled in its letters, so a line sung on a single pitch still says everything it says in speech. In a song the melody sets the pitch, so drop the [vowel pitches](#vowel-pitch-values), each vowel's step above your home note, and sing each vowel on the melody's note. A songwriter may let a melody follow the vowel pitches, but no song has to.

A [tone mark](/tone-marks#showing-your-tone) is the mark you write in front of a word or a sentence to show your voice. When a melody takes over your pitch, voice each mark with how you shape the note:

| Mark | In speech | In song |
|------|-----------|---------|
| `!` | Louder, stressed | Accent: a stronger attack, louder |
| `?` | Raised, rising | A lighter attack, slightly late |
| `%` | Light, smiling | Short and detached |
| `&` | Stressed and slowed | Held for its full length |
| `;` | Soft, gentle | Smooth and connected, softer |

In speech, `?` is the one mark you say with pitch. In `?zazozon vowurol.` you raise the whole word `zazozon` when you speak. When you sing it, keep `zazozon` on the melody's notes, and give it a lighter attack and a slightly late start.
