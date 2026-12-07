# English helper quality

Editors only. Not linked from grammar pages. This note explains how the English → Ageben helper (`node scripts/english-helper.mjs`, [`src/english-helper/`](../../../src/english-helper/)) is measured and improved: the test sets, the free metrics, the worklist and where each fix goes, the regression net, the paid model eval, and the loop that ties them together.

**Design authority:** none. Every fix is either tool code or a doc row that restates a form a grammar page already teaches. A missing form is a grammar gap: log it with the `find-english.mjs` phrases you tried, and leave the decision to the editor. Never invent the form here.

## Running the helper {#running}

Run **`node scripts/english-helper.mjs '<english>'`** for per-clause root and grammar-section suggestions. It only suggests and never writes the sentence. Add `--stage`, `--json`, or force a reading with `saw/n` (`/v`, `/adj`, `/adv`). `--llm-prompt` wraps the suggestions in a prompt for an LLM to write the sentence; `--verify '<draft>'` (one per English input) parses a draft beside its English.

When changing the helper:

- `npm run english-helper-recall` scores it on doc pairs, English → Ageben checkpoint items, and the held-out wild set (`src/english-helper/wild.tsv`; never copy its sentences into cue rows or examples), including whether each reference word is in the prompt (free; report and worklist in `tmp/out/`). Run it with `-- --check` before committing a change to `src/english-helper/` or a recipe table, and `-- --write-baseline` to keep improved numbers. When the check fails, it lists the sentences that moved each metric: read those before anything else.
- Pin each fixed behavior with a line in `src/english-helper/cases.tsv`.
- After a lexicon CSV change, run `npm run english-helper-wordnet` to regenerate its WordNet index (`npm test` fails when it is stale).

## Goal

`--llm-prompt` should give a translator everything needed to write the Ageben without opening the grammar. The headline question is: **could the translator copy every word of a right answer from the prompt?** The helper only suggests. It never writes the sentence.

## Test sets

| Set | Source | Role |
|-----|--------|------|
| **doc** | doc example pairs | In-sample: the cue rows were written against this English. Catches breakage, but overstates quality. |
| **checkpoint** | English → Ageben practice items with their **Also correct** answers ([`src/lint/practice-items.ts`](../../../src/lint/practice-items.ts)) | Held out from the example pool, with several right answers each. The main quality set. |
| **wild** | [`src/english-helper/wild.tsv`](../../../src/english-helper/wild.tsv): plain English grouped by phenomenon and stage | No reference Ageben. Scored on gaps, noise and size. |

The wild set grows only through the loop below, and new items are drafted from the phenomenon alone. Never copy a wild or checkpoint sentence into a cue row, an example, or `cases.tsv`. A fix has to work for the class of word, not for one sentence.

## Free metrics

`npm run english-helper-recall` (`--set doc|checkpoint|wild|all`) writes `tmp/out/english-helper-report.md`, `tmp/out/english-helper-recall.csv` and `tmp/out/english-helper-worklist.csv`.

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

The worklist has one row per miss: `set, english, word, kind, lemma, frequency, sentences, owner, suggested_fix`. `frequency` is the lemma's NGSL rank, so *me* outranks *aardvark*. Rows are sorted by frequency, then by how many sentences share the miss.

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

This is the first thing to check when a doc edit drops the scores. The style pass added four such tables (`relations.md`, `polar-inventory.md`), which cost four checkpoint sentences until their headers were changed.

## Regression net

