# Prose in step: grammar prose that cannot drift from the rows

**Status:** READY, 2026-12-12. User decisions 2026-12-12: (1) the bundle is the section stamp, teaching witnesses, verdicts on agent summary sentences, tables generated from or checked against the data, and the fresh-reader test, built in that order; (2) no hand-written comment on each paragraph naming what it cites, no sidecar ledger of stamps, no wider list of trigger words as a build gate, and no second judging of the noise verdicts; (3) the expected-failure marker stays with the idea `page-checks.md`, and its Fix it check is already built (`lintFixIt`, `src/lint/practice-item-rules.ts`). User decision 2026-12-14: (4) a judging story settles each difference a rule of [settling a difference](../../meta/grammar-tables.md#settling) covers, now that the rows are the design authority.

**Related:** [grammar tables](../../meta/grammar-tables.md) ([rows](../../meta/grammar-tables.md#rows), [cites and verdicts](../../meta/grammar-tables.md#verdicts), [tools](../../meta/grammar-tables.md#tools), [changing a family with rows](../../meta/grammar-tables.md#changing)), [agent summaries](../../meta/grammar-docs.md#agent-summaries), [read-by blocks](../../meta/grammar-docs.md#read-by-blocks), [what the build checks](../../meta/doc-style.md#what-the-build-checks), [cheat sheets](../../meta/procedures/cheat-sheets.md#cheat-sheets), [English helper eval](../../meta/procedures/english-helper-eval.md); code `src/grammar/` (`types.ts`, `check.ts`, `render.ts`), `src/lint/grammar-absolutes.ts`, `src/lint/free-english.ts` (`exampleBlocks`), `src/lint/practice-item-rules.ts`, `scripts/grammar-rows.ts`, `scripts/grammar-sets.ts`, `scripts/cheat-sheet-blocks.ts`, `scripts/changed-sections.ts`, `scripts/lint-agent-summaries.ts`; data `data/closed-words.csv`, `data/lexicon-overlays.csv`, `data/sound-names.csv`; the ideas `page-checks.md` and `trait-tables.md`.

**Areas:** `language`

**Design authority:** the six rules of [settling a difference](../../meta/grammar-tables.md#settling), and nothing else. A story that finds prose, a summary or a table disagreeing with the engine settles it on its row when one of those rules covers it, with the page and engine change in the same commit; any other disagreement it records (a `pending` verdict, a finding in its report) and never settles by changing the grammar.

## Problem

The grammar changes often, and a stage page says the same rule in several places: its prose, its agent summary, its tables and its examples. The rows in `src/grammar/` are what the engine runs. Four gaps let a page fall out of step with them, and each passes the build today.

1. **A cited sentence goes stale silently.** A cite is an anchor and a quote, and the check fails only when the page loses the quote. A row whose template, reach or witnesses change keeps passing while the sentence it rests on still says the old rule.
2. **Only sentences with an absolute are judged.** `npm run grammar-rows -- --prose` gives a verdict to each prose sentence with *always*, *never*, *only*, *every* or *no*. Measured 2026-12-12 on the 118 judged pages: 1,664 sentences, 568 backed, 944 noise, 152 pending. A rule stated with no such word (*X goes before Y*) has no verdict, and an agent summary is checked only for its backticked forms, not for what it says.
3. **Witnesses and page examples are two unlinked copies.** A row holds its witnesses as strings, and the page holds its examples. Measured the same day by a plain string match of the witness lines in the generated row blocks: 500 of 759 accept witnesses also stand as text on their own page, and 10 of 259 reject witnesses do. Nothing holds the 500 in place, and 23 of 412 teaching H3s have no example block at all.
4. **Tables are hand-kept copies of the data.** Stage pages hold 568 tables (178 Beginner, 304 Intermediate, 86 Advanced). The prose check skips tables, and the generated row blocks are comments a learner never sees. Only the cheat sheets, and the two tables `data/sound-names.csv` is tested against, are tied to data.

## Goals

1. A row that changes makes its section fail until its prose and summary are edited or confirmed.
2. Every taught rule that allows something is proved by an example the learner can see.
3. Every sentence of an agent summary has a verdict, so a section's list of rules is complete and judged.
4. A table that lists an inventory is written from the data or checked against it.
5. A paid check, run on request, finds prose that disagrees with the engine where no row cites it.

## Non-goals

- **Settling the existing pending verdicts.** The 152 pending sentences measured on 2026-12-12 are known disagreements, settled by ordinary backlog work outside this epic; a judging story settles only those it meets in the summaries it judges.
- **Changing any form or reading** beyond what a rule of settling a difference covers, as the Design authority line says.
- **The expected-failure marker** (`<!-- lint: gap ID -->`), which stays in the idea `page-checks.md`.
- **Checking the English under a page example against its row's reading.** It follows naturally once teaching witnesses exist and is left for a later idea.
- **Checking a count word in prose** (*the six urges*) against an inventory's size.
- **Cheat sheets, level reviews, recipe pages and Claritish lessons.** The checks here read stage pages only, except where a section below says otherwise.

## Reports first
<a id="reports-first"></a>

Each check in this epic is built in two steps, and a story's Definition of Done says which step it reaches.

1. **Report.** A flag of the check's own command prints its findings per page and fails nothing. The build, `npm test` and `npm run verify` print nothing for it ([a check for one epic's work](../../meta/procedures/planning.md#epic-only-checks)).
2. **Gate.** The check fails the build. A page with findings left gets a record of its count in one file beside the check, and the count may shrink but never grow, as the size records of `npm run lint:meta-docs` work. A page with no record must have no finding.

A finding is fixed, never allowlisted, unless the check is wrong about it; then the exception sits with its reason in the check's own file.

## The section stamp
<a id="stamp"></a>

**What is stamped.** Each generated row block on a grammar page (286 on 2026-12-12) gains one stamp line. The stamp is a hash of the rule-bearing content of every row the block shows: each field that changes what the engine accepts, rejects or reads, and the witnesses. It leaves out cites, notes, advice and anything else that is only words about the row. The hash is taken from a canonical dump of those fields, not from the rendered block, so a change to the block's format changes no stamp.

**When it fails.** `npm run grammar-rows` (in the build, and so in `npm run verify -- --changed`) fails a block whose rows now hash to something other than its stamp. The message names the page and section, lists each row that changed with the fields that differ, and prints the sentences those rows quote and the section's agent summary, so the reader sees what to compare.

**How it is cleared.** One command confirms a section: it prints the same comparison and writes the new stamp. The author runs it after editing the prose and the summary, or after reading them and finding them still right. The stamp line also says whether the section's prose and summary changed since the last stamp. A confirm with no such change is the case to audit, so one flag of `grammar-rows` lists every section whose last confirm changed no prose, with who confirmed it (`agent` in a Claude Code session, `user` otherwise, as the backlog's `--by` decides it).

**What the render keeps.** The stamp line is the one line of a block that `--render --write` keeps as it finds it. Everything else in the block stays generated. A merge conflict on a stamp line is settled by confirming the section again, never by picking a side.

**No separate diff-time gate.** A check that compares a commit range (a row diff with no prose diff in its cited sections) would catch the same change at the same commit and keep no record, so the stamp replaces it.

**Limits.** The stamp forces a look and does not judge the sentence. A row cited only on a meta page has no block and no stamp.

## Teaching witnesses
<a id="teaching-witnesses"></a>

**Two kinds of witness.** A row's witness is either a **teaching** witness, which the row says is shown on the page, or a plain one, which covers a case no learner needs to see. The mark is a literal on the witness, so the grammar files stay literals only. The witness stays a string in the grammar file, so `retie-docs` respells it with the page.

**The check.** A teaching witness must stand as an example in a section its row cites: in an example block as `exampleBlocks` reads them, or in an inline code span of the section's prose, outside generated blocks and comments. An edited or deleted page example then fails the row that names it, and a grammar change that breaks the witness is fixed in the section, beside the sentence the row quotes.

**The rule.** Every `allowed` construction row that quotes a sentence has at least one teaching witness in that sentence's section. A row that can have none (it states a rule with no sentence of its own to show) says so with a reason on the row.

**Marking what already matches.** The story that builds the check marks, with one bulk command, every accept witness that already stands as an example in a section its row cites. Its diff stands alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).

**Rows left without one.** For each row the rule still fails, the page gains an example in the cited section, or the row gains its reason. A new example obeys every rule a page example already obeys: it parses, it uses only forms taught by then, and it carries its morph line and English.

**Fix it prompts.** A Fix it prompt is a wrong form the page shows on purpose. When the parser rejects it, the rejection it raises must be one a row teaches on that page or on an earlier page in reading order. A prompt whose wrong form the grammar has since allowed already fails `lintFixIt`; this adds the case where it fails for a reason the learner has not met. Reject witnesses are otherwise not required on a page: reserved spellings stay off grammar pages.

## Verdicts on agent summary sentences
<a id="summary-verdicts"></a>

**Why the summary.** A section's agent summary is, by policy, the section's rules and nothing else ([agent summaries](../../meta/grammar-docs.md#agent-summaries)). It is a hand-written list of rules that needs no trigger word to find. On 2026-12-12 the stage pages hold 421 summaries: 161 Beginner, 202 Intermediate, 58 Advanced.

**The unit** is one sentence of a summary, split at a sentence end outside code spans.

**The verdicts** are the three the prose check gives ([cites and verdicts](../../meta/grammar-tables.md#verdicts)), kept in the grammar files beside the prose verdicts and checked the same way:

- **backed:** a row that the row check runs has a cite whose quote lies in the sentence;
- **noise:** an entry with the quote and one clause on why the sentence states no rule (a pointer, a default already stated by another row's sentence, advice on style);
- **pending:** an entry saying the engine accepts what the sentence rules out, reads it another way, or that no field can state the rule yet.

A reworded summary sentence loses its verdict and fails until it is judged again, as a reworded prose sentence does.

**Judged pages.** A grammar file lists the pages whose summaries it judges, as `prose.judged` lists pages for the prose check. Only a listed page can fail. The machinery story lists none and reports; the three judging stories list the pages of one band each.

**Judging.** Each sentence is judged against the rows and the engine, never against memory: a rule is backed only by a row whose witnesses prove it, and a new witness is checked with one batched `parse.mjs` call. A sentence that states a rule no row holds gets a row when a field can state it and the engine already behaves so, or when a rule of settling a difference covers it and the engine changes with the row; otherwise it is pending. A summary that says something its section's prose does not teach is a finding for the page: the summary is cut back, since it may state no rule the section does not teach.

**The form-trigger report.** The machinery story also adds a report, never a gate: the prose sentences on judged pages that hold a backticked form or letter and a word of order or requirement (*before*, *after*, *must*, *cannot*, *instead*, *default*) and have no verdict. Its count per band goes in the story's phase report, for the user to decide later whether prose needs a wider trigger.

## Tables
<a id="tables"></a>

**Three tiers.** Every table on a stage page is one of these.

| Tier | The table | How it is kept right |
|------|-----------|----------------------|
| generated | Lists an inventory and nothing else: form, English name, link | Written between markers from its source; never edited by hand |
| checked | Lists an inventory, with columns or an order that are hand-written teaching | A marker before the table names its source; the check fails a form the source lacks and, where the marker says the table is complete, a member the table lacks |
| teaching | States no inventory a source holds: a comparison, a worked example, a decision aid | Unmarked and unchecked |

**Sources** are the data that already owns the inventory: a row of `data/closed-words.csv` or `data/lexicon-overlays.csv` by the anchor that teaches it, or a set that `npm run grammar-sets` names from the rows, with the English each member carries there. A table whose inventory no source holds yet is teaching until one does; this epic adds no data to make a table checkable.

**Markers** follow the cheat-sheet marker a stage page already carries: an HTML comment on the line before the table, read by one check, and listed in the page's read-by block.

**The survey.** The first tables story classifies all 568 tables and writes the marker of each checked one. A table it cannot place is teaching. Each page's count of unmarked tables goes in a record that may shrink but not grow without the record command, so a new table is classified when it is added.

**Mixed tables.** In a generated table that keeps a hand-written column, the generator owns the form, name and link columns and keeps the hand column's cell keyed by form. A form that leaves the source fails as an orphan cell instead of vanishing with its hand-written text.

**Where generation starts.** Intermediate and Advanced sections that only finish a paradigm ([later-stage shape](../../meta/grammar-docs.md#later-stage-shape)). A Beginner table is generated only when it is a pure inventory; teach-first pages keep their hand-written tables as checked ones.

**One writer.** The generated tables are written by an existing script (`cheat-sheet-blocks` or `grammar-rows -- --render --write`), extended, never by a new parallel one. The build fails a stale table.

## The fresh-reader test
<a id="fresh-reader"></a>

**What it is.** A model that sees a section as a learner does writes sentences it expects the grammar to accept and to reject, and the parser scores them. It is the one check here that reaches a rule stated softly, with no row citing it.

**What the model sees.** The agent summaries of the reading path up to the section (`npm run -s outline -- --summaries --through PAGE`), then the section's prose, tables and examples. It never sees the section's row block or summary, so it predicts from what a learner reads.

**What it returns.** For each prediction: the sentence, *accept* or *reject*, the sentence of the section the prediction rests on, and for *accept* the English it expects.

**Scoring.** The parser accepts or rejects each sentence. A mismatch is a finding that names the sentence the prediction rested on. A prediction that fails only for a word the lexicon lacks is dropped and asked again. The expected English is printed beside the parser's reading for a person to compare and is not scored.

**When it runs.** On request only, on named sections or on those `npm run changed-sections` lists. It costs money, so it is never part of the build, `npm test`, `npm run verify` or a run; its procedure follows the [English helper eval](../../meta/procedures/english-helper-eval.md)'s. Its tests run from recorded replies and need no key.

**What a finding is.** A place to look. The prose is wrong, the engine is wrong, or the model misread; the report says none of these, and nothing is fixed by the command.

## Stories

In priority order. Each cites its section above.

| Story | Builds |
|-------|--------|
| `prose-in-step-section-stamp` | [The section stamp](#stamp) |
| `prose-in-step-summary-verdicts` | [Verdicts on agent summary sentences](#summary-verdicts): the machinery and both reports |
| `prose-in-step-table-checks` | [Tables](#tables): the survey, the markers, the checked tier |
| `prose-in-step-teaching-witnesses` | [Teaching witnesses](#teaching-witnesses): the mark, the check, the bulk marking, the report of rows with none |
| `prose-in-step-table-generate` | [Tables](#tables): the generated tier and mixed tables |
| `prose-in-step-witness-examples` | [Teaching witnesses](#teaching-witnesses): the rule as a gate, the missing examples, Fix it prompts |
| `prose-in-step-judge-beginner` | The Beginner summaries judged |
| `prose-in-step-judge-intermediate-1` | The Intermediate summaries judged, part 1 of 3: *Names and spelling* to *Lists of things* |
| `prose-in-step-judge-intermediate-2` | The Intermediate summaries judged, part 2 of 3: *Joining actions* to *How you know* |
| `prose-in-step-judge-intermediate-3` | The Intermediate summaries judged, part 3 of 3: *Setting the scene* to *Putting it together* |
| `prose-in-step-judge-advanced` | The Advanced summaries judged |
| `prose-in-step-fresh-reader` | [The fresh-reader test](#fresh-reader) |

## Open decisions

None.
