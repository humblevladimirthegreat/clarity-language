---
band: intermediate
checkpoint:
  path: 49
  status: exists
  setting: a poetry slam
  introduces: >-
    Tone marks (`!` / `?` / `%` / `&` / `;`, stacks, word vs sentence scope); emphasis and clefts (`&` vs plain order);
    speech manner: stance **`thagebem`** *to be clear* / **`thavewom`** *frankly* vs `/h/` on the same root
  notes: >-
    Doubled / stacked act words are Intermediate on `more-turn-words.md`
movedFrom:
  - from: /speech-manner.html
    note: Public URL after folding speech-manner.md into tone-marks.md.
  - from: /speech-manner.html#intermediate-practice
    to: intermediate-practice
  - from: /emphasis.html
    note: Public URL after folding emphasis.md into tone-marks.md.
  - from: /clause.html#advanced
    to: emphasis-and-clefts
  - from: /more-turn-words.html#tone-marks
    to: showing-your-tone
  - from: /emphasis.html#emphasis-and-clefts
    to: emphasis-and-clefts
  - from: /emphasis.html#english-emphasis
    to: emphasis-and-clefts
  - from: /tone-marks.html#tone-marks
    to: showing-your-tone
  - from: /speech-manner.html#speech-manner
    to: speech-manner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (9): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #tone-marks-sitting: 1 grammar row cite (src/grammar/)
- #showing-your-tone: 11 construction homes, 3 rejections, 1 interpreter class, 1 frame key, 1 pair-table rule, 5 boundary cells, 54 grammar row cites (src/grammar/)
- #emphasis-and-clefts: 5 grammar row cites (src/grammar/)
- #speech-manner: 5 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- tone-marks.md
-->

# Tone marks {#tone-marks-sitting}

In speech your voice shows how you feel; in writing, a mark in front of a word or a sentence shows that feeling without changing what the sentence does. To single out one word, as English does by stressing it or moving it, you mark that word only when you set it against others, because Ageben word order carries no emphasis. When you want to say in words how you are speaking, as English *frankly* does, you use a stance word instead of a mark.

