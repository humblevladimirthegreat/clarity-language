---
aside: false
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Inbound links: npm run page-refs -- inspect.md
-->

# Inspect

Paste Ageben into the box, then click or highlight a word. A floating inspect card shows its part of speech, reference ending, lexicon or overlay gloss, and morph chips. A word that fails stays in the text and gets an error card. To inspect a construction, highlight a join, a span fence, or an island brace (`{` / `}`). To link to a sentence, end this page's address with ?text= followed by the URL-encoded Ageben.

Some words frame the whole clause, such as a stance or an intention. When the sentence parses, the card for such a word also names its kind, how far it reaches, and which other framing words it covers or is covered by. Each kind links to its entry in the terminology page, and the card links to the section that teaches the word. When a sentence has two or more framings over the whole clause, a short list under it says which one covers which, which pairs no rule orders (*not settled*), and which framings carry over from an earlier sentence. Use the list to check that several framings together mean what you meant before you rely on the word order.

| Control | What it does |
|---------|--------------|
| **IPA:** | Shows a transcription of the spoken forms below the input, using the phonology letter table, with syllable dots. Writing shorthand and span brackets expand to their spoken forms first. Foreign `<>` interiors and compact loan words are skipped, because they are not Ageben phonology. |
| **Copy Translation Prompt** | Copies a prompt that asks an LLM (an AI language model) to translate the input into English, one numbered line per input line. Use a capable model, such as a recent Claude model. |

<GlossViewer />

Click **Map** to see the passage drawn as a tree of boxes, called nodes, that you can fold. The tree starts at the passage's topic. Under the topic each sentence has one node, and under each sentence are its roles (subject, object and so on). Those two layers show at first, and the details below them start folded.

| On the map | What it shows |
|------------|---------------|
| A badge on a node, such as *reported* or *although* | Marks something that changes the claim, such as whose claim it is or how sure it is. That's why it stays visible when the branch is folded. |
| A line labelled with the joining word | Spans the items of a list or a join, and holds anything they share. |
| A marker (→) on a pronoun, an answer, or a stand-in (a word that stands for a clause) | Names the node that the word points to. When that node is inside a folded branch, the marker says *also in* and gives the path to it. |
| A numbered marker (①, ②) | Pairs a member of one list with the member of another list that goes with it. Both carry the same number. |
| Raw text in a node | Holds a sentence that doesn't parse, in its place in the tree. |

| Control | What it does |
|---------|--------------|
| **Gloss** / **Map** | Switches between the word-by-word gloss and the tree. |
| **Layers** | Sets how many layers show, from 1 to 3, with the rest folded. It starts at 2. Your browser remembers the choice. |
| **English labels** | Shows each node's English gloss in place of the Ageben word. |
| A node | Folds or unfolds when you click its fold button, or press Enter or Space on it. The arrow keys move between nodes. |

## English helper
<!-- Agent summary: Input = English. Output, clause by clause = the roots and grammar sections that could express each word; suggestions only, never the finished sentence. Word with several jobs (by, for, could) → all shown side by side; pick by meaning. Dashed suggestion = not a dictionary match: a related WordNet word, a pattern the lessons teach, or a compound built for this word. Words with no suggestion are listed at the end. Force a reading with a suffix: saw/n, saw/v, light/adj, fast/adv. -->

Type English to see, clause by clause, which roots and grammar sections could express each word. The helper only suggests, and you write the sentence yourself. When a word has several jobs (*by*, *for*, *could*), it shows them all side by side; pick one by meaning and open its section. To force a reading, add a suffix: *saw/n*, *saw/v*, *light/adj*, *fast/adv*.

Click a word in a suggestion to copy it. A dashed suggestion is not a dictionary match. It's a related WordNet word, a pattern the lessons teach, or a compound the helper built for this word. Words with no suggestion are listed at the end.

Write your draft in the box at the bottom, or paste in a draft that an LLM wrote from the helper prompt.

| Control | What it does |
|---------|--------------|
| The level buttons | Hide grammar from later levels. |
| **Copy Helper Prompt** | Copies a prompt that asks an LLM to write the Ageben from these suggestions. The prompt includes the writing rules and matching examples from the lessons. |
| **Send to inspector** | Sends the draft in the box to the inspector above, where you can check it. |

<EnglishHelper />
