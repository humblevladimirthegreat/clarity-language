# Checkable section rules

**Status:** REJECTED, 2026-12-02 (user), after phase 1. Reason: it kept the grammar in two places, hand-written section blocks and parser code, and its pilot projected about 450 divergences to rule on one by one, about half of them the parser's error; `executable-grammar-tables.md` replaces it with one set of tables the parser executes, and generated blocks. That plan lists the units still wanted (A1 to A5, C1 to C5) and keeps the run-state files. The rest of this file is as the plan stood. Phase 1 done 2026-12-02 (L1, L2, L3, M1; commits 0bf0b4d0 to d3fe92c5; no page or code changed, so the gate was `verify --since origin/main`). **Stopped for the user's decisions 1 to 4** under [Open decisions](#open-decisions); phase 2 needs 2 settled (the `Block` type), and decision 4's D4 settles how T1's `same` reads an implied force. Run-state files kept for later units: `pilot-join-relations.md`, `pilot-discourse-hooks.md`, `pilot-holder.md` (draft blocks; the sweep's model), `pairings-probe.md` (method for E2), `sets-probe.md` (inventories for T2). Decided by the user, 2026-12-02:
- The section block is the authority for a section's forms and placement, as the lexicon CSV is for roots; the prose explains it.
- The block lives in the page, under its heading.
- The summary is rendered from the block on demand and is not stored in the page.
- The layer 1 code (witness records, markers) is built first, and the engine on top of it. One sweep then converts each page straight to blocks; no separate sweep adds markers to summaries first. This replaces the earlier decision of the same day to run two sweeps.
- The parser is checked against the blocks, never generated from them.
- The field list is settled on a pilot of join-relations.md, discourse-hooks.md and holder.md. A section that lands mostly in `notes:` keeps a hand-written summary with layer 1 markers.
- A divergence fails the build. There is no default for which side changes: each one is ruled on its own, whatever `newcomer-rewrite-leftovers.md` chose for its items.
- The summaries tooling of `grammar-newcomer-rewrite.md` moved here, so it is built once, against the rendered summary: its L2, L3, L5, L6 and L7 are [A1 to A5](#units) and run after D2; its L4 (summary forms in their section) is part of D2's `block-forms`. Its L1 (summary coverage on every page) stays there. Carried over with the units, decided 2026-11-24 and 2026-11-25:
  - On a grammar page, `outline` prints each heading's summary by default, with a flag to leave them out.
  - No generated summary file is committed. The published agent files carry the summaries as one `llms-summaries.txt` plus one file per section, never a zip or a directory.
  - The English helper prompt includes the summaries of the sections it links. The Ageben → English prompt tries them only as a paid eval variant, off by default. If A5 shows a clear drop in misses, the numbers go back to the user.
  - A5's spend is approved, both checks at about 20 items each.
  - Nothing tells an agent to rely on summaries until the build checks them: the `AGENTS.md` and agent-file lines A1 and D2 report go in at the phase that enforces `block-forms`.

**Related:** [agent summaries](../../meta/grammar-docs.md#agent-summaries), [marking Ageben](../../meta/grammar-docs.md#marking-ageben), [what the build checks](../../meta/doc-style.md#what-the-build-checks), [classification table](../../meta/interpreter.md#classification-table), [word slots](../../meta/parser-pipeline.md#word-slots), [`data/word-slots.csv`](../../../data/word-slots.csv), [`data/closed-words.csv`](../../../data/closed-words.csv), [`src/lint/agent-summaries.ts`](../../../src/lint/agent-summaries.ts), [`scripts/outline.ts`](../../../scripts/outline.ts), [read-ageben.md](../../meta/procedures/read-ageben.md); for A1 to A5 also [`src/retie/tokens.ts`](../../../src/retie/tokens.ts), [retie.md](../../meta/procedures/retie.md), [`scripts/lib/llms-txt.ts`](../../../scripts/lib/llms-txt.ts), [`src/english-helper/llm-prompt.ts`](../../../src/english-helper/llm-prompt.ts), [`src/parse/llm-examples.ts`](../../../src/parse/llm-examples.ts), [`scripts/llm-eval.ts`](../../../scripts/llm-eval.ts), [english-helper.md](../../meta/procedures/english-helper.md).

**Order:** after `grammar-newcomer-rewrite.md` (in progress; it gives every stage page its summaries) and `newcomer-rewrite-leftovers.md` (it resolves the divergences already known, so this plan's checks start from a tree where those are settled).

**Design authority:** no form or reading changes in the plan itself. It changes where authority sits: a section's block, once written, is the authority for that section's forms and placement. Each divergence the checks find is a blocking open decision, and the form or reading it changes is named when it is logged.

## Design

Three layers. Layer 2 produces layer 1's inputs and does not replace it: a block field expands into the same witness records a writer would type as markers, and one checker runs both. Markers are written by hand in two places only: a block's `notes:`, and a summary that stays hand-written.

### Witness records

The checker takes records, and the summary markers are one way to produce them. Units that build in parallel code against these shapes:

```ts
type Witness =
  | { kind: "reject"; text: string; anchor: string; at: Loc }   // must fail with this anchor ("shape" = an error with no anchor)
  | { kind: "accept"; text: string; at: Loc }                   // must parse
  | { kind: "same" | "differ"; a: string; b: string; at: Loc }  // the two readings match, or do not
  | { kind: "prefer"; text: string; at: Loc };                  // must parse; a style rule
type Loc = { page: string; heading: string; line: number };
type WitnessFinding = { witness: Witness; got: string };         // what the parser or interpreter did instead
type SetClaim = { mode: "only" | "all" | "none"; set: string; listed: string[]; frame: string; anchor: string; at: Loc };
type SectionCheck = { name: string; run(ctx: CheckContext): CheckFinding[] };
type CheckContext = { pages: { path: string; text: string }[]; tables: ClassifyTables };
type CheckFinding = { page: string; line: number; message: string; rule: string };  // rule: the docs/meta anchor that states it
```

A set claim is not a record kind. It expands into one `accept` or `reject` record per member of its set.

What the code already gives:

- **Reject and accept.** `parseWithTables` (`src/parse/parse-core.ts`) returns a tree or throws at the first failure. A `ConstructionError` (`src/parse/enforce.ts`) carries `rejection` and `anchor`, from `REJECTIONS` in `src/parse/constructions.ts` (about 150 ids). A plain `SentenceParseError` or a `WordParseError` has no anchor: that is `shape`.
- **Same and differ.** `sameReadings` (`src/interpret/equal.ts`) gives `same`, `different` or `unsettled`. An `unsettled` verdict is a finding for both kinds.
- **Summaries.** `scripts/lint-agent-summaries.ts` is the only reader of summary bodies. It passes no construction sink, so nothing in a summary counts as a use anywhere.

As of 2026-12-02, `node scripts/parse.mjs 'zugedal gan.'` prints `z-cupcake | g-including`, so the record `{ kind: "reject", text: "zugedal gan.", anchor: "join-relations.md#join-relations" }` is a finding.

### Layer 1: markers in a hand-written summary

| Marker | Claim | Records |
|--------|-------|---------|
| `✗` before a span | this form is wrong | one `reject` |
| `only[SET: members]`, `all[SET]`, `none[SET]` before a frame holding `◻` | which members of a closed set fit a slot | per member: `accept` for the listed ones (`all`: every one), `reject` for the rest (`none`: every one) |
| `≢` or `≡` between two spans | the two mean different things, or the same | one `differ` or `same` |
| `⚠` before a span | it parses, and the page says to prefer another form | one `prefer` |
| `◇` ending a clause | the clause is about meaning or use, and no tool checks it | none; the report counts them |

```md
`gan` always needs its `/b/` word: ✗`zugedal gan.`
```

- **Wrong for this section's reason.** A `✗` span's error must carry the anchor of the heading the summary sits under. `✗`…` → page.md#id` names another owner. `→ shape` marks an error with no anchor.
- **Named sets.** A set is never listed inline. Its name resolves to one of: a `kind` of `closed-words.csv` (`closed:polar`), a `kind` of `lexicon-overlays.csv`, with a part-of-speech letter when needed (`overlay:sake/th`), a lexicon `kind` (`lexicon:tool`, a fixed probe list of a few roots, chosen once and kept in the code), or an inventory the parser's tables already hold (`series:join`, `ending:noun`). A claim over a set none of these provides is a finding, and it is logged ([open decision 1](#open-decisions)).
- **A marked span is not an example.** The summaries lint takes `✗` spans and frames out of the body before the ordinary span check runs, and a frame's `◻` is filled before anything parses it.
- **`◇` is for a clause that names no testable form.** *Only the word that carries the name is your own claim* is one. A clause that says a form is required, forbidden or the only one that fits takes a witness, never `◇`.
- **The absolutes lint.** On stage pages, a summary clause with *always, never, only, must, cannot* or *takes no* needs a marker in that clause, or it is reworded as a default. A clause ends at a period or a semicolon. On 2026-12-02, 240 of 387 summaries held such a word, 487 times in all (*only* 262, *never* 140).

### Rolling out a check

Every check in this plan lands in two steps, so the tree stays green:

1. **Report.** The check runs as `npm run section-rules -- --report NAME [PAGE…]` and prints its findings. It is not in the build.
2. **Enforce.** When its findings reach zero, it joins the build. From then on a finding fails the build.

Each check is a `SectionCheck` in its own file under `src/section-rules/checks/`. `src/section-rules/checks/index.ts` lists them, each with an `enforced` flag. That file is a registry and the orchestrator's: it adds a check's line after the merge and sets the flag when the findings reach zero.

The witness checker itself is the exception: it runs inside the build's `lint agent summaries` job from the phase that adds it, so every witness written into a page must hold.

### Divergences

A divergence is a witness the page calls for that does not hold: the page says a form is wrong and the parser accepts it, or the reverse. The worker that finds one does not write the witness. It logs the divergence, and the absolutes lint keeps reporting the clause until a ruling lands.

Each divergence is logged with its section, the page's sentence, a reproduction line (`node scripts/parse.mjs --check-lexicon '<text>'` → the gloss or error printed), the two options (the page allows the form; the parser rejects it), and a **Recommendation:** with its confidence. Every one is a [blocking](../../../.runner/node_modules/story-runner/docs/decisions.md#decision-classes) decision: tightening the parser restricts the language, and loosening the page goes against a grammar page. No sweep waits on a ruling. Rulings are applied by G units in the phase after the user gives them.

### Layer 2: the section block

The hand-written summary becomes a structured block under the heading. The fields below are the draft the pilot starts from; the pilot settles the list.

```md
### Join-relations {#join-relations}
<!-- Section:
forms: closed-words kind=join-relation
shape: g|h + join-vowel + -n
partner: /b/ word; required; adjacent
default: none
when-unsure: gan / han
reach: none
never-with: none
contrasts: gun~guan, guan~guen, gen~gaen, gon~gaon
near:
  - "with a tool": aol, not han
notes: none
-->
```

- **Every field is required.** A field may say `none`; it may not be absent.
- **`notes:`** holds a rule no field fits, written with layer 1 markers. The absolutes lint runs on it.
- **Only the English cues under `near:` are free text.**
- **A heading has a block or a summary, never both.** A section whose rules land mostly in `notes:` keeps its hand-written summary.

A tool renders the terse text that `npm run outline -- FILE --summaries` prints:

1. **Forms** come from the data rows the block names. A form in the section's prose that is not among them is a finding, and so is the reverse.
2. **Examples** come from the section: one per construction the section owns. With none, the block cannot render, and that is the finding.
3. **Witnesses are derived by mutation.** A required partner: the example with the partner dropped gives a `reject`. A closed ending set: every other ending gives a `reject`. *Never with X*: the example with X added gives a `reject`. Dropping the partner from `zugedal gan bluwedal.` gives `zugedal gan.`.
4. **Contrasts** give one `differ` each.

When a section converts, every backticked form of its hand-written summary must be in the rendered text or among the derived records. A rule no field derives stays in `notes:`.

### Layer 3: everything accepted is taught

Layers 1 and 2 check the claims someone wrote down. Two inverse checks find the rest:

- **Ownership.** The registries already name an owner: each construction and each rejection has an `anchor`. The build already checks that each construction has an example on its anchor's page (`constructionCoverageGaps`, `src/lint/construction-order.ts`). The new half: each rejection id has a `reject` record under its anchor's heading, written or derived. A teaching H3 that is the anchor of no construction, no rejection and no data row is prose only, and is listed.
- **Pairings.** Take each doc example. At each word, substitute each closed word and each marked variant that shares its part-of-speech letter, and parse the result. A substitution the parser accepts, whose pairing of the substituted feature with its host and neighbors appears in no doc example and is licensed by no block, is a reported cell. `habuhothazozon`, a gravity word with `th`, is one. Each cell is a divergence and gets a ruling.

### Checks that need no block

These read stage pages only.

- **Translation index:** one example sentence with two English translations, or a translation that uses neither the root's gloss nor an alias. `exampleBlocks` (`src/lint/free-english.ts`) already yields each example with its morph line and its English.
- **Fix it sentences:** the correction must parse, and it must differ from the wrong sentence in one run of adjacent words. The parser stops at the first failure, so it cannot count errors; a second changed place is how a second error shows.
- **Expected failures:** an example moved inline because a tool check failed carries the gap's id, so the build reports when the gap closes.
- **Page shape:** two leads or none, bold or code in a heading, a syllable breakdown whose letters differ from its form, a near-duplicate sentence on one page, a test title citing a `file:line` that no longer holds its example.
- **Term order:** the learning-order lint extended from forms to house terms, each with its first-taught anchor.

## Implementation plan

Run with subagents, one wave per phase ([running with subagents](../../../.runner/node_modules/story-runner/docs/conducting.md#running-with-subagents), step 9): each wave unit runs at once in its own worktree (`npm run unit-worktree -- add <ID>`), and a dependency between units is always a phase cut. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../../.runner/node_modules/story-runner/docs/conducting.md#consolidate) before the session ends.

Units write what later phases need into the run-state folder, `docs/proposals/run-state/checkable-section-rules/`, one file per unit, so no two units of a wave share a file. At consolidation the orchestrator moves each logged divergence into [Open decisions](#open-decisions).

### Phases

- **Phase 2, the layer 1 parts (wave: T1, T2, T3, T4).** Before the wave, the orchestrator writes `src/section-rules/types.ts` from [witness records](#witness-records), with the `Block` type from the field list the user settles under [open decision 2](#open-decisions), each field marked as holding Ageben forms or not (A2's retie reads the mark), and commits it (one file). T2's brief carries `sets-probe.md` (where each inventory lives, which are unexported) and the named-set sources decision 1 settles. Each unit then adds one new file and its test, imports the types, and calls none of the others. Cut: T5 joins the four parts.
- **Phase 3, wiring and three checks (wave: T5, C1, C2, C3).** T5 wires the parts into the summaries lint and the CLI. C1 to C3 each add one check file. They share no file: only T5 touches scripts and meta notes, and `checks/index.ts` is the orchestrator's. C1 to C3 read no layer 1 code. Cut: D1 and D5 edit files T5 leaves.
- **Phase 4, engine A (wave: D1, D3, D4, C5).** D1 parses blocks, D3 mutates sentences, D4 indexes sections, and C5 adds term order. Each is one new file, and D1 alone edits the summaries lint. Cut: D2 and D5 build on D1, D3 and D4.
- **Phase 5, engine B (wave: D2, D5, C4, A2).** D2 renders, and it alone edits `scripts/outline.ts` and [agent summaries](../../meta/grammar-docs.md#agent-summaries). D5 derives witnesses, and it alone edits `scripts/lint-agent-summaries.ts`. C4 adds the expected-failure marker in the Ageben lint and reports its meta-note sentence as exact text, since D2 holds that file. A2 teaches retie the block format D1 reads, and edits only `src/retie/`, its script and retie.md. Cut: A1, A3 and A4 read summaries through D2's `sectionSummary`.
- **Phase 6, summaries for agents (wave: A1, A3, A4).** A1 adds the summary dump, and it alone edits `scripts/outline.ts` and [agent summaries](../../meta/grammar-docs.md#agent-summaries). A3 publishes summaries in the agent files and reports its *Agent summaries* sentence as exact text. A4 adds summaries to the English helper prompt. They share no file: A1 holds the outline and the meta notes, A3 `scripts/lib/llms-txt.ts` and the summary lint, A4 the prompt code. Ends with the [recall gate](#gates), since A4 edits `src/english-helper/`. Cut: A5 measures A4.
- **Fix-ups and pilot rulings (waves of up to four F and G units; the first wave also holds A5).** One F unit per check from C1 to C3 and C5 that reported findings, and one G unit per pilot divergence the user ruled on at phase 1's stop. A5 edits only its eval script, its prompt option in `src/parse/llm-prompt.ts` and english-helper.md's ablation table; a G unit that lists `src/parse/llm-prompt.ts` moves to the next wave. Two G units that touch the parser list single files; a file two of them share moves one to the next wave, and so does a page an F unit and a G unit both name. When a check reports nothing, the orchestrator sets its `enforced` flag. Cut: the sweep reads pages as these units left them.
- **The sweep (waves of four X units).** At its start the orchestrator cuts the stage pages that have summaries, in reading order, into runs of pages: one X unit each. Size each run from the pilot's tool counts: 4 to 9 calls of setup per page, then 1 to 2 calls for a short H3 and 7 to 12 for a dense one (holder.md's three H3s took 7, 2 and 9; join-relations.md's one took 12). The pilot only drafted; an X unit also writes the page and runs two reports, so count about 5 calls per H3 and keep a unit near 35: about two pages, or 6 to 8 H3s. That makes about 50 units and 13 sweep phases, not 20 and 6. No two units hold the same page, and none reads another's output. Cut after each wave: the tree is green and the next wave reads other pages.
- **Sweep rulings (waves of up to four G units).** One G unit per divergence the user has ruled on. When `absolutes`, `block-forms` and `block-loss` report nothing, the orchestrator sets their `enforced` flags, and in the phase that enforces `block-forms` applies the `AGENTS.md` and agent-file lines A1 and D2 reported. Cut: layer 3 counts the witnesses as the rulings left them.
- **Layer 3 (wave: E1, E2).** E1 adds rejection ownership and E2 the pairings report, each in its own check file. After the wave the orchestrator logs each reported cell as a divergence. **The run stops here for the user's rulings on the pairings.**
- **Layer 3 fix-ups (waves of up to four Y and G units).** Y units write the `reject` records E1 found missing. G units apply the pairing rulings.
- **Last phase (wave: the last Y or G units; tail: S).** The orchestrator applies the `AGENTS.md` lines the other units reported, then S reviews the grammar prose the F and G units changed.

### Units

**T1 Witness checker.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/witness.ts`: `checkWitness(w, tables): WitnessFinding | null` for each record kind of [witness records](#witness-records). Reject: `parseWithTables` must throw, and the error's `anchor` must equal the record's (`shape`: an error with no `anchor`). Accept and prefer: it must not throw. Same and differ: `sameReadings`; `unsettled` is a finding. The finding's `got` is the gloss line or the error's first line. Tests beside the source, on forms taken from current pages and checked first with `node scripts/parse.mjs --check-lexicon`.
**May edit:** `src/section-rules/witness.ts`, `src/section-rules/witness.test.ts`.

**T2 Named sets and frames.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/sets.ts`: `resolveSet(name, tables): string[] | null` for the four sources of [named sets](#layer-1-markers-in-a-hand-written-summary), reading `loadClosedWords` (`src/closed-words.ts`), the overlay rows and lexicon rows the classify tables hold, and the parser's own inventories. `expandClaim(claim: SetClaim, tables): Witness[]` fills `◻` with each member. Report which parser inventories exist to expose and the names given to them.
**May edit:** `src/section-rules/sets.ts`, `src/section-rules/sets.test.ts`.

**T3 Marker reader.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/markers.ts`: `readMarkers(body, at): { witnesses: Witness[]; claims: SetClaim[]; plain: string }` for the marker table. `plain` is the body with each `✗` span and each frame blanked to spaces, so offsets hold and the ordinary span check never sees them. A malformed marker is a finding. It parses no Ageben.
**May edit:** `src/section-rules/markers.ts`, `src/section-rules/markers.test.ts`.

**T4 Absolutes lint.**
Agent `proposal-worker`, `model: sonnet`, effort `medium`.
`src/section-rules/checks/absolutes.ts`, a `SectionCheck`: for each stage-page summary (`headingSummaries`, `summaryPageKind` in `src/lint/agent-summaries.ts`), split the body into clauses at periods and semicolons outside code spans, and report each clause that holds an absolute word and none of the marker characters. It recognizes markers by character only and does not import T3.
**May edit:** `src/section-rules/checks/absolutes.ts` and its test.

**T5 Wiring.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
In `scripts/lint-agent-summaries.ts`, run `readMarkers` on each summary body, check the witnesses and the expanded claims with `checkWitness`, and pass `plain` to the span checks that run today. Add `scripts/section-rules.ts` and the npm script `section-rules`: `--report NAME [PAGE…]` runs one check of `checks/index.ts`, prints a count and the first 20 findings, and writes the rest under `tmp/logs/` through `tmpPath()`. With no `--report` it runs the enforced checks; add that as the build job `section rules` in `scripts/build.mjs` and in `LINT_JOBS` of `scripts/lib/changed-scope.ts`. Register the new script in `scripts/page-readers.ts`. Write the marker rules into [agent summaries](../../meta/grammar-docs.md#agent-summaries) and one line into [what the build checks](../../meta/doc-style.md#what-the-build-checks). Report the `--report absolutes` count by band.
**May edit:** `scripts/lint-agent-summaries.ts`, `scripts/section-rules.ts`, `package.json`, `scripts/build.mjs`, `scripts/lib/changed-scope.ts`, `scripts/page-readers.ts`, `src/lint/agent-summaries.ts` and its test, `docs/meta/grammar-docs.md`, `docs/meta/doc-style.md`.

**C1 Translation index.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/checks/translations.ts`: from `exampleBlocks`, report an Ageben sentence that has two different English lines across stage pages, and an English line in which a content root's gloss and every alias are all missing (the aliases are in the lexicon rows). Report the counts and the ten most frequent root mismatches. Do not edit pages.
**May edit:** `src/section-rules/checks/translations.ts` and its test.

**C2 Fix it check.**
Agent `proposal-worker`, `model: sonnet`, effort `medium`.
`src/section-rules/checks/fix-it.ts`: for each Fix it item (`practiceItems`, `fixPromptRanges` in `src/lint/practice-items.ts`), the correction parses, and it differs from the wrong sentence in one run of adjacent words. Report the count. Do not edit pages.
**May edit:** `src/section-rules/checks/fix-it.ts` and its test.

**C3 Page shape.**
Agent `proposal-worker`, `model: sonnet`, effort `medium`.
`src/section-rules/checks/page-shape.ts`, one finding kind per rule: a page lead and a lead under the page's only teaching H3, or no page lead; bold or a code span in a heading; an italic syllable breakdown whose letters differ from the code span beside it; two sentences on one page that share 90% of their words; a test title of the form `page.md:N` whose line N on that page holds no example. Report the count per kind. Do not edit pages.
**May edit:** `src/section-rules/checks/page-shape.ts` and its test.

**G1 … Gn Rulings** (one unit per divergence the user has ruled on).
Agent `proposal-worker`, `model: opus`, effort `high`.
The ruling as given. *The parser rejects it:* the parser change, the grammar edit and the witness land together, with `unassigned-reserved.md` and `design-decisions.md` when the ruling calls for them, following read-ageben.md. *The page allows it:* reword the prose and the summary, and add an example when the form is one a learner would use. Run `npm run round-trip -- --check` before the report. Registry edits are reported as exact text.
**May edit:** set per ruling when the phase is planned: single files under `src/parse/` and `docs/grammar/`, checked with `npm run -s deps -- --importers FILE` and `grep -rl`.

**F1 … F4 Check fix-ups** (one unit per check with findings; split at six pages).
Agent `proposal-worker`, `model: opus`, effort `high`.
Fix each finding of one check on the pages: F1 the translation index, F2 Fix it, F3 page shape, F4 term order. A fix that is wording, an example or a translation is the worker's. One that needs a ruling (two pages that state different rules, a heading retitle, a move across pages) is logged in `findings-<ID>.md` and left. A retitle goes through `retarget-id` after reading the page's read-by block.
**May edit:** the pages its findings name, `docs/proposals/run-state/checkable-section-rules/findings-<ID>.md`.

**C4 Expected-failure marker.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
A new span marker `<!-- lint: gap ID -->`, beside `error` and `fragment` in `lintAgebenSpans` (`src/lint/ageben-docs.ts`): the span is exempt from the check that the gap id names, and the build fails when that check passes on it, with a message to remove the marker. Take the gap ids from the tool that reports each one (the realizer's `gap:` and `edge:` keys, the morph gloss check). Report the sentence for [marking Ageben](../../meta/grammar-docs.md#marking-ageben) as exact text. Add no marker to any page.
**May edit:** `src/lint/ageben-docs.ts` and its test, `scripts/lint-ageben-docs.ts`.

**D1 Block reader.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/block.ts`: read a `<!-- Section: … -->` comment under a heading into the `Block` type, with a hand-written reader for its `key: value` lines and its one list (no YAML library). Every field of the settled list is required; an absent field is a finding, and `none` is a value. Keep each value's offset in the page, so A2's retie can rewrite it in place. In `src/lint/agent-summaries.ts`, a heading has a block or a summary, never both, and a block counts toward coverage.
**May edit:** `src/section-rules/block.ts` and its test, `src/lint/agent-summaries.ts` and its test.

**D3 Mutations.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/mutate.ts`: from a sentence and its parse, `dropWord(i)`, `swapEnding(i, ending)`, `insertWord(i, word)` and `substituteWord(i, word)`, each returning the new text. `wordsOf(parse, feature)` finds the word that carries a feature (a partner, a hosted word) so a caller never counts positions by hand.
**May edit:** `src/section-rules/mutate.ts` and its test.

**D4 Section index.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/sections.ts`: for each teaching heading, its examples with their constructions (`walkAgebenSpans`, `sectionAt` in `src/lint/learning-order.ts`), and the registry rows anchored to it: `CONSTRUCTIONS`, `REJECTIONS`, closed words, overlays. Register the file per [read-by blocks](../../meta/grammar-docs.md#read-by-blocks).
**May edit:** `src/section-rules/sections.ts` and its test, `scripts/page-readers.ts`.

**C5 Term order.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/checks/term-order.ts`: a house term used in stage-page prose before the page that first teaches it. Take the terms from the tables of `docs/grammar/terminology.md`: each row's learner name, and the heading its Teach link names, with the link's target as the place that first teaches it. The order comes from `learningOrder` (`src/lint/learning-order.ts`). A use inside a link the forward-links lint (`npm run lint:forward-links`) allows is not a finding. Report the count, and whether the check catches *channel* on digitless-exponents.md and *Firm and soft* on questions.md, the two cases that prompted it; if those terms are in no table, say where the term list would have to come from. Do not edit pages.
**May edit:** `src/section-rules/checks/term-order.ts` and its test.

**D2 Renderer.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/render.ts`: a block and its section-index entry give the terse summary text, per [the section block](#layer-2-the-section-block) steps 1 and 2. Export `sectionSummary(page, id)`: the rendered text for a heading with a block, the hand-written summary for a heading with one, and `null` otherwise. Every tool that hands out summaries (A1, A3, A4, A5) reads them through it. `outline --summaries` (`scripts/outline.ts`) prints it. Add the check `block-forms`:
- For a heading with a block: a form in the section's prose and not in the block's forms, or the reverse; a construction with no example in the section.
- For a heading with a hand-written summary: a backticked span of the summary that does not appear in its section's body. The body runs from the heading to the next heading of the same or higher level, so a subheading's body counts, and the span may appear in a code span, a table cell or an example line. Report these misses grouped by kind, with a few examples of each. Before the sweep, the orchestrator settles which kinds the rule allows (tooling, so an agent decision). A miss that remains is a summary to reword to match its section, never a section to change; the sweep's X units fix them.

Rewrite [agent summaries](../../meta/grammar-docs.md#agent-summaries) to cover blocks, and state there that the block is the authority for the section's forms and placement; its *Keep it in step* bullet names `block-forms`. Add the check to the line T5 wrote in [what the build checks](../../meta/doc-style.md#what-the-build-checks). Report the `AGENTS.md` lines that the authority sentence changes, as exact old and new text.
**May edit:** `src/section-rules/render.ts`, `src/section-rules/checks/block-forms.ts`, their tests, `scripts/outline.ts`, `docs/meta/grammar-docs.md`, `docs/meta/doc-style.md` (that line).

**D5 Derived witnesses.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/derive.ts`: block fields give `Witness` records through `mutate.ts` and `sets.ts`, per step 3 and 4 of [the section block](#layer-2-the-section-block), plus the markers in `notes:` through `readMarkers`. `scripts/lint-agent-summaries.ts` checks them as it checks a summary's. Add the check `block-loss`: for a heading with a block, every backticked form of the summary it replaced (read from `git show <rev>:<page>`, `<rev>` passed on the command line) is among the derived records or the rendered text.
**May edit:** `src/section-rules/derive.ts`, `src/section-rules/checks/block-loss.ts`, their tests, `scripts/lint-agent-summaries.ts`.

**A2 Retie summaries and blocks.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
The Markdown tokenizer in `src/retie/tokens.ts` copies every HTML comment unchanged, so `retie-docs` never respells a form inside an agent summary or a block. The summary lint and the witness checker parse those forms, so after a retie the build fails on each one and it is fixed by hand. Make retie treat these as prose, retied with the same checks and review items as the page's prose:
- the body of an `<!-- Agent summary: … -->` comment: its code spans and names
- in a `<!-- Section: … -->` block, each field value the `Block` type marks as Ageben, at the offset D1's reader returns, and the code spans of `notes:`. Set names, shape templates and the English cues under `near:` stay as they are.

Every other comment stays untouched. Tests: a summary's form is respelled; a block's `contrasts:` form is respelled and its set name is not; the same form in a plain comment is not. [retie.md](../../meta/procedures/retie.md) says that summaries and blocks are retied.
**May edit:** `src/retie/` (the files the change needs and their tests), `scripts/retie-docs.ts`, `docs/meta/procedures/retie.md`.

**A1 Summary dump.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
- On a grammar page, `outline` prints each heading's summary (`sectionSummary`) by default, with a flag to leave them out.
- Add a way to dump the summaries of several pages in one call: a directory, a band, or a list of pages, in reading order (`docs/grammar/.vitepress/lib/reading-order.ts`), each heading with its `page.md#id`. An agent can then read the rules of a whole subsystem without its prose. Also add `--through PAGE`: every stage page's summaries in reading order, up to and including PAGE. A checkpoint writer or a brief then gets what has been taught by that point without reading later pages. The dump is how summaries are handed out; no generated summary file is committed, because it would be a second copy to go stale.
- Tests for all three. The [agent summaries](../../meta/grammar-docs.md#agent-summaries) section says how to get them, and what a summary is not for:
  - editing a section: read the prose being changed and the section's block, and keep both in step in the same edit
  - design authority: a block is the authority for its section's forms and placement, and the prose for the rest; a hand-written summary that disagrees with its prose loses to the prose
  - a question the summary does not settle: open the prose
- In [read-ageben.md](../../meta/procedures/read-ageben.md), *Finding a form from an English cue* adds searching the summary dump.
- Report these lines as exact old and new text:
  - In [interpreter.md](../../meta/interpreter.md#classification-table) (reserved), the step that classifies a construction from its owning grammar section reads that section's summary first.
  - The `AGENTS.md` line, for *Large output* in Tooling notes: *On a grammar page, `outline` prints each teaching heading's agent summary (spell the command as A1 built it); read those before the prose, and open the prose only when a summary does not settle the question. To edit a section, read its prose and its block.* Leave the authority wording to D2's lines; the orchestrator merges the two.
  - The same step in the *list headings first* rule of each agent file that restates it (`proposal-worker`, `style-editor`, `checkpoint-writer`, `phase-executor`).
  - For `checkpoint-writer`: read `--through` its last page to learn what has been taught.
  - For `style-editor`: a section's summary is the meaning a wording edit keeps, so after the edit the summary is still true of the prose.

**May edit:** `scripts/outline.ts` and its test, any new script and its test, `scripts/page-readers.ts` (`WHOLE_SITE`, when a new script names a grammar path), `package.json` (a script entry), `docs/meta/grammar-docs.md` (the *Agent summaries* section), `docs/meta/doc-style.md` (the command table in *What the build checks*), `docs/meta/procedures/read-ageben.md` (that section).

**A3 Summaries in the published agent files.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`cleanPageMarkdown` in `scripts/lib/llms-txt.ts` removes every HTML comment, so `llms-full.txt`, the section files and the per-page `.md` copies carry no summaries or blocks.
- Keep each heading's `sectionSummary` in the per-page copy as a `> Rules: …` line under the heading, with links made absolute as in the prose. The full file and the section files reuse those copies.
- Add `llms-summaries.txt`: every page that has summaries, in reading order, with each heading, its summary and its section URL. Also add `llms/<section>-summaries.txt` for each section that has summaries. Do not add a zip or a directory: agents that read the web through a fetch tool cannot open an archive, and a static site has no directory listing.
- `llms.txt` lists the summaries file before the per-page lists, as each section's rules, with a note to open the page for examples and explanation.
- Summaries are now published, so the summary lint rejects a link to an editor-only page (`docs/meta/`, `docs/proposals/`) inside a summary or a block's `notes:`.
- Update `llmsDevPath` for the new paths, the tests in `scripts/lib/llms-txt.test.ts`, and, if it lists files by name, `scripts/publish-docs-extras.mjs`.
- Report the *Agent summaries* sentence saying the published agent files carry them as exact text; A1 holds that section.

**May edit:** `scripts/lib/llms-txt.ts` and its test, `scripts/publish-docs-extras.mjs`, `src/lint/agent-summaries.ts` and its test.

**A4 Summaries in the English helper prompt.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The [oracle ablations](../../meta/procedures/english-helper-eval.md#oracle-ablations) found two kinds of failure. Drafts miss closed forms that the prompt never spells, and they put a construction's words in the wrong order. Summaries state each section's forms, defaults and placement.
- Add an `anchor → summary` map, from `sectionSummary`, to the prompt context. It is a field on `PromptContext` in `src/parse/llm-prompt.ts`, filled in `loadPromptContext` (`src/parse/llm-examples.ts`, whose cache already rebuilds on `docs/grammar` changes). `docs/grammar/.vitepress/lib/llm-context.data.ts` carries it to the Inspect page's Copy Helper Prompt. The agent bundle (`scripts/lib/agent-bundle.ts`) builds no helper prompt, so it needs no change.
- `buildHelperPrompt` adds the summaries of the sections the analysis links (`promptLinks`), in link order, with a cap on their total size. Set the cap from the recall report, not by guessing.
- Measure for free: run `npm run english-helper-recall` before and after. *Reference word in the prompt* should rise, and `-- --check` passes. Write the baseline with `-- --write-baseline` when the numbers improve. Pin the new section with a test in `src/english-helper/llm-prompt.test.ts`. [english-helper.md](../../meta/procedures/english-helper.md) says the prompt holds the summaries.

**May edit:** `src/english-helper/llm-prompt.ts` and its test, `src/parse/llm-prompt.ts` (the type), `src/parse/llm-examples.ts`, `docs/grammar/.vitepress/lib/llm-context.data.ts`, `docs/grammar/.vitepress/components/EnglishHelper.vue` (only if it passes context fields one by one), the recall baseline, `docs/meta/procedures/english-helper.md`.

**A5 Paid checks.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
The spend is approved for both checks at about 20 items each (Status). Start small, reuse stored results, and report the cost of each run. A worktree gets only `tmp/cache/` and the top-level `tmp/state/*.json`, so before launching A5 the orchestrator copies the stored eval results (`tmp/state/llm-eval/` and the English helper eval results) into A5's worktree, and copies the new results back after the merge.
- **English helper:** run `npm run english-helper-eval -- --only …` on the 20 items of the 2026-11-13 ablation, then `--compare` with the stored plain and oracle results. Add the column to that table in english-helper.md, with what it shows.
- **Ageben → English:** add `--variant summaries` to `scripts/llm-eval.ts`. Each construction in the input that has no reader note also gets its teaching section's `sectionSummary` (`constructionAnchors`). The variant keeps its own results. Run it on about 20 items that missed in a stored run in `tmp/state/llm-eval/` (`--only`), or, if no stored run exists, run the plain prompt and the variant on the same 20 items. The variant stays off by default. Report the miss rates and how much the summaries would add to `tools/ageben.mjs`. The orchestrator puts both results on the Status line. If the variant clearly cuts misses, the orchestrator takes the numbers to the user before switching anything on.

**May edit:** `scripts/llm-eval.ts`, `src/parse/llm-prompt.ts` (the variant's option only), `docs/meta/procedures/english-helper.md` (the ablation table and its notes).

**X1 … Xn The sweep** (one unit per run of pages).
Agent `proposal-worker`, `model: opus`, effort `high`.
For each teaching H3 of the unit's pages, replace the summary with a block. Read the H3's prose only when the summary leaves a rule unclear. Each rule goes to the field that fits it. A rule no field fits goes in `notes:`, and there an absolute takes a marker: a witness, a set claim, or `◇` when it names no testable form. Where the prose states no absolute, word the rule as a default. When more than half of the summary's clauses would land in `notes:`, keep the summary, add the markers to it, and list the heading. Probe every candidate witness, written or derived, in one `node scripts/parse.mjs --check-lexicon` call before writing any. A witness that does not hold is a divergence: leave that rule in `notes:` as the plain clause it was, and log it in `divergences-<ID>.md` in the run-state folder, in the form of [divergences](#divergences). Run `npm run section-rules -- --report block-loss --rev <rev> <pages>` and `--report block-forms <pages>` until both are empty for the unit's pages; `--report absolutes <pages>` may still list the logged divergences and nothing else. Edit summary and block comments only, never prose. Report the count of blocks and of summaries kept, the count per marker, the `◇` clauses with a word of reason each, the set names that did not resolve, and each kind of rule that recurs and that no field covers.
**May edit:** the summary and block comments of the unit's pages, `docs/proposals/run-state/checkable-section-rules/divergences-<ID>.md`.

**E1 Rejection ownership.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/checks/ownership.ts`: each id of `REJECTIONS` has a `reject` record with its anchor, written or derived, under that anchor's heading; and the list of teaching H3s that anchor no construction, no rejection and no data row. Report both counts, and the missing ids grouped by page into `ownership.md` in the run-state folder.
**May edit:** `src/section-rules/checks/ownership.ts` and its test, `docs/proposals/run-state/checkable-section-rules/ownership.md`.

**E2 Pairings report.**
Agent `proposal-worker`, `model: opus`, effort `high`.
`src/section-rules/checks/pairings.ts`, per [layer 3](#layer-3-everything-accepted-is-taught) and the method M1 wrote in `pairings-probe.md`: substitute over the doc examples with `substituteWord`, parse each result, and key each accepted one by its pairing (the substituted word's feature, its host's, and each neighbor's). Drop a pairing some doc example already shows or a block field licenses. It stays a report: it is slow, so it runs under `--report pairings` only and writes its cells to `tmp/logs/`. Report the cell count, the count by feature, and the run time, and write the 50 most frequent cells to `pairings.md` in the run-state folder.
**May edit:** `src/section-rules/checks/pairings.ts` and its test, `docs/proposals/run-state/checkable-section-rules/pairings.md`.

**Y1 … Yn Missing rejection witnesses** (one unit per run of up to six pages in `ownership.md`).
Agent `proposal-worker`, `model: opus`, effort `high`.
For each rejection id missing a record, write a form that triggers it, from the rejection's summary in `REJECTIONS` and the section's examples; check all of them in one `--check-lexicon` call, and add each to the block's field or its `notes:`. An id no form can trigger is logged in `findings-<ID>.md`.
**May edit:** the summary and block comments of the unit's pages, `docs/proposals/run-state/checkable-section-rules/findings-<ID>.md`.

**S Style gate** (tail of the last phase).
Agent `style-editor` (fresh, made none of the changes), `model: fable`, effort `high`.
Style review of the `npm run changed-sections -- <rev>` list, `<rev>` being the commit before T1's. Summaries and blocks are not prose and are not reviewed. When the F and G units changed only a few sentences and added no section, the writers' self-check against the [checklist](../../meta/doc-style.md#checklist) stands and no S unit runs.
**May edit:** the listed sections.

After the last phase's gate, the orchestrator deletes this proposal and its run-state folder per [consolidate](../../../.runner/node_modules/story-runner/docs/conducting.md#consolidate).

### Rule digest (pasted into every brief)

```
- Work only on your unit's items and files. Never trust a form from memory: forms come from grammar pages
  and the parser, root spellings from npm run convert-word.
- Wave unit: every Bash command starts `cd <wt> && `; every Read, Edit and Write path starts `<wt>/`.
  Files on your Reserved list are another unit's or the orchestrator's; never edit them. Always reserved:
  src/section-rules/types.ts, src/section-rules/checks/index.ts, the lexicon CSVs, word-slots.csv,
  interpreter.md, design-decisions.md, unassigned-reserved.md, scripts/lib/test-doc-reads.json.
- Check forms in one batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' … ; use --llm-prompt
  only to work out what a sentence means. Readings: npm run -s reading -- '<text>'.
- A witness that does not hold is a divergence. Never write it into a page, never change the parser or
  the prose to make it hold (only a G unit does, from a ruling), and never mark it ◇. Log it: section
  anchor, the page's sentence, the command and what it printed, the two options, Recommendation with
  confidence.
- ◇ is only for a clause that names no form the parser could test.
- A page-editing unit outside G and F edits summary and block comments only, never prose.
- Code: TypeScript, Node >= 24, tests beside the source (*.test.ts), run with npm test -- FILE. Import
  the shapes from src/section-rules/types.ts; keep any new type in your own file. No new dependency.
  Files: about 800 lines soft, 1500 ceiling. A new file that names a grammar path registers in
  scripts/page-readers.ts or imports a contract from src/page-contracts.ts.
- A check prints a count and at most 20 findings, and writes the rest under tmp/logs/ via tmpPath().
- A unit that touches src/parse/ or adds doc examples runs npm run round-trip -- --check before its report.
- Never link to a file under docs/proposals/; name it in backticks.
- Read slices: npm run -s outline -- FILE first (--summaries for a page's rules), then the line ranges
  you need. Edits that repeat go in a script file under tmp/scratch/, never inline.
- Verify with npm run verify -- --changed --allow-generate; never run a full verify, build or npm test.
  Read only new error lines from tmp/logs/verify-last.log.
- Never edit AGENTS.md or .claude/; report the change as exact old and new text. Do not commit.
- Stop and report instead of working around: a premise no longer holds, later units would need a
  different design, or skipping would leave a broken state.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls.
  If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a
  clean point, leave the tree green, and report: done, left (as steps), files touched.
- Report (about 150 words): done; files touched (count); edited beyond the brief; counts the item asks
  for; divergences and findings logged (count, file); registry edits (exact text); verify line;
  round-trip --check line if run; skips with reasons; AGENTS.md lines to change; left; inefficient.
```

Each brief also states the cap as about 40 tool calls ([step 1](../../../.runner/node_modules/story-runner/docs/conducting.md#running-with-subagents)). A sweep brief also carries the marker table and its bullets from [layer 1](#layer-1-markers-in-a-hand-written-summary), and the settled field list with what each field derives.

### Gates

- At the start of each phase, `npm run verify -- --baseline` (in the background), before `unit-worktree add`.
- Each unit: its scoped check, `npm run verify -- --changed --allow-generate`, plus `npm test -- FILE` for code it changed, in its worktree. The orchestrator commits the unit on that result.
- After the merge, in the order of [commits](../../../.runner/node_modules/story-runner/docs/conducting.md#commits): `cheat-sheet-blocks --write` and `realizer-tables --write` when a G unit ran, the registry edits (a check's line in `checks/index.ts`, its `enforced` flag, `npm run test-doc-reads -- --write FILE…` for each new test file, a G unit's reported rows), `round-trip -- --lower` when a G unit ran, the tail, the rebase onto `main`, then one full `npm run verify -- --allow-generate` against the phase's baseline.
- A check's `enforced` flag is set only in a phase whose `--report NAME` prints zero, and the full verify of that phase runs after it is set.
- Final gate, in the last phase: that full `npm run verify` passes against an empty baseline, with every check of `checks/index.ts` enforced except `pairings`. It runs the build and the tests, so neither runs again after it.
- Recall gate (`npm run english-helper-recall -- --check`, its result on the Status line): in phase 6, where A4 edits `src/english-helper/`, and in a phase where a G or F unit edits `say-*.md` or `english.md`.

### Commits

One commit per unit after its scoped check, made in its worktree. A unit that changes nothing makes none. After each merge, the generated output and the registry edits are committed alone, then the consolidated proposal with the run-state files. Expected: phase 2 about 7 (`types.ts`, T1 to T4, test-doc-reads, consolidation); phase 3 about 6; phase 4 about 7; phase 5 about 6; phase 6 about 5 (A1, A3, A4, the recall baseline if A4 writes one, the consolidation), and A5 one more in the first fix-up wave; each sweep phase about 5 (four units and the consolidation), so about 65 for the sweep; layer 3 about 4; each rulings or fix-up wave one per unit plus up to three generated or registry commits; the last phase about 3 (the `AGENTS.md` lines, S if run, the deletion). Messages start `checkable-section-rules <ID>:` (`checkable-section-rules phase N:` for a consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Open decisions

All four are the user's. Phase 2 cannot start until 2 is settled.

1. **Sets no data names** (blocking where it changes `data/`). A summary claim over a set (`only[SET: …]`) needs the set's members. M1 (`sets-probe.md`) found these sources: `closed:` 5 kinds, `overlay:` 27 kinds (50 with a part-of-speech letter), `lexicon:` 13 kinds, `data/word-slots.csv` 22 (a fifth source the design does not list), and 34 parser inventories, 8 of them unexported constants. The pilot pages asked for sets with no source:
   - **Join-relations** are in no data row. The draft's `closed-words kind=join-relation` matches nothing; the parser's `JOIN_RELATION` table holds them.
   - **Discourse hooks** are in no data row. `HOOK_JOB` (`src/parse/morph-gloss-tables.ts`) holds glosses but no English or cue, and it also holds `an`. So `forms:` cannot render the page's English from data.
   - **Two-vowel hooks** as a set, **speaker attitudes** (`theguyom` sits in `lexicon-compounds.csv` with no `kind`) and **speech moves**: no source.
   - **Endings per part of speech:** no table, so `ending:noun` has no source.

   Options: (a) parser inventories, in code, exporting the 8 constants; (b) rows or a `kind` value in an existing CSV; (c) a new data file. Also: (d) add `word-slots.csv` as a named-set source (it only reads; no format changes).
   **Recommendation:** (medium) (a) plus (d) for what the parser and word slots already hold; (b) for join-relations and discourse hooks, as `closed-words.csv` rows, since `forms:` needs their English and a cheat sheet would read the same rows; (c) nowhere so far. Settle it as that rule, not set by set: the sweep will name more.

2. **The block's field list.** The pilot drafted 6 blocks on 3 pages. Every draft field was used somewhere; on join-relations.md `default:`, `when-unsure:`, `reach:` and `never-with:` were all `none`. Clauses that landed in `notes:`: 2 of 29 (7%), 5 of 24 (21%), 10 of 45 (22%; 40% without `covers:`). What the pilot added:
   - **`slot:`**: where the form sits, as templates. Derives an `accept` per template and a `reject` per move out of the slot. Needed on all three discourse-hooks.md sections. join-relations.md asked for the same thing twice, as `placement:` (where the `han` pair sits; probes show it free) and `attaches:` (`g` describes the noun before it, `h` the clause).
   - **`covers:` with a `not:` list**: which frames a stance word takes over. Derives an `accept` per family and a reading check that the holder orders over that frame. On holder.md it is what flags the missing examples of leftovers I28 (grounds after `blarl`, a holder with WANT).
   - **Field modifiers:** `partner: … one` (a second `bl-` word derives a `reject`); `partner-takes:` (what may fill the partner slot: noun `-x`, a phrase join, a standalone join); an optional frame on a `near:` entry, so a near miss derives a `differ`; an owner override `→ page#id` on a field-derived `reject`, since the adjacency and one-partner rejects carry `clause.md#extra-nouns` and the two-vowel front rejects carry `hooks.md#discourse-hooks`.
   - **`contrasts:` is vacuous between spellings of one closed set:** the reading keeps only the literal (`edge:hook "al"` vs `"am"`), so every such `differ` holds whatever the meanings.

   Options: (a) the draft fields, plus `slot:` (absorbing `placement:` and `attaches:`), `covers:`, and the four modifiers; `contrasts:` renders always but derives a `differ` only where the reading carries the form's job. (b) The draft fields as they are; the rest goes to `notes:` with markers. (c) (a) without `covers:` until the sweep shows it recur.
   **Recommendation:** (medium) (a). `slot:` came up on two of three pages, `notes:` stays near a fifth, and `covers:` is the field that caught real missing examples; a field a section does not need costs one `none` line.

3. **Licensed pairings, and whether the pairings check runs.** M1 (`pairings-probe.md`), a full run in 53 s: **2059 cells**, beside 1520 the doc examples already show. 1908 come from overlay substitutions, 92 from closed words, 59 from other words. The keying alone swings the count from 894 to 6026. The parser accepted 85.7% of same-letter swaps (208,664 of 243,493), so the cells mostly show what the parser does not check by letter, not gaps in teaching. Top features: list verbs 100, then each `g` relation series at about 70.
   Options: (a) licensed = a doc example shows it; (b) a block field lists what the form combines with; (c) a data file of licensed pairings; (d) drop the pairings half of layer 3 and keep E1 (rejection ownership); (e) keep pairings over closed-word substitutions only (92 cells, the coarse keying), licensed by (a), and drop overlay substitutions.
   **Recommendation:** (medium) (e): 92 cells can each get a ruling, while 2000 to 6000 cannot. It loses overlay cells such as the plan's own `habuhothazozon`; those come back only if the parser starts checking overlay pairings itself.

4. **Each divergence** (blocking; no default). Phase 1 found 8 new divergences on 6 teaching H3s, plus 3 the leftovers plan already holds. At about 1.3 per H3, the sweep's 343 summaries would log about 450. Ruling them one by one is a large load, so consider ruling by pattern (e.g. *a required partner the parser leaves optional*) where the cases share one. Each item gives the page's claim, the reproduction, and the recommendation; the full write-ups are in the `pilot-*.md` run-state files.

   *join-relations.md `#join-relations`*
   - **JR1** (known: leftovers FX3, where the user ruled *allow*). *`gan` always needs its `/b/` word*; `zugedal gan.` → `z-cupcake | g-including`. **Recommendation:** (high) allow, as ruled there.
   - **JR2.** *Followed right away by one `/b/` word … keep the pair together*; every member parses with no partner (`zazozon han vowurol.` → `z-Azozon | h-including | v-walk`, `zugedal guan.`) and with a word between (`zugedal gan gelazem bluwedal.`). **Recommendation:** (medium) allow, as JR1, and word the page for the whole series, not `gan` alone.
   - **JR3.** *`-n` does not mark a name*; `npm run -s reading -- 'zugedal gun blumudel.'` → `pred gun (named)`, for every predicate join-relation. **Recommendation:** (high) the interpreter stops marking it named; no form changes.

   *discourse-hooks.md*
   - **DH1** `#stacked-discourse`. *No other two-vowel hook opens a sentence*; `aon zalazun vezuvel.` → `aon | z-Alazun | v-sleep`, and the same for `aen` (bare glosses; the other two-vowel spellings are rejected). **Recommendation:** (high) the parser rejects them, with this anchor.
   - **DH2** `#discourse-placements`. *The call comes first, then the discourse hook*; `al yazozon zalazun vowurol.` parses, with the same reading as vocative-first. **Recommendation:** (medium) the page allows both orders, vocative-first as the default.
   - **DH3** `#discourse-placements`. *On a later clause the hook goes right after the join*; `zazozon vowurol al xam zalazun vezuvel.` → an in-clause *including* with nothing on its right. **Recommendation:** (medium) the parser rejects it; rule with DH5.
   - **DH4** `#discourse-placements`. *`al yal zalazun vowurol` is `al zalazun vowurol` with its `yal` written out*; their readings differ by one `frame force` line. **Recommendation:** (medium) the `same` check treats an absent force as the implied `yal`. It recurs wherever a page states an implied `yal`, and it sets how T1 compares readings, so rule it before phase 2.
   - **DH5** (known: leftovers P19, open). *After a written turn marker, a hook inside the body is an in-clause hook*; `yal al zalazun vowurol.` → an in-clause *including* with nothing on its left. Rule with DH3.
   - **DH6** (known: leftovers P19, *allow the second hook*). *A sentence opening takes only one discourse hook*; `al el zalazun vowurol.` reads two discourse hooks, but `er al …` and `aol al …` read the second as the DH5 shape. That ruling should cover both readings.

   *holder.md `#what-the-holder-covers`*
   - **HO1.** *Only the seven channels and MAY take a holder*; `zalazun theyumazozon vudurul.` → `th-NOTIONAL-Azozon`, and `notional.md` teaches the form. **Recommendation:** (high) the page adds NOTIONAL.
   - **HO2.** *One holder per clause*; `zalazun theyomazozon thebamalazun vudurul.` parses, and the interpreter nests the holders (`order xFamily:holder > xFamily:holder`). **Recommendation:** (low) the parser rejects it, keeping the dependent route for stacked views. The holder rows of `design-decisions.md` would settle it, since the interpreter's explicit order rule suggests nesting was meant.

## Findings

Not divergences; for the units named.

- **Rejects owned by another heading** (decision 2's override, E1). Join-relation adjacency and one-partner rejects carry `clause.md#extra-nouns`, and the two-vowel front rejects carry `hooks.md#discourse-hooks`. That last message is also out of date: it lists only `al el ol ul`, `aol`, `ael` as having a reading at the front.
- **Untaught front readings** (layer 3). `an zazozon vowurol.` parses as `additionally.named`, which no page teaches; `on`, `en`, `un` parse with a bare gloss.
- **Optional partners.** `al.` and `er.` parse alone, so no discourse block can say the body is required.
- **Mutation on names** (D3, D5). Changing a holder name's ending lands on another lexicon root (`theyomazozom` reads *grace*), so ending mutation gives no `reject` for name roots.
- **No overlay attached** (T2, E2). The `th` sake words and `gegol` / `gegon` parse with no overlay, so substitution treats them as plain words.
- **Holder pronouns.** `awan` parses as a holder, and no page says whether it may.

## Background

### Problem

A grammar section states rules in English, and nothing runs them. The build checks that each example parses and that its gloss matches, so a positive claim with an example is covered. Four kinds of claim are not:

- **Absolutes.** A page says *always*, *never* or *only*, and the parser disagrees. join-relations.md says `gan` always needs its `/b/` word, but `zugedal gan.` parses. Each such item in `newcomer-rewrite-leftovers.md` was found because a writer happened to try the counterexample.
- **Claims over an inventory.** join-limits.md says `wubam` is the only `/w/` word before a join and leaves out `wohevem`. One example cannot check *only*.
- **Missing rules.** A section gives no default, no when-unsure choice or no reach, and nobody notices until a writer needs it.
- **Summaries that drift.** An agent summary is written by hand beside the prose. Three of them kept wording the prose had dropped.

### Goals

- Every absolute a section states is run against the parser on each build.
- A section cannot omit its default, its when-unsure choice or its reach without saying `none`.
- An agent reads a section's rules from one block that cannot drift from what is checked.
- Parser behavior that no section teaches is listed, and each case is ruled on.
- The tools that hand out the grammar carry each section's summary, rendered from its block where it has one: the multi-page dump, the published agent files and the English helper prompt. Retie respells summaries and blocks.

### Non-goals

- **When to use a form.** Advice, near misses against English and why a distinction matters stay with a reader.
- **Which side is wrong.** A check finds that a page and the parser disagree. Whether the page loosens or the parser tightens is the user's decision.
- **Generating the parser.** The grammar stays hand-written.
- **Claritish and recipe pages.** They add no forms. Their summaries stay prose.