### Showing your tone with a mark {#showing-your-tone}
<!-- Agent summary: tone mark = `!` strong feeling, `?` rising voice, open and not settled (unsure on a claim; in a question, how asking sounds), `%` joking, `&` contrast, `;` warm. Voice only: never changes the speech act (`yel` asks; `?` only raises the voice), and the sentence still ends in a period. Never required; adds nothing when the words already say the tone. Written before what it applies to. Attached to a word → that word, any word, act words too (`?zazozon vowurol.`); attached to a span → the whole span, by the same reach as a word: the span is one box, so a mark before its bracket covers the box (before the bracket = your tone; inside = the quoted speaker's: `zazozon d[?azozon] vezuyol.`); free-standing + space → the words after it, up to the period or the next free-standing mark (`? zazozon vowurol.`). An attached mark overrides the sentence's or span's mark for that word (`! zazozon ?vowurol.`); to mix tones on one word, stack them there. Stack = marks with no space, any order (`?!` = `!?`), each at most twice: doubled → stronger, two marks → mixed; `!!!` and marks separated by a space are rejected. `&` = the only way to single out a word. Speech: no added syllables; `?` raises the whole word's pitch and its vowel pitches keep their order; `!` louder, `;` soft, `&` stressed and slowed, `%` voice quality. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #showing-your-tone | rows 28d77e8e6afa | prose a6cf8d35fd78 | confirmed by agent 2026-12-18, prose unchanged
rows: 16 (src/grammar/speech/tone.ts)
row tone.mark.strong | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone
  accept: ! zazozon vowurol.
  teach: ! zazozon vowurol. ; !yel zazozon vowurol. ; ! zazozon ?vowurol.
row tone.mark.strong2 | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone
  accept: zazozon !!vowurol.
  teach: zazozon !!vowurol.
row tone.mark.unsure2 | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone, word-reach.md#doubling
  accept: zazozon ??dodozel vayebel.
  teach: zazozon ??dodozel vayebel.
row tone.mark.joking | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone
  accept: % zazozon vowurol.
  teach: % zazozon vowurol. ; ! zazozon % dodozel vayebel.
row tone.mark.joking2 | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone
  accept: %% zazozon vowurol.
  teach: %% zazozon vowurol.
row tone.mark.contrast | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone, tone-marks.md#emphasis-and-clefts
  accept: zazozon &dodozel vayebel.
  teach: zazozon &dodozel vayebel. ; &zazozon dogozel vayebel. ; zazozon &dogozel vayebel. ; zazozon dogozel &vayebel.
row tone.mark.contrast2 | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone
  accept: zazozon &&dodozel vayebel.
  teach: zazozon &&dodozel vayebel.
row tone.mark.warm | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone
  accept: ;zalazun dodozel vayebel.
  teach: ;zalazun dodozel vayebel.
row tone.mark.warm2 | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone
  accept: ;;zalazun dodozel vayebel.
  teach: ;;zalazun dodozel vayebel.
row tone.mark.stack | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone
  accept: ?! zalazun dodozel vayebel.
  teach: ?! zalazun dodozel vayebel. ; %;zalazun vowurol. ; &!zalazun vowurol. ; ! zazozon ?!vowurol.
row tone.scope.span | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: tone-marks.md#showing-your-tone
  accept: zazozon ?d[azozon] vezuyol.
  teach: zazozon ?d[azozon] vezuyol.
row sentenceEndMark | predicate | allowed | rejects sentenceEndMark
  predicate: enforceTokens (kept as code)
  also cites: questions.md#question, questions.md#question-tone, dependents.md#dependent-clauses, tone-marks.md#showing-your-tone, sentence-linkers.md#past-a-period, sentence-linkers.md#past-a-period
  accept: zazozon vowurol.
  teach: zazozon vowurol. ; ! zazozon vowurol. ; zazozon vayebel derl zalazun vowurol. ; yel zodozel vowurol. zogozel veruvol.
  reject: zazozon vowurol!
row toneTarget | predicate | allowed | rejects toneTarget
  prefer: slot beforeHost
  predicate: enforceTones (kept as code)
  also cites: tone-marks.md#showing-your-tone
  accept: zazozon !vowurol.
  teach: ! zazozon vowurol.
  reject: zazozon vowurol !.
row toneStack | predicate | closed | rejects toneStack
  predicate: enforceTones (kept as code)
  decision: D-23
  advice: Write a mark at most twice.
  also cites: tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone
  accept: zazozon !!vowurol.
  teach: zazozon !!vowurol. ; ?! zalazun dodozel vayebel.
  reject: !!! zazozon vowurol.
row reserved.toneTilde | word | closed
  shape: [word] mark:~ word:…
  decision: D-23
  advice: Use one of `! ? % & ;`.
  reject: ~zazozon vowurol.
row reserved.newToneMark | word | open
  note: A new tone mark (whisper, sarcasm, …): no voice job is left, since `;`, `%` and `?` already cover quiet, sarcasm and hesitation.
  advice: Use `;`, `%` or `?`: they cover quiet, sarcasm and hesitation.
  no spelling: the rule rejects a shape, so the row has no witness
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #showing-your-tone | rows 80987ff8ad41 | prose a6cf8d35fd78 | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/spans/islands.ts)
row tone.scope.island | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: scope-islands.md#scope-islands, scope-islands.md#scope-islands
  accept: zazozon !{ hogugem zodozel gerulol } vayebel.
  teach: !{ hogugem zodozel gerulol }
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Order: [the earlier covers the later](/clause#which-covers-which) · [Your own comment, outside what a question asks](/clause#which-covers-which) · [Yours in any view](/clause#which-covers-which) · Doubling: stronger*
<!-- /trait-badge -->

When you speak, your voice shows how you feel and which word you stress, and English writing has only *!* and italics for that. In Ageben you write a **tone mark** in front of a word or a sentence to show that voice.

A tone mark changes how the words sound. It never changes the speech act, because the act word sets that, and the sentence still ends in a period. That's why you can add a feeling to any sentence without changing what the sentence does. A mark is never required, and it adds nothing when the words already say the tone.

<!-- cheat-sheet: talking -->
| Mark | Feeling | Voice | Cue |
|------|---------|-------|-----|
| `!` | Strong feeling (excited, upset: the words say which) | Louder, stressed | English *!* |
| `?` | Open, not settled: unsure on a claim; in a question, how asking sounds | Raised, rising | English *…, I think* after the doubtful part; the rise of an English question |
| `%` | Joking, teasing (not meant literally) | Light, smiling | A wink |
| `&` | Contrast: this one, not another | Stressed and slowed | *and* not the other |
| `;` | Warm, affectionate | Soft, gentle | A soft pause |

To learn the five, sort them by what each does to your voice. `!` and `;` change how loud you are: louder for `!`, softer for `;`. `&` adds length to loudness, so you stress the word and slow down on it. `%` changes the quality of your voice to a light, smiling one.

`?` is the only mark that uses pitch: it raises the whole word it applies to. Each vowel can be said on its own [pitch](/phonology#vowel-pitch), from low `a` up to high `u`, and the vowels of a raised word keep that order inside it.

Write the mark *before* what it applies to, so you see the tone before you say the words. How much it applies to depends on what it's attached to:

| Written | Applies to |
|---------|--------|
| Attached to a word: `!zazozon` | that word |
| Attached to a [span](/spans): `!d[ … ]` | the span |
| Standing alone, then a space: `! zazozon …` | the words after it, up to the period or the next free-standing mark |

Watch where *I think* goes in the English when `?` is attached to the first word instead of standing alone:

> `? zazozon vowurol.`
>
> ? | z-Azozon | v-walk
>
> "Azozon walks, I think." (unsure about the whole sentence)

> `?zazozon vowurol.`
>
> ?z-Azozon | v-walk
>
> "Azozon, I think, walks." (unsure about just Azozon)

An attached mark can go on a word anywhere in the sentence. Here it's on the object:

> `zazozon ?dodozel vayebel.`
>
> z-Azozon | ?d-dog | v-see
>
> "Azozon saw a dog, I think." (unsure about just the dog)

A free-standing mark at the start applies to the whole sentence, because every word comes after it:

> `! zazozon vowurol.`
>
> ! | z-Azozon | v-walk
>
> "Azozon walks!"

English puts its *!* at the end. Here the mark comes first.

`&` marks the word you're setting against others:

> `zazozon &dodozel vayebel.`
>
> z-Azozon | &d-dog | v-see
>
> "Azozon saw a *dog*." (a dog, not something else)

The last two marks, `%` and `;`, go in the same places:

> `% zazozon vowurol.`
>
> % | z-Azozon | v-walk
>
> "Azozon walks." (joking)

> `;zalazun dodozel vayebel.`
>
> ;z-Alazun | d-dog | v-see
>
> "Dear Alazun saw a dog."

Doubling a mark makes it stronger, and combining two marks mixes their tones:

| Mark | Tone |
|------|------|
| `!!` | louder again |
| `??` | very unsure |
| `;;` | very tender |
| `%%` | broad teasing |
| `&&` | a firm contrast |
| `?!` | surprised and doubtful (*Wait, what?!*) |
| `%;` | teasing but fond |
| `&!` | *this* one, and you feel strongly about it |

Marks written together with no space between them are a stack, and their order doesn't matter: `?!` and `!?` sound the same. Each mark can appear at most twice, so `!!!` isn't a mark. Marks in a row with a space between them (`! !`) aren't one either.

A stack goes wherever a single mark goes. Here is each mark doubled. After the first, each sentence is one from above with its mark doubled, so compare the two translations:

> `zazozon !!vowurol.`
>
> z-Azozon | !!v-walk
>
> "Azozon *walks*!!"

> `zazozon ??dodozel vayebel.`
>
> z-Azozon | ??d-dog | v-see
>
> "Azozon saw a dog, I think, but I'm really not sure." (unsure about just the dog)

> `%% zazozon vowurol.`
>
> %% | z-Azozon | v-walk
>
> "Azozon walks." (broad teasing)

> `zazozon &&dodozel vayebel.`
>
> z-Azozon | &&d-dog | v-see
>
> "Azozon saw a *dog*." (a dog, and definitely not something else)

> `;;zalazun dodozel vayebel.`
>
> ;;z-Alazun | d-dog | v-see
>
> "Dearest Alazun saw a dog."

And here are the three mixes from the table:

> `?! zalazun dodozel vayebel.`
>
> ?! | z-Alazun | d-dog | v-see
>
> "Alazun saw a dog?!"

> `%;zalazun vowurol.`
>
> %;z-Alazun | v-walk
>
> "Good old Alazun walks." (teasing, but fond)

> `&!zalazun vowurol.`
>
> &!z-Alazun | v-walk
>
> "*Alazun* walks!" (Alazun, not someone else, and you feel strongly about it)

A [span](/spans) is a role letter and a pair of brackets around words that aren't ordinary Ageben words, such as a quote. A mark in front of the role letter applies to all of the span:

> `zazozon ?d[azozon] vezuyol.`
>
> z-Azozon | ?d-CITE[Azozon] | v-tell
>
> "Azozon said “Azozon,” I think." (unsure about just the quoted word)

That mark is before the bracket, so it's *your* tone about the quote. A mark inside the brackets is part of what is quoted, which makes it the original speaker's tone:

> `zazozon d[?azozon] vezuyol.`
>
> z-Azozon | d-CITE[?Azozon] | v-tell
>
> "Azozon said “Azozon, I think.”"

In the first translation *I think* is outside the quotation marks. Here it is inside them, because Azozon was the one who sounded unsure.

So a mark reaches a span the way it reaches a word. The span is one box: a mark before its bracket covers the whole box and is your tone, and a mark inside belongs to the words in the box.

A sentence can have more than one free-standing mark. A later one applies only to the words after it, so two of them divide the sentence into two stretches:

> `! zazozon % dodozel vayebel.`
>
> ! | z-Azozon | % | d-dog | v-see
>
> "Azozon! … saw a dog." (strong about Azozon, joking about the rest)

When a word inside a marked sentence or span has a mark attached to it, the attached mark overrides the outer one for that word. Here `!` applies to `zazozon`, and `vowurol` is only unsure:

> `! zazozon ?vowurol.`
>
> ! | z-Azozon | ?v-walk
>
> "Azozon! … walks, I think." (strong about Azozon, unsure about the walking)

To mix tones on one word, stack them there: `! zazozon ?!vowurol.` makes the walking both strong and unsure.

**Compare with:** `yel` asks a question; `?` only raises the voice. `yel zazozon vowurol.` asks *Does Azozon walk?*, while `? zazozon vowurol.` above states that Azozon walks, in an unsure voice. A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`.

A mark adds no syllables in speech: you say the words it applies to in that voice. Moving a word adds no stress, so `&` is the only way to single out one word.

### Singling out a word {#emphasis-and-clefts}
<!-- Agent summary: word order carries no emphasis: the speech act sets the default order, and any other order means the same. English emphasis that sets one person or thing against others → `&` on that word: subject `&zazozon dogozel vayebel.`, object `zazozon &dogozel vayebel.`, act `zazozon dogozel &vayebel.` English emphasis that only puts the new part first (answering *what?*) → the plain sentence `zazozon dogozel vayebel.`; what came before shows which part is new. Ageben in an unusual order → a plain English sentence. -->

English moves or stresses a word to single it out: *It's a cat that Azozon sees*, *It was Azozon who saw the cat*, or a stressed *Azozon saw the cat*. Moving a word does none of that in Ageben. The [speech act](/speech-moves#act-word-order) sets a default order, and a sentence in any other order means the same, so word order carries no emphasis. Before you translate an emphatic English sentence, ask what the emphasis is for:

- If it sets one person or thing against others (*Azozon, not someone else*), put `&` on that word.
- If it only puts the new part first, with nothing to set it against (answering *What does Azozon see?* with *It's a cat that Azozon sees*), write the plain sentence. What came before already shows which part is new.

The English sentence *It's a cat that Azozon sees* can be either case, so it appears in two rows below. As an answer to *what?* it's the plain sentence, and when it means a cat and not something else, the object takes `&`:

<!-- cheat-sheet: word-shape-clause -->
| Ageben | Use | English |
|--------|-----|---------|
| `zazozon dogozel vayebel.` | plain | *Azozon sees a cat.* / *It's a cat that Azozon sees.* (answering *what?*) |
| `&zazozon dogozel vayebel.` | subject contrasted | *It was Azozon who saw the cat.* |
| `zazozon &dogozel vayebel.` | object contrasted | *It's a cat that Azozon sees.* (not something else) |
| `zazozon dogozel &vayebel.` | act contrasted | *Azozon sees the cat.* (rather than doing something else to it) |

Going the other way, an Ageben sentence in an unusual order (a line fitted to a tune, say) becomes a plain English sentence. <!-- lint: moved -->`dogozel zazozon vayebel.` has the cat first, and it's still *Azozon sees a cat.*

### Saying your tone in words {#speech-manner}
<!-- Agent summary: speech manner = a stance word (`/th/`) built on an ordinary root, saying in words how you are speaking: `thagebem` to be clear / to put it plainly (root *clarity*), `thavewom` frankly / honestly / to tell the truth (root *revelation*). A tone mark changes only your voice. Like any stance word it may sit anywhere in the sentence; the start is usual (`thagebem zazozon vowurol.` = `zazozon thagebem vowurol.`). `/th/` = your way of saying the claim, not the action; `/h/` on the same root = how the action itself is done: `thagebem zazozon vowurol.` = To be clear, Azozon walks vs `zazozon vowurol hagebem.` = Azozon walks clearly. -->

English *frankly* and *to be clear* say in words how you are speaking. A tone mark cannot do that, because it changes only your voice. Instead, use a stance word (`/th/`, [clause](/clause#stance-th)) built on an ordinary root. A stance word says how you stand toward the whole claim, and the two in the table below say how you are speaking as you make that claim.

<!-- cheat-sheet: talking -->
| Ageben | English | Root |
|--------|---------|------|
| **`thagebem`** | *to be clear* / *to put it plainly* | clarity |
| **`thavewom`** | *frankly* / *honestly* / *to tell the truth* | revelation |

> `thagebem zazozon vowurol.`
>
> th-clarity | z-Azozon | v-walk
>
> "To be clear, Azozon walks."

> `thavewom zalazun vezuvel.`
>
> th-revelation | z-Alazun | v-sleep
>
> "Honestly, Alazun is sleeping."

Like any stance word, each one may go anywhere in the sentence, and the start is the usual place. `zazozon thagebem vowurol.` says the same as the first example.

**Compare with:** the stance word describes your way of saying the claim, not the action. `/h/` on the same root (`hagebem`) would describe how the action itself is done. Here's the first example again with the root on `/h/`:

> `zazozon vowurol hagebem.`
>
> z-Azozon | v-walk | h-clarity
>
> "Azozon walks clearly."

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a poetry slam

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *trumpet* | `adorol` | 🎺 |
| *clarity* | `thagebem` | 👓 from *glasses*: seeing it plainly |
| *revelation* | `thavewom` | 🔦 from *flashlight*: showing what was hidden |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *see* | `vayebel` |
| *find* | `vumewel` |
| *stop* | `vezohul` |
| *run* | `veruvol` |
| *page* | `obonol` |
| *write* | `varuyol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon sees a trumpet!* (strong feeling about the whole sentence)

::: details Show answer
`! zazozon dadorol vayebel.`

! | z-Azozon | d-trumpet | v-see
:::

**2.** *Alazun sees a trumpet, not something else.*

::: details Show answer
`zalazun &dadorol vayebel.`

z-Alazun | &d-trumpet | v-see
:::

**3.** *Alazun finds the trumpet, I think.* (unsure about the trumpet)

::: details Show answer
`zalazun vumewel ?dadorol.`

z-Alazun | v-find | ?d-trumpet
:::

**4.** *To be clear, Azozon writes a page.*

::: details Show answer
`thagebem zazozon dobonol varuyol.`

th-clarity | z-Azozon | d-page | v-write
:::

**5.** *Frankly, Alazun runs.*

::: details Show answer
`thavewom zalazun veruvol.`

th-revelation | z-Alazun | v-run
:::

**6.** *Honestly, Azozon sees the trumpet.*

::: details Show answer
`thavewom zazozon dadorol vayebel.`

th-revelation | z-Azozon | d-trumpet | v-see
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `! zalazun dadorol vumewel.`

::: details Show answer
! | z-Alazun | d-trumpet | v-find

*Alazun finds a trumpet!*
:::

**2.** `zazozon vayebel ;dadorol.`

::: details Show answer
z-Azozon | v-see | ;d-trumpet

*Azozon sees a trumpet.* (fondly, about the trumpet)
:::

**3.** `?! zalazun vumewel dadorol.`

::: details Show answer
?! | z-Alazun | v-find | d-trumpet

*Alazun finds a trumpet?* (surprised and doubtful about the whole claim)
:::

**4.** `yem thavewom vayebel zalazun dadorol.`

::: details Show answer
y-soft-question | th-revelation | v-see | z-Alazun | d-trumpet

*Honestly, does Alazun see the trumpet, I wonder?*
:::

**5.** `thagebem zalazun dobonol vayebel.`

::: details Show answer
th-clarity | z-Alazun | d-page | v-see

*To put it plainly, Alazun sees the page.*
:::

**6.** `thagebem zazozon vezohul.`

::: details Show answer
th-clarity | z-Azozon | v-stop

*To be clear, Azozon stops.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon sees the trumpet, I think.* (unsure about the trumpet) `zazozon vayebel ?dadorol.` or `yem zazozon dadorol vayebel.`

::: details Show answer
`zazozon vayebel ?dadorol.`

z-Azozon | v-see | ?d-trumpet

`?` only raises the voice; **`yem`** makes the whole turn a soft question.
:::

**2.** *Frankly, Alazun writes.* (how you are saying it) `thavewom zalazun varuyol.` or `zalazun varuyol havewom.`

::: details Show answer
`thavewom zalazun varuyol.`

th-revelation | z-Alazun | v-write

The stance word describes your way of saying the claim. On `/h/`, `havewom` would describe how Alazun writes.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon finds a trumpet!* (strong feeling about the whole sentence) <!-- lint: error -->`zazozon dadorol vumewel !.`

::: details Show answer
`! zazozon dadorol vumewel.`

! | z-Azozon | d-trumpet | v-find

The tone mark goes before what it applies to, not after the period.
:::

