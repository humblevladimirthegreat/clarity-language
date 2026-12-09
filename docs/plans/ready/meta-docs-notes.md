# Bring the notes under `docs/meta/` to the meta docs policy

**Status:** READY, 2026-12-09, planned by the run queue.

**Epic:** `meta-docs-trim.md`, part 3, the notes (story `meta-docs-notes.md`, all of it)

**Related:** [meta-docs.md](../../meta/meta-docs.md) (the policy), the 18 notes pages of [the size table](#the-size-table), `AGENTS.md`.

## Implementation plan

The design is `meta-docs-trim.md#part-3-procedures-and-notes`, by `meta-docs-trim.md#method`. Four of the pages are tool pages (`flashcards.md`, `ageben-spec.md`, `wizard-game.md`, `code-layout.md`): they take the engine page shape and delete outright, nothing moves (`meta-docs-trim.md#decided`, decision 10), by [the tool page rule](#the-tool-page-rule). The other 14 follow [the page rule](#the-page-rule), where text that goes to `--help` lands there first. Line numbers were checked against the tree at `9ca4b586b` on 2026-12-09.

What the survey found:

- **The pages.** The 32 flat pages under `docs/meta/`, less the six engine pages (`interpreter.md`, `realizer.md`, `solver.md`, `grammar-tables.md`, `parser-pipeline.md`, `mind-map.md`) and the eight record files (`meta-docs.md#record-files`), leave 18 pages, about 86.7k tokens, with 34 shape and 28 content findings in `npm run -s lint:meta-docs -- --report` ([the size table](#the-size-table)). The largest are `grammar-docs.md` (23k) and `glosses.md` (13k).
- **Code that reads page text.** `scripts/page-readers.ts` (lines 70 and 383-392, `scripts/lib/page-readers.ts` lines 195-218) rewrites the text between `<!-- read-by-site (generated: npm run page-readers -- --write; do not edit) -->` and `<!-- /read-by-site -->` in `grammar-docs.md` (lines 656-718, under *Read-by blocks*); the build runs it. `src/parse/morph-gloss.test.ts` lines 739-752 take every `>` blockquote of `glosses.md` whose first line is a backticked Ageben span with a morph line (`extractExampleBlocks`, `src/parse/morph-gloss-blocks.ts`); it needs at least 6, and about 9 qualify (lines 40, 58, 190, 445, 525, 535, 545, 553, 561), each of which must parse. `scripts/rename-language.ts` (`ROOT_PAGES`, line 35) rewrites the old root on `language-name.md`. `scripts/lint-meta-docs.test.ts` line 86 needs the line `## Record files` in `meta-docs.md`. `src/lint/hints.test.ts` lines 10-21 resolve each `LINT_HINTS` target of `src/lint/hints.ts` on the real pages. No code reads the text of `agents-md.md`, `feature-criteria.md`, `orientation-style.md`, `releases.md`, `site-redirects.md` or `wizard-game.md`.
- **Cited ids** are in [the id table](#the-id-table). `lint:meta-docs` (`code-cites`) fails on a cite in code of an id or a `§ Heading` that is gone, and `lint:anchors` on a dead link.
- **Flags without `--help`.** `doc-style.md` *What the build checks* explains flags of `lint:prose` (`scripts/lint-prose-style.ts`, which ignores `--help` and runs), `changed-sections` (prints a usage line only) and `wording-only` (takes `--help` as a page name). `releases.md` explains `--dry-run` and `--at` of `scripts/release.ts`, whose `--help` fails as an unknown argument, and `scripts/hooks/deny-release.mjs` denies the command in an agent session. `grammar-docs.md` explains `page-readers` `--write` / `--strip` (its `--help` exits as an unknown argument) and `lint:agent-summaries` `--forms` (its `--help` does not name it). `plan-units`, `learning-order` `--order-report`, `core-vocabulary`, `page-refs`, `cheat-sheet-blocks` and `lint:forward-links` already print their flags.
- **Sections with another reader.** In `grammar-docs.md`, *Claritish track* (lines 551-577, 1,914 tokens, over the section cap) is read by Claritish editors, whose page is `claritish-style.md`, and *Cheat sheets* (lines 578-599, about 1.2k) by cheat sheet editors, whose page is `docs/meta/procedures/cheat-sheets.md`. Grammar page writers skip both. They move in phase 2 ([open decisions](#open-decisions)). *Read-by blocks* and *Marking Ageben* stay. `glosses.md`'s morph gloss format (lines 255-497) stays too: grammar page writers write the morph lines, and code cites `glosses.md#round-trip` about 40 times.
- **Repeated sentences** are settled in [the owner table](#the-owner-table).

So the story is two phases. Phase 1 adds the missing `--help` texts (H1, and G1 for its own two scripts) and trims 16 pages. Phase 2 trims `doc-style.md` and `releases.md` once their scripts print their flags (D1), and moves the two sections out of `grammar-docs.md` once G1 has trimmed the rest of it (M1).

At the end of each phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### The help rule

These hold for H1 and G1's first item:

1. `--help` and `-h` print the help to stdout and exit 0, before any other work: no lock, no build, no argument check that could refuse first. Behavior without `--help` does not change, nor do existing exit codes.
2. The help states, in one line each, what every flag the item names does, with its default where the code has one. Take the meaning from the page lines the item names and the script's header comment; where they disagree, the code decides, and you report it.
3. One copy per file: where the header comment holds the meanings, `--help` prints it, or the header points to a usage constant. Never state one meaning twice in one file.
4. Check: `npm run -s <script> -- --help` exits 0 and names every flag of the item; `npm test -- <file>` for each test file the item names; `npm run verify -- --changed`.

### The page rule

These hold for every unit that trims a page other than a tool page:

1. **Start from the report.** Run `npm run -s lint:meta-docs -- --report` and read only your pages' lines of `tmp/logs/meta-docs-report.txt` (`grep '^docs/meta/<page>'`). Read your page by ranges from `npm run -s outline`, and sort each section by the [policy](../../meta/meta-docs.md)'s *Keep* list and *Cut or move* table (`meta-docs-trim.md#method`, step 1). These are content policy pages: most of them stays.
2. **Keep** policy and boundaries, contracts (file formats, data columns), decisions with a reason of one clause, shared terms, routing lines, and examples that teach a rule. **Cut** history (dates, unit ids, durations, token counts), quoted tool output, measured numbers, a value a command prints, a walk-through of how a lint or tool works (keep what it enforces and where its fix goes), a table that mirrors code or data, and a paused or dead instruction. A rule another page owns becomes a link to it, by [the owner table](#the-owner-table). Change no rule's meaning; a rule that looks wrong goes in your report, not into the page.
3. **Flags.** Cut a flag's meaning only when `npm run -s <script> -- --help` prints it. Keep one clause on what the tool is for and what it writes. Where `--help` does not state it, keep it and name it in your report.
4. **Ids.** Every id [the id table](#the-id-table) lists for your page stays on your page, on a heading, and every heading text code cites as `<page> § <Heading>` keeps its text (`grep -rn '<page> §' src scripts`). An `<a id>` on a paragraph becomes a heading with that id. Another id goes only when `grep -rn '<page>#<id>' src scripts .claude AGENTS.md docs data` finds no cite outside your page.
5. **Numbered lists** that another page cites by number keep their numbers: a step or principle whose text goes keeps one line.
6. **Check.** `npm run -s lint:meta-docs -- <your pages>` prints no `references` finding and no shape finding but `file-size` (or a `section-size` you name in your report); `npm run verify -- --changed`. Report each page's tokens (`npm run -s outline -- <page>`) and its `--report` line, beside the before figures in [the size table](#the-size-table).

### The tool page rule

These hold for F1 and A1:

1. Cut the page to the [engine page](../../meta/meta-docs.md#engine-pages) shape: purpose and limits, terms, invariants (one sentence each, naming the test), contracts other code relies on (file formats, note-type fields, keys, release tags), decisions with a reason of one clause, and how to change it as a pointer. Delete the rest: walk-throughs, file layouts, flag meanings, refusal lists, tables that mirror code or data, measured numbers, history. Nothing moves to a header comment, a doc comment or `--help`, and git keeps what goes (`meta-docs-trim.md#decided`, decision 10).
2. A contract that stays is checked against the code its item names; where they disagree, the code decides, and you report it.
3. Ids by step 4 of [the page rule](#the-page-rule); a cite elsewhere of a section you delete is cut back to the page, or removed when the page no longer covers it, on your own pages, or reported for another file.
4. Check and report by step 6 of [the page rule](#the-page-rule).

### The id table

Ids cited from outside each page (code under `src/` and `scripts/`, `.claude/`, `AGENTS.md`, `docs/`). Each stays on its page, on a heading. The `glosses.md#gone…`, `#nope`, `#row-`, `#launcher`, `#ledger`, `#round-trips` and `#anaphors--r` of `scripts/lib/meta-docs-code-cites.test.ts` are fixtures, not cites.

| Page | Ids that stay |
|------|---------------|
| `ageben-spec.md` | `checks`, `implementation-and-read-back`, `the-ir` (heading texts *The IR*, *Checks*) |
| `agents-md.md` | `custom-agents`, `procedures` |
| `claritish-editor-data.md` | `cues`, `flows`, `json-format`, `word-lists` |
| `claritish-style.md` | `agent-summaries`, `card-copy`, `editor-cards`, `examples-practice`, `forms`, `grammar-terms`, `hyphenated-host`, `newcomer`, `sounds-like`, `sounds-like-keywords`, `the-gap`, `what-counts-as-a-cue`; `claritish-track` arrives with M1 |
| `code-layout.md` | `browser-entries`, `limits`, `methods-to-functions`, `splitting-a-file`, `test-hooks` (heading text *Methods to functions*) |
| `doc-style.md` | `a-choice-says-when`, `checklist`, `consequence`, `explain-before-you-slogan`, `house-shorthand`, `interface-instructions`, `link-text`, `plain-language-no-assumed-linguistics`, `punctuation`, `say-it-once`, `tone`, `unpack-english-pictures`, `voice-and-length`, `warmth`, `what-the-build-checks`, `worked-lead` |
| `feature-criteria.md` | `easy-to-use` (cited from `doc-style.md` line 187 and `learning-levels.md` line 41) |
| `flashcards.md` | `claritish-notes`, `import-check`, `letters`, `sound-names` |
| `glosses.md` | `example-block`, `free-english-sentence-and-note`, `grammar-table-gloss-free-english-only`, `house-cast`, `inside-parentheses` (`src/lint/free-english.ts` line 126), `note-contents`, `note-required`, `numeric-prefixes`, `phrase-brackets`, `role-english`, `round-trip`, `span-interiors`, `word-shape`, and the headings code cites by `§` (*Anaphors*, *Numeric prefixes*, *Senses are separate roots* and others: grep) |
| `grammar-docs.md` | `agent-summaries`, `beginner-stage-shape`, `citation-in-tables`, `compare-with` (`glosses.md` lines 144 and 155), `cues-columns`, `empty-stages`, `house-cast`, `house-people`, `later-stage-shape`, `marking-ageben`, `newcomer`, `one-sitting`, `present-the-current-language-only`, `read-by-blocks`, `recipe-track`, `required-before-optional`, `retie-safe-writing`, `teach-in-this-order`, `teach-now-dont-preview-later`, `unique-ids`, `what-belongs-where`, `word-order-warnings` (`src/lint/practice-items.ts` line 240). `claritish-track` and `cheat-sheets` leave with M1 |
| `learning-levels.md` | `cross-doc-path`, `gates`, `how-to-apply`, `learning-order-check`, `order-inside-a-band`, `units` |
| `meta-docs.md` | `always-loaded-files`, `what-the-build-checks`, `where-a-new-sentence-goes`, `record-files`, `engine-pages`, `keep`, `cut-or-move`; the line `## Record files` stays as it is |
| `orientation-style.md` | `voice` |
| `translation-exercises.md` | `checkpoint-setting`, `core-vocabulary`, `item-types`, `legacy-checkpoints` (`docs/meta/procedures/drill-generation.md` line 28), `level-reviews`, `look-alikes`, `principles`, `template`, `vocab-table`. `drill-generation.md` lines 89 and 91 cite principles 12 and 6 by number |

The paragraph `<a id>`s the report lists: `feature-criteria.md` `easy-to-use` and `flashcards.md` `ending-scales` (line 129) get headings; `glosses.md` `inside-parentheses` (line 99) becomes `### Parentheses inside the quotes {#inside-parentheses}` (code cites that heading text), and `sentence-first` (line 139, no cite) a heading or nothing; `grammar-docs.md` `compare-with` (line 114) becomes a heading over the starters at line 129, `word-order-warnings` (line 749) a heading under *Marking Ageben*, and `empty-bands` (167), `beginner-band-shape` (292), `intermediate-stage-shape` (318), `advanced-stage-shape` (319) and `cues` (347), which nothing cites, go.

### The owner table

Where a sentence stands on two pages (`restated` in the report), the owner keeps it and the other page links to the owner's section.

| Subject (report lines) | Owner keeps it | Links instead |
|------------------------|----------------|---------------|
| Which `doc-style.md` rules a Claritish or orientation page drops (`claritish-style.md` 5, `orientation-style.md` 5) | `doc-style.md` *Which rules apply to which page* | both, one line each (C1) |
| The newcomer tests (`claritish-style.md` 76, 82, 124; `grammar-docs.md` 242-245) | `grammar-docs.md#newcomer` | `claritish-style.md`, keeping only its lesson examples (C1) |
| Every italic phrase in a cued gap raises a cue (`claritish-style.md` 161, `claritish-editor-data.md` 25) | `claritish-editor-data.md#cues` | `claritish-style.md` (C1) |
| The common uses that are not the trap (`claritish-style.md` 164, `claritish-editor-data.md` 15) | `claritish-style.md#what-counts-as-a-cue` | `claritish-editor-data.md` (C1) |
| Bold for a term where it is defined (`doc-style.md` 122, `orientation-style.md` 167) | `doc-style.md#voice-and-length` | `orientation-style.md` (C1) |
| A heading that spells a root pins an English id (`doc-style.md` 123, `grammar-docs.md` 547) | `grammar-docs.md#retie-safe-writing` | `doc-style.md` keeps its bold rule and the link it has (D1); `grammar-docs.md` drops the *Recipe track* sentence (G1) |
| Prefer the earlier band only when a later gate leaves examples unwritable (`learning-levels.md` 27, `grammar-docs.md` 627) | `learning-levels.md#gates` | `grammar-docs.md` (G1) |
| Author *I* sections (`doc-style.md` 118) | `orientation-style.md#voice` | `doc-style.md` (D1) |
| A sentence also in `AGENTS.md` or `.claude/agents/` (`grammar-docs.md` 526, 555, 727) | the page | none (part 4) |

### The size table

Before the trims, from `npm run -s outline` and `npm run -s lint:meta-docs -- --report` at `9ca4b586b`:

| Page | Tokens | Report | Unit |
|------|--------|--------|------|
| `ageben-spec.md` | 3,577 | shape 2, content 0 | A1 |
| `agents-md.md` | 1,002 | shape 1, content 0 | S1 |
| `claritish-editor-data.md` | 1,854 | shape 1, content 2 | C1 |
| `claritish-style.md` | 5,135 | shape 1, content 6 | C1, M1 |
| `code-layout.md` | 2,957 | shape 1, content 1 | A1 |
| `doc-style.md` | 8,633 | shape 2, content 2 | D1 |
| `feature-criteria.md` | 294 | shape 2, content 0 | S1 |
| `flashcards.md` | 6,439 | shape 2, content 0 | F1 |
| `glosses.md` | 13,012 | shape 4, content 0 | GL1 |
| `grammar-docs.md` | 23,053 | shape 9, content 10 | G1, M1 |
| `language-name.md` | 222 | shape 1, content 0 | S1 |
| `learning-levels.md` | 3,413 | shape 1, content 3 | T1 |
| `meta-docs.md` | 1,767 | shape 1, content 0 | S1 |
| `orientation-style.md` | 4,194 | shape 1, content 2 | C1 |
| `releases.md` | 605 | shape 1, content 0 | D1 |
| `site-redirects.md` | 1,602 | shape 1, content 2 | S1 |
| `translation-exercises.md` | 7,478 | shape 2, content 0 | T1 |
| `wizard-game.md` | 1,440 | shape 1, content 0 | F1 |
| **Total** | 86,676 | shape 34, content 28 | |

### Phases

- **Phase 1, help texts and the page trims.** Units: H1, G1, GL1, T1, C1, F1, A1, S1. Then the steps in [after phase 1](#after-phase-1). Each unit has its own pages and scripts; no file is on two lists. No id leaves a page, so each unit works from this plan alone, and every unit applies the same [owner table](#the-owner-table), so a repeated sentence is kept once. G1 leaves *Claritish track* and *Cheat sheets* to M1.
- **Phase 2, the pages that wait.** Units: D1, M1. Then the steps in [after phase 2](#after-phase-2), which end the story. D1 needs H1's help texts to cut flag meanings; M1 needs G1's trimmed `grammar-docs.md` and C1's trimmed `claritish-style.md`. D1 and M1 share no file: the one link on D1's page to a moved id (`doc-style.md` line 3) is the conductor's after the merge.

### Units

**H1 Help texts: the prose lints and the release** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; [the help rule](#the-help-rule).
(1) By [the help rule](#the-help-rule): `scripts/lint-prose-style.ts` (every flag `docs/meta/doc-style.md` lines 59-104 explain, with `--report` and `--update-baseline`; flag meanings are in its header comment), `scripts/changed-sections.ts` (its revision argument and flags; doc-style.md *What the build checks*), `scripts/wording-only.ts` (its arguments; it now takes `--help` as a page name). Test: `src/lint/prose-style.test.ts`.
(2) `scripts/release.ts`: `--help` by [the help rule](#the-help-rule), stating `--dry-run`, `--at` and what a run does (`docs/meta/releases.md` lines 5-25, the header comment). `scripts/hooks/deny-release.mjs` passes `npm run release -- --help` and `-h` (the help prints and exits before anything else), with a case each in `scripts/hooks/deny-release.test.ts`; a release stays denied. Then run the help to check. Tests: `scripts/release.test.ts`, `scripts/hooks/deny-release.test.ts`.
**May edit:** `scripts/lint-prose-style.ts`, `scripts/changed-sections.ts`, `scripts/wording-only.ts`, `src/lint/prose-style.test.ts`, `scripts/release.ts`, `scripts/release.test.ts`, `scripts/hooks/deny-release.mjs`, `scripts/hooks/deny-release.test.ts`.

**G1 Trim `grammar-docs.md`** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) By [the help rule](#the-help-rule): `scripts/page-readers.ts` (`--write`, `--strip`; its `--help` now exits as an unknown argument; test `scripts/lib/page-readers.test.ts`) and `scripts/lint-agent-summaries.ts` (`--forms`, `--band`, `--through`; test `src/lint/agent-summaries.test.ts`).
(2) Trim `docs/meta/grammar-docs.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`, all but *Claritish track* (lines 551-577) and *Cheat sheets* (578-599), which M1 moves: leave those two sections, and every link to `#claritish-track` and `#cheat-sheets`, as they are. Expected cuts: the preamble's Related-meta rows grammar pages never need, merged with *What belongs where*; the *On this page* table under *Dual role*; Do / Don't tables that restate the prose beside them; smell rows that repeat another section; *Agent summaries*' walk-through of who reads them and its measured `20k tokens` (line 276); *Trait badges* to a routing line; the restated lines under *Cues* (392, 405-413); line 465 (when to omit the morph line) to a link to `glosses.md`; line 526's `--from` / `--to`; the *Recipe track* sentence at 547; line 627 to a link to `learning-levels.md#gates`; *Read-by blocks*' *Inbound links* and *Anchor check* walk-throughs; *Marking Ageben*'s word-order paragraph (line 750) to its policy (default order; mark a deliberate move with `<!-- lint: moved -->`). The `read-by-site` block (lines 656-718) and its two marker lines stay byte for byte. The paragraph ids by [the id table](#the-id-table). The `outline: false` *tool-output* finding (line 582) is frontmatter in an example, a false positive: name it in your report. Check and report by step 6 of [the page rule](#the-page-rule), and `npm run -s page-readers -- --write` changes nothing.
**May edit:** `docs/meta/grammar-docs.md`, `scripts/page-readers.ts`, `scripts/lib/page-readers.ts`, `scripts/lib/page-readers.test.ts`, `scripts/lint-agent-summaries.ts`, `src/lint/agent-summaries.ts`, `src/lint/agent-summaries.test.ts`.

**GL1 Trim `glosses.md`** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/glosses.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. Every `>` example block stays as written (lines 40, 58, 190, 445, 525-561: `src/parse/morph-gloss.test.ts` line 739 reads them). *Round trip* (lines 310-330, 1,705 tokens) is the contract code cites: keep its opening and general rules, and cut each family recipe (dates, role words, hook prefixes, hooked joins, numeric prefixes, role pointers, say words) to one pattern and one example. Expected cuts: line 251's list of tools that read aliases, to one routing clause; the history at line 367, and line 369's lexicon collision rule to one clause (`lint:lexicon` owns it); the tag-pronoun row at line 390; *Mid-word x* rows 416-420, which repeat *Round trip*; *Underspecification and joins* to a routing line to the header comment of `src/parse/morph-gloss.ts`, which holds that table; *Single words*, *Anti-patterns* and *Checklist* where they repeat the body. The page stays one page ([open decisions](#open-decisions)). The paragraph ids by [the id table](#the-id-table).
(2) Check and report by step 6 of [the page rule](#the-page-rule), and `npm test -- src/parse/morph-gloss.test.ts src/lint/hints.test.ts`.
**May edit:** `docs/meta/glosses.md`.

**T1 Trim `translation-exercises.md` and `learning-levels.md`** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/translation-exercises.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. *Drill principles* (line 39, 1,666 tokens) keeps its numbering, since `drill-generation.md` cites principles 6 and 12: principle 4 becomes a link to `glosses.md#span-interiors`, 5 one line, 10 loses its first-person tail (*House scene* owns it), 12 one line pointing at *Checkpoint setting*, 13 a link to *Decision items*. Expected cuts: the *Status* paragraph at line 27; the lint walk-throughs at lines 71, 86, 234 and in *Level reviews*, each to what it enforces; the `--for`, `--look-alikes` and `--limit` meanings (lines 77, 99), which `core-vocabulary --help` prints; the caption history at line 236. *Legacy checkpoints* keeps its id, shortened ([open decisions](#open-decisions)).
(2) Trim `docs/meta/learning-levels.md` the same way. *Gates* owns the line 27 rule. Expected cuts: lines 87 and 89 (`--changed` scoping, `--order-report`); line 98's `20k to 50k` (`plan-units` prints the range) and line 102's flags; bullets 108 and 116, which repeat *Units* and `grammar-docs.md`; the history at line 124.
(3) Check and report both pages by step 6 of [the page rule](#the-page-rule), and `npm test -- src/lint/hints.test.ts`.
**May edit:** `docs/meta/translation-exercises.md`, `docs/meta/learning-levels.md`.

**C1 Trim the Claritish pages and `orientation-style.md`** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/claritish-style.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`, applying [the owner table](#the-owner-table): line 5 to one line linking `doc-style.md`; *Forms* (lines 71-85) keeps only its lesson examples and links the newcomer tests; line 94; the `drop_cue` and test-file detail at line 114; line 124's restate clause to a link; *Sounds-like keywords* keeps *The file*, cuts *Checks* (line 151) and reduces *On a card* to its `flashcards.md` link; line 161 to a link. Leave every link to `grammar-docs.md#claritish-track` as it is (M1's).
(2) Trim `docs/meta/claritish-editor-data.md` the same way. Columns, pattern syntax, placement values and the canonical JSON form are contracts and stay. Line 15's example list goes to a link; *Flows* drops what the loader and editor do (lines 78 and 83), and its key table stays only where `FlowSpec`'s doc comments (`src/claritish-editor/data.ts` lines 47-70) do not already state a key; *Reading back* to one clause.
(3) Trim `docs/meta/orientation-style.md` the same way: line 5 to one line linking `doc-style.md`; the plain *Unchanged* rows of *Which rules carry over* merged into one; line 167 to a link to `doc-style.md#voice-and-length`. *Voice* owns author *I*.
(4) Check and report the three pages by step 6 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/claritish-style.md`, `docs/meta/claritish-editor-data.md`, `docs/meta/orientation-style.md`.

**F1 Trim `flashcards.md` and `wizard-game.md` (tool pages)** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Engine pages*).
(1) Cut `docs/meta/flashcards.md` by [the tool page rule](#the-tool-page-rule) and `meta-docs-trim.md#part-3-procedures-and-notes`. Delete: the pack and deck table (mirrors `src/flashcards-packs.ts`), the unlocking walk-through, the note-type tables (mirror `scripts/flashcards-package.py`), column lists, the overlay and letter walk-throughs and styling, the key table, the sheet-section table, the flag and output tables, the `.venv` detail. Keep: the deck-id hash, why band packs import first, `"suspend": true` and the tag format, never changing a model id, the `model` / `fields` / `modelFields` contract, who owns `data/sound-names.csv` and its test, the closed-words CSV contract (its header now ends with a `job` column the page leaves out: report it), the GUID and release-id rules, the import check's guarantees, deterministic and uncommitted output. `ending-scales` (line 129) gets a heading. Leave the link to `grammar-docs.md#claritish-track` at line 3 as it is (M1's). Check the kept contracts against `src/flashcards.ts`, `src/flashcards-claritish.ts`, `scripts/flashcards-package.py` and `scripts/flashcards-check.py`.
(2) Cut `docs/meta/wizard-game.md` the same way: *What the engine reads* (lines 7-20) loses its narration walk-through and keeps the three inputs, the awaited `Engine.turn`, that the game adds no rule of its own, and the test names.
(3) Check and report both pages by step 6 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/flashcards.md`, `docs/meta/wizard-game.md`.

**A1 Trim `ageben-spec.md` and `code-layout.md` (tool pages)** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Engine pages*).
(1) Cut `docs/meta/ageben-spec.md` by [the tool page rule](#the-tool-page-rule) and `meta-docs-trim.md#part-3-procedures-and-notes`. *The mapping* (line 10, 1,571 tokens) is the page's own decision table: keep it, delete its worked example (lines 58-64) and trim wordy rows under the cap. Delete: the pilot file list, the IR field list (`SpecRecord`), the checks table (mirrors `CHECKS` in `src/spec/check.ts`), the subcommand table. Keep: that the IR never walks the parse tree, what *ready to implement* means, the *cannot tell* rule, the read-back contract (`src/spec/file.ts`), *Spec documents*, *Statement kinds*, *Vocabulary*.
(2) Cut `docs/meta/code-layout.md` the same way: the `100 seconds` sentence (line 20) and the `--tests` detail of *Test hooks*; `about a second` in *Browser entries*; the flag meanings and refusal lists of *Splitting a file* and *Methods to functions* (keep the step order, what a load-time read is, the renames rule, the move check's blind spot); *Chevrotain* to the `dsl` cast decision and the byte-identical grammar files check. The span `Class.member` and `Class.name` have allowlist entries in `scripts/lib/meta-docs-identifiers.ts` (lines 60-61): when the text they cover goes, report that the entries can go; do not edit that file.
(3) Check and report both pages by step 6 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/ageben-spec.md`, `docs/meta/code-layout.md`.

**S1 Trim the short notes** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/site-redirects.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`: *What the build already does* to one routing line (`npm run build` runs `scripts/publish-docs-extras.mjs`, which calls `amplifyRedirectRules` in `scripts/lib/site-redirects.ts`) and the fact that a real 301 needs the Amplify rules; *Add a remap* keeps its ordered steps and the two rules (no fragments in `pageMoves`; 301s above `/<*>`), loses the JSON example; *Amplify JSON shape* goes but for the one-line check; the *Inventory of old links* table goes (it mirrors `scripts/site-redirects.json`, which holds more rows), keeping lines 112 and 114 as rules. A row note that exists nowhere else: report it. The two `301s (duration)` findings are false positives: name them.
(2) Trim `docs/meta/agents-md.md`, `docs/meta/meta-docs.md`, `docs/meta/feature-criteria.md` and `docs/meta/language-name.md` the same way. They are near the policy already: `feature-criteria.md` gets a heading for `easy-to-use`; `meta-docs.md` keeps `## Record files` as it is and *What the build checks*, which the lint names as its rule descriptions; `language-name.md` stays as it is.
(3) Check and report the five pages by step 6 of [the page rule](#the-page-rule), and `npm test -- scripts/lint-meta-docs.test.ts`.
**May edit:** `docs/meta/site-redirects.md`, `docs/meta/agents-md.md`, `docs/meta/meta-docs.md`, `docs/meta/feature-criteria.md`, `docs/meta/language-name.md`.

**D1 Trim `doc-style.md` and `releases.md`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/doc-style.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. *What the build checks* (lines 59-104, about 1.3k) keeps which pages are linted, that fenced code and HTML comments are skipped, that a warning is a place to look, that the baseline diff records the decision, where to add a phrase and its test, the band-folder link rule with its reason, and one routing line per review command; the rule tables (`ProseRule` names and phrase lists in `src/lint/prose-style.ts`), the `voice` row (`AUTHOR_I_SECTIONS`), the ratchet hints the lint prints, and the flag meanings that `lint:prose`, `changed-sections` and `wording-only` print on `--help` (H1) go. The *Checklist*'s Build rows go to one pointer line. *Tone* (line 142, 1,537 tokens) goes under the cap: merge *Literal words* with *Forms take literal verbs*, link *Add something after an example* to `#say-it-once`, drop *Say what a name means when you reuse it* (`grammar-docs.md#newcomer`), fold *State the effect directly* into its smell row, and cut the smell rows that repeat a bullet's own example. Line 118 (author *I*) becomes a link to `orientation-style.md#voice`; line 280 keeps the header rule and links `english-helper.md#cue-columns`. Leave the link to `grammar-docs.md#claritish-track` at line 3 as it is (the conductor's).
(2) Trim `docs/meta/releases.md` the same way: *Releasing* drops the steps that describe how the script works and the `--dry-run` / `--at` meanings that `npm run -s release -- --help` prints (H1), and keeps that the workflow checks the tag is on `main` and moves `release`, and that a rollback commit must hold the workflow file; *What stops a deploy* points at `SKIP_MARKERS` in `scripts/release.ts`; *Only the user releases* keeps the policy; *Amplify setup* stays.
(3) Check and report both pages by step 6 of [the page rule](#the-page-rule), and `npm test -- src/lint/hints.test.ts`.
**May edit:** `docs/meta/doc-style.md`, `docs/meta/releases.md`.

**M1 Move *Claritish track* and *Cheat sheets* out of `grammar-docs.md`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*Shape*, *Cut or move*).
(1) Move `grammar-docs.md` *Claritish track* (`## Claritish track {#claritish-track}`) to `docs/meta/claritish-style.md` as a `##` section with the same heading and id, after its opening, trimmed by [the page rule](#the-page-rule) under the section cap: the list of the track's pages goes (`AGENTS.md` owns it), and what `claritish-style.md` already says goes. `claritish-style.md`'s four links to `grammar-docs.md#claritish-track` become `#claritish-track`, and `grammar-docs.md`'s own links (*What belongs where*, line 607, and any other) become `claritish-style.md#claritish-track`. Retarget each cite to `docs/meta/claritish-style.md#claritish-track`: `src/claritish-editor/data.ts` line 1, `src/claritish-editor/place.ts` line 2, `scripts/lint-claritish-editor.ts` line 1 (comments only); the HTML comments of `docs/grammar/claritish/learn.md` (38), `tone-marks.md` (145), `editor.md` (31), `flashcards.md` (49), `cheat-sheet.md` (127) and `index.md` (51); the links of `docs/meta/claritish-editor-data.md` line 3 and `docs/meta/flashcards.md` line 3.
(2) Move `grammar-docs.md` *Cheat sheets* (`## Cheat sheets {#cheat-sheets}`) to `docs/meta/procedures/cheat-sheets.md` as a `##` section with the id `cheat-sheets`, before *Adding a sheet*, trimmed the same way: points 1 and 2 of *Keeping sheets in step* are a lint walk-through and go to what each lint enforces. The procedure's four links to `../grammar-docs.md#cheat-sheets` become `#cheat-sheets`, and `grammar-docs.md`'s own become `procedures/cheat-sheets.md#cheat-sheets`. Retarget `src/lint/cheat-sheet-print.ts` line 3 (comment) and `docs/meta/glosses.md` line 571. Then `grep -rn 'grammar-docs.md#\(claritish-track\|cheat-sheets\)' src scripts docs .claude AGENTS.md` lists only `AGENTS.md` and `docs/meta/doc-style.md` line 3 (the conductor's) and files under `docs/backlog/`. Check by step 6 of [the page rule](#the-page-rule) for `grammar-docs.md`, `claritish-style.md` and `procedures/cheat-sheets.md`; `npm run -s lint:anchors`, whose only dead links are the conductor's two files. Report the exact old and new text for `AGENTS.md` lines 55, 56 and 66.
**May edit:** `docs/meta/grammar-docs.md`, `docs/meta/claritish-style.md`, `docs/meta/procedures/cheat-sheets.md`, `docs/meta/claritish-editor-data.md`, `docs/meta/flashcards.md`, `docs/meta/glosses.md`, `src/claritish-editor/data.ts`, `src/claritish-editor/place.ts`, `scripts/lint-claritish-editor.ts`, `src/lint/cheat-sheet-print.ts`, `docs/grammar/claritish/learn.md`, `docs/grammar/claritish/tone-marks.md`, `docs/grammar/claritish/editor.md`, `docs/grammar/claritish/flashcards.md`, `docs/grammar/claritish/cheat-sheet.md`, `docs/grammar/claritish/index.md`.

### After phase 1

1. `git diff --stat <the phase's first revision> HEAD` shows only the files on the units' **May edit** lines.
2. `npm run -s lint:meta-docs` prints `OK`; `npm run -s lint:anchors` exits 0. A link a unit left dead on another page is cut back to the bare page in one conductor commit.
3. `npm run -s test-doc-reads`; when it lists a test, record it with `npm run -s test-doc-reads -- --write <file>`, committed alone.
4. The full `npm run verify` against the phase's baseline. If the build stops at a missing `node_modules/.bin/vue-tsc` before the tests (as in the last story's runs), also run a full `npm test` and report the build as blocked.
5. The phase report gives each page's tokens and `--report` line, before and after, the flags each H1 and G1 script's `--help` now states, and each page-against-code disagreement the units found. Phase 2 reads it.

### After phase 2

1. The conductor's edits, in one commit after the merge: `docs/meta/doc-style.md` line 3 links `claritish-style.md#claritish-track`; `AGENTS.md` lines 55, 56 and 66 by M1's reported text (`claritish-style.md#claritish-track`, `procedures/cheat-sheets.md#cheat-sheets`); the `AGENTS.md` rows of `grammar-docs.md` and `claritish-style.md` in *Editor notes* name the moved subjects where they list them.
2. Steps 2 to 4 of [after phase 1](#after-phase-1). This full verify is the final check; it runs the build, which covers M1's comment edits under `docs/grammar/`.
3. The proofs of `meta-docs-trim.md#part-3-procedures-and-notes`: the full verify passes; `npm run -s lint:meta-docs` and `npm run -s lint:anchors` exit 0; the summed `--report` findings of the 18 pages (and `procedures/cheat-sheets.md`) against the 34 shape and 28 content of [the size table](#the-size-table); each page's tokens before and after.
4. The landing: the plan and its run state removed, and the clause *plan `meta-docs-notes.md` landed* with the sizes and counts on the Status line of `meta-docs-trim.md`, with each *Decided by agent* entry the user has not reviewed. The `meta-docs-identifiers.ts` entries A1 reports as unneeded, and any rule a unit reported as wrong, go to `docs/backlog/follow-ups.md`.

### Rule digest (pasted into every brief)

> - The design is `meta-docs-trim.md`, part 3: the notes under `docs/meta/` are brought to the policy in `docs/meta/meta-docs.md`. A trim deletes, moves or shortens; it changes no rule's meaning, no engine output, and no code but comments, `--help` text and the one hook pass of H1.
> - Units follow [the page rule](#the-page-rule), or [the tool page rule](#the-tool-page-rule) for F1 and A1, with [the id table](#the-id-table) and [the owner table](#the-owner-table); H1 and G1's first item follow [the help rule](#the-help-rule). These are binding. A unit that thinks a row wrong keeps to it and says so in its report.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names; a hook refuses a Read of a long page with no `limit`. Never paste build or report output into your context; grep it.
> - Line numbers are of the tree at `9ca4b586b`. A line that moved is not a broken premise: find the text.
> - Scripts and probes go in a file under the scratch folder, never inline (no heredoc, `-c` or `-e`).
> - `lint:meta-docs` reads only tracked pages: a new page needs `git add -N` before the lint sees it.
> - Workers never edit `AGENTS.md` or a file under `.claude/`: report each change there as exact old and new text.
> - Never run `git stash`: every checkout and worktree shares the stash stack.
> - Check with `npm run verify -- --changed`, and `npm test -- <file>` for a test file your item names; never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A failure the phase baseline already holds is not yours: report the line and go on.
> - Stop and report, without working around, when: a premise here no longer holds; skipping would leave the tree broken; or enough is skipped that the goals cannot be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on; stop at the first item boundary once it passes 100k. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **counts** (per page: tokens and the `--report` line, before and after; or per script: the flags `--help` now states), **kept** (flag meanings kept because `--help` lacks them, ids kept that step 4 would drop, sections still over the cap), **disagreements** (a page against the code), **conductor edits** (exact old and new text for `AGENTS.md` or `.claude/`, or none), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `data/`, `docs/backlog/` and `docs/grammar/` (but M1's six comments), the procedures under `docs/meta/procedures/` (but M1's `cheat-sheets.md`), the engine pages and record files, and every file under `src/` and `scripts/` your **May edit** line does not name.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline --reuse` (a full `npm run verify -- --baseline` when `--reuse` refuses), then `npm run unit-worktree -- add` with the phase's units.
- **Each unit:** `npm run verify -- --changed` before its commit, with the test files its items name, and the check of its rule ([the help rule](#the-help-rule) step 4, [the page rule](#the-page-rule) step 6).
- **After the merge:** the steps of the phase's *After* section; the full verify there is the phase's check, and phase 2's is the final check. No engine item, so no `engine-diff` and no `round-trip`; M1 changes only HTML comments under `docs/grammar/`, no prose, so no style tail.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. Phase 1 has eight unit commits, then any conductor fix of step 2. Phase 2 has two, then the conductor's edits and the landing. A review-later decision gets its own commit before the edit that carries it out. `scripts/lib/test-doc-reads.json` is committed alone. Messages start `meta-docs-notes H1:` and so on (`meta-docs-notes phase N:` for the conductor's own), then the co-author line.

## Open decisions

- **Autonomous: help texts before a flag's meaning leaves a page** (H1, G1, D1; *pages and tools in line*). `lint:prose`, `changed-sections`, `wording-only`, `release`, `page-readers` and `lint:agent-summaries` print no meaning for flags the pages explain. H1 adds them in phase 1 and D1 cuts them in phase 2; G1 adds its own two scripts' help in its first item, then trims. That keeps *move before deleting* (`meta-docs-trim.md#method`, step 2). **Recommendation:** (high) as planned.
- **Autonomous: `deny-release.mjs` passes `--help`** (H1; *tooling*). Without the pass, an agent cannot read `release`'s flags once `releases.md` stops restating them; the help prints and exits before any release step. **Recommendation:** (high) pass `--help` and `-h` only, with a test case each.
- **Review later: *Claritish track* moves to `claritish-style.md`, *Cheat sheets* to `procedures/cheat-sheets.md`** (M1; *writing*). The Shape rule gives a section most readers skip a file of its own. Grammar page writers skip both. Claritish editors already read `claritish-style.md`, which points to the track section for the track's shape, and cheat sheet editors already read the procedure. Each keeps its id on its new page; every cite in code is a comment. **Recommendation:** (medium) move both; *Read-by blocks* and *Marking Ageben* stay, since stage page writers meet both.
- **Autonomous: `glosses.md` stays one page** (GL1; *scope*). Its morph gloss format (lines 255-497) could be a page of its own, but grammar page writers write the morph lines it governs, and code cites `glosses.md#round-trip` about 40 times. **Recommendation:** (high) keep it, trimmed.
- **Autonomous: `translation-exercises.md` *Legacy checkpoints* stays, shortened** (T1; *scope*). No legacy checkpoint is left in `docs/grammar/`, but `src/lint/practice-sections.ts` still has the branch and `drill-generation.md` line 28 cites the id. **Recommendation:** (high) keep its id and one paragraph; removing the branch is a follow-up.
- **Autonomous: who keeps a repeated sentence** ([the owner table](#the-owner-table); *writing*). Each subject goes to the page that owns the rule for its reader: the newcomer tests and retie-safe writing to `grammar-docs.md`, bands to `learning-levels.md`, wording rules to `doc-style.md`, the cue file's contract to `claritish-editor-data.md`. A sentence shared with `AGENTS.md` or an agent definition stays on the page, since part 4 rewrites those. **Recommendation:** (high) as the table says.
