---
aside: false
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Inbound links: npm run page-refs -- inspect.md
-->

# Inspect

<GlossViewer />

## Marks
<!-- Agent summary: The Gloss view marks what the spelling does not show, the same marks as grammar pages' examples. List = underline from its first member to the join word that closes it; hue = the join's first vowel; solid = closed join, dashed = open join; an outer list's line sits lower. Clause join = one underline per clause, broken at each join word. Topic = line over the word that opens it (solid introduce, double change, dotted return, wavy clear) + a rule before the first word of each sentence it governs. Topic pronoun = topic colour, bold; tag = its own colour, italic. Hover a pronoun → what it points back to is outlined; click and hover still open the word's card. Sentence that does not parse → no marks on it; the other sentences keep theirs. -->

The Gloss view marks the structure the spelling leaves unshown, with the same marks as the examples on the grammar pages.

| What is marked | How the Gloss view marks it |
|----------------|-----------------------------|
| A [list](/joins) | An underline from its first member to the join word that closes it. The underline takes its colour from the join word's first vowel, is solid for a closed join and dashed for an open one, and sits lower for a list that holds another |
| A clause join | One underline per clause, with a break at each join word |
| A [topic](/topic) | A line over the word that opens it: solid when the passage brings in its first topic, double when a new topic replaces one, dotted when an earlier topic returns, and wavy when a linker clears the topic. Each sentence the topic then governs gets a rule before its first word |
| The topic pronoun | The topic's colour, in bold |
| A [tag](/tag-pronouns) | A colour of its own, in italic |

Hover over any pronoun to outline the words it points back to; clicking it still opens its card. A sentence that does not parse gets no marks, and the other sentences of the passage keep theirs.

## Search
<!-- Agent summary: Input = an Ageben question or statement (`yel zar bazozon varal.` ≈ who paid Azozon?), asked of the passage pasted above, or of every sentence example in the grammar. Output = every clause whose reading fits the query's, grouped under headings by how it is put forward: Asserted, Denied, then the steps that hold it back (told by X, held by X, Supposed, …), Not settled last; each heading with its count. A clause naming the person by a pronoun still matches; reversed roles do not. Each match: sentence number and clause, answer (fill question only), steps, evidence or evidence not stated, in force or former, a label on each looser match (a compound's head, one member of a list). Not read lists sentences the reader could not read. Choosing a match marks its clause in the gloss. Over the grammar's examples, each match and each unread sentence links to every page and section that has it instead, and a sentence found in several places counts once; such a search takes several seconds, the first one longest, and the page stays usable meanwhile. No ranking; English is not read. -->

The search asks the passage above a question and lists every clause whose meaning fits it, sorted by how the clause is put forward. A word search for *who paid Azozon?* would also find a denial, a supposition, and someone else's report that use the same words, all in one list. Here each goes under its own heading, so you can tell at once what the passage claims, what it denies, and what it only reports or supposes. A clause that names Azozon by a pronoun such as *her* still matches, and a clause with the roles reversed (*Azozon paid Alazun*) does not.

Paste a passage in the box above, then type a question or a statement in Ageben in the box below: to ask who paid Azozon, type `yel zar bazozon varal.`. Choose **Search**, then choose a match to mark its clause in the gloss.

To see how the grammar's own examples use a sentence shape, choose **The grammar's examples** instead of **The passage above**. The search then asks your question of every example sentence in the grammar, and each match links to every page and section that has it.

<PassageSearch />

| Control | What it does |
|---------|--------------|
| **The passage above**, **The grammar's examples** | Sets what the search reads: the passage you pasted, or every example sentence in the grammar. A search of the examples takes several seconds, the first one longest, and you can keep using the page while it runs. Changing the choice clears the results. |
| **Search** | Asks your question or statement of the passage or the examples, whichever you chose. Editing the passage clears the results of a search over it. |
| A match (**Sentence 1**, …) | Marks its clause in the gloss above. Choose it again to clear the mark. In a search of the grammar's examples, a match marks nothing in the gloss and links to every page and section that has it instead. |

The results show these parts:

| Part | What it shows |
|------|---------------|
| Heading | How the clause is put forward: **Asserted**, **Denied**, then the steps that keep a clause from being a plain claim, such as *told by* a source or **Supposed**, and **Not settled** last. The number after it counts its matches. |
| **Answer** | For a question with a blank, the word that fills it. For a yes/no question or a statement, **Yes, under** followed by the headings of its matches instead, or **No match.** |
| **Steps** | The steps behind the heading, outermost first, or *none* for a plain claim. |
| **Labels** | How the speaker knows it (*by hearsay*, *seen live*), or *evidence not stated*; *in force*, or *former* when the passage withdraws it; and a label on each looser match, made on a compound's head or on one member of a list. |
| **Not read** | Each sentence the search could not read, with the reason, so a skipped sentence never looks like *no match*. In a search of the grammar's examples, each one links to every page and section that has it. |
| **By owner**, **By hand**, **In force** | Below the results: how many matches each person holds, how many the speaker knows first-hand or by report, and how many are still in force. |

## English helper
<!-- Agent summary: Input = English. Output, clause by clause = the roots and grammar sections that could express each word; suggestions only, never the finished sentence. Word with several jobs (by, for, could) → all shown side by side; pick by meaning. Force a reading with a suffix: saw/n, saw/v, light/adj, fast/adv. -->

Type English to see, clause by clause, which roots and grammar sections could express each word. The helper only suggests, and you write the sentence yourself. When a word has several jobs (*by*, *for*, *could*), it shows them all side by side; pick one by meaning and open its section. To force a reading, add a suffix: *saw/n*, *saw/v*, *light/adj*, *fast/adv*.

<EnglishHelper />
