# Claritish wording and voice

Policy for editors writing the **Claritish** track under **`docs/grammar/claritish/`**: what the track is, the lesson shape, what counts as a drop-in, placement, endings, and the link rules ([Claritish track](#claritish-track)), then the wording rules.

[doc-style.md](doc-style.md) and its [checklist](doc-style.md#checklist) apply to a lesson, less the lead rules, which [`## The gap`](#the-gap) replaces ([which rules apply to which page](doc-style.md#which-page)).

Claritish is the same voice aimed at a reader who has not opened the grammar and may never. This page adds only what is different, and owns the [hyphenated English host](#hyphenated-host), which exists in Claritish and nowhere in Ageben.

## Claritish track {#claritish-track}

**Claritish** (`docs/grammar/claritish/`) is an on-ramp for English speakers: an intro page, eleven lessons, a bonus tone-marks lesson, a closing page, a cheat sheet, a flashcards page, and a journal editor that teach closed Ageben words to drop into ordinary English, so the psychological payoff starts on day one and every word learned is already Ageben. It adds no forms and is not design authority. Each lesson's owning grammar section is named in an editor-only `<!-- Source … -->` comment at the foot of the page; when that section changes a form or meaning, update the lesson.

**What a drop-in is:** a closed Ageben word spelled exactly as the owning page spells it: a tone mark, a stance word, a sake word (thanks, sorry, feelings), or the set phrase `blawan`. No Ageben syntax around it (role letters, hosted `/b/`, joins, spans, hooks, role compounds, numeric derivation), no numerals or stance numbers, no respelling for English readers.

- **Placement** follows English: where an adverb or tag would sit (after the clause, before it, or beside the word it colors). A stance drop-in covers the English clause it sits in. A lone feeling word with no clause is how the speaker feels right now.
- **Suffixes on English words** are [label reach](/label-seams#reach-vowels) and [ability](/can-and-cant#ability-changeability) (`-xa` / `-xe` / `-xo` / `-xu`), on a [hyphenated English host](#hyphenated-host).
- **Tone marks** go before what they color, with Ageben's reach: attached to a word, a mark applies to that word only, also on the first word of a sentence (`?He brought a casserole.` marks *He*); followed by a space, it applies to the rest of the sentence. English punctuation stays English (a sentence-final `!` is English; sentences need no Ageben period).
- **Endings:** on stance drop-ins, **-l / -m / -r** are taught as the settled-to-passing scale (*-l ≈ lasting, -r ≈ right now*), and each lesson points out when the scale comes back. Allowed and required (permission, requirement, consent) grades the source instead (*l ≈ law, m ≈ mouth, r ≈ read the room*), and the prescription endings in Oughts and motives grade why the move is welcome (**invited / unasked / tryout**); its motive endings are the usual scale. Never teach the concrete vs abstract citation split.

**Marking:** in real use drop-ins are written plainly (no italics, quotes, or brackets), and the intro page says so. On the site every drop-in is still a backtick span, so `build` checks it and `retie-docs` keeps it current.

**Lesson shape:** H1 is the topic title, with no lesson number (the tone-marks bonus is *Bonus: …*); `## The gap`; `## The forms` (a small table); any [explanatory sections](#forms); `## Examples` ([examples and practice](#examples-practice)); `## Practice` last. Each teaching H2 opens with an [agent summary](#agent-summaries). Order runs by difficulty and prerequisite: the sidebar and the intro list are the only place sequence is written, and the order must keep any lesson after the ones it reuses (Thanks and sorry before Oughts and motives and the two feelings lessons; How sure are you? before How do you know? and Feelings in full). Simple hyphen lessons come early, and the two feelings lessons are last: What a feeling wants, then Feelings in full. Tone marks are an unnumbered bonus after the lessons: they color delivery and are not a thinking trap, so they do not open the track.

**Links:** lesson pages never link into the grammar: the grammar is learned in order. The closing page (`learn.md`) is the only exit, a single *Start learning Ageben* call to action to [how to learn](../grammar/introduction.md#how-to-learn). The way in is the intro page, from [Why Ageben](../grammar/purpose.md#try-it-in-english) and the [introduction](../grammar/introduction.md#purpose); no other stage page links to Claritish. The intro page (`index.md`) owns the track-wide rules (plain writing, placement) and the lesson list (keep it in step with the sidebar), and teaches no drop-in beyond one example. It sets `prev: false` and the journal editor `next: false` so the sidebar's prev / next links stay inside the track.

The cheat sheet, flashcards page and journal editor are tools, not lessons: each adds no forms, has no gap or practice, and links only to lessons (the flashcards page also to the download and the Anki apps).

**Cheat sheet:** `cheat-sheet.md` comes after the closing page: every drop-in from the lessons, condensed into tables, the track's lookup tool. It follows the grammar sheets' [shape and print rules](procedures/cheat-sheets.md#cheat-sheets). The build (`scripts/lint-cheat-sheets.ts`) fails when a drop-in in a lesson table is not on the sheet, or one on the sheet matches no lesson's, even with its **-l / -m / -r** ending swapped. A lesson that adds, drops, or rewords a form updates the sheet in the same change.

**Flashcards:** `flashcards.md` comes after the cheat sheet: a download page for the Claritish Anki pack, one recognition flashcard per drop-in on the sheet, in one subdeck per lesson. Its counts and release id come from a data loader; nothing on it is hand-written. Its text comes from the cheat sheet, so a sheet edit reaches it with no other change. Lesson pages never mention the pack. How the pack is built and published: [flashcards](flashcards.md).

**Journal editor:** `editor.md`, the last page, is a journaling editor (`ClaritishEditor.vue`) that marks the English cues a lesson's gap names and builds the drop-in from a card's questions. Its forms come from the cheat sheet's tables through `data/claritish-flows.json`, so a sheet edit reaches it with no editor change; the build (`scripts/lint-claritish-editor.ts`) fails when a flow names a cell the sheet lacks, or an italic phrase in a cued lesson's gap raises no cue. When a lesson's gap is reworded, update `data/claritish-triggers.csv` in the same change. Cue and card copy: [editor cues and cards](#editor-cards).

## Checklist
<a id="checklist"></a>

These are the rules this page adds. *Build* means `npm run build` checks it. *Judgment* means only a reader can check it.

| Rule | Checked by | Section |
|------|------------|---------|
| Every italic phrase in a cued lesson's gap raises a cue or is exempt | Build, fails | [Editor cues and cards](#editor-cards) |
| Every drop-in in a lesson table is on the cheat sheet, and the reverse | Build, fails | [Cheat sheet](#claritish-track) |
| Each practice answer, and each example in *Labels* and *What a feeling wants*, reads as the editor places its drop-in | Build, fails | [Examples and practice](#examples-practice) |
| Before renaming a heading, reshaping a table, or rewording practice, read the page's read-by block | Judgment | [Read-by blocks](grammar-docs.md#read-by-blocks) |
| A feature has the grammar's name, glossed in the sentence that first uses it | Judgment | [Use the grammar's terms](#grammar-terms) |
| No grammar machinery the reader cannot use yet | Judgment | [Use the grammar's terms](#grammar-terms) |
| The gap names a thinking trap, and each of its sentences reads alone | Judgment | [The gap](#the-gap) |
| The forms give a default, a place to leave the drop-in out, and the near miss | Judgment | [Forms](#forms) |
| Each distinction has a contrast example, and each table form appears in an example or an explanation | Judgment | [Explaining for a newcomer](#newcomer) |
| Each teaching H2 has one agent summary, stating only what its section teaches | Judgment | [Agent summaries](#agent-summaries) |
| A practice note says what the speaker means, never which form to write | Judgment | [Examples and practice](#examples-practice) |
| No full Ageben sentence and no morph gloss in a lesson | Judgment | [No glosses](#no-glosses) |
| No lesson numbers, no links between lessons or into the grammar | Judgment | [Back-references](#back-references) |
| Card copy and mirror names never imply English is a mistake | Judgment | [Editor cues and cards](#editor-cards) |
| Every keyword is on the cheat sheet, unique, and in its lesson's **Sounds like** column | Build, fails | [Sounds-like keywords](#sounds-like) |
| A keyword keeps the stem's vowels, and its scene states the meaning with no added claim | Judgment | [Sounds-like keywords](#sounds-like) |

## Use the grammar's terms
<a id="grammar-terms"></a>

Name the feature the way the grammar names it. The reader is learning real Ageben words, so the English name they learn here must be the one they will meet again: **label reach** and **reach vowel**, **evidential channel**, feeling **urge**, **stance** word, **sake**, **tone mark**, **permission** / **requirement** / **consent**, **decision**, **try**. [terminology.md](../grammar/terminology.md) is the list; do not link to it from a lesson.

Do **not** coin a Claritish-only word for a feature that already has an English name. A track-local synonym costs the reader the term twice and makes the lesson stop transferring at the handoff.

| Smell | Prefer |
|-------|--------|
| *scope*, for how far a label applies | *label reach*; the vowel is the *reach vowel* |
| *channel*, introduced as if it were a Claritish word | *evidential channel* (*how you know*), then *channel* for short |
| *pull* or *impulse*, for what a feeling makes you want to do | *urge* |
| *need*, for the part of a feeling word that names what is at stake | *sake* |

Gloss the term in plain English in the **same sentence as first use**, exactly as [doc-style](doc-style.md#plain-language-no-assumed-linguistics) requires: *the reach vowel, which says how far the label reaches*. Using the grammar's name is not a licence to leave it unglossed.

Lessons own two terms, because the grammar has no name for them: **drop-in** (an Ageben word used inside an English sentence) and the **gap** section heading. Add no others in a lesson.

The journal editor has three interface words of its own: **cue**, **card**, and **mirror**. They name parts of the editor, not features of the language, and they stay on the editor page and in its data. The Flashcards page's *flashcards* are Anki cards, not editor cards; it says *flashcard* wherever *card* alone could be read as an editor card.

**Naming a feature is not teaching its grammar.** Keep out the machinery the reader cannot use yet: role letters, hosting, slots and word order, joins, spans, citation forms, the concrete / abstract split. A lesson says what the word means and where it goes in the English sentence, and stops.

## The gap names an English failure
<a id="the-gap"></a>

`## The gap` is two or three sentences on the English habit that misleads, with the real English words in italics (*I think* hides a guess; *he's a liar* turns one act into someone's nature). Ageben enters only in the last sentence, as one clause saying what it names instead.

The failure is psychological, not structural. A gap is a thinking trap the reader will recognize from their own week: the guess that sounds like a fact, the rumor that sounds like a sighting, the one act that becomes a nature. "English lacks a word for X" is not a gap on its own.

**Each sentence reads alone.** A [journal editor](#editor-cards) card shows one sentence of the gap by itself, beside the English that raised it. So a gap sentence names its own subject and quotes its own English: no *this*, *that habit*, or *the second one* pointing at a sentence the card does not show.

| Smell | Why it fails | Prefer |
|-------|--------------|--------|
| Opens with the Ageben form or inventory | Nothing yet says why the reader wants it | Name what English loses first; the forms come under `## The forms` |
| "Ageben marks evidentiality." | A feature announcement; no trap, and an unglossed term | "*He said it's fixed* and *I saw it's fixed* sound the same once you repeat them." |
| A gap that is only tidiness (*English is inconsistent here*) | Gives the reader no reason to change how they talk | Name the cost: what gets believed, or who gets blamed |
| "That makes the rumor sound like a sighting." | On a card, *that* points at nothing | "*I heard it's fixed* makes a rumor sound like a sighting." |

## Forms, then placement, then endings
<a id="forms"></a>

`## The forms` leads with the small table, then one sentence on where the drop-in goes in the English sentence, then the endings. It and any further inventory section (`## The sakes`, `## The marks`) pass the [newcomer tests](grammar-docs.md#newcomer), and the rules below hold for both. In a lesson the tests look like this:

- **The default:** "when you are not sure which ending fits, use `thomam`".
- **A long list** of urges, channels or sakes is grouped, or a pattern in its meanings pointed out.
- **Say when to leave it out.** Every lesson marks at least one place the drop-in is unnecessary, and none of them implies that plain English is a mistake: *none of the three is the "right" one*; *leave the suffix off when the reach doesn't matter*.
- **Explanatory sections.** Between `## The forms` and `## Practice`, a lesson may add H2s that explain what the table alone cannot: a contrast section with one H3 per pair of drop-ins that get confused (*Telling channels apart* in *How do you know?*), a section on what the ending grades (*How strong the evidence is*), and a section on how the drop-in carries across sentences (*In a story*). `## Examples` sits among them where it reads best. Each one passes the [newcomer tests](#newcomer) and opens with an [agent summary](#agent-summaries).
- **No bold run-in labels.** When the forms section adds several things, introduce each with a sentence that says how it connects to what came before, not under a bold label at the start of a paragraph. Bold stays for a term where it is defined. Do not number the sentences (*First, … Second, …*), which reads like a school essay. When the parts are parallel and each takes a paragraph, give each a short H3 instead.
- **Endings.** Which scale each lesson teaches, and its cue, is in [Claritish track](#claritish-track). A [hyphenated suffix](#hyphenated-host) takes no ending.
- **Pronunciation** is taught once, in *How sure are you?*, in English keywords. Later lessons do not repeat it.

## Explaining for a newcomer
<a id="newcomer"></a>

A lesson is read once, by someone who has never met the drop-in, and it must leave them able to use it. The newcomer tests are shared with the grammar pages and live in [explaining for a newcomer](grammar-docs.md#newcomer). Run them on every lesson, and let them set its length; there is no length cap. Two parts differ for lessons:

- **Contrast H3s.** When several pairs of drop-ins get confused, give each pair an H3 in a contrast section ([explanatory sections](#forms)). A grammar page keeps its contrasts inside the H3 that teaches the form.
- **Practice as contrast pairs.** Practice may grow to about eight items. Add them only as contrast pairs: the same English with two different notes, each pointing to a different drop-in.

## The hyphenated English host
<a id="hyphenated-host"></a>

Claritish adds to an English word in two places: [label reach](/label-seams#reach-vowels), English word + `-th` + reach vowel (`lied-tha`), and [ability](/can-and-cant#ability-changeability), English verb + `-x` + vowel (`sing-xu`). The hyphen marks an English host and the letters after it are spelled exactly as Ageben spells them. Neither suffix takes an ending, because its vowel carries the meaning.

The hyphen belongs to Claritish only. Ageben writes these mid-word on an Ageben root with no hyphen (`venumuthul`, `vozuyexal`; the ending is the one the Ageben word would take), so a lesson teaching a suffix never implies the hyphen survives into the full language.

**Marking:** a hyphenated English host (`lied-tha`) is an English span, so the build does not parse it. Table rows for a suffix use `-tha` or `-xa`, not `…-tha` (a template that does not parse). A tone mark is written bare, not as a backtick span: attached to the one English word it applies to (`We went &Tuesday.`), or with a space after it for the whole sentence (`% You're the worst.`).

## Examples and practice
<a id="examples-practice"></a>

About five one-line examples in a single blockquote, two trailing spaces per line. They are ordinary adult situations (a shipped draft, a delayed flight, a rewritten memo, a sister laid off), not toy sentences, and they carry no Ageben beyond the drop-in. The [house cast](grammar-docs.md#house-cast) stays out of the lessons; names appear only in the full sentence on the closing page.

After the block, one short paragraph unpacks two or three of the examples, not all five, and picks the ones where the ending or the reach changes the meaning.

Practice items give the English sentence in italics, then a parenthesized note saying **what the speaker means**, never which form to write ("(could be; you'll call and check)", not "(use `thomal`)"). A note may name the parts when the word is composed, as in *Wants and plans*. Answers go in `::: details Show answer`.

Each answer reads exactly as the journal editor would place its drop-in: from the lesson's own cue in the prompt, or by command where the prompt has none. In *Labels* and *What a feeling wants*, each example sentence must place the same way. Some cues drop their words, as *should* does, so *We should eat together more* is answered *Eat together more `thawether`*, not *We should eat together more `thawether`*. The build checks this.

## No Ageben sentences, no glosses
<a id="no-glosses"></a>

Lessons carry no full Ageben sentences and no morph gloss lines. Explain a drop-in by what it means, never by cutting it into Ageben morphemes. Where a word is built from parts, label the parts in plain English in a table (the parts row in *What a feeling wants*), and that is the ceiling. The single glossed Ageben sentence on the closing page is the only one in the track.

## Back-references
<a id="back-references"></a>

Lessons carry no numbers. A lesson may name an earlier lesson by title, in italics, when it reuses its form ("start from a thanks or sorry word from *Thanks and sorry*"). It also [restates what it points back to](grammar-docs.md#newcomer): "the *could be* word `thomam` from *How sure are you?*". No links between lessons, no links into the grammar, and no previews of lessons ahead outside the list on the intro page.

## Agent summaries
<a id="agent-summaries"></a>

Every teaching H2 of a lesson opens with one agent summary: `## The forms`, a further inventory section, and each explanatory section. `## The gap`, `## Examples` and `## Practice` get none, and neither do H3s. The H1 gets one when the lead itself states rules for the whole track, as on the intro page. The format, what a summary may say, and keeping it in step are in [agent summaries](grammar-docs.md#agent-summaries).

## Sounds-like keywords
<a id="sounds-like"></a>

A **keyword** is an English word or short phrase that sounds like a drop-in's stem. The stem is the letters between the `th` (or `h`, `hw`) frame and the ending, since every drop-in shares the frame and the ending has its own scale: `thevum` is keyed on `evum`, the `hwuv-` words on *who've*. A sake is keyed whole. The **scene** is one short clause that joins the keyword to the drop-in's meaning. A keyword is a memory aid, not a form: it adds nothing to the language.

A keyword must pass four tests:

1. **Sound.** It covers the stressed first syllable of the stem and keeps the stem's vowels as the [sounds table](../grammar/claritish/cheat-sheet.md#sounds) gives them (`u` *you*, `o` *oh*, `e` *bet*, `a` *spa*). Many drop-ins differ by one vowel, so a keyword with the wrong vowel teaches a wrong form.
2. **Meaning.** The scene states the drop-in's meaning in plain words and makes no claim the lesson doesn't make.
3. **Distinct.** No two rows share a keyword or a scene. This matters most for the one-letter pairs (`thogem` / `thugem`, `thagom` / `thalom`, `thabem` / `thebam`, `hwuvam` / `hwudam`).
4. **Blank over strained.** A stem with no natural keyword gets no row. A forced keyword costs more to learn than it saves.

**The file:** `data/claritish-keywords.csv`, columns `forms,keyword,scene`. *forms* holds one or more cheat-sheet forms, space-separated, all with the same stem: a stance word's `-m` form, or a sake. Its ending variants (`thevul`, `thevur`) share the row. *keyword* is the English sound-alike in plain text; *scene* is one clause with no final period. Neither carries Ageben. Rows follow cheat-sheet order (the sakes table reads down its columns), and a stem with no keyword has no row. `retie-docs --write` respells the forms column as it does a backtick span.

**In a lesson:** the lesson that first teaches a form (the one its flashcard is filed under) gives that form's table a **Sounds like** column. The cell is exactly the keyword in italics, a colon, and the scene: `*every room*: you walked through every room yourself, and you remember it` for `thevum`. A row that holds only an ending variant of a keyed form gets that form's cell, a row whose form has no keyword gets an empty cell, and no other lesson's table has the column. The intro page says in one short paragraph what the column is and how to use it: say the drop-in, hear the keyword, picture the scene; a keyword the reader makes up works as well.

**On a card:** [Claritish notes](flashcards.md#claritish-notes).

**Not *Cue*:** the column header is *Sounds like*. On this track *cue* and *card* name parts of the journal editor ([editor cues and cards](#editor-cards)), so a lesson column called *Cue* would point the reader at the wrong thing.

## Editor cues and cards
<a id="editor-cards"></a>

The [journal editor](#claritish-track) is for private journaling: the writer talking to themselves. Its cues and card questions are hand-written data, its forms are not. The file formats (columns, pattern syntax, flow keys) are in [Claritish editor data](claritish-editor-data.md); this section is what to put in them.

### What counts as a cue
<a id="what-counts-as-a-cue"></a>

A cue is an English habit that a lesson's gap names; the build ties a cued gap's italics to its cues ([cues](claritish-editor-data.md#cues)).

- **A cue has a drop-in to offer.** A habit with no fitting drop-in is not a cue: it goes to the grammar gap process, not into the editor.
- **Exclude the common uses that are not the trap** (*I think so*, *thanks to the rain*, *sorry to hear*).
- ***Labels*** marks a negative trait word after a subject and a copula (*he's a liar*, *I was so lazy*, *my boss is a liar*, *they're idiots*), and someone else's painful emotion word in the present tense (*he's anxious*), which calls a feeling a type. No praise words: the lesson's gap is about judgment.
- ***What a feeling wants*** and ***Feelings in full*** mark an emotion word only in the first person (*I'm so anxious*, *it made me angry*, *feeling proud*). A feelings drop-in names the writer's own feeling, so someone else's (*my sister was upset*) has no drop-in to offer. The emotion word stays in the sentence.
- **One lesson per word.** Leave out of a word list a word another lesson's cue already owns (*grateful* is a thanks) and a word that is mostly not about a person or a feeling (*stuck*, *down*, *lost*).

### Card copy and mirror names
<a id="card-copy"></a>

Questions ask what the writer means (*What will you do about the guess?*), with the lesson's default answer first. Use the grammar's terms as the lessons do.

Nothing implies English is a mistake: no *fix*, *error*, or *should*. *Leave it in English* is a normal outcome. A mirror name describes what is left in English, never a fault (*unmarked guesses*): no *missing*, no *should*.
