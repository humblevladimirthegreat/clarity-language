---
aside: false
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Inbound links: npm run page-refs -- inspect.md
-->

# Inspect

Paste Ageben into the box below to analyze its gloss.

<GlossViewer>

The **Map View** shows the passage drawn as a tree of nodes, starting from the passage's topic.

| On the map | What it shows |
|------------|---------------|
| A badge on a node, such as *reported* or *although* | Marks something that changes the claim, such as whose claim it is or how sure it is. That's why it stays visible when the branch is folded. |
| A line labelled with the joining word | Spans the items of a list or a join, and holds anything they share. |
| A marker (→) on a pronoun, an answer, or a stand-in (a word that stands for a clause) | Names the node that the word points to. When that node is inside a folded branch, the marker says *also in* and gives the path to it. |
| A numbered marker (①, ②) | Pairs a member of one list with the member of another list that goes with it. Both carry the same number. |
| Raw text in a node | Holds a sentence that doesn't parse, in its place in the tree. |
| An ⓘ button on a node | Opens the same card as clicking the word in the Gloss view. A clause's card covers the whole clause and starts with its notes. *Show in Gloss* opens that word in the Gloss view. |
| A ⤢ button on a node | Shows only that node's branch, with the node as the new root. The path above it lets you go back up. A marker that points outside the branch says *also in* and gives the path to it. |

</GlossViewer>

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
