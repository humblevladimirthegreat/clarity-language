# English helper quality

Editors only. Not linked from grammar pages. This note explains how the English → Ageben helper (`node scripts/english-helper.mjs`, [`src/english-helper/`](../../../src/english-helper/)) is measured and improved: the test sets, the free metrics, the worklist and where each fix goes, the regression net, and the loop that ties them together. The paid model eval has [its own page](english-helper-eval.md).

**Design authority:** none. Every fix is either tool code or a doc row that restates a form a grammar page already teaches. A missing form is a grammar gap: log it with the `find-english.mjs` phrases you tried, and leave the decision to the editor. Never invent the form here.

| Task | Load it with `npm run -s procedure -- english-helper <task>` when you |
|------|------|
| `suggest` | want root and grammar-section suggestions for an English sentence, or a prompt for writing its Ageben |
| `score-helper` | score the helper, or read what a failed recall check lists |
| `fix-helper` | fix a miss from the worklist, or change `src/english-helper/` or a cue on a recipe row |
| `plan-round` | choose what a round fixes, or update the list of next work after one |
| `revisit-decision` | change something a standing decision covers: a tolerance, the wild set, the example budget or selection, the order rule, the stance filter |

## Running the helper {#running}
<!-- when: task=suggest; runs=english-helper -->

Run **`node scripts/english-helper.mjs '<english>'`** for per-clause root and grammar-section suggestions; `--help` gives its flags, among them `--llm-prompt` (a prompt for an LLM to write the sentence) and `--verify` (a draft parsed beside its English). It only suggests and never writes the sentence. Force a word's reading with `saw/n` (`/v`, `/adj`, `/adv`).

