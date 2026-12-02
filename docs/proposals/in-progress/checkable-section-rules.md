# Checkable section rules

**Status:** IN PROGRESS, 2026-12-02. Phase 1 started 2026-12-02. Decided by the user, 2026-12-02:
- The section block is the authority for a section's forms and placement, as the lexicon CSV is for roots; the prose explains it.
- The block lives in the page, under its heading.
- The summary is rendered from the block on demand and is not stored in the page.
- The layer 1 code (witness records, markers) is built first, and the engine on top of it. One sweep then converts each page straight to blocks; no separate sweep adds markers to summaries first. This replaces the earlier decision of the same day to run two sweeps.
- The parser is checked against the blocks, never generated from them.
- The field list is settled on a pilot of join-relations.md, discourse-hooks.md and holder.md. A section that lands mostly in `notes:` keeps a hand-written summary with layer 1 markers.
- A divergence fails the build. There is no default for which side changes: each one is ruled on its own, whatever `newcomer-rewrite-leftovers.md` chose for its items.

**Related:** [agent summaries](../../meta/grammar-docs.md#agent-summaries), [marking Ageben](../../meta/grammar-docs.md#marking-ageben), [what the build checks](../../meta/doc-style.md#what-the-build-checks), [classification table](../../meta/interpreter.md#classification-table), [word slots](../../meta/parser-pipeline.md#word-slots), [`data/word-slots.csv`](../../../data/word-slots.csv), [`data/closed-words.csv`](../../../data/closed-words.csv), [`src/lint/agent-summaries.ts`](../../../src/lint/agent-summaries.ts), [`scripts/outline.ts`](../../../scripts/outline.ts), [read-ageben.md](../../meta/procedures/read-ageben.md).

**Order:** after `grammar-newcomer-rewrite.md` (in progress; it gives every stage page its summaries) and `newcomer-rewrite-leftovers.md` (it resolves the divergences already known, so this plan's checks start from a tree where those are settled).

**Design authority:** no form or reading changes in the plan itself. It changes where authority sits: a section's block, once written, is the authority for that section's forms and placement. Each divergence the checks find is a blocking open decision, and the form or reading it changes is named when it is logged.

## Problem

A grammar section states rules in English, and nothing runs them. The build checks that each example parses and that its gloss matches, so a positive claim with an example is covered. Four kinds of claim are not:

- **Absolutes.** A page says *always*, *never* or *only*, and the parser disagrees. join-relations.md says `gan` always needs its `/b/` word, but `zugedal gan.` parses. Each such item in `newcomer-rewrite-leftovers.md` was found because a writer happened to try the counterexample.
- **Claims over an inventory.** join-limits.md says `wubam` is the only `/w/` word before a join and leaves out `wohevem`. One example cannot check *only*.
- **Missing rules.** A section gives no default, no when-unsure choice or no reach, and nobody notices until a writer needs it.
- **Summaries that drift.** An agent summary is written by hand beside the prose. Three of them kept wording the prose had dropped.

## Goals

- Every absolute a section states is run against the parser on each build.
- A section cannot omit its default, its when-unsure choice or its reach without saying `none`.
- An agent reads a section's rules from one block that cannot drift from what is checked.
- Parser behavior that no section teaches is listed, and each case is ruled on.

## Non-goals

- **When to use a form.** Advice, near misses against English and why a distinction matters stay with a reader.
- **Which side is wrong.** A check finds that a page and the parser disagree. Whether the page loosens or the parser tightens is the user's decision.
- **Generating the parser.** The grammar stays hand-written.
- **Claritish and recipe pages.** They add no forms. Their summaries stay prose.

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

Each divergence is logged with its section, the page's sentence, a reproduction line (`node scripts/parse.mjs --check-lexicon '<text>'` → the gloss or error printed), the two options (the page allows the form; the parser rejects it), and a **Recommendation:** with its confidence. Every one is a [blocking](../../meta/procedures/proposals.md#decision-classes) decision: tightening the parser restricts the language, and loosening the page goes against a grammar page. No sweep waits on a ruling. Rulings are applied by G units in the phase after the user gives them.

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

Run with subagents, one wave per phase ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9): each wave unit runs at once in its own worktree (`npm run unit-worktree -- add <ID>`), and a dependency between units is always a phase cut. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

Units write what later phases need into the run-state folder, `docs/proposals/run-state/checkable-section-rules/`, one file per unit, so no two units of a wave share a file. At consolidation the orchestrator moves each logged divergence into [Open decisions](#open-decisions).

### Phases

- **Phase 1, pilot and probe (wave: L1, L2, L3, M1).** It needs no new tooling, and it gathers what the open decisions wait on. Each L unit drafts blocks for one pilot page into its own run-state file and edits no page. M1 measures the pairings report and lists the sets the parser can already name, from a scratch script. No unit reads another's output. After the wave the orchestrator writes the field list's options under [open decision 2](#open-decisions) and M1's counts under decisions 1 and 3. **The run stops here for the user's decisions.**
- **Phase 2, the layer 1 parts (wave: T1, T2, T3, T4).** Before the wave, the orchestrator writes `src/section-rules/types.ts` from [witness records](#witness-records), with the settled `Block` type, and commits it (one file). Each unit then adds one new file and its test, imports the types, and calls none of the others. Cut: T5 joins the four parts.
- **Phase 3, wiring and three checks (wave: T5, C1, C2, C3).** T5 wires the parts into the summaries lint and the CLI. C1 to C3 each add one check file. They share no file: only T5 touches scripts and meta notes, and `checks/index.ts` is the orchestrator's. C1 to C3 read no layer 1 code. Cut: D1 and D5 edit files T5 leaves.
- **Phase 4, engine A (wave: D1, D3, D4, C5).** D1 parses blocks, D3 mutates sentences, D4 indexes sections, and C5 adds term order. Each is one new file, and D1 alone edits the summaries lint. Cut: D2 and D5 build on D1, D3 and D4.
- **Phase 5, engine B (wave: D2, D5, C4).** D2 renders, and it alone edits `scripts/outline.ts` and [agent summaries](../../meta/grammar-docs.md#agent-summaries). D5 derives witnesses, and it alone edits `scripts/lint-agent-summaries.ts`. C4 adds the expected-failure marker in the Ageben lint and reports its meta-note sentence as exact text, since D2 holds that file. Cut: the next units edit pages.
- **Fix-ups and pilot rulings (waves of up to four F and G units).** One F unit per check from C1 to C3 and C5 that reported findings, and one G unit per pilot divergence the user ruled on at phase 1's stop. Two G units that touch the parser list single files; a file two of them share moves one to the next wave, and so does a page an F unit and a G unit both name. When a check reports nothing, the orchestrator sets its `enforced` flag. Cut: the sweep reads pages as these units left them.
- **The sweep (waves of four X units, about six phases).** At its start the orchestrator cuts the stage pages that have summaries, in reading order, into runs of up to six pages: one X unit each, about 20 in all. It makes the runs shorter when the L units' counts of tool calls per H3 put six pages past a worker's cap of about 40. No two units hold the same page, and none reads another's output. Cut after each wave: the tree is green and the next wave reads other pages.
- **Sweep rulings (waves of up to four G units).** One G unit per divergence the user has ruled on. When `absolutes`, `block-forms` and `block-loss` report nothing, the orchestrator sets their `enforced` flags. Cut: layer 3 counts the witnesses as the rulings left them.
- **Layer 3 (wave: E1, E2).** E1 adds rejection ownership and E2 the pairings report, each in its own check file. After the wave the orchestrator logs each reported cell as a divergence. **The run stops here for the user's rulings on the pairings.**
- **Layer 3 fix-ups (waves of up to four Y and G units).** Y units write the `reject` records E1 found missing. G units apply the pairing rulings.
- **Last phase (wave: the last Y or G units; tail: S).** The orchestrator applies the `AGENTS.md` lines the units reported, then S reviews the grammar prose the F and G units changed.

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

**L1, L2, L3 Block pilot** (join-relations.md, discourse-hooks.md, holder.md).
Agent `proposal-worker`, `model: opus`, effort `high`.
For each teaching H3 of the page, write a draft block by hand in `pilot-<page>.md`, starting from the fields of [the section block](#layer-2-the-section-block). Under each block list the witnesses its fields would derive, and check them in one `--check-lexicon` call. Add a field where a rule recurs and no field fits, and say what it derives. Log each witness that does not hold as a divergence in the same file. Report the fields used with counts, the fields added, the share of the summary's clauses that landed in `notes:`, each witness no field derives, each set a claim on the page names, the count of divergences, and the tool calls spent per H3, which sizes the sweep's units. Edit no page.
**May edit:** `docs/proposals/run-state/checkable-section-rules/pilot-<page>.md`.

**C4 Expected-failure marker.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
A new span marker `<!-- lint: gap ID -->`, beside `error` and `fragment` in `lintAgebenSpans` (`src/lint/ageben-docs.ts`): the span is exempt from the check that the gap id names, and the build fails when that check passes on it, with a message to remove the marker. Take the gap ids from the tool that reports each one (the realizer's `gap:` and `edge:` keys, the morph gloss check). Report the sentence for [marking Ageben](../../meta/grammar-docs.md#marking-ageben) as exact text. Add no marker to any page.
**May edit:** `src/lint/ageben-docs.ts` and its test, `scripts/lint-ageben-docs.ts`.

**M1 Pairings and sets probe.**
Agent `proposal-worker`, `model: opus`, effort `high`.
A measurement, from a script under `tmp/scratch/` that imports `src/` by relative path; it ships no code. Take the doc examples (`collectExamples`, `src/find/examples.ts`). At each word of each example, substitute every closed word (`loadClosedWords`) and every overlay form that shares its part-of-speech letter, parse the result, and key each accepted one by its pairing: the substituted word's feature, its host's, and each neighbor's. Drop a pairing some doc example already shows. When a full run would pass ten minutes, sample every tenth example and scale. Write to `pairings-probe.md` in the run-state folder: the cell count, the count by feature, the run time, the 50 most frequent cells with one sentence each, and the method in a paragraph for E2. Write to `sets-probe.md`: each inventory the parser's tables or the data already hold that could serve as a named set (the join series, the endings per part of speech, each `kind`), with its member count.
**May edit:** `docs/proposals/run-state/checkable-section-rules/pairings-probe.md`, `docs/proposals/run-state/checkable-section-rules/sets-probe.md`.

**D1 Block reader.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/block.ts`: read a `<!-- Section: … -->` comment under a heading into the `Block` type, with a hand-written reader for its `key: value` lines and its one list (no YAML library). Every field of the settled list is required; an absent field is a finding, and `none` is a value. In `src/lint/agent-summaries.ts`, a heading has a block or a summary, never both, and a block counts toward coverage.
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
`src/section-rules/render.ts`: a block and its section-index entry give the terse summary text, per [the section block](#layer-2-the-section-block) steps 1 and 2. `outline --summaries` (`scripts/outline.ts`) prints the rendered text for a heading with a block. Add the check `block-forms` (a form in the section's prose and not in the block's forms, or the reverse; a construction with no example in the section). Rewrite [agent summaries](../../meta/grammar-docs.md#agent-summaries) to cover blocks, and state there that the block is the authority for the section's forms and placement. Report the `AGENTS.md` lines that sentence changes, as exact old and new text.
**May edit:** `src/section-rules/render.ts`, `src/section-rules/checks/block-forms.ts`, their tests, `scripts/outline.ts`, `docs/meta/grammar-docs.md`.

**D5 Derived witnesses.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/section-rules/derive.ts`: block fields give `Witness` records through `mutate.ts` and `sets.ts`, per step 3 and 4 of [the section block](#layer-2-the-section-block), plus the markers in `notes:` through `readMarkers`. `scripts/lint-agent-summaries.ts` checks them as it checks a summary's. Add the check `block-loss`: for a heading with a block, every backticked form of the summary it replaced (read from `git show <rev>:<page>`, `<rev>` passed on the command line) is among the derived records or the rendered text.
**May edit:** `src/section-rules/derive.ts`, `src/section-rules/checks/block-loss.ts`, their tests, `scripts/lint-agent-summaries.ts`.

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

After the last phase's gate, the orchestrator deletes this proposal and its run-state folder per [consolidate](../../meta/procedures/proposals.md#consolidate).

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

Each brief also states the cap as about 40 tool calls ([step 1](../../meta/procedures/proposals.md#running-with-subagents)). A sweep brief also carries the marker table and its bullets from [layer 1](#layer-1-markers-in-a-hand-written-summary), and the settled field list with what each field derives.

### Gates

- At the start of each phase, `npm run verify -- --baseline` (in the background), before `unit-worktree add`.
- Each unit: its scoped check, `npm run verify -- --changed --allow-generate`, plus `npm test -- FILE` for code it changed, in its worktree. The orchestrator commits the unit on that result.
- After the merge, in the order of [commits](../../meta/procedures/proposals.md#commits): `cheat-sheet-blocks --write` and `realizer-tables --write` when a G unit ran, the registry edits (a check's line in `checks/index.ts`, its `enforced` flag, `npm run test-doc-reads -- --write FILE…` for each new test file, a G unit's reported rows), `round-trip -- --lower` when a G unit ran, the tail, the rebase onto `main`, then one full `npm run verify -- --allow-generate` against the phase's baseline.
- A check's `enforced` flag is set only in a phase whose `--report NAME` prints zero, and the full verify of that phase runs after it is set.
- Final gate, in the last phase: that full `npm run verify` passes against an empty baseline, with every check of `checks/index.ts` enforced except `pairings`. It runs the build and the tests, so neither runs again after it.
- Recall gate: only in a phase where a G or F unit edits `say-*.md` or `english.md`.

### Commits

One commit per unit after its scoped check, made in its worktree. A unit that changes nothing makes none. After each merge, the generated output and the registry edits are committed alone, then the consolidated proposal with the run-state files. Expected: phase 1 about 5 (the four run-state files and the consolidation); phase 2 about 7 (`types.ts`, T1 to T4, test-doc-reads, consolidation); phase 3 about 6; phase 4 about 7; phase 5 about 5; each sweep phase about 5 (four units and the consolidation), so about 30 for the sweep; layer 3 about 4; each rulings or fix-up wave one per unit plus up to three generated or registry commits; the last phase about 3 (the `AGENTS.md` lines, S if run, the deletion). Messages start `checkable-section-rules <ID>:` (`checkable-section-rules phase N:` for a consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Open decisions

None blocks phase 1.

1. **A set no data names** (due after phase 1). A summary says *the only hook that…* and nothing lists the hooks as a set. (a) The parser's inventories cover it in code. (b) Add a `kind` value or rows to an existing CSV. (c) Add a data file. Options (b) and (c) change a format other code reads, so they are blocking. **Recommendation:** (medium) (a) where the parser's tables already hold the inventory, and (b) where a cheat sheet would read the same rows; (c) only if neither fits. Phase 1 gives what the parser can name (`sets-probe.md`) and what three pages ask for. The full demand shows only in the sweep, so this is best settled as a rule, not set by set.
2. **The block's field list** (due after phase 1). The orchestrator writes the options from the three pilot files: the draft fields kept, the fields the pilot added, and what stays in `notes:`. No recommendation before the pilot. Three pages cannot show every rule kind: a kind that turns up later lands in `notes:`, and the sweep reports each one that recurs.
3. **How a licensed pairing is recorded, and whether the pairings check is enforced** (due after phase 1; it binds from layer 3). (a) By example: licensing a cell means a doc example shows it. (b) A block field listing what the form combines with. (c) A data file of licensed pairings. **Recommendation:** (low) (a), because the learner then sees every pairing the language allows; M1's cell count settles it, since (a) is not workable if the report runs to thousands. A count that large also puts layer 3's pairings half in question, and the user may drop it then.
4. **Each divergence**, as the L, X and E units log them. Blocking; no default. Phase 1's count on three pages gives a rate to expect.

## Findings

*(The orchestrator moves each unit's divergences and findings here at consolidation, until each has its ruling.)*
