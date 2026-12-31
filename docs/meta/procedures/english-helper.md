# English helper quality

Editors only. Not linked from grammar pages. This note explains how the English → Ageben helper (`node scripts/english-helper.mjs`, [`src/english-helper/`](../../../src/english-helper/)) works, what holds its quality up, and how to improve it. The paid model eval has [its own page](english-helper-eval.md).

**Design authority:** none. Every fix is either tool code or a doc row that restates a form a grammar page already teaches. A missing form is a grammar gap: log it with the `find-english.mjs` phrases you tried, and leave the decision to the editor. Never invent the form here.

| Task | Load it with `npm run -s procedure -- english-helper <task>` when you |
|------|------|
| `suggest` | want root and grammar-section suggestions for an English sentence, or a prompt for writing its Ageben |
| `score-helper` | read what the helper's prompt gives a writer, or a failed coverage test |
| `fix-helper` | fix a miss, or change `src/english-helper/` or a cue on a recipe row |
| `revisit-decision` | change something a standing decision covers: the gloss route, what is held, the wild set, the stance filter |

## Running the helper {#running}
<!-- when: task=suggest; runs=english-helper -->

Run **`node scripts/english-helper.mjs '<english>'`** for per-clause root and grammar-section suggestions; `--help` gives its flags. Force a word's reading with `saw/n` (`/v`, `/adj`, `/adv`). To get a whole sentence from a model:

1. `--llm-prompt` prints a prompt. The model answers with a **gloss** (`GLOSS: z-dog | v-walk`), not with Ageben.
2. `--verify '<gloss>'` spells the gloss, then checks the Ageben as it checks any draft. It says when it took a word for another, when a word reads as another where it stands, and when the order attaches a word to a noun the gloss's brackets keep it from. An Ageben draft works too.

The Inspect page does the same: **Copy Helper Prompt**, then paste the answer in the draft box.

## How the prompt is built {#reference}
<!-- when: task=score-helper, fix-helper -->

A model that writes Ageben letter by letter gets spellings wrong, and a prompt that must spell each word it may need can hold only a few of them. So the model writes a gloss, choosing words by their English labels, and [`spell.ts`](../../../src/english-helper/spell.ts) spells it. The prompt has two parts ([`llm-prompt.ts`](../../../src/english-helper/llm-prompt.ts)):