### Changing the helper
<a id="changing-the-helper"></a>
<!-- when: task=score-helper, fix-helper; edits=src/english-helper/**; runs=english-helper-recall, english-helper-wordnet -->

When changing the helper:

- `npm run english-helper-recall` scores it on doc pairs, English → Ageben checkpoint items, and the held-out wild set (`src/english-helper/wild.tsv`; never copy its sentences into cue rows or examples), including whether each reference word is in the prompt (free; `--help` names what it writes). Its `-- --check` is deferred until the epic `recall-check-in-runs.md` lands: it fails at once and scores nothing, so skip it, even before committing a change to `src/english-helper/` or a recipe table. While it is deferred, `-- --write-baseline` refuses at once too: to keep improved numbers after a measured helper change, write with `-- --write-baseline --unchecked`. Once it is restored, run it before such a commit, and `-- --write-baseline` to keep improved numbers; when the check fails, it lists the sentences that moved each metric: read those before anything else.
- Pin each fixed behavior with a line in `src/english-helper/cases.tsv`.
- After a lexicon CSV change, run `npm run english-helper-wordnet` to regenerate its WordNet index (`npm test` fails when it is stale). The [taxonomy pack](../knowledge-store.md#taxonomy) uses the same link to WordNet, so a change to that link also needs `npm run taxonomy-pack -- --write`.

## Goal

`--llm-prompt` should give a translator everything needed to write the Ageben without opening the grammar. The headline question is: **could the translator copy every word of a right answer from the prompt?** The helper only suggests. It never writes the sentence.

## Test sets
<!-- when: task=score-helper, fix-helper -->

| Set | Source | Role |
|-----|--------|------|
| **doc** | doc example pairs | In-sample: the cue rows were written against this English. Catches breakage, but overstates quality. |
| **checkpoint** | English → Ageben practice items with their **Also correct** answers ([`src/lint/practice-items.ts`](../../../src/lint/practice-items.ts)) | Held out from the example pool, with several right answers each. The main quality set. |
| **wild** | [`src/english-helper/wild.tsv`](../../../src/english-helper/wild.tsv): plain English grouped by phenomenon and stage | No reference Ageben. Scored on gaps, noise and size. |

The wild set grows only through [the loop](#the-loop), and new items are drafted from the phenomenon alone. Never copy a wild or checkpoint sentence into a cue row, an example, or `cases.tsv`. A fix has to work for the class of word, not for one sentence.

## Free metrics
<!-- when: task=score-helper -->

`npm run english-helper-recall` writes `tmp/out/english-helper-report.md`, `tmp/out/english-helper-recall.csv` and `tmp/out/english-helper-worklist.csv`.

| Metric | Definition | Sets |
|--------|-----------|------|
| **self-contained** | Share of sentences where every reference word is *word in prompt* or *pattern in prompt*. **The headline.** | doc, checkpoint |
| **staged self-contained** | Self-contained, with each checkpoint item scored on the prompt for its own band (`--stage`, from its page's folder) | checkpoint |
| **word in prompt** | Share of reference words found verbatim in the prompt: a root line's word, an alias's two words, a job form or `say` phrase, a detector form, an example sentence | doc, checkpoint |
| **pattern in prompt** | Of the rest, the share whose shape a shown word gives. An `-l` / `-m` content word counts when the prompt shows its roots (an `x` word also needs a shown word of its `x` family). Any other word counts when a shown word shares its family and ending, so that only the role letter differs. | doc, checkpoint |
| **open-class root top-1** | Share of roots the reference reads as content words (or compound parts) that are their slot's first lexicon suggestion | doc, checkpoint |
| **closed root row first** | Share of roots the reference reads only as a closed row (overlay, stand-in, join, sake) that some slot's first grammar or overlay row spells | doc, checkpoint |
| **root recall anywhere**, **construction recall** (home anchor, home page) | The reference's roots and constructions appear or are linked at all | doc, checkpoint |
| **frame shown** | Share of the reference's non-structural constructions (those in under a fifth of the set's sentences) that some example in the prompt also uses: whether the prompt shows the construction's word order. The report breaks down the frames not shown: wanted by the selection, not wanted (and how the analysis might reach them), or with no example | doc, checkpoint |
| **gap rate** | Slots with no suggestion, by word class, phenomenon and stage | all |
| **noise** | Suggestions and jobs per slot, and how often a guess tier (alias, WordNet, live) ranks above a grammar row | all |
| **prompt size** | Characters per sentence, median and 90th percentile | all |
| **characters per self-contained sentence** | Total prompt characters ÷ self-contained sentences. Growing the prompt is worth it only when this holds or falls. | doc, checkpoint |
| **verify precision** | `--verify` on each accepted answer. Every *check* flag on a correct answer is a false alarm. | checkpoint |
| **verify recall** | `--verify` on accepted answers with one planted error each (`-l` ↔ `-m`, an alias on its other side, a grammar row's word with another ending): the share flagged | checkpoint |

When an item has *Also correct* answers, a word counts as found if it matches any of them.

## The worklist and where each fix goes
<!-- when: task=fix-helper -->

The worklist (`tmp/out/english-helper-worklist.csv`) has one row per miss: `set, english, word, kind, lemma, frequency, sentences, owner, suggested_fix`. `frequency` is the lemma's NGSL rank, so *me* outranks *aardvark*. Rows are sorted by frequency, then by how many sentences share the miss.

| Class | Symptom | Fix goes in | Sorted mechanically |
|-------|---------|-------------|---|
| **missing cue** | A common word gets a gap or only a wrong lead, though a page already teaches its form | An italic cue on the owning recipe row (`say-*.md`, `english.md`) or on the owning section's table | yes |
| **link without form** | A row or detector links the section, but the prompt never spells the word | The analyzer: a speller (numbers, initials, number cues), or an `e.g.` from the section | yes |
| **pattern read as spelling** | The linking row writes its form only as notation | The doc cell spells the word; the analyzer shows an example for a form that is only a pattern | yes |
| **joined prose cell** | A cell joins code spans with prose (*and*, *then*), so the helper offers them as alternatives. A `+` already keeps them one form. | The doc cell becomes one code span | yes |
| **wrong side** | The lexicon suggestions offer the root only on its other `-l` / `-m` side | The analyzer spells both sides; `--verify` flags it | yes |
| **tagger** | The prompt never shows the root, though a word of the sentence names it | `tag.ts` context rules | yes |
| **ranking** | The right suggestion is there, but below a worse one | Cue rank, tier order or slot order in the analyzer | yes (wild) |
| **verify false alarm** | `--verify` checks a word of a correct answer | `verify.ts` when the check is too strict; a cue or sense when the English never suggested the root | yes |
| **verify blind spot** | A planted error passes `--verify` | `verify.ts` | yes |
| **feature not reached** | The English has a dedicated Ageben feature (sakes, evidentials, clusivity), but the helper offers only a root | A recipe row that names the feature for that English | no |
| **opener / structure** | A clause-level English structure with no detector | `detectors.ts`, with its links in `detectorLinks` | no |
| **prompt noise** | Notes, examples or leads the input doesn't need | Selection in `llm-prompt.ts` | no |
| **grammar gap** | No page teaches a form for the meaning | **Nothing in the tool.** Log it for an editor's decision. | no |

Two rules keep fixes honest:

- **Before adding a cue row,** run `find-english.mjs` and open the owning section. The row must restate a form the section already teaches, and the build must pass.
- **When a fix fixes one sentence, find its class.** Then confirm it on at least two other sentences of that class, and pin those (not held-out sentences) in `cases.tsv`.

The analyzer never reads example notes as cues. Checkpoint and wild English carry none, so a note-reading fix would raise only the in-sample doc scores.

### Which table columns give cues {#cue-columns}

The harvester ([`src/find/english.ts`](../../../src/find/english.ts)) reads cues from a table by its header. Every italic phrase in a column headed **English** becomes a cue for that row's form, and a phrase of several words then takes those words as one slot. A column headed **Example** gives no cues. So a column of whole example phrases (*like a duck*, *Not Azozon?*) is headed **Example**. Under **English**, an example phrase hides the roots and rows its own words would reach.

This is the first thing to check when a doc edit drops the scores.

## Regression net
<!-- when: task=score-helper, fix-helper -->

- **[`src/english-helper/cases.tsv`](../../../src/english-helper/cases.tsv)** has one line per pinned behavior: English, the slot word, an expectation, and why. `analyze.test.ts` runs it, and [`cases.ts`](../../../src/english-helper/cases.ts) lists the expectation kinds. An empty slot names the sentence's clause detectors. Expectations name senses, sections and closed words, never root spellings, so a retie never breaks them. Each fixed behavior adds a line.
- **Baseline.** [`src/generated/english-helper-baseline.json`](../../../src/generated/english-helper-baseline.json) holds the headline metrics per set, and [`english-helper-baseline-items.json`](../../../src/generated/english-helper-baseline-items.json) holds each sentence's share of them, keyed by its English. `english-helper-recall -- --check` fails when a metric drops past its tolerance on the sentences both runs have, and `-- --write-baseline` updates both files for the sets it ran (while the check is deferred, `-- --write-baseline --unchecked`); `--help` says what the check prints and where. Each metric's tolerance and the sets it guards are in the metric table of `scripts/english-helper-recall.ts`:
  - Checkpoint guards all of them, *staged self-contained* included.
  - Wild has no reference, so it guards gap rate and prompt size.
  - Doc is in-sample, and doc edits move its scores for reasons unrelated to the helper. It guards only breakage: root recall anywhere, gap rate and prompt size.

  A sentence the check marks *answers edited since the baseline* changed in the docs; an unmarked one changed because the helper reads it differently. To see what changed, run the helper on that sentence at both commits and compare the output.

  The check is not part of `npm test`, because docs change the numbers. Run it by hand before a commit that touches `src/english-helper/` or a recipe table.

## Model eval (paid)
<!-- when: task=score-helper -->

The paid eval, which checks that *self-contained* still tracks real translation quality, has its own page: [English helper model eval](english-helper-eval.md).

## The loop
<!-- when: task=fix-helper, plan-round -->

Each round:

1. `npm run english-helper-recall -- --check`. Read the headline of the report (`tmp/out/english-helper-report.md`) and the top 30 worklist rows.
2. Group the rows by class. Take the largest group whose fix belongs in the tool or in an existing doc row.
3. Fix it where the [routing table](#the-worklist-and-where-each-fix-goes) says, and add a `cases.tsv` line per behavior.
4. Rerun. Confirm the headline went up on **checkpoint** (and wild's gap rate didn't rise), not just on doc, and that nothing else fell past tolerance. Then `--write-baseline` (while the check is deferred, `--write-baseline --unchecked`).
5. Log grammar gaps from the worklist with the phrases you tried. Don't resolve them.
6. `npm run build` (if docs changed), then `npm test`.
7. Update [Next round](#next-round).

## Decisions
<!-- when: task=revisit-decision -->

- **Tolerance.** Each baseline metric names the sets it guards. Checkpoint and wild carry the quality guards, and doc guards only breakage.
- **Wild set.** It is drafted from the phenomenon list alone, never from cue rows, and grows only through [the loop](#the-loop). A bare *Who claps?* stays out of the rhetorical group: its English is a real question until context says otherwise.
- **Stage.** Checkpoint items are scored on the full prompt and on their own band's prompt, and both are guarded. The full-prompt score is the headline for the analyzer itself.
- **Example budget.** Prompt growth is worth it only when characters per self-contained sentence hold or fall on checkpoint. The raw median stays the guarded ceiling. The closed-forms section is the exception: its cap (`PARADIGM_CAP` in `llm-prompt.ts`) bounds it instead, since no reach of the cheat sheet tables holds characters per self-contained sentence.
- **Example selection.** `selectHelperExamples` in `llm-prompt.ts` picks doc examples by what they share with the analysis. The constructions that linked sections' examples use choose which examples are shown, but never how many: the count is what the other features pick, since each example brings reader notes, and the notes are what grew the prompt when they could add examples. The weights were tuned on *frame shown* against characters per self-contained sentence; higher weights raise *frame shown* but pass the ceiling.
- **Order rule.** The writing rules say where a word's place is fixed, each clause restated from its page: a plain `h` or `th` word may go anywhere (`clause.md`), a join follows all its items and a comparison is both items, the rank join, then the shared adjective (`joins.md`, `comparatives.md`), a restrictor follows its occasions (`restrictors.md`), and a factor follows the shared adjective (`comparative-arity.md`). The rules stay plain English: `promptShows` counts every code span in the prompt, so a fixed Ageben word there would count as shown for every input.
- **Whose stance.** A stance or feeling row is filtered by its owner, the word before the cue past adverbs, auxiliaries, *not* and copulas (`ownerAt` in `analyze.ts`). The speaker drops holder rows (links in `HOLDER_LINKS`). Someone else drops the bare twin (a word the holder row repeats, or the host of a holder alone, `holderHost`) and speaker-only attitudes (`SPEAKER_ONLY_LINKS`), and a feeling row adds the holder hit (`FEELING_LINKS`). In a question, *you* counts as the speaker. *we* keeps both, its own stance first. Holder rows are spelled with the owner and led by the way of knowing the English names (`HOLDER_CHANNELS`, CLUES by default), and `--verify` flags a bare stance when someone else owns it. A subject beyond the word before the stance (a relative clause) stays unknown, so both rows stay.

## Next round
<!-- when: task=plan-round -->

The [oracle ablations](english-helper-eval.md#oracle-ablations) found two faults: closed forms the prompt never spelled, and order inside a construction. The prompt now answers both: its `## Closed forms` section shows the cheat sheet tables of the sections the analysis links, and its writing rules state each fixed [order](#decisions) and want each construction a linked section's examples use. The first six items are what that work left, and they outrank the worklist rows below them.

1. **Closed words on a sheet but never linked** (*feature not reached*). Some closed words are on a cheat sheet that no analysis line reaches, so their table is never shown: the act words `yom` and `yol`, the say words `hwubam` and `hwuvam`, `grawal` and `howar` among them. Each needs a cue on its owning row, per the [routing table](#the-worklist-and-where-each-fix-goes).
2. **Built forms on no sheet.** Many reference words are built forms that no cheat sheet lists, so the closed-forms section cannot show them: stance and sake stacks, the ought, the instance ending, spans and number codes. Each needs a speller in the analyzer or an example chosen for its construction.
3. **Two cue misses.** *only when* links no restrictor section, and *taller than* links no comparative section, so neither the closed-forms section nor the order rule's construction is reached. Run `find-english.mjs` on each and add the cue to the row that teaches the form.
4. **A suffix written as a word.** The `say-tense.md` *can / may* table writes the *can't* suffixes `xe` / `xo` / `xu` (verb + suffix, as in `varuyoxel`) as bare forms, so the analysis offers them as words, and a draft wrote `zalazun xe varuyexal.` This is *pattern read as spelling*: the cell should spell a built verb, or the analyzer should show an example for a form that is only part of a word.
5. **Trim the gloss reader core.** The fixed core (`renderCore`) is a large share of the prompt before the closed forms. Show only the parts the shown examples and blocks use, which frees room under the characters-per-self-contained-sentence ceiling for the closed-forms cap or higher example weights.
6. **Frames still not reached.** On checkpoint, the most frequent frames that neither the selection wants nor a shown block reaches are sakes (`sakes.md#met`), rank and right-close joins (`joins.md#rank-o`, `#right-close`), feeling words and writing spans. The analysis reaches them through another page (a rank join through `comparatives.md`), so a link from the row that reaches them is likely cheaper than a wider selection, which costs prompt size.
### Older worklist items

7. **Example phrases still read as cues.** There are name-bearing cues on `more-hinges.md` and `stand-in-vowels.md` (*so that Alazun sits*, *tells Alazun to sit*). They moved no checkpoint sentence, but each takes its whole phrase as one slot. Check whether those columns should be headed [**Example**](#cue-columns).
8. **The `--verify` instruction.** A translator with no tools spends its note saying it could not run the script. Leave the instruction out of the prompt unless the caller says tools are there.
9. **Comparatives: *more*, *than*, *better*, *much*.** Comparatives are the worst wild phenomenon by gap rate. *more* is the most-missed wild word, and *better*, *than*, *good* and *much* follow. Run `find-english.mjs` on *more than*, *better* and *as much as*, then add cues to the comparatives rows that already teach the forms (`comparatives.md`, `comparative-arity.md`). Watch that a *more than* cue doesn't take over the ray rows (*more than 5*), which match through the number placeholder.
10. **Feeling words with only a root.** The holder hint for someone else's feeling fires only when a slot links a feeling or sake row (*upset*). *Alazun is anxious* reaches only the *anxious* root, so it gets no hint and `--verify` does not check it. Find a signal that a root is a feeling (an overlay kind, a lexicon column, or a sake row cue), not a hand list.
11. ***work*.** *works* / *working* are gaps in the wild set. Check the lexicon and `english_aliases` for a sense that fits. If none fits, log a lexicon gap for the editor. Don't add a root.
12. **Verify false alarm on *talk*.** `vezuyol` is checked on checkpoint answers because *talk* reaches the speech root only through an alias. If *talk* is a true sense of that root, that is a lexicon edit for the editor. If not, `verify.ts` should accept an alias whose side matches.
13. **A range under a question.** *How many coins, from 3 to 5, …?* needs the range hook on **-r** (`gragel oer grazal`). The helper offers the closed `oel`. Add a cue on the `say-amounts.md` *some value in the band* rows only if the page's own example supports that reading; otherwise log it as *feature not reached*.
