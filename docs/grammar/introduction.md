---
checkpoint:
  status: skip
  notes: orientation
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Inbound links: npm run page-refs -- introduction.md
-->

# Ageben Introduction

**Ageben** (`agebe` + the name ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}) translates to English *clarity*.

Ageben has two kinds of goals: psychological goals, which say what the language is for, and structural goals, which shape how it's built. This page covers the structural goals and how to work through these docs.

## Purpose {#purpose}

Ageben's psychological goals are compassion, rationality, and empowerment. [Why Ageben](purpose.md) explains those goals, describes the features that serve them, and says what the language doesn't claim.

If you want to start before the grammar, [Claritish](claritish/index.md) teaches a few Ageben words you can use in English right away.

## Structural goals {#structural-goals}
<!-- Agent summary: Three structural goals: unambiguous but usable (every sentence has exactly one reading, precise enough for a program, without making ordinary speech hard to say); singable (syllable shapes chosen to be easy to sing); reusable (a small set of patterns does many jobs). One reading applies in three places. One role per word: every content word begins with a role letter; default order subject, object, verb, and any order is allowed. One thing per pronoun: a pronoun copies an earlier word's stem → the most recently mentioned word with that stem; role pointers, special pronouns, tags (A, E, O, U) and the topic follow equally fixed rules. One sense per entry: a related meaning from a different area of life gets its own compound (the area first, then the kind). Tools (Inspect, its IPA line) read a word's role, what a pronoun points to and the pronunciation from the writing; you write nothing extra for them. -->

Three structural goals shape how the sounds, words, and grammar are built:

- **Unambiguous but usable:** every sentence has exactly one reading, precise enough for a program to understand, without making ordinary speech hard to say.
- **Singable:** syllable shapes are chosen to be easy to sing.
- **Reusable:** a small set of patterns does many jobs. The same few endings, the same vowel series, and the same scales return across the grammar, so each pattern you learn applies again on later pages.

The first goal applies in three places: in how a sentence is built, in what a pronoun points to, and in what a word means.

### One role per word {#syntactic}

In a clause, every content word (a word built on a root, such as a noun, verb, or adjective) begins with a **role letter**: a letter that names the word's role in the clause (subject, object, verb, …). English often makes you work out a word's role from its position; in Ageben you read it off the first letter. The default order is subject, object, verb, but you may put the words in any order, because each word keeps its role letter.

### One thing per pronoun {#referential}

English *it* and *they* can point to almost anything mentioned earlier. An Ageben pronoun copies the stem of an earlier word (the word without its role letter and ending) and points to the most recently mentioned word with that stem, so a fixed rule decides the one thing it means.

The other pronouns follow equally fixed rules. A **role pointer** names someone by the part they played in a recent event (*the latest doer*, *the other one*). A few special pronouns cover the speaker, the listener, and similar roles. To keep several people or things apart, you can give each a **tag**, a short label (A, E, O, or U) that later pronouns reuse. When the talk is about one thing, you can name it as the **topic**, and one pronoun always means it.

### One sense per entry {#semantic}

Each dictionary entry has one sense. When a meaning is related to a word but belongs to a different area of life, it gets its own compound instead of becoming a second sense: the area first, then the kind. For example, *love* in the *crush* sense is its own compound, not a second meaning of *love*. The [compound pages](/compounds) teach how to spell these.

### Tools those goals make possible
<a id="tools"></a>

Because of role letters, a small fixed set of endings, and spelling that matches sound, a program can read a word's role, what a pronoun points to, and how to pronounce it directly from the writing. You write nothing extra for the tools: they read the same sentences people do.

- **[Inspect](inspect.md):** paste a sentence and click or highlight a word to see its role, its root's sense, and how the clause fits together.
- **Pronunciation:** the same page shows an **IPA:** line, which writes out the text as spoken in the International Phonetic Alphabet (a standard notation for speech sounds). Since each letter has one sound and syllables come in only a few shapes, pronunciation follows directly from the spelling.

## Features that show the design {#worth-a-look}
<!-- Agent summary: A menu, not the reading order: each row names something English leaves open and links to the section where Ageben settles it, grouped by structural goal (one reading, few patterns, built to be sung). The linked pages come from all three levels and build on earlier ones, so a term may be new there; follow its link back. To learn the language, use the reading order in How to learn. -->

