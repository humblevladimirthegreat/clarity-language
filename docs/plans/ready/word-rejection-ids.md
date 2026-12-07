# Rejection ids for words

**Status:** READY, 2026-12-06; planned by the run queue. **P1 The fields and the matcher** done 2026-12-06 (F1, M1): `wordShape` on `RejectionStatus`, the body fields `exponent` and `digit`, `src/grammar/check-word-shape.ts` (`checkWordShape`, `checkBody`), the `word` template render, the start rule `probe_numberStem` with `parseNumberStem`, and `src/parse/word-shape.ts` (`matchWordTemplate`, `wordShapeMatches`); see the run-state files `F1.md` and `M1.md`. Open decisions 1 and 5 carried out as recommended (autonomous). **P2 The pass and the check** done 2026-12-06 (E1, C1): `src/parse/word-shape-rows.ts` (`wordShapeHit`, `WordShapeHit`, `withWordShapeRows`) and the optional `shape` on `WordParseError`, `UnknownWord` and an id-less `SentenceParseError`; the witness check in `check-word-shape.ts` from `checkWitnesses`, `wordShapeCoverage` (not called yet), and `src/grammar/word-shapes.test.ts` (4,497 span words, 3,836 that parse); see `E1.md` and `C1.md`. **P3 The shapes on the rows, the surfaces, the notes** units done 2026-12-06 (R1 to R5, E2, N1, and the conductor's X1): every `noWord` row with a plain-string reject has a `wordShape` but `numeric.stem`; `describeShape` and `withShape` in `word-shape-rows.ts` reach the CLI, `--llm-prompt`, the site's cards, the game card and `rejection-of`; the notes in `grammar-tables.md` and `parser-pipeline.md`; X1 added the optional `wordShapeMiss` (a shape laid only over a lexicon miss) for `reserved.hookCompound.threeLetterRoot`, and the witness check lays such a shape over another row's reject word only when that word misses the lexicon (autonomous: how the new field is checked; rows without it are checked as before). Open decisions 1 to 5 carried out as recommended (autonomous). `reserved.roleNonPart`'s shape also takes a part consonant before two vowels, to cover its reject `zweyual` (autonomous; a follow-up rewords its note). **Stopped 2026-12-06 before the coverage rule** on a blocking decision, the epic's Open decision 1 (`numeric.stem`, whose one reject word `numeric.oneVowelStem` shares, so neither a shape nor no shape passes the checks); the user settled it 2026-12-06 with (a): the coverage rule counts a row as covered when some row's shape, its own or another's, matches every failing word of its plain rejects. Restart point: P3's rest with `--rest`, the coverage rule in `checkWitnesses` on (a), its commit, and the landing.
**Epic:** `after-the-tables.md`, part 1, rejection ids for words (`after-the-tables.md#words`), all of it: a `word` template on each reservation row, the matcher that lays it over a rejected word and reports the row, the fields a shape needs, and the check. Nothing is handed back.
**Related:** [grammar tables](../../meta/grammar-tables.md) ([statuses](../../meta/grammar-tables.md#statuses), [number bodies](../../meta/grammar-tables.md#number-body), [tools](../../meta/grammar-tables.md#tools)), [parser-pipeline.md](../../meta/parser-pipeline.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [code layout](../../meta/code-layout.md).
**Depends on:** none.
**Decisions:** *audited*

## Implementation plan

The design is `after-the-tables.md#words`, with its settled decisions `after-the-tables.md#words-decisions`: no generated `word.peggy`, one `word` template per row and a new matcher, and the pass also runs after a lexicon miss. **No form is newly accepted or rejected:** a word that failed before fails the same way, with the same error class, and now carries the row that states its shape. `npm run engine-diff -- --diff` stays at 0 in every phase. Its value for a failed word is the error's class name (`scripts/lib/engine-diff-shard.ts` 19 to 21), which does not change.

There are three phases. The budget is 21 phases and no story ran before this one. The size forecast is 2, but the order of the work needs three:

1. the fields and the matcher;
2. the pass and the check, which read the matcher;
3. the rows' shapes, which the check verifies, with the surfaces and the notes.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends, and deletes each finished phase's bullet from *Phases*.

Each unit writes what later units need to `docs/plans/run-state/word-rejection-ids/<unit-id>.md`: what it changed, the names and signatures it exported, and under **Fields** each rule it could not state with the fields it had. Later units are briefed from their item text and these files (`npm run brief -- … --notes docs/plans/run-state/word-rejection-ids`), never from another unit's report or diff.

### Findings

- The rows with no shape: `numeric.stem` (the epic's Open decision 1) and the six `noWord` rows with no plain reject (`actFillAsk`, `reserved.newToneMark`, `reserved.identityEnding`, `reserved.identityPlural`, `reserved.identityLabelLetter`, `reserved.topicOnlyQuestion`; each has its reason under **Fields** in its unit's run-state file), which the coverage rule does not reach.
- `wordShapeCoverage` (`src/grammar/check-word-shape.ts`) is not called yet; `checkWitnesses` (`src/grammar/check.ts`) is where it goes. `docs/meta/grammar-tables.md` *Statuses* does not describe the coverage rule yet.

### Phases

- **P3 The coverage rule and the landing (rest).** No units: the conductor's own steps, after the user settles the epic's Open decision 1. It carries out that decision (for (a), `wordShapeCoverage` counts a row as covered when another row's shape matches each failing word of its plain rejects), turns on the coverage rule ([the checks](#checks)), adds a sentence on it to *Statuses* in `docs/meta/grammar-tables.md`, regenerates, runs the phase checks, and lands the plan. This is the last phase.

### Units

None left: P3's rest is the conductor's.

### Rule digest

> **The story.** A word that the word grammar or the lexicon rejects, and whose shape a reservation row states, is reported with that row's id, note or decision, and advice (`after-the-tables.md#words`). No form is newly accepted or rejected, and no reading changes. A failed word keeps its error class and message, and gains a field.
>
> - The decisions of `after-the-tables.md#words-decisions` are settled: no generated `word.peggy`, no regular expression per row, and no reliance on Peggy's failure point. Only M1 edits `word.peggy`, and it adds one start rule.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Only F1 adds a field to `src/grammar/types.ts`. A row unit changes no status, note, decision, advice, cite or witness. Never change or delete a witness so that a check passes; adding one is fine.
> - No check is dropped, and no test is loosened to pass. A test that fails for a reason other than your item is reported.
> - Engine items (F1, M1, E1, E2): run `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed` and then `npm run engine-diff -- --diff`, which must be 0, both in the foreground, never in the background with a wait loop. Row items and N1 run `npm run grammar-rows -- --check FILE`, `--lint FILE` and `npm run verify -- --changed`. In a unit worktree, read-by and `grammar-rows` blocks that go stale for the pages your rows cite are refreshed after the merge. Look only at the other lines of `tmp/logs/verify-last.log`.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write` or `grammar-sets -- --write`: the conductor regenerates after the merge.
> - A `.ts` probe that imports from `src/` is a file under `tmp/scratch/` with relative imports, run with `npx --no-install tsx`. Make a scripted edit from a script file, never a heredoc. Check a batch of words in one `node scripts/parse.mjs` call.
> - Source files: about 800 lines soft, with a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)). `src/grammar/check.ts` is at 797, so new checks go in `src/grammar/check-word-shape.ts`.
> - Your run-state file is `docs/plans/run-state/word-rejection-ids/<unit-id>.md`: what you changed, the names and signatures you exported, and **Fields**.
> - Report in at most 15 lines: done, files touched, `engine-diff` result where run, your run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read. Stop at the first item boundary once it passes 100k, or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), and files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts` (but for F1), `src/grammar/registry.ts`, `src/grammar/agent-rulings.tsv`, every `*.generated.ts`, `src/parse/word.peggy` and `package.json` (but for M1), `data/`, every file under `src/realize/`, `scripts/lib/engine-diff-shard.ts`, `AGENTS.md`, `.claude/`, `docs/meta/` (but for N1's pages), every page under `docs/grammar/`.

### Checks
<a id="checks"></a>

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its items and the digest name.
- **Phase**, after the merge:
  1. the conductor's hand edits;
  2. the regenerations: `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write` and `npm run page-readers -- --write`, each alone in a commit and only where it changes a file;
  3. `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, and `npm run engine-diff -- --diff --save` at 0;
  4. one full `npm run verify` against the phase's baseline, whose `test` job is the phase's one run of the suite.
- **P3, the coverage rule:** after R1 to R5 merge, and before the checks, the conductor calls C1's `wordShapeCoverage` from `checkWitnesses`, so that a `noWord` row with a plain-string reject and no `wordShape` fails `grammar-rows -- --check`. That covers 50 rows. A row a unit left under **Fields** fails this rule. If the conductor can add the field it needs within the phase, it does; otherwise this is a stop-and-alert finding, because leaving the row out would drop scope. Once `grammar-rows -- --check` passes, run `node scripts/parse.mjs` on `zrawamoxolamal geaxavuvul vanalul zazozon wan vowurol.` (E2's check), and give the rows it names in the phase report.
- **The story's proof:** `grammar-rows -- --check` holds every reject to its own row and no other, and `src/grammar/word-shapes.test.ts` holds every shape off the pages' words. `engine-diff` is at 0 in every phase. P3's full verify is the final check.
- **None of:** a style tail, the recall check, checkpoint work. No unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`; the regenerated row blocks are generated.

### Commits

- One commit for each unit after its scoped check: `word-rejection-ids <unit-id>: <what> [skip-cd]`.
- Before the units of any phase, in one commit: the conductor's notes and the run-state setup.
- Each of `grammar-rows -- --render --write`, `unassigned-rows -- --write` and `page-readers -- --write` alone, in any phase where it changes a file ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
- In P3, the coverage rule and any shape the conductor tightens go in one commit, `word-rejection-ids: coverage rule [skip-cd]`. The landing goes in one commit: the epic's Status clause for this plan, and the plan and its run-state folder deleted.

## Open decisions

None in the plan: 1 to 5 are carried out (Status line). The open one is the epic's Open decision 1.
