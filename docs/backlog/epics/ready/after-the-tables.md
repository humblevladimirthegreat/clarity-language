# After the tables: word rejections, agent summaries, the realizer

**Status:** READY, 2026-12-06. `word-rejection-ids.md` stopped in P3 on Open decision 1 (part 1), before its coverage rule; the user settled it the same day. Made from three ideas at the user's word, 2026-12-06, each settled 2026-12-05 (user, recommendations accepted): `word-grammar-from-rows.md` (step 1 only), `agent-summaries.md`, `grammar-tables-realizer.md`. Each idea's decisions are kept under its part, with their dates. User decisions 2026-12-04, carried from each idea: every part is an [audited run](../../../meta/procedures/conducting.md#audited-runs), and the user audits the grammar afterwards. Carried from `agent-summaries.md`: 2026-11-24, nothing tells an agent to rely on summaries until the build checks their forms against their sections; 2026-11-24 and 2026-11-25, the paid checks are approved at about 20 items each. Story order, 2026-12-06 (agent's recommendation, the user's word): word rejections, then agent summaries, then the realizer.
**Priority:** 1
**Related:** [grammar tables](../../../meta/grammar-tables.md), [unassigned-reserved.md](../../../meta/unassigned-reserved.md), [parser-pipeline.md](../../../meta/parser-pipeline.md), [realizer.md](../../../meta/realizer.md) ([canonical choices](../../../meta/realizer.md#canonical-choices), [code](../../../meta/realizer.md#code), [gaps](../../../meta/realizer.md#gaps)), [agent summaries](../../../meta/grammar-docs.md#agent-summaries), [english-helper.md](../../../meta/procedures/english-helper.md) ([batches](../../../meta/procedures/english-helper.md#batches), [oracle ablations](../../../meta/procedures/english-helper.md#oracle-ablations)); code `src/parse/word.peggy`, `src/parse/word.ts` (`WordParseError`), `src/grammar/types.ts` (`TemplatePosition`, `NumberBody`, `Preference`, `PREFER_SLOTS`), `src/grammar/check.ts` (`checkWitnesses`), `src/parse/numeric-rows.test.ts`, `src/realize/` (`body-order.ts`: `BODY_POSITIONS`, `STATEMENT_ORDER`), `src/round-trip/`, `scripts/outline.ts` (`--summaries`), `scripts/lint-agent-summaries.ts`, `src/lint/agent-summaries.ts`, `scripts/lib/llms-txt.ts`, `src/retie/tokens.ts`, `src/english-helper/llm-prompt.ts`, `src/grammar/render.ts`; the surveys `m4-matcher-realizer.md` and `m5-numeric-prefixes.md` under `docs/plans/run-state/executable-grammar-tables/`; the idea `grammar-tables-leftovers.md`, what the migration left.
**Depends on:** none; the grammar tables migration this epic follows landed with `grammar-tables-close-refactor.md`, 2026-12-06.
**Design authority:** *none*. No form is newly accepted or rejected and no reading changes. A rejected word gains the reason its reservation row already states. The realizer reads the rows' preferences where its code held them, and any form it writes differently is logged into a rulings idea and not settled. The agent summaries' forms are corrected to match their sections, which teach them.
**Decisions:** *audited*

## Problem

The grammar rows now state most rules, and the parser, the reader and the solver read them. Three things still stop short of them.

### A rejected word says nothing
<a id="problem-words"></a>

Above the word, a row is the rule, and a rejected sentence names the row's rejection id. Inside the word the rule is still the hand-written grammar `word.peggy`, which raises no rejection id. A learner who types a reserved shape gets *not a word*, with no reason and no pointer to what to say instead. On 2026-12-05, 56 rows were marked `noWord`, 32 of them with `advice` and 50 with a spelled reject. Each of the 50 fails with Peggy's own message, as `` word "zrawamoxolamal": Expected "ba", "bawa", "bawu", … or [lmnr] but "x" found. ``, and the row's note, decision and advice reach no one. Some shapes have no field yet: bodies that differ only by digit value, or put digits after the tail.

### The rules do not reach agents
<a id="problem-summaries"></a>

Each teaching section has a hand-written agent summary in an HTML comment, and, where its family has rows, a generated row block beside it. Almost nothing delivers them:

- an agent that wants a subsystem's rules reads its prose, page by page; `npm run outline -- FILE… --summaries` prints a file's summaries, but not in reading order, by band, or up to a page;
- the published agent files (`llms-full.txt`, the section files, the per-page copies) strip every HTML comment, so they carry no summary;
- the English helper prompt never sees them, though its drafts fail on exactly what they state: closed forms the prompt does not spell, and the order of a construction's words;
- `retie-docs` copies HTML comments unchanged, so a respelling leaves stale forms in summaries, fixed by hand: on 2026-12-04, 22 respelled roots needed a commit of their own for 24 forms on 9 pages (`461afe85`). The summaries hold about 10,000 backticked forms.

The build parses every summary's forms (`lint-agent-summaries.ts`), but checks none against its section. On 2026-12-05, of 7,635 forms in the 418 stage-page summaries, 59 (0.8%) were not in their own section's text, in 34 summaries, many of them letter notation (`/th/`) or patterns with `…`.

How summaries and blocks compare (2026-12-05): 418 stage sections have a summary (about 101k tokens), and 237 of them a row block (about 60k tokens); no section has a block and no summary. The 43 Claritish summaries and the 152 on recipe and top-level pages have no block and get none. A block is an engine listing: each row's slot, reading key and witnesses. Its `form` and `family` lines, the checked spellings with their English, are about 11k of the blocks' 67k tokens. The summary carries the meanings, the default, the contrasts and the cue, which no row states.

### The realizer does not read the rows
<a id="problem-realizer"></a>

The realizer, which turns a reading back into a sentence, imports nothing from `src/grammar/`. Its choices (which of several equal forms to write, where an adverb goes, when a member is left out) sit in its code: the 131 canonical choices of [realizer.md](../../../meta/realizer.md#canonical-choices), and the clause order in `body-order.ts`. So a row can say a form is allowed while the realizer never writes it, or writes one the rows reject, and only the round trip notices.

## Goals

- A word the word grammar or the lexicon rejects, whose shape a reservation row states, is reported with that row's rejection id, note or decision, and advice.
- An agent, the published agent files and the English helper get each section's summary with its block's `form` and `family` lines; retie respells summaries; the build fails a summary form its section does not hold; agents are told to read a section's summary first.
- The realizer reads its preferences from the rows, and generated witnesses catch any place where it and the rows disagree.

## Non-goals

- Generating `word.peggy` from the rows (step 2 of `word-grammar-from-rows.md`): reopened only if a retro finds the double edit of grammar and rows costing real time ([words, decision 1](#words-decisions)).
- Rows for the orthography, root shapes, writing spans, citations and the number grammars inside `word.peggy` beyond what a reservation shape needs.
- Generating the `*.generated.ts` realizer tables from the rows, or moving the clause order into a grammar file ([realizer decisions](#realizer-decisions)).
- The round trips that still fail: the idea `reading-realizer.md`.
- The rules the migration left in code: the idea `grammar-tables-leftovers.md`.

## Design

Three parts, one story each, run in this order. None depends on another; the order is by gain to the learner.

### Part 1: rejection ids for words
<a id="words"></a>

After the word grammar fails, or a word passes it and misses the lexicon, a second pass matches the string against the reservation rows' shapes and reports the row: its id, its note or decision, and its advice.

- **The shape** is a `word` template on each reservation row (`TemplatePosition` has the `word` scope's parts `spell`, `root`, `body`; 9 templates in 7 grammar files use it today, only rendered). A new matcher lays the template over the failed string. The rows gain the fields a shape needs (`NumberBody.digit`, an exponent part with its own digits).
- **Lexicon misses:** the pass runs after a lexicon miss too, so `wan` (`reserved.wJoinRelation`) and `vanalul` (`reserved.hookCompound.threeLetterRoot`), whose rejects pass the word grammar, stop saying *not a word*.
- **The check:** no reservation shape matches a word that parses (the distinct words of the grammar pages' code spans, 4,607 on 2026-12-05), and each row's reject matches its own row and no other. `checkWitnesses` still fails a `noWord` row whose reject parses.
- **Cost:** a word parses in 12 to 17 µs, and the pass runs only after a word fails, so a valid word pays nothing.

#### Decisions
<a id="words-decisions"></a>

From `word-grammar-from-rows.md`:

1. **Step 2, the grammar generated from the rows:** not now. Most of `word.peggy` has no rows; nothing matches a word template yet; the grammar's actions (`makeWord`, `bodyPosOk`, `blBodyOk`) stay code; and of 75 commits that touched `word.peggy` in the 90 days to 2026-12-05, 3 also touched `src/grammar/`. *Decided 2026-12-05 (user).* Reopened only if a retro finds the double edit costing real time.
2. **Speed** is no question; a plan for step 2, should one come, times the generated grammar against the hand-written one on the same tokens. *Decided 2026-12-05 (user).*
3. **How a failed word finds its row:** a `word` template on each reservation row with a new matcher, and the check above; not a regular expression per row (a second notation nobody reads), and not Peggy's failure point (the ten `numeric.reserved.*` rows all fail with the same message). *Decided 2026-12-05 (user).*
4. **Lexicon misses:** the pass also runs after a lexicon miss. *Decided 2026-12-05 (user).*

### Part 2: agent summaries delivered
<a id="summaries"></a>

What is delivered is each section's summary, plus the `form` and `family` lines of its row block where it has one.

- **A dump.** `outline --summaries` grows: one call gives the summaries of a directory, a band or a list of pages in reading order, and `--through PAGE` gives everything taught up to a page, for a checkpoint writer's brief. Each summary comes with its block's `form` and `family` lines.
- **Published files.** Each heading's summary stays in the per-page copy as a `> Rules: …` line, with its block's `form` and `family` lines, and the full and section files reuse those copies.
- **The English helper.** An `anchor → summary` map, with the form lines, joins the prompt context, so a draft gets the rules of the sections its cues point to.
- **Retie** treats the body of a summary as prose, respelled with the same checks. A block is generated, so it is written again from the respelled rows.
- **A forms check.** The build fails a summary form that is not in its section's text or row block, letter notation (`/th/`) and patterns with `…` aside. The forms it finds when it lands (59 on 2026-12-05) are fixed in the same change, each to what its section teaches.
- **A paid check** of the helper with and without summaries, on 20 items of the 2026-12-01 batch (listed for `--only` in [batches](../../../meta/procedures/english-helper.md#batches)), its stored drafts the plain side; about $0.35 to $0.50.
- **Telling agents:** the `AGENTS.md` and agent-file lines that say to read a section's summary before its prose. They land with the forms check, in the same story.

#### Decisions
<a id="summaries-decisions"></a>

From `agent-summaries.md`:

1. **What is delivered:** the summary, and the block's `form` and `family` lines; not both whole (the block is an engine listing, about six times the form lines), and not the block alone (181 stage sections, and every recipe and Claritish page, have none). The whole block stays on the page for engine work. *Decided 2026-12-05 (user).*
2. **When:** everything now, the *telling agents* lines with the new forms check, which is the condition the user's decision of 2026-11-24 names. *Decided 2026-12-05 (user).*
3. **The paid check's baseline:** 20 items of the 2026-12-01 batch, its stored drafts the plain side, and not the 2026-11-13 ablation, whose plain drafts came before the closed-forms section and the order rule. *Decided 2026-12-05 (user).*

### Part 3: the realizer reads the rows
<a id="realizer"></a>

The rows already have the fields for the three kinds of preference the design names (`Preference` in `types.ts`):

- **the default slot** among those a template allows (`preferSlot`: adverbs right before the verb);
- **a member implied when absent** (the statement act; no holder seam is your own claim);
- **one spelling marked** among those that share a job.

On 2026-12-05 only 3 rows set them (`joins/relations.ts`, `knowing/holder.ts`, `hooks/discourse.ts`), and nothing outside `src/grammar/` reads them. The part:

- states each of the 131 canonical choices on its row: most place a word, about 40 write a part as a label or a rewrite, under ten leave a member out. A choice with a condition (a number spelled out or in shorthand) or a rewrite (a role pointer written as a resume) stays a named function that its row lists (`realize`);
- has the realizer read them from the rows at load, as the parser does, in place of the choices in its code;
- makes `preferSlot` name the positions of `body-order.ts` (`BODY_POSITIONS`) in place of `PREFER_SLOTS`;
- adds the two fields the pilot found missing: a realizer gap on a row, and the `(named)` mark;
- generates a witness per field: the preferred form round-trips to itself, and every other allowed form round-trips to the preferred one.

Run as the migration batches ran ([batch template](../../../meta/grammar-tables.md#batch-template)): no output changes, and a difference between the rows and the realizer's code is logged into a rulings idea, not settled.

#### Decisions
<a id="realizer-decisions"></a>

From `grammar-tables-realizer.md`:

1. **The `*.generated.ts` realizer tables stay** as the list of the realizer's code entries (`tables.generated.ts`, `gloss-leaf-tables.generated.ts`, from `npm run realizer-tables -- --write`); a grammar file holds literals only and cannot stand in for them. The bundle is no constraint: the parser, interpreter and English helper browser entries already bundle every grammar file, and no browser entry bundles the realizer. *Decided 2026-12-05 (user).*
2. **When:** after every family has rows, now the case; not family by family, since the clause order is one list over families (`STATEMENT_ORDER`, 23 positions). *Decided 2026-12-05 (user).*
3. **The clause order** stays in `body-order.ts`; `preferSlot` names its `BODY_POSITIONS`, and the generated witnesses check that the realizer writes each row's form where the row places it. *Decided 2026-12-05 (user).*

## Open decisions

1. **`numeric.stem` and the coverage rule** (part 1, `word-rejection-ids.md` P3). The plan's coverage rule fails `grammar-rows -- --check` on any `noWord` row with a plain-string reject and no `wordShape`. Every such row has a shape now except `numeric.stem` (`src/grammar/numeric-prefixes.ts`). Its only failing reject word, `zragemxal` (in `zragemxal vayebel.`), is also a reject of `numeric.oneVowelStem`, the reservation of the same shape (a body, `x` or `mx`, one vowel and an ending), which has a shape and advice. The witness check (`checkShapeWitnesses`) fails a row when another row's shape matches one of its reject words. So a shape on `numeric.stem` must match `zragemxal`, and then `oneVowelStem`'s reject matches it. Without a shape, the coverage rule fails `numeric.stem`. Every option touches a check or a witness, which an audited run leaves to the user (*weaker checks*). The pass already names a row for `zragemxal`: `numeric.oneVowelStem`, the more specific one.
   - **(a)** The coverage rule counts a row as covered when every failing word of its plain rejects is matched by some row's shape, its own or another's. `numeric.stem` keeps no shape, and its reject is reported as `oneVowelStem`.
   - **(b)** The witness check lets a word match another row's shape when that word is also one of the other row's own plain rejects (a witness the two rows share). `numeric.stem` gets a shape (a body, a seam, then a stem that is no content root), and the pass names whichever row comes first.
   - **(c)** `numeric.stem`'s reject `zragemxal` is replaced by a stem that is neither a content root nor one vowel, which no reservation row claims, and the row gets a shape that leaves out one-vowel stems.
   - **(d)** The coverage rule leaves out `numeric.stem` by name.

   **User decision (2026-12-06):** (a), the coverage rule counts a row as covered when some row's shape, its own or another's, matches every failing word of its plain rejects.

   **Recommendation (medium):** (a). Every rejected word still names a row, and the learner gets the specific row with its advice. No witness changes, and the witness check stays as strict as it is. (c) would also work, but it rewrites a witness to fit the check. Once this is settled, P3's rest is the coverage rule in `checkWitnesses`, its commit, and the landing (`word-rejection-ids.md`).
