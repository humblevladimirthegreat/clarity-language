# Grammar doc wording and voice

Wording rules for editors who write the learner-facing Ageben grammar pages under `docs/grammar/`. What those pages teach, and how the material is organized, is in [grammar-docs.md](grammar-docs.md). The [Claritish track](claritish-style.md#claritish-track) follows this page too, and [claritish-style.md](claritish-style.md) says what differs there. The two orientation pages, `purpose.md` and `introduction.md`, follow it as well, and [orientation-style.md](orientation-style.md) says what differs for them.

This page is private editor guidance. Grammar pages never link to it or mention it.

## Checklist
<a id="checklist"></a>

The build enforces the mechanical rules and warns on the heuristic ones ([what the build checks](#what-the-build-checks)). Each line below is a rule only a reader can check.

| Rule | Section |
|------|---------|
| A form is bold only where the page introduces it; letters and endings go in backticks, never bold | [Voice and length](#voice-and-length) |
| The lead says the English job, the Ageben shape, and the consequence | [Explain before you slogan](#explain-before-you-slogan) |
| Every section that introduces a distinction says why the learner cares | [Consequence](#consequence) |
| A point is previewed once and explained once | [Say it once](#say-it-once) |
| A choice says when to pick each side | [A choice says when](#a-choice-says-when) |
| A picture or metaphor follows the plain rule | [Unpack English pictures](#unpack-english-pictures) |
| House shorthand is said in longer English on first use | [House shorthand](#house-shorthand) |
| Reassurance changes what the learner does or expects | [Warmth](#warmth) |
| Prose reads like a tutorial in technical documentation: literal words, few slogans, no human verbs on forms, and sentences you would say aloud | [Tone](#tone) |
| A point is in prose once per section; the sentence after an example adds something new | [Say it once](#say-it-once) |
| Controls are described in a table | [Interface instructions](#interface-instructions) |

Run the [closing tests](#before-you-finish) on anything you wrote or rewrote.

## Which rules apply to which page
<a id="which-page"></a>

The lead rules were written for a section that teaches a grammar feature. Other kinds of page use them as follows.

| Kind of page or section | What applies |
|-------------------------|--------------|
| A section that teaches a new English job | Everything on this page |
| A later-stage section that only finishes a series already taught | A one-sentence pointer and a table are enough ([later-stage shape](grammar-docs.md#later-stage-shape)). Skip the slogan test. Gloss any new label |
| A pronunciation section | There is no English job. The lead says what to do with the mouth or voice, then what a listener gains from it. Everything else applies |
| The lead of a whole page | A page with two or more teaching sections (not counting Practice and See also) needs one, between the H1 and the first H3. It previews each section in at most one sentence ([say it once](#say-it-once)). A page with one teaching section needs no separate page lead: its one lead sits under the H1 or under that H3, not both |
| Instructions for a control or tool on the page | [Interface instructions](#interface-instructions) |
| A [Claritish](claritish-style.md) lesson | `## The gap` replaces the lead: it names the English habit and its cost, and Ageben enters only in its last sentence ([the gap](claritish-style.md#the-gap)). Skip the lead rules and the slogan test. Everything else applies |
| A Claritish page that is not a lesson (cheat sheet, flashcards, journal editor) | [Interface instructions](#interface-instructions) and [Claritish wording and voice](claritish-style.md) apply. The lead rules and the slogan test do not |
| Tables | May stay telegraphic. Running prose may not |
| An orientation page (`purpose.md`, `introduction.md`) | [orientation-style.md](orientation-style.md). The lead rules and the slogan test do not apply; the rest of this page does, as that page lists |
| The glossary (`terminology.md`) | Exempt from the specialist-term check, since defining those terms is its job |
| A recipe page (`english.md`, `say-*.md`) | The heading already names the English job, and a **Needs:** line comes first. The lead restates the job in a clause at most, often as the English example, then gives the Ageben shape, and still ends with the consequence. A recipe is looked up, not read in order, so each section treats its answer form as introduced there: that form may be bold once in the section. Everything else applies |
| A cheat sheet (`cheat-sheets/`) or level review (`review*.md`) | Lookup and practice. Only [punctuation](#punctuation), [link text](#link-text), [plain language](#plain-language-no-assumed-linguistics), and voice apply to their prose, and bare letters and endings go in backticks, not bold, as on the lesson pages ([voice and length](#voice-and-length)). A cue-column letter in a `<!-- cheat-sheet: … -->` table that the cheat-sheet lint rejects as a code span stays bold; a style pass reports it. Generated tables and Practice are not edited for style |

## What the build checks
<a id="what-the-build-checks"></a>

`npm run build` runs the prose lint (`npm run lint:prose`, rules and phrase lists in `src/lint/prose-style.ts`) over every page under `docs/grammar/`. Fenced code and HTML comments are never checked. Exact rules fail the build; heuristic rules warn, and a page's warning count may not rise above its entry in `src/lint/prose-style-baseline.json`.

A warning is a place to look, not a verdict. A one-sentence lead is right when the previous section already made the job obvious. When you accept a warning, or lock in a page you cleaned up, by updating the baseline, the file's diff records that decision, and the accepted warning is still a place to look.

To add a phrase or a term, edit its list in `src/lint/prose-style.ts` and add a case to its test. A page that glosses a specialist term where it first appears goes on `JARGON_ALLOWED` there.

`scripts/lint-agent-summaries.ts` checks the format, the placement, the coverage and the forms of the [agent summaries](grammar-docs.md#agent-summaries) on every page. On a stage page, `npm run grammar-rows -- --render` also fails a summary that differs from the sentences the grammar files own. `scripts/lint-anchors.ts` checks links: on a grammar page, link a page in a band folder by its site path (`/social-ties#genitive`), since the site publishes band pages flat.

`npm run lint:table-sources` checks each [table-source marker](grammar-docs.md#read-by-blocks) against its data: it fails a form the source lacks, and on a `complete` table a member the table lacks. Fix such a finding on the page when the data is right, and report it when the page is right and the data wrong; never edit the data to pass. It also fails a page whose count of unmarked tables is above its entry in `src/lint/table-sources-record.json`. Mark a new table that lists an inventory; when it only teaches, raise the record with `npm run lint:table-sources -- --record`, whose diff records that decision, as the prose baseline's does.

`scripts/cheat-sheet-blocks.ts` fails a stale generated table, on a stage page as on a cheat sheet: a table between `<!-- generated: SOURCE … -->` and `<!-- /generated -->` that differs from what its source writes now. A generated table lists an inventory and nothing else, so it needs no table-source marker and is not counted as unmarked. Never edit inside the markers: change the data, then run `npm run cheat-sheet-blocks -- --write`. In a mixed table (`hand=`), the build also fails an orphan cell, a hand-written cell whose form left the source, and a row whose hand-written cell is empty ([cheat sheets](procedures/cheat-sheets.md#cheat-sheets)).

`npm run lint:form-literals` fails a string literal in engine code that spells a closed form, unless its line carries `// form: <reason>` ([naming a form by its job](grammar-tables.md#by-id)).

Two commands support a style review. Neither runs in the build, and each one's `--help` gives its arguments.

| Command | Use it to |
|---------|-----------|
| `npm run changed-sections` | Find the sections to review: those whose text changed since a revision, and the section after each |
| `npm run wording-only` | Prove an edit since a revision changed wording only |

A code span you add in a new page lead fails `wording-only` as a new span. That is expected: a style pass lists those spans in its report.

## Punctuation
<a id="punctuation"></a>

Em dashes are banned in published and root Markdown, and the build fails on them. Use commas, colons, parentheses, or separate sentences. Three places are exempt:

- A hang tree may use an em dash in a node label (the fit cue after `├──`).
- A table cell that holds only an em dash marks an unused slot.
- Fenced code, `docs/meta/`, `docs/backlog/` and `docs/plans/` are not checked.

## Voice and length
<a id="voice-and-length"></a>

- Address the learner in second person ("use `-r` when…", "prefer names when…"). That *you* is English teaching voice, not an Ageben pronoun.
- Teaching stages do not use maintainer *we* ("we now write…") or author *I*. Where author *I* is allowed is in [orientation voice](orientation-style.md#voice).
- One idea per H2 or H3.
- Keep a paragraph to five sentences or fewer. When a paragraph runs long, split it where the idea divides, not by clipping sentences. When a paragraph lists parallel items (controls, cases, options), use a table.
- Do not clear your throat ("In this section…", "It is important to note…"). An extra sentence must add mechanism or consequence, or show how two ideas connect: a linking sentence is not filler ([tone](#tone)).
- Bold sparingly: a term at the point it is defined, and a control's label. Put Ageben forms in backticks, not italics.
- Treat a form like a term. An Ageben form may be bold where the page introduces it, and is plain backticks after that, so bold tells the learner *this is where it is taught*. Bare letters and endings always go in backticks (`` `-l` ``, never **-l**), one span per letter: the Ageben lint rejects a letter group in one code span (`b d g`). A paragraph that introduces more than four forms still trips `bold-density`; the fix is usually a table. A heading that spells a content root pins an English `{#id}` ([retie-safe writing](grammar-docs.md#retie-safe-writing)).

### Warmth
<a id="warmth"></a>

Most warm sentences are filler: praise, cheerleading, *don't worry*, *it's easy*. They tell the learner nothing, and *easy* discourages the reader who is finding it hard. The build rejects the common ones.

Three kinds of sentence sound warm and carry information. They are allowed:

| Kind | What it tells the learner | Example |
|------|---------------------------|---------|
| Normalizing a predictable struggle | Missing at first is expected and is not a reason to stop | "Matching a note takes practice at first, and it improves quickly." |
| Permission | Where the bar honestly sits | "Vowel pitch is optional." "Any comfortable note works." |
| The human payoff | What the form lets you say to someone or notice in yourself | See [consequence](#consequence) |

**Test (warmth):** the sentence may stay if it changes what the learner does or expects. "This takes practice at first" passes. "You're doing great" fails.

Put reassurance where the difficulty is predictable (a new sound, pitch, the first long sentences), at most once in a section. Let the examples carry most of the warmth: sentences about real feelings and the [house people](grammar-docs.md#house-people) show the language's character better than friendly prose around a table.

## Tone
<a id="tone"></a>

Write like a good tutorial in technical documentation: a teacher talking one smart adult through the material, in literal, precise, whole sentences. A stage page is a lesson read in order, not a reference entry. The [agent summaries](grammar-docs.md#agent-summaries) do the reference job, so the prose doesn't have to sound like one. The rest of this page cuts filler. This section keeps what remains from reading like notes, slogans, chat, or a form filled in.

- **Read it back.** Every sentence states a rule, a fact, a reason, or an example. Rewrite a sentence that only sets a mood.
- **Read it aloud.** Literal doesn't mean formal. Write the sentence you would say to a learner sitting next to you. Use contractions where you'd say them (*doesn't*, *it's*, *that's why*). Use a pronoun where the noun or the form was named a moment ago. Now and then, ask the question the learner would ask, and answer it.
- **Literal words.** Use no idioms and no figurative verbs. A form, ending, or sentence *means*, *marks*, *says*, *applies to*, or *goes* somewhere. It does not *color*, *earn its place*, or *do the work*, and a guess is not *chased*. A form never takes a human verb: a feature, a form, or a language does not hear, lose, pretend, or want anything.
- **No conversational filler.** Cut *just*, *actually*, *simply*, *it pays to*, and *it's worth*.
- **Connect the ideas, where the link isn't obvious.** Show how one claim leads to the next with *because*, *so*, *for example*, or *that's why*. A run of bare claims leaves the reader to work out how they fit together. Two sentences side by side are already connected, though, so don't join every pair: a paragraph with *so* in each sentence reads like a proof.
- **Deny only a likely misreading.** *Only*, *nothing else*, *and nothing more*, and *does not* each rule a reading out. Use them where English would lead the reader to that reading, which is the [near miss](grammar-docs.md#newcomer) the section explains. Everywhere else, say what the form does and stop.
- **Add something after an example**, such as a limit, a consequence or the next step, or write nothing ([say it once](#say-it-once)).
- **Vary the shape of a section.** When every section runs lead, example, *Both sentences… Only X differs*, the reader sees the template and stops reading the sentences. Let each section take the shape its content needs.
- **Ration the slogans.** A section gets at most one semicolon-balanced pair (*A does this; B does that*) and at most one *X, not Y* denial. Use the denial only where a reader would otherwise get it wrong, and do not end a paragraph on a slogan. A page built from these reads as a string of aphorisms.
- **Vary the length.** Several short claims in a row sound clipped. Join the ones that belong together, and give the main idea a full sentence.
- **Keep symbols in tables.** `≈`, `→`, and `=` belong in tables and cheat sheets. In a sentence, spell the relation out: *think of `-l` as lasting*.
- **Keep titles apart from the sentence.** Put a page or lesson title in italics, or rephrase around it, so a title ending in *?* does not run into your own punctuation.
- **One shape per column.** Every cell in a table column has the same grammatical form: all noun phrases, or all clauses.
- **Write required points in your own words.** Where a rule asks a page to say something (when to leave a form out, which form to use when unsure), phrase it for that page. The same sentence on every page reads as boilerplate.

### Tone examples

Each smell below breaks a rule of [tone](#tone).

| Smell | Prefer |
|-------|--------|
| "A pattern comes from other cases; clues come from this case." | "A pattern comes from other cases like this one, so you could say it before you even reach the stop. Clues come from the scene in front of you." |
| "Hearing a sound yourself is your own senses." | "When you hear a sound yourself, your evidence is what you heard." |
| How an imagined listener reacts: "It marks the sentence as a guess, so the listener doesn't take it as news." | What the form means: "It marks the sentence as a guess." |
| "Both sentences use the same two roots and the same two letters. What changed is which noun carries which letter." (after a pair whose translations show it) | Before the pair: "Give the cat the `z` and the dog the `d`, and the cat is the one seeing." Nothing after it |
| "The `/w/` word describes only the adjective right after it, so the dog is angry, and *very* says how angry." | "It describes the adjective right after it." |
| "Moving a word keeps its letter, so it keeps its role." | "That's why you can move words without changing the meaning." |
| "It does not mean you hold the guess more firmly." (kept, because *settled* suggests it) | Keep a denial like this one. Cut "and nothing else in the sentence" |
| *First, … Second, … Third, …* through a section | A short heading for each part, or a sentence saying how each part connects to the last |
| The same stock sentence on every page, such as *X is a menu; you don't need to memorize it.* | A sentence written for that page's case, such as a grouping that makes its list easier to learn |

## Explain before you slogan
<a id="explain-before-you-slogan"></a>

Brevity means no filler. It does not mean the most claims per clause. Use a longer sentence when the shorter one only stays short through awkward phrasing.

On a new job, the first paragraph is one complete explanation. A Beginner lead may take two to four short sentences before the first example. One sentence is enough only when the previous H3 already made the job, shape, and consequence obvious. This is the same bar as the [easy-to-use feature criterion](feature-criteria.md#easy-to-use): about one paragraph plus a couple of examples.

Inside the lead, teach in this order. It is the lead-sized form of [teach in this order](grammar-docs.md#teach-in-this-order).

1. **English job.** What the learner is trying to say, in school-grammar English.
2. **Ageben shape.** Which letter, ending, or slot does that job, and where it sits.
3. **Consequence.** What the learner can now do ([consequence](#consequence)).
4. **Cue last.** Letter puns, emoji scenes, and [English pictures](#unpack-english-pictures) come after the rule. They are never the definition.

Do not merge steps 1 to 3 into a slogan of the form *X is Y*, or into a packed command (*do A so that B*), until all three have been said in ordinary English. The sentence that introduces a new choice (reorder, omit, attach) should not also introduce a new metaphor or a new technical noun. Split it.

| Smell | Why it fails | Prefer |
|-------|--------------|--------|
| *X is Y* slogan: "the role letter is the job" | Equates a letter with an abstract label and never says what you read off the letter | "The first letter of the word tells you its role (subject, verb, …). Change only that letter when the same meaning plays a different role." |
| Packed emphasis: "Put first what you want heard as the point" | "Point" is undefined, and the sentence assumes free word order | First: roles stay on the letters, so order is free. Then: the leftmost content word is what you highlight (what the sentence is about, or the new information). |
| Cue as definition: "`d` = done to" in the rule sentence | The pun is memorable only after "acted on" is taught | Teach that the direct object is who or what is acted on, then `(cue: d ≈ done to)`. |
| Label as explanation: "The boundary is `darl`." | Names the form without saying what a boundary does | "The main sentence stops after `darl`; the next full sentence is the content that `darl` stands for." |
| Omission as slogan: "Leave `yal` out when a period already marks a statement" | Assumes the reader knows why `yal` exists | "A period already means 'this is a statement,' so you do not also write the statement word `yal`." |
| Packed command: "Spell the beats you actually say" | The reader cannot tell what to do differently | "Spelling follows the beats you say. A consonant starts a beat." |

### A worked lead
<a id="worked-lead"></a>

Before:

> **No subject.** Drop `/z/` for an agentless clause (cue: nobody home).

The heading is restated as a slogan, *agentless clause* is unglossed, the cue sits in the rule sentence, and nothing says what the reader gains.

After:

> English uses the passive (*The cat was seen*, *Mistakes were made*) to avoid naming who acted. Ageben leaves out the `/z/` word. The verb and its object stay the same, and the sentence says nothing about who did it.

The first sentence is the English job. The second is the Ageben shape. The third is the consequence: nothing else in the sentence changes, and you can report what happened without saying who did it.

### Consequence
<a id="consequence"></a>

Every section that introduces a distinction says what the learner can now do with it. Two kinds count:

- **Mechanical.** What you may now reorder, leave out, or attach.
- **Human.** What the form lets you say to someone, or notice in yourself, that English makes awkward. Ageben exists for these, so name one when the feature has it. State it as when to use the form ("use it on painful guesses, such as…"), never as a judgment of the form ("it earns its place", "it shines").

A section that describes a pattern and stops has no consequence. "The four vowels form two opposite pairs" needs a next sentence saying what the pairing is for.

### Say it once
<a id="say-it-once"></a>

The lead of a page may preview a point in one sentence. The section that owns the point explains it once. Nothing between the two restates it.

When you find the same explanation a third time, keep the one in the owning section and cut the others down to the preview or to nothing.

The rule holds inside a section too. A lead, a table row, an example with its gloss and translation, and a sentence of prose each count as saying the point. A reader needs it in prose once and in an example once. So after a table that gives each form's meaning, don't walk through the rows again in a paragraph, and after a pair of examples, don't describe the difference their translations already show.

### A choice says when
<a id="a-choice-says-when"></a>

When a page offers two ways to do something, it says when to pick each. "The unvoiced sound is fine for style" leaves the reader guessing. "The unvoiced sound means the same, so use it whenever you like its sound better" does not.

When the reason for a choice belongs to a later page, the earlier page states the default and leaves the reason out. For example, a non-default word order mostly serves another speech act, such as a question, so the clause page keeps to the default order and gives no reason to change it until those orders are taught.

A mention of something the section does not explain is a related fault. Either explain it in a clause or cut it ([teach now; don't preview later](grammar-docs.md#teach-now-dont-preview-later)).

### Unpack English pictures
<a id="unpack-english-pictures"></a>

A picture in the teaching English (weather, law, climate, theater, gears) is a cue, not the rule. State the English job in school words first. The picture may then follow, in the same breath or in the Cue column.

Do not let the picture stand in for the contrast. Cover the image words: what is left must still name both sides of the split. A verb can be a picture too. "That climb hangs on letter order" and "pitch backs up the vowel" both make the reader decode an image before they reach the fact.

| Smell | Why it fails | Prefer |
|-------|--------------|--------|
| "Habitual *always* stays a weather report rather than a law of nature." | *Weather report* and *law of nature* are undefined images, and *stays* guards against a reading nobody proposed | "Habitual *always* is the usual pattern (exceptions expected), not something that must happen, and not an ought." Then, if useful: `(cue: usual weather, not a law of nature)`. |
| "Universal claims are weather reports." as the first teaching sentence | Equates the mood with the picture before *usually* and *by natural necessity* are named | Name COMMON and NATURAL (or *usually* and *must happen that way*) first, then the climate picture |
| A new picture in the same sentence as a new choice | Two new things at once | Split: the job, then the picture |

Allowed: published-root scenes in the Cue column, [conceptual metaphors](../grammar/purpose.md#conceptual-metaphors) after the job is named, and one short `(cue: …)` after the plain rule.

### House shorthand needs a first-use gloss
<a id="house-shorthand"></a>

Some house labels look like ordinary English. If a heading or a table column uses the short word, the first teaching sentence still says it in longer English once.

| Short word | Unpack on first use as |
|------------|------------------------|
| job | Role in the clause (subject, verb, …). The table header **Use** is the same idea |
| point, prominence | What comes first for emphasis (what the sentence is about, or the new information) |
| setting | Statement, question, or command |
| body | The clause after any opening `/y/` words |
| glue, linker | A word that connects one sentence to the next |

Three table headers are defined once in [How to learn](../grammar/introduction.md#cues) and are not unpacked again on each page: **Use**, **Cue** (a memory aid), and **Same root as** (the everyday kind of that root, in its citation form). A label that a style brief lists as already glossed by earlier pages is not glossed again either.

A column whose cells hold whole example phrases or sentences (*like a duck*, *Not Azozon?*), and not the English word that calls for the form, is headed **Example**, not **English** ([which table columns give cues](procedures/english-helper.md#cue-columns)).

Intermediate and Advanced sections that finish a series may stay denser once Beginner has unpacked the terms. A later-stage new job still glosses any new label on first use.

## Plain language (no assumed specialist vocabulary)
<a id="plain-language-no-assumed-linguistics"></a>

Write for a motivated learner with ordinary school grammar (*subject*, *verb*, *adjective*). Do not assume linguistics, and do not assume any other specialist field either. Music terms (*semitone*, *cutoff*), notation (the IPA stress mark), and software terms need the same gloss as *adjunct* does.

| Do | Don't |
|----|-------|
| Use everyday English for the job (*statement*, *ask*, *main clause*, *at the end of…*) | Lead with bare terms like *assertoric*, *illocution*, *matrix-final*, *predicative*, *prosody*, *paradigm* |
| Define a technical label in the same sentence as its first use, when the label helps later cross-links | Use the label alone and hope context teaches it |
| Define invented or uncommon labels the same way (*turn*, *continue*, *speech act*, *polar particle*, *role letter*, *citation*), and [house shorthand](#house-shorthand) too | Use the label in an earlier section or a bare heading and gloss it later |
| Use a label in a heading only after its gloss, or let the heading carry the gloss (*Turn (`/y/`): start a new speech move*) | Stack several undefined terms in one sentence (*recoverable*, *utterance*, *left-edge cluster*) |
| Use school-grammar words (*subject*, *direct object*, *adverb*) when the English job is clear | Pack shorthand (*classification* without *is a kind*, *right-bound*, *adjunct*, *complement clause*) without a plain gloss |

[terminology.md](../grammar/terminology.md) is a later lookup, reached through How to learn. It is never the first definition, and teaching pages do not assume the reader has opened it.

A page title may be a specialist term when the name is established (*Phonology*). The first sentence under it then glosses the term.

## Link text
<a id="link-text"></a>

Link text is the target's title or the job in plain words. It is never a filename: write `[Word endings](word-endings.md)`, not `[word-endings.md](word-endings.md)`. The build fails on filename link text.

In a See also list, a line may be the plain job, a colon, and the titled link: "Saying a word on its own: [Word endings](../grammar/beginner/word-endings.md)". The job tells the reader why to follow the link, and the title tells them where they will land.

## Interface instructions
<a id="interface-instructions"></a>

Some pages carry a control: a drill, a player, an editor. Describe it this way:

- Give the steps to start in one short paragraph, in the order the learner does them.
- Put the controls in a table with two columns, the control and what it does. Bold each label exactly as the page shows it.
- State privacy and storage facts (what is recorded, what is saved, where) in sentences of their own.
- Keep the instructions next to the control, and no longer than the teaching they support ([required before optional](grammar-docs.md#required-before-optional)).

## Before you finish
<a id="before-you-finish"></a>

Run these on each section you wrote. Skip the first on a table that only finishes a series.

1. **Slogan test.** Cover the example block. Could a careful adult who has never opened this repo restate the rule in their own words from the lead alone? If they would have to guess what "job", "point", "setting", or "body" means, unpack those words in the lead. A cue in parentheses does not count as unpacking. On a later-stage new job the reader knows the Beginner terms, and must still get the new choice from the lead.
2. **One new move.** Does the sentence that introduces a new choice also introduce a new metaphor or a new technical noun? Split it.
3. **Cover the picture.** Delete the metaphor nouns and verbs. Can the reader still restate both sides of the split? If not, state the rule plainly first.
4. **Plain language.** Hide the rest of the page. Does the first sentence that contains an invented or specialist word still teach what that word means? If not, rewrite the lead in plain words and move the term into a parenthesis or a later note.
5. **Why care.** Does the section say what the learner can now do or hear? If it only describes, add the [consequence](#consequence).
6. **Once.** Is any explanation on the page for the second time? Keep it where it is owned.
7. **Warmth.** Does each reassuring sentence change what the learner does or expects? Cut the ones that do not.
8. **Read it back.** Rewrite any idiom, figurative verb, or filler word, any sentence that only sets a mood, and any run of short sentences that sounds like notes ([tone](#tone)).
9. **Read it aloud.** Read the section's prose without its examples. Would you say it this way to a learner next to you? Cut a sentence that repeats the one before the example, a *so* that joins two claims nobody would separate, and an *only* or *nothing else* that denies a reading nobody would make. If two sections in a row have the same skeleton, rewrite one.