Each row below names something English leaves open and links to the section where Ageben settles it. The pages come from all three levels and build on earlier ones, so a term may be new when you arrive there. When one is, follow its link back. To learn the language itself, use the reading order in [How to learn](#how-to-learn).

### Every sentence has one reading {#one-reading}

Ageben settles in the writing several things English leaves to context.

| Feature | What English leaves open | Level |
|---------|--------------------------|-------|
| [Where a list ends](/list-structure#fence-nesting) | *Tea or coffee and water* leaves open which items go together. Every Ageben list ends with its own join word (the word for *and* or *or*), so a list inside a list is written out. | Intermediate |
| [What a describing word covers](/list-structure#a-word-for-the-whole-list) | In *old men and women*, are the women old? Where an Ageben describing word sits says whether it covers the whole list or one item. | Intermediate |
| [How much *possibly* covers](/scope-islands#scope-islands) | *You possibly saw a red dog* leaves open whether the seeing is in doubt or only what you saw. Ageben puts braces around exactly the part *possibly* covers. | Intermediate |
| [Whether the ends count](/ranges) | *Between 3 and 5* leaves open whether 3 and 5 count. Ageben has a separate word for *through*, *up to but not including*, and *strictly between*. | Intermediate |
| [Whose left](/viewpoint#a-side-of-a-facing-person) | *On the left* leaves open whose left. Ageben says whether it is a fixed compass direction or one person's side, and whose. | Intermediate |

### A few patterns do many jobs {#few-patterns}

Ageben builds many meanings from a few patterns, so forms that an English speaker learns one by one follow from patterns you already know.

| Feature | What English leaves open | Level |
|---------|--------------------------|-------|
| [One set of vowels for kinds of sentence](/stand-in-vowels#stand-in) | English uses unrelated words for *that …*, *whether …*, and *to …*. Ageben builds them from the same four vowels that mark a statement, a question, an instruction, and something to avoid. | Intermediate |
| [Rough amounts](/digitless-exponents) | In English, *thousands*, *millions*, and *a few* are separate words to learn. In Ageben they are ordinary number words with digits left out: keep only the power of ten and the word means *in the thousands*; leave out every digit and it means *more than one*, or *a few*. | Intermediate |
| [Infinity, zero, and *a gazillion*](/special-values) | In English, *infinity*, *absolutely zero*, *last place*, and *a gazillion* are separate words to learn. In Ageben each is a number word with its power of ten left empty, and what comes before the empty slot says which one. | Advanced |

### Built to be sung {#built-to-be-sung}

Ageben word shapes are chosen to be easy to set to a melody.

| Feature | What English leaves open | Level |
|---------|--------------------------|-------|
| [Word shapes for singing](/singability#word-shapes-that-are-easy-to-sing) | English *strengths* ends in a cluster of consonants, and *record* changes meaning when the stress moves. Ageben words mostly alternate consonant and vowel, and stress always falls on the first syllable, which is meant to let a melody place any word freely. | Advanced |

## How to learn from these docs
<a id="how-to-learn"></a>
<!-- Agent summary: Reading order: every Beginner page and its review, then Intermediate, then Advanced. Start: Phonology → Word endings → The clause → Speech moves → Dependents. The rest of the sidebar is lookup: Review (when you finish a level), Terminology, Lexicon, Inspect, Cheat Sheets (rows tagged B, I or A), Saying it in Ageben (after the grammar pages, in any order). Inventory-table columns: Ageben = the word or letter you write (the citation form, or the in-sentence spelling with its role letter when Same root as is filled in); Use = the form's job in the sentence, which is the rule; English = what you would say (a person's English is their name); Same root as = the everyday kind of the same root as a citation, filled in only when the row's English is a different word from the root's own; Cue = optional memory aid, where `≈` means "sounds like". Word bank above each Practice: New words (English, Ageben, Cue) and Review (English, Ageben). -->

Grammar pages are grouped in the sidebar as **Beginner**, **Intermediate**, and **Advanced**. Finish every page in the Beginner group and take its review, then do the same for Intermediate, then Advanced.

Start with [Phonology](/phonology) for letters and word edges, then [Word endings](/word-endings) for citation endings (by then you can already say your name as a [greeting](/word-endings#greeting)), then [The clause](/clause) for clause shape, [Speech moves](/speech-moves) for turns, and [Dependents](/dependents).

The rest of the sidebar is for looking things up:

| In the sidebar | What it is | When to open it |
|----------------|------------|-----------------|
| **Review**, last in each level ([Beginner](/review), [Intermediate](/review-intermediate), [Advanced](/review-advanced)) | One item per page at that level. Each answer links back to the section it tests | When you finish a level |
| **Tools**: [Terminology](terminology.md) | The English names these pages use for grammar, each with a short gloss and a link to the section that teaches it | When you forget a grammar term |
| **Tools**: [Lexicon](lexicon.md) | Roots and dictionary compounds, and a way to respell an English name | When you need a word |
| **Tools**: [Inspect](inspect.md) | A word-by-word breakdown of a sentence | When you want to check a sentence |
| **Cheat Sheets** | A printable lookup page for each part of the grammar. Two of them line up what each letter means across those parts. **Ageben → English** is the spelling index for short closed words. Each row is tagged **B**, **I**, or **A** for its level and links to the section that teaches it | When you want a form you have already met |
| **[Saying it in Ageben](english.md)** | Answers to English tasks (*because*, *by Friday*, *walked*), using forms taught on the grammar pages | After those pages, in any order |

### Table columns: Ageben, Use, English, Same root as, and Cue
<a id="cues"></a>

Inventory tables on grammar pages use these columns:

| Column | What it is |
|--------|------------|
| **Ageben** | The word or letter you write. Normally this is the citation form (how the word is written on its own, outside a sentence). When **Same root as** is filled in, it is the spelling used inside a sentence, with its role letter. |
| **Use** | What the form does: its job in the sentence, such as subject, question, or *because* joining two sentences. This is the rule. |
| **English** | What you would say: the sense to produce or understand. In translation practice, a person's English is their name (*Azozon*), not the virtue word the name is built from. |
| **Same root as** | The everyday kind of the same root, written as a citation (ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}). It is filled in when the row's English is a different word from the root's own English: the *wall* root on a row whose English is *because*, or the *eye* root on a row for *see*. It is blank when the two match, and not every table has this column. |
| **Cue** | A memory aid for the letter, vowel, or picture behind the row. Optional. |

In a cue, `≈` means "sounds like." When **Same root as** is filled in, **Cue** doesn't repeat the everyday English and says only why that picture fits.

Above each **Practice** checkpoint is a word bank with two tables. **New words** (English, Ageben, Cue) lists the words that checkpoint introduces. When **Ageben** isn't the citation of the English, the cue names the citation's sense (👁️ from *eye*). **Review** (English, Ageben) lists words from earlier checkpoints.

## License {#license}

These grammar pages, the lexicon, and the language materials are by humblevladimirthegreat and are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Software and tooling that accompany them are under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).

Reuse of particular grammatical ideas, lexicon entries, or a derived language is allowed. If you publish a derived language, a fork of the grammar, or a substantial adaptation, mention Ageben in the introduction (or equivalent front matter) as the source or inspiration.

Do not present a fork, variant, or other project as the official Ageben project or as a drop-in substitute for these docs. Calling an unchanged copy of this language Ageben is fine. Calling a substantially different language Ageben as if it were this project is not. The licenses do not grant trademark rights and do not allow implying endorsement by the licensor.

Suggested attribution: *Ageben by humblevladimirthegreat, licensed under CC BY 4.0.*

## Acknowledgments {#acknowledgments}

I would like to thank ClearerThinking.org and their book *The 12 Levers* for being a helpful compendium of scientifically validated personal growth techniques and noting their safety conditions.

The Conlangs community on Reddit has given conlangers everywhere resources, ideas, and support, and I am grateful for it.

Thank you as well to all the beta testers and reviewers for their feedback and questions.

The grammar site is built with VitePress. Parsing uses Chevrotain (with chevrotain-allstar) and Peggy. Lexicon search uses MiniSearch, and the English helper uses Compromise and data derived from Open English WordNet.