- **[`src/english-helper/cases.tsv`](../../../src/english-helper/cases.tsv)** has one line per pinned behavior: English, the slot word, an expectation, and why. `analyze.test.ts` runs it, and the expectation kinds are listed in [`cases.ts`](../../../src/english-helper/cases.ts) (`link:`, `not:`, `first:`, `has:`, `sense:`, `form:`, `shape:`, `reach:`, `sake:`, `no-gap`, and `block:` / `no-block` for the prompt's closed-forms section). An empty slot names the sentence's clause detectors. Expectations name senses, sections and closed words, never root spellings, so a retie never breaks them. Each fixed behavior adds a line.
- **Baseline.** [`src/generated/english-helper-baseline.json`](../../../src/generated/english-helper-baseline.json) holds the headline metrics per set, and [`english-helper-baseline-items.json`](../../../src/generated/english-helper-baseline-items.json) holds each sentence's share of them, keyed by its English. `english-helper-recall -- --check` compares the sentences both runs have, and fails when a metric drops on them past its tolerance: 0.5 points, or 500 characters for prompt size (a median, compared over all sentences). `-- --write-baseline` updates both files. Under `--check`, stdout is only the check's summary: each metric that moved, the first few sentences under each one past tolerance, and a closing line naming the failing metrics. The full check, every sentence included, is in `tmp/logs/english-helper-check.log`, and the per-set numbers are in the report. Each metric names the sets it guards:
  - Checkpoint guards all of them, *staged self-contained* included.
  - Wild has no reference, so it guards gap rate and prompt size.
  - Doc is in-sample, and doc edits move its scores for reasons unrelated to the helper. It guards only breakage: root recall anywhere, gap rate and prompt size.

  A new, moved or deleted item is left out of the comparison, so item mix never fails the check. The check prints how many sentences it left out, and the all-sentences numbers beside the compared ones when they differ.

  Under each metric that moved, the check lists the sentences that moved it. For *self-contained* it gives every sentence that stopped passing, with the words now missing and their worklist class, and every sentence that started passing. For the other metrics, when one is past tolerance, it gives the sentences whose share fell furthest. A sentence marked *answers edited since the baseline* changed in the docs; an unmarked one changed because the helper reads it differently. To see what changed, run the helper on that sentence at both commits and compare the output.

  The check is not part of `npm test`, because docs change the numbers. Run it before a commit that touches `src/english-helper/` or a recipe table. A plan phase with the recall check may also save a check at its start, so that drift on `main` is told apart from the phase's own drop ([conducting.md, step 5](conducting.md#running-with-subagents)). In a plan's run the check is paused for now ([the plan section](planning.md#the-plan-section)); outside a run it is still run by hand.

## Model eval (paid)

`npm run english-helper-eval -- --n 40 --seed 1` samples checkpoint items evenly across the three levels. It builds the helper prompt with the item's own answers and English held out of the examples, and has a small model write the Ageben. A draft equal to an accepted answer is right, and a draft that doesn't parse is wrong. Every other draft is read back with the Ageben → English prompt and judged against the English by a stronger model. The report gives the miss rate by level, compares self-contained and not-self-contained items, and lists the closest answer's unused words with their coverage label. Drafts and verdicts are cached by prompt, so a scoring fix reruns for free. `--dry` lists the sample. A run of 40 cost about $4.50 on 2026-11-04 and $0.69 on 2026-12-01 with the default models. Run it only when asked.

Run it every few rounds, or after a big grammar change, to check that *self-contained* still tracks real translation quality. If the two diverge, fix the metrics before going on.

A run writes over its own results file, and only the last run's drafts are reused. Copy `results.jsonl` aside before a run whose sample or prompt differs, if the old drafts are still wanted.

### Batches

| Batch | Miss | Self-contained / not | No-parse (on self-contained items) |
|---|---|---|---|
| 2026-10-20, n = 10 | 35% | – | 3 (3) |
| 2026-11-04, n = 40, before the common-mistakes block | 45% | 36% / 56% | 6 (3) |
| 2026-11-04, n = 40, after the block | 44% | 32% / 58% | 6 (3) |
| 2026-12-01, n = 40, closed forms and order rule | 36% | 23% / 61% | 4 (1) |
| 2026-12-07, n = 20, plain | 28% | 8% / 56% | 1 (0) |
| 2026-12-07, n = 20, with summaries (19 scored) | 29% | 17% / 50% | 2 (1) |

The *common mistakes* block in the prompt came from the 2026-11-04 batches. Since it landed, no draft has a comma between words. The two drafts that then wrote a bare join vowel followed analysis rows that offered one, and those rows now spell the join word (`vul`, `zam`).

The 2026-12-01 batch ran after the closed-forms section and the order rule (commit `8377d21`). By level, the miss is 36% beginner, 42% intermediate and 31% advanced. Of 40 drafts, 12 were exact, 5 the same in meaning, 17 partly right, 2 wrong, and 4 did not parse. Of the words the closest answer used and the draft did not, 15 were missing from the prompt (none in a hit). The run cost $0.69 with the script's default models (`claude-haiku-5-5` translating, `claude-opus-5-5` judging), so read the change from 44% as direction only: the sample and the prompt differ from 2026-11-04, and the models may too. One no-parse draft still wrote a bare `xe` for *can't yet*, copied from the `say-tense.md` *can / may* row, which writes the verb suffix `xe` / `xo` / `xu` as if it were a word ([Next round](#next-round)). The sample (`--n 40 --seed 1`), to rerun with `--only`: `clause-sequence.md:62`, `list-structure.md:190`, `numeric-derivation.md:322`, `comparatives.md:146`, `in-clause-hooks.md:218`, `stacked-markers.md:103`, `questions.md:352`, `evidentiality.md:426`, `span-nesting.md:78`, `intention.md:127`, `mirative.md:122`, `nested-dependents.md:78`, `questions.md:324`, `review-intermediate.md:210`, `span-nesting.md:86`, `roles.md:257`, `role-parts.md:186`, `hooked-joins.md:207`, `compounds.md:159`, `word-reach.md:252`, `open-ranges.md:111`, `can-and-cant.md:167`, `want-and-decide.md:262`, `stand-in-roles.md:126`, `joins.md:468`, `word-reach.md:228`, `review-advanced.md:46`, `numbers.md:163`, `holder.md:275`, `special-values.md:389`, `review.md:146`, `stand-in-vowels.md:188`, `as-of.md:276`, `speech-moves.md:208`, `verb-and-stance-joins.md:310`, `stacked-markers.md:111`, `sakes.md:291`, `discourse-hooks.md:129`, `span-nesting.md:70`, `restrictors.md:242`.

The two 2026-12-07 batches ran the first 20 items of that sample under the same prompt, once plain and once with the section rules (`--variant summaries`, [Oracle ablations](#oracle-ablations)), so the two sides differ only in the summaries. The items' lines had moved since 2026-12-01; the same items, by their English, are now: `clause-sequence.md:129`, `list-structure.md:380`, `numeric-derivation.md:631`, `comparatives.md:222`, `in-clause-hooks.md:373`, `stacked-markers.md:190`, `questions.md:529`, `evidentiality.md:787`, `span-nesting.md:127`, `intention.md:166`, `mirative.md:169`, `nested-dependents.md:104`, `questions.md:499`, `review-intermediate.md:214`, `span-nesting.md:135`, `roles.md:448`, `role-parts.md:377`, `hooked-joins.md:401`, `compounds.md:233`, `word-reach.md:348`. The plain side missed 28% with one no-parse and one wrong, for $0.29. The summaries side missed 29% on the 19 it scored, with two no-parses, for $0.21. Its draft for `roles.md:448` was the bare `zazozon`, which the script stored as an error rather than a no-parse (the plain draft, `zazozon geyel.`, was wrong). On the 19 items both scored, `--compare --variants helper,summaries` gives 24% plain and 29% with summaries. Three items changed. `mirative.md:169` went from partly to exact (`vowurol` for `gowurol`). `questions.md:529` went from exact to a no-parse (`yel zahelan varuyol yaol.`, the tag moved to the front). `questions.md:499` went from same to partly on the same draft, so that change is the judge's, not the prompt's. On 20 items, a one-item difference is noise: the summaries neither helped nor hurt measurably.

### Oracle ablations {#oracle-ablations}

An ablation shows which kind of fix to build next. `--variant oracle-words` and `--variant oracle-gloss` each add one section to the prompt, built from the item's first accepted answer, and change nothing else:

- **`oracle-words`** lists that answer's words with their glosses, in alphabetical order. Finding and choosing the words is done, so a miss is a wrong order.
- **`oracle-gloss`** gives that answer's gloss line, in sentence order. The plan is done, so a miss is a word the translator could not spell from the prompt.

A third variant measures the section rules rather than finding the fix. The plain run leaves the *Section rules* section out of the prompt (the summaries of the sections the analysis points at, with their row blocks' `form` and `family` lines), and **`--variant summaries`** puts it in and changes nothing else. The oracle variants keep the section rules in.

Each variant keeps its own `results-<variant>.jsonl` and report. `--compare` prints the stored variants side by side on the items they share, paired on the English (no model calls); `--compare --variants helper,summaries` pairs only the variants named. `--dry --only page.md:line` prints an item's prompt. Run the variants on the items of a stored plain run (`--only`), so the plain run is not paid for twice.

| 2026-11-13, the same 20 items in each column | Plain (drafts of 2026-11-04) | `oracle-words` | `oracle-gloss` |
|---|---|---|---|
| Miss | 55% | 30% | 50% |
| Miss, self-contained (10) | 30% | 30% | 30% |
| Miss, not self-contained (10) | 80% | 30% | 70% |
| No parse | 3 | 5 | 4 |

The two runs cost $4.38. The 20 items were picked half self-contained and half not, so the overall miss is higher than a plain sample's. What the batch shows:

- **Self-contained measures the right thing, for half the problem.** Given the words, the not-self-contained items fall from 80% to 30%, which is the self-contained rate. The self-contained items do not move under either oracle.
- **The missing words are closed forms, not roots.** Given the whole plan as a gloss, the drafts still left out or misspelled `zol`, `grawal`, `gruodol`, `zayan`, `thobathem`, `hwubam`, `darl` and `zahelaln`: a rank join, a special value, a stacked marker, an address set, an ought, a say word, a stand-in and an instance ending. The prompt spelled none of them, and no lexicon root was among the missing words. A plan does not help when the form is not on the page.
- **The 30% that remains is order inside a construction.** With every word given, four of the six misses put the words in the wrong order: both compared items go before the rank join (`zazozon zalazun zol gevunom`), `hal` after `herulal` is *only when* and before it is *never*, and the multiplier follows the adjective (`garolem hradol`). The prompt says `h` and `th` words may go anywhere, which is wrong for these.

The numbers are from 20 items, and the plain column is from drafts made on the prompt of 2026-11-04, so read the direction and the per-item evidence, not the exact percentages.

The two findings led to the closed-forms section and the order rule ([Next round](#next-round)). No ablation was rerun after them; the [2026-12-01 batch](#batches) is a plain run.

## The loop

Each round:

1. `npm run english-helper-recall -- --check`. Read the report's headline and the top 30 worklist rows.
2. Group the rows by class. Take the largest group whose fix belongs in the tool or in an existing doc row.
3. Fix it where the routing table says, and add a `cases.tsv` line per behavior.
4. Rerun. Confirm the headline went up on **checkpoint** (and wild's gap rate didn't rise), not just on doc, and that nothing else fell past tolerance. Then `--write-baseline`.
5. Log grammar gaps from the worklist with the phrases you tried. Don't resolve them.
6. `npm run build` (if docs changed), then `npm test`.
7. Update [Next round](#next-round) below.

## Decisions

- **Tolerance.** Each baseline metric names the sets it guards. Checkpoint and wild carry the quality guards, and doc guards only breakage.
- **Wild set.** It is drafted from the phenomenon list alone, never from cue rows, and grows only through the loop. A bare *Who claps?* stays out of the rhetorical group: its English is a real question until context says otherwise.
- **Stage.** Checkpoint items are scored on the full prompt and on their own band's prompt, and both are guarded. The full-prompt score is the headline for the analyzer itself.
- **Example budget.** Prompt growth is worth it only when characters per self-contained sentence hold or fall, on checkpoint at about 31,000 at most (2026-12-01; 30,866 then). The raw median stays the guarded ceiling. The closed-forms section is the exception: its cap (`PARADIGM_CAP` in `llm-prompt.ts`, 6,000 characters) bounds it instead, since no reach of the cheat sheet tables holds characters per self-contained sentence.
- **Example selection.** `selectHelperExamples` in `llm-prompt.ts` picks doc examples greedily by the roots, grammar words and English words they share with the analysis, and by the constructions homed in a section it links. It also wants each construction that a doc example uses in a linked section (weight 0.25) or in the section of a shown closed-forms row (0.1), compared in canonical form. Those two choose which examples are shown, but never how many: the count is what the other features pick, since each example brings reader notes, and the notes are what grew the prompt when they could add examples. The length cost counts the notes an example brings that are not shown yet. The weights were tuned on *frame shown* against characters per self-contained sentence (2026-12-01: 0.35 / 0.15 gave frame shown 78.9% at 31,551 characters, past the ceiling).
- **Order rule.** The writing rules say where a word's place is fixed, each clause restated from its page: a plain `h` or `th` word may go anywhere (`clause.md`), a join follows all its items and a comparison is both items, the rank join, then the shared adjective (`joins.md`, `comparatives.md`), a restrictor follows its occasions (`restrictors.md`), and a factor follows the shared adjective (`comparative-arity.md`). The rules stay plain English: `promptShows` counts every code span in the prompt, so a fixed Ageben word there would count as shown for every input.
- **Whose stance.** A stance or feeling row is filtered by its owner, the word before the cue past adverbs, auxiliaries, *not* and copulas (`ownerAt` in `analyze.ts`). The speaker drops holder rows (links in `HOLDER_LINKS`). Someone else drops the bare twin (a word the holder row repeats, or the host of a holder alone, `holderHost`) and speaker-only attitudes (`SPEAKER_ONLY_LINKS`), and a feeling row adds the holder hit (`FEELING_LINKS`). In a question, *you* counts as the speaker. *we* keeps both, its own stance first. Holder rows are spelled with the owner and led by the way of knowing the English names (`HOLDER_CHANNELS`, CLUES by default), and `--verify` flags a bare stance when someone else owns it. A subject beyond the word before the stance (a relative clause) stays unknown, so both rows stay.

## Next round

The [oracle ablations](#oracle-ablations) found two faults: closed forms the prompt never spelled, and order inside a construction. The prompt now answers both: its `## Closed forms` section shows the cheat sheet tables of the sections the analysis links (`closedFormLines` in `llm-prompt.ts`, capped at `PARADIGM_CAP`), and its writing rules state each fixed [order](#decisions) and want each construction a linked section's examples use. The first six items are what that work left, and they outrank the worklist rows below them.

1. **Closed words on a sheet but never linked** (*feature not reached*). Twenty closed words are on a cheat sheet that no analysis line reaches, so their table is never shown: the act words `yom` and `yol`, the say words `hwubam` and `hwuvam`, `grawal` and `howar` among them. Each needs a cue on its owning row, per the [routing table](#the-worklist-and-where-each-fix-goes).
2. **Built forms on no sheet.** Sixty-two reference words are built forms that no cheat sheet lists, so the closed-forms section cannot show them: stance and sake stacks, the ought, the instance ending, spans and number codes. Each needs a speller in the analyzer or an example chosen for its construction.
3. **Two cue misses.** *only when* links no restrictor section, and *taller than* links no comparative section, so neither the closed-forms section nor the order rule's construction is reached. Run `find-english.mjs` on each and add the cue to the row that teaches the form.
4. **A suffix written as a word.** The `say-tense.md` *can / may* table writes the *can't* suffixes `xe` / `xo` / `xu` (verb + suffix, as in `varuyoxel`) as bare forms, so the analysis offers them as words, and a 2026-12-01 draft wrote `zalazun xe varuyexal.` This is *pattern read as spelling*: the cell should spell a built verb, or the analyzer should show an example for a form that is only part of a word.
5. **Trim the gloss reader core.** The fixed core (`renderCore`) is about 7,600 characters, half the prompt before the closed forms. Show only the parts the shown examples and blocks use, which frees room under the characters-per-self-contained-sentence ceiling for the closed-forms cap or the example weights (0.35 / 0.15 gave *frame shown* 78.9%).
6. **Frames still not reached.** On checkpoint, the most frequent frames that neither the selection wants nor a shown block reaches are sakes (`sakes.md#met`), rank and right-close joins (`joins.md#rank-o`, `#right-close`), feeling words and writing spans. The analysis reaches them through another page (a rank join through `comparatives.md`), so a link from the row that reaches them is likely cheaper than a wider selection, which costs prompt size.
7. **Example phrases still read as cues.** The style pass also added name-bearing cues on `more-hinges.md` and `stand-in-vowels.md` (*so that Alazun sits*, *tells Alazun to sit*). They moved no checkpoint sentence, but each takes its whole phrase as one slot. Check whether those columns should be headed [**Example**](#cue-columns).
8. **The `--verify` instruction.** A translator with no tools spends its note saying it could not run the script. Leave the instruction out of the prompt unless the caller says tools are there.
9. **Comparatives: *more*, *than*, *better*, *much*.** Comparatives are the worst wild phenomenon (9.4% gap rate). *more* is the most-missed wild word, and *better*, *than*, *good* and *much* follow. Run `find-english.mjs` on *more than*, *better* and *as much as*, then add cues to the comparatives rows that already teach the forms (`comparatives.md`, `comparative-arity.md`). Watch that a *more than* cue doesn't take over the ray rows (*more than 5*), which match through the number placeholder.
10. **Feeling words with only a root.** The holder hint for someone else's feeling fires only when a slot links a feeling or sake row (*upset*). *Alazun is anxious* reaches only the *anxious* root, so it gets no hint and `--verify` does not check it. Find a signal that a root is a feeling (an overlay kind, a lexicon column, or a sake row cue), not a hand list.
11. ***work*.** *works* / *working* are gaps (4 wild sentences). Check the lexicon and `english_aliases` for a sense that fits. If none fits, log a lexicon gap for the editor. Don't add a root.
12. **Verify false alarm on *talk*.** `vezuyol` is checked on 16 checkpoint answers because *talk* reaches the speech root only through an alias. If *talk* is a true sense of that root, that is a lexicon edit for the editor. If not, `verify.ts` should accept an alias whose side matches.
13. **A range under a question.** *How many coins, from 3 to 5, …?* needs the range hook on **-r** (`gragel oer grazal`). The helper offers the closed `oel`. Add a cue on the `say-amounts.md` *some value in the band* rows only if the page's own example supports that reading; otherwise log it as *feature not reached*.
