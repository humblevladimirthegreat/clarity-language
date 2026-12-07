# Ageben Spec: software specifications written in Ageben

**Status:** READY, 2026-11-11. No phase started. Revised 2026-12-02: the plan runs in parallel waves; forms, anchors and tools rechecked against the landed interpreter, solver and realizer.

**Decided by agent:** 2026-12-02, in the recheck (each follows from tools that landed after 2026-11-13; none changes a form):
- The contradiction check runs the solver's `clashes` over the spec's log, since multi-step clashes are the solver's ([switches](../../meta/interpreter.md#switches)). The other option: a pairwise matcher query, which misses a universal ban against one stated instance.
- The IR carries the realizer's meaning view, and a round-trip check warns where a sentence's reading may not hold its whole meaning. The other option: the raw reading, which carries word pointers into the prompt.
- Spec files use the solver fixture's line format (`@ id`, Ageben, `= English`), read by `parseProbe`. The free English is the author's own line, not a model's output: `--llm-prompt` builds a prompt and does not translate.

**Epic:** `ageben-spec.md` (all of it).

**Depends on:** `reading-realizer.md` (in progress; it lands before phase 1).

## Implementation plan

Run with subagents, one wave per phase ([running with subagents](../../meta/procedures/conducting.md#running-with-subagents), step 9): each wave unit runs at once in its own worktree (`npm run unit-worktree -- add <ID>`), and a dependency between units is always a phase cut. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

### Phases

- **Phase 1, pilot and IR (wave: P1, T1).** P1 writes the pilot from the mapping. T1 builds the file reader and the IR on its own small fixture. They share no file: P1 writes `lending.*` fixtures and this plan's Findings, and T1 writes code under `src/spec/` and `ir.spec.ab`. Neither reads the other's output. Cut: P2 must audit P1's finished pilot from a fresh context, and T2 and T4 build on T1's types.
- **Phase 2, audit and checks (wave: P2, T2, T4).** P2 audits the pilot. T2 builds the checks, and T4 builds the read-back library, each in its own file with its own fixtures. `src/spec/types.ts` and `ir.ts` stay as T1 left them: T2 and T4 keep any new types in their own files, and neither calls the other. P2 edits only this plan's Findings and the proposal's Open decisions. Cut: P2's open decisions go to the user, and the next phase's G and L units depend on their answers. **The run stops here for the user's decisions**, and the proposal moves to `draft/` until they are settled.
- **Phase 3, CLI and accepted changes (wave: T3, then G and L units).** T3 builds the CLI over T1, T2 and T4. Each accepted grammar decision is a G unit, and the approved lexicon rows are one L unit. The wave holds T3 plus up to three G or L units. T3 touches no grammar, parser or lexicon file. Two G units that both touch the parser list single files, checked against the code per [step 2](../../meta/procedures/conducting.md#running-with-subagents), and any file two of them share moves one to a later phase. L is the only unit in its wave that may edit the lexicon CSVs. G or L units beyond three form further phases of up to four.
- **Last phase, conventions and pilot refresh (wave: C1, F1; tail: style gate when any G unit edited grammar prose).** C1 writes the conventions note from the mapping, the decisions and the commands as built. F1 rewrites the pilot's workaround sentences with the accepted forms and new roots, then runs the tools on it. They share no file, and neither reads the other's output. When P2's decisions give no G or L unit, F1 is dropped and C1 joins phase 3's wave, which becomes the last phase.

### Units

**P1 Pilot spec.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Write a small reference system in English (book lending: members, loans, due dates, fines, consent to reminders, a payment fallback, about 40 statements covering every row of the mapping, `ageben-spec.md#the-mapping`) in `lending.en.md`. Then write it in Ageben in `lending.spec.ab`, per spec documents (`ageben-spec.md#spec-documents`), with each English statement as its `= English` line. Check every sentence in one batched `node scripts/parse.mjs --check-lexicon` call, re-probe only what failed, and use `--llm-prompt` only where a sentence's meaning is in doubt ([read-ageben.md](../../meta/procedures/read-ageben.md)). Run `npm run realize -- view` once over all sentences, and `node scripts/reading.mjs clashes` once over the file. Log every workaround under [Findings](#findings): sentence id, English, the Ageben used, and the trip verdict. Also log each SHOULD sentence's form and the vocabulary layer of each noun.
**May edit:** `src/spec/fixtures/lending.spec.ab`, `src/spec/fixtures/lending.en.md`, this plan (Findings only).

**T1 File reader and IR.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/spec/file.ts` reads a spec file with `parseProbe` as one case: ids, English lines, the log. Build the log as `runProbeCase` does, without its questions. `src/spec/types.ts` and `src/spec/ir.ts` build the records of the IR (`ageben-spec.md#the-ir`): id, topic, kind, English, gloss, meaning view (`project`), and trip (`tripEntry`, whose `CorpusEntry` takes `ageben`, `source`, `readings`, `meanings`). They hold no frame lookups of their own: the kinds come from `statementKind` (`src/interpret/kinds.ts`, every kind it gives, so a say word over `yol yal` is both a norm and a requirement), and channel, strength, source and hand from `evidenceOf` (`src/interpret/evidence.ts`). A value neither gives is a reader finding to report, never a local lookup. Tests beside the source, on `src/spec/fixtures/ir.spec.ab`: about 12 sentences, one per statement kind and one with a say word over `yol yal`, written from the mapping's shapes with house-cast stand-ins and each checked with `--check-lexicon`.
**May edit:** `src/spec/**` except `src/spec/fixtures/lending.*`; it imports from `src/interpret/` and edits none of it.

**P2 Gap audit.**
Agent `proposal-worker` (fresh, has not seen P1), `model: opus`, effort `high`.
Read P1's findings and fixture. Classify each workaround as a parser bug, a reader gap (a field the IR needs that no reading carries), a grammar gap, or a convention. Write each grammar gap as an open decision in the proposal (`ageben-spec.md#open-decisions`), with options and a **Recommendation:**, each tested against [feature-criteria.md](../../meta/feature-criteria.md). Settle SHOULD as a recommendation from P1's sentences. List the vocabulary counts by layer, and propose lexicon rows (English concept, concrete seed, uses in the pilot) for concepts needed more than once. Spot-check ten `= English` lines against `--llm-prompt` in one batch; a mismatch is a finding. A parser bug or reader gap is a stop-and-alert finding, not a decision.
**May edit:** this plan (Findings), the proposal `ageben-spec.md` (Open decisions).

**T2 Checks.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/spec/check.ts`: each row of the checks (`ageben-spec.md#checks`) as a query over the spec's log, or a solver job: `clashes` and `giveUp` from `src/interpret/solve.ts`, and `sayStands` (async) from `src/interpret/solve-say.ts` for the say-word half of the clash check (an `unsettled` verdict) and for the tension check (the say word that holds, and the `SayTest` that set each other one aside). The weak-channel and no-channel checks read `evidenceOf` from `src/interpret/evidence.ts`. No check ranks say words or reads the `say` frames' `values` itself. Write tests in `src/spec/check.test.ts`, with one fixture per check (`src/spec/fixtures/check-*.spec.ab`, each sentence checked with `--check-lexicon`). Add a smoke test that runs every check on `lending.spec.ab` without asserting counts, and report the counts it prints. Notes cite no grammar path; if one does, also edit `scripts/page-readers.ts` per [read-by blocks](../../meta/grammar-docs.md#read-by-blocks).
**May edit:** `src/spec/check.ts`, `src/spec/check.test.ts`, `src/spec/fixtures/check-*.spec.ab`, `scripts/page-readers.ts`; it imports from `src/interpret/` and edits none of it.

**T4 Read-back library.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/spec/readback.ts`, per step 3 of implementation and read-back (`ageben-spec.md#implementation-and-read-back`). It pairs claims with `match`, diffs each pair with `diffCanonical` from `src/interpret/equal.ts` (on `canonicalReadings` of each side; no frame-by-frame diff of its own), lists missing and extra claims, and runs `clashes` over the two logs together. Tests in `src/spec/readback.test.ts`, with fixtures `src/spec/fixtures/readback-*.spec.ab`: a faithful summary, one that drops a condition, one that turns a ban into a permission, and one with an extra claim.
**May edit:** `src/spec/readback.ts`, `src/spec/readback.test.ts`, `src/spec/fixtures/readback-*.spec.ab`; it imports from `src/interpret/` and edits none of it.

**T3 CLI.**
Agent `proposal-worker`, `model: sonnet`, effort `medium`.
`src/spec/cli.ts`, run by a new `scripts/spec.mjs` (`runBundled("spec")`, like `scripts/reading.mjs`) and an npm `spec` script, with the subcommands `check`, `prompt`, `readback` and `render`, per implementation and read-back (`ageben-spec.md#implementation-and-read-back`). `check` exits 1 on a fail. Each subcommand prints a summary and writes long output under `tmp/logs/` through `tmpPath()`. Put `prompt` and `render` in `src/spec/prompt.ts` and `src/spec/render.ts`. Tests for each subcommand on `ir.spec.ab`. Run `check` and `prompt` once on `lending.spec.ab` and report the summary lines.
**May edit:** `src/spec/cli.ts`, `src/spec/cli.test.ts`, `src/spec/prompt.ts`, `src/spec/render.ts` and their tests, `scripts/spec.mjs`, `package.json`.

**G1 … Gn Accepted grammar decisions** (one unit per decision the user accepts).
Agent `proposal-worker`, `model: opus`, effort `high`.
The decision text as accepted (`ageben-spec.md#decisions` once settled), following that change's own procedure (read-ageben, lexicon, retie). The parser change and the grammar edit land together: the owning page, plus `unassigned-reserved.md` and `design-decisions.md` when the decision calls for them. The unit runs `npm run round-trip -- --check` before its report. Registry edits (the classification-table row in `interpreter.md`, `unassigned-reserved.md`, `design-decisions.md`, the drill allowlist) are reported as exact text for the orchestrator to apply after the merge. A unit that edits `say-*.md` or `english.md` adds the recall gate to its phase.
**May edit:** set per decision when the phase is planned: single files under `src/parse/` and `docs/grammar/`, checked with `npm run -s deps -- --importers FILE` and `grep -rl`.

**L Lexicon rows** (only when the user approved rows).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Add the approved rows per [lexicon.md](../../meta/procedures/lexicon.md), spellings from `npm run convert-word`. Settle sense, alias and gloss questions itself and record each choice in its report.
**May edit:** `data/lexicon-published.csv`, `data/lexicon-compounds.csv`, and what `lexicon.md` names for an added row.

**C1 Conventions note.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Write `docs/meta/ageben-spec.md`: the mapping (with the accepted forms), document shape, statement kinds as `statementKind` in `src/interpret/kinds.ts` gives them (requirement and norm side by side; the note cites that table rather than restating it), the SHOULD convention as decided, vocabulary layers, the checks, and the `npm run spec` commands as T3 built them. It points to `interpreter.md`, `solver.md` and `realizer.md` rather than restating them. The brief carries the proposal's design (`ageben-spec.md#design`), its decisions (`ageben-spec.md#decisions`) and T3's report. Report the `AGENTS.md` row (Editor notes: *owns the spec genre: mapping, document format, statement kinds, checks, `npm run spec`*; code `src/spec/`).
**May edit:** `docs/meta/ageben-spec.md`.

**F1 Pilot refresh** (only when phase 3 ran a G or L unit).
Agent `proposal-worker`, `model: opus`, effort `high`.
Rewrite each pilot sentence whose workaround an accepted form or a new root now replaces, checking all of them in one `--check-lexicon` call. Then run `npm run spec -- check` and `prompt` on the pilot, and `readback` against a hand-written faithful summary. Record the final counts (vocabulary by layer, checks by row, trip verdicts) under Findings. Update the T2 smoke test only if it no longer runs.
**May edit:** `src/spec/fixtures/lending.*`, `src/spec/fixtures/lending-summary.spec.ab`, `src/spec/check.test.ts` (the smoke test only), this plan (Findings only).

**S Style gate** (tail of the last phase, only when a G unit edited grammar prose).
Agent `style-editor` (fresh, made none of the changes), `model: fable`, effort `high`.
Style review of the `npm run changed-sections -- <rev>` list, `<rev>` being the commit before P1's. Grammar edits of a few sentences that add no section get the writer's self-check against the [checklist](../../meta/doc-style.md#checklist) instead, and no S unit runs.
**May edit:** the listed sections.

After the last phase's gate, the orchestrator applies C1's `AGENTS.md` row and deletes this plan and the proposal (the plan builds all of it) per [folder and links](../../meta/procedures/conducting.md#folder-and-links).

### Rule digest (pasted into every brief)

```
- Work only on your unit's items and files. Never trust a form from memory: forms come from grammar pages
  and the parser, root spellings from npm run convert-word.
- Wave unit: every Bash command starts `cd <wt> && `; every Read, Edit and Write path starts `<wt>/`.
  Files on your Reserved list are another unit's or the orchestrator's; never edit them.
- Check forms in one batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' … ; use --llm-prompt
  only to work out what a sentence means. Readings: npm run -s reading -- '<text>'. Solver: node
  scripts/reading.mjs clashes FILE (or probe FILE, cases split by ---). Round trip: npm run realize -- view.
- No new grammar outside a G unit. A sentence that needs a form the grammar lacks is logged with the
  sentence, the English, and the nearest workaround; then move on.
- Code: TypeScript, Node >= 24, tests beside the source (*.test.ts), run with npm test -- FILE. Reuse
  src/interpret/ (log, match, solve, probe, and the shared answers: kinds.ts statementKind, evidence.ts
  evidenceOf, solve-say.ts sayStands, equal.ts diffCanonical, standing.ts standingOf / commitment),
  src/realize/meaning.ts (project) and src/round-trip/ (tripEntry). Never re-derive in src/spec/ what
  one of these gives; import it. Never walk the parse tree in src/spec/; if a reading lacks a field the spec needs, stop and
  report: the fix is in the interpreter's classification table. Files: about 800 lines soft, 1500 ceiling.
- A unit that touches src/parse/ or adds doc examples runs npm run round-trip -- --check before its report.
- Never link to a file under docs/backlog/ or docs/plans/; name it in backticks.
- Read slices: grep -n '^#' (or npm run -s outline -- FILE) first, then the line ranges you need.
- Edits that repeat go in a script file under tmp/scratch/, never inline.
- Verify with npm run verify -- --changed --allow-generate; never run a full verify, build or npm test.
  Read only new error lines from tmp/logs/verify-last.log.
- Never edit AGENTS.md or .claude/; report the change as exact old and new text. Do not commit.
- Stop and report instead of working around: a premise no longer holds, later units would need a
  different design, or skipping would leave a broken state.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls.
  If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a
  clean point, leave the tree green, and report: done, left (as steps), files touched.
- Report (about 150 words): done; files touched (count); edited beyond the brief; gaps or findings
  logged (ids); registry edits (exact text); verify line; round-trip --check line if run; skips with
  reasons; AGENTS.md lines to change; left; inefficient.
```

Each brief also states the cap as about 40 tool calls ([step 1](../../meta/procedures/conducting.md#running-with-subagents)).

### Gates

- At the start of each phase, `npm run verify -- --baseline` (in the background), before `unit-worktree add`.
- Each unit: its scoped check, `npm run verify -- --changed --allow-generate`, plus `npm test -- FILE` for code it changed, in its worktree. The orchestrator commits the unit on that result.
- After the merge, in the order of [commits](../../meta/procedures/conducting.md#commits): `cheat-sheet-blocks --write` and `realizer-tables --write` when a G or L unit ran, the registry edits (including `npm run test-doc-reads -- --write FILE…` for each new test file), `round-trip -- --lower` when a G or L unit ran, the tail, the rebase onto `main`, then one full `npm run verify -- --allow-generate` against the phase's baseline.
- Final gate, in the last phase: that full `npm run verify` passes against an empty baseline. It runs the build and the tests, so neither runs again after it.
- No recall gate unless a G unit edits `say-*.md` or `english.md`.

### Commits

One commit per unit after its scoped check, made in its worktree. A unit that changes nothing makes none. After each merge, the generated output and the registry edits are committed alone, then the consolidated plan. Expected: phase 1 about 4 (P1, T1, test-doc-reads, consolidation); phase 2 about 5 (P2, T2, T4, test-doc-reads, consolidation); phase 3 about 3 plus one per G or L unit and up to two generated commits; the last phase about 4 (C1 with the `AGENTS.md` row, F1, S if run, the deletion). Messages start `ageben-spec <ID>:` (`ageben-spec phase N:` for a consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.


## Open decisions

None yet. The conductor logs its decisions here (autonomous and review later). The user's decisions, including the ones P2 writes, go into the proposal's **Open decisions**.

## Findings

*(P1, P2 and F1 write here: each workaround with its sentence id, English, the Ageben used, its trip verdict, and its class.)*