- **The reference** is the same for every sentence: the writing rules, how a gloss reads, every closed word and pattern, and every root. [`reference.ts`](../../../src/english-helper/reference.ts) builds it from the cheat sheets and the lexicon, with each form turned into its gloss, and [`coverage.ts`](../../../src/english-helper/coverage.ts) adds a doc example for each word or shape no sheet shows. Nothing in it is kept by hand but the writing rules, so a respelling never changes it, and a form a page teaches is in it from the same commit.
- **The task** is looked up for the sentence: the labels each English word may mean (the analyzer's suggestions), the recipe rows and the doc examples whose English shares the most with it.

The writing rules restate their pages in plain English, each named in the comment above `WRITING_RULES`; a test spells every gloss they show. Change a rule with the page that teaches it.

## What holds it up {#regression-net}
<!-- when: task=score-helper, fix-helper; edits=src/english-helper/**; runs=english-helper-recall, english-helper-wordnet -->

Everything that must hold is in `npm test`, and takes seconds:

- **Coverage** ([`coverage.test.ts`](../../../src/english-helper/coverage.test.ts)): the reference shows every word of an accepted answer to every English → Ageben checkpoint item. The reference never reads the checkpoints, so they measure it. There is no baseline to refresh and no tolerance: a failure names an answer's word that no cheat sheet row and no doc example shows, so a learner has not seen it either. **Fix it on the grammar page:** show the word in an example of the section that teaches it, or in its cheat sheet row. Never add it to the reference by hand.
- **Rules** (`llm-prompt.test.ts`): every gloss the writing rules show spells as written.
- **The speller** (`spell.test.ts`): what it forgives, and what it says when it can't spell.
- **Pinned lookups** ([`cases.tsv`](../../../src/english-helper/cases.tsv)): one line per analyzer behavior: English, the slot word, an expectation, and why. [`cases.ts`](../../../src/english-helper/cases.ts) lists the expectation kinds. An empty slot names the sentence's clause detectors. Expectations name senses, sections and closed words, never root spellings, so a retie never breaks them. Each fixed lookup adds a line.

After a lexicon CSV change, run `npm run english-helper-wordnet` to regenerate the WordNet index (`npm test` fails when it is stale). The [taxonomy pack](../knowledge-store.md#taxonomy) uses the same link to WordNet, so a change to that link also needs `npm run taxonomy-pack -- --write`.

After a change to the writing rules, the task text or the speller, ask for a [paid eval](english-helper-eval.md): the tests say the words are there, not that a model uses them well.

## The free report {#free-report}
<!-- when: task=score-helper, fix-helper; runs=english-helper-recall -->

`npm run english-helper-recall` prints, in under a minute, what the prompt gives a writer for each checkpoint item and each wild sentence: coverage, how many of the answers' roots the word lookup finds, and the content words with no lead. `--verify` adds how often `--verify` flags a right answer and misses a planted error. It holds nothing to a baseline: the lookup only leads, since a root it misses is still in the reference. Read its worklist (`tmp/out/english-helper-worklist.csv`) to improve the leads.

## Test sets
<!-- when: task=score-helper, fix-helper -->

| Set | Source | Role |
|-----|--------|------|
| **checkpoint** | English → Ageben practice items with their **Also correct** answers ([`test-sets.ts`](../../../src/english-helper/test-sets.ts)) | Several right answers each, and never in the reference or the examples. |
| **wild** | [`wild.tsv`](../../../src/english-helper/wild.tsv): plain English grouped by phenomenon and stage | No reference answer, and words the lexicon may lack: how the helper does on English nobody wrote for it. |

New wild items are drafted from the phenomenon alone. Never copy a wild or checkpoint sentence into a cue row, an example, a writing rule or `cases.tsv`. A fix has to work for the class of word, not for one sentence.

## Where each fix goes {#the-worklist-and-where-each-fix-goes}
<a id="the-worklist-and-where-each-fix-goes"></a>
<!-- when: task=fix-helper -->

| Symptom | Fix goes in |
|---------|-------------|
| The coverage test names a word | The grammar page or its cheat sheet: an example or a row that shows it |
| A common word gets no lead or only a wrong one, though a page teaches its form | An italic cue on the owning recipe row (`say-*.md`, `english.md`) or on the owning section's table |
| A cell joins code spans with prose (*and*, *then*), so its forms read as alternatives | The doc cell becomes one code span |
| The root never shows, though a word of the sentence names it | `tag.ts` context rules |
| The right lead is below a worse one | Cue rank, tier order or slot order in the analyzer |
| A model orders or attaches words wrongly in sentence after sentence | A writing rule that restates the page, or a message of the speller |
| `--verify` flags a right answer, or passes a planted error | `verify.ts` |
| A clause-level English structure with no detector | `detectors.ts`, with its links in `detectorLinks` |
| No page teaches a form for the meaning, or no root means the word | **Nothing in the tool.** Log it for an editor's decision. |

Two rules keep fixes honest:

- **Before adding a cue row,** run `find-english.mjs` and open the owning section. The row must restate a form the section already teaches, and the build must pass.
- **When a fix fixes one sentence, find its class.** Then confirm it on at least two other sentences of that class, and pin those (not held-out sentences) in `cases.tsv`.

The analyzer never reads example notes as cues. Checkpoint and wild English carry none, so a note-reading fix helps none of them.

### Which table columns give cues {#cue-columns}

The harvester ([`src/find/english.ts`](../../../src/find/english.ts)) reads cues from a table by its header. Every italic phrase in a column headed **English** becomes a cue for that row's form, and a phrase of several words then takes those words as one slot. A column headed **Example** gives no cues. So a column of whole example phrases (*like a duck*, *Not Azozon?*) is headed **Example**. Under **English**, an example phrase hides the roots and rows its own words would reach.

## Decisions
<!-- when: task=revisit-decision -->

- **The gloss route.** The model writes a gloss, and code spells it. When the model wrote Ageben from a prompt that spelled the words near the sentence, more of the prompt never helped, and neither did a stronger model: the misses were spellings and words the prompt had no room for.
- **What is held.** Only coverage is, and at every item, since the docs themselves keep it there. The measures it replaced (a dozen shares of the prompt, each held near a baseline) moved with every doc edit that had nothing to do with the helper, so keeping them up cost each writer several tries.
- **The whole vocabulary.** The prompt lists every root, because a writer needs words the lookup did not think of: a word with no root is said another way. `--vocabulary found` lists only the roots looked up, for a chat that takes no long message.
- **The wild set** grows only from its phenomenon list. A bare *Who claps?* stays out of the rhetorical group: its English is a real question until context says otherwise.
- **Whose stance.** A stance or feeling row is filtered by its owner, the word before the cue past adverbs, auxiliaries, *not* and copulas (`ownerAt` in `analyze.ts`). The speaker drops holder rows (links in `HOLDER_LINKS`). Someone else drops the bare twin (a word the holder row repeats, or the host of a holder alone, `holderHost`) and speaker-only attitudes (`SPEAKER_ONLY_LINKS`), and a feeling row adds the holder hit (`FEELING_LINKS`). In a question, *you* counts as the speaker. *we* keeps both, its own stance first. Holder rows are spelled with the owner and led by the way of knowing the English names (`HOLDER_CHANNELS`, CLUES by default), and `--verify` flags a bare stance when someone else owns it. A subject beyond the word before the stance (a relative clause) stays unknown, so both rows stay.
