# Who knows what: per-party knowledge views over the log

**Status:** READY, 2026-12-02.

**Epic:** `who-knows-what.md` (all of it).

**Depends on:** nothing unlanded. **Order:** U5's spell-back of a hand number (`th#N`) returns the `lexReading:number:th` gap until `reading-realizer.md` lands its number unit. Both plans edit `src/interpret/`, but not the same files (this one: `log.ts`'s `Turn` type, new `view*.ts`, `cli.ts`); the phase rebase handles the rest.

## Implementation plan

The work runs through subagents in two phases, and a third only when the audit finds failures. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends. Each unit is one item, briefed from earlier units' results (the view's exported API, the CLI's case format), not from their reports or diffs.

### Phases

- **Phase 1, view core and research.** Wave: U1, U2. After the merge, O1 (orchestrator). U1 writes code in new files plus one optional field on `Turn` in `log.ts`; U2 edits nothing, so the two share no file, and U2's probes use only the existing reader. The phase ends here because U4 builds on U2's findings: the shapes and verb roots decision 1 admits.
- **Phase 2, CLI, text access, spell-back.** Wave: U3, U4, U5. After the merge, O2 (orchestrator). Tail: A1. U3 edits `cli.ts` and its test (plus a new `cli-view.ts` if `cli.ts` would pass 800 lines), U4 edits `view.ts` and its test (plus a new `view-told.ts`), U5 adds `view-spell.ts` and its test, so no file is shared. None needs another's output: U3 calls `view` and `askView`, whose signatures U1 set, U4 changes only what `view` returns inside them, and U5 reads U1's evidence record. When A1 reports no failures, the plan ends here.
- **Phase 3, fixes** (only when A1 reports failures). Wave: one fix unit per owning area (U3's CLI, U4's access, U5's spell-back, U1's core), up to four; then the deletion of this plan and of the proposal (the plan builds all of it). A single failure of a few edits is fixed by the orchestrator at the end of phase 2 instead.

### Units

**U1 View core.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Add `src/interpret/view.ts` per the proposal's parties (`who-knows-what.md#parties`), access (`who-knows-what.md#access`), evidence (`who-knows-what.md#evidence`) and asking a view (`who-knows-what.md#asking-a-view`): the `Party` type and the default name matching, with a `calledAs` option; `view(log, party, options)` returning each accessed turn's log index, access kind (`said`, `addressed`, `heard`, `saw`) and the speaker it came from; `evidence(match, access)` per the evidence table, taking the speaker's channel, source and hand number from `evidenceOf(match.path)` (`src/interpret/evidence.ts`: the entry whose `whose` is `speaker`, carried channels included; a channel marked `holder` gets the *any other channel* row), never reading the channel or number frames itself; `askView(question, view, log, host, options)` as `ask` filtered to the view, each match with its access and evidence. Add the optional `witnesses?: { party: string; how: "heard" | "saw" }[]` to `Turn` in `log.ts` (it already reaches `LogEntry` through `{ ...turn }` in `appendTurn`, `reread` and `addressed`). Tests in `src/interpret/view.test.ts` for each access row, each evidence row (a speaker's LIVE, MEMORY, REPORTED `th#2`, REPORTED alone, no channel, a holder seam, a carried channel), a three-speaker log with no call, a group call, both witness kinds, and the worked case written in Ageben. Report the exported names and signatures for U3, U4 and U5.
**May edit:** `src/interpret/view.ts`, `src/interpret/view.test.ts`, `src/interpret/log.ts` (the `Turn` type only).

**U2 Research: access the text states.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Find every construction by which a text, outside the turn structure, states that someone said, was told, saw or heard a claim, for decision 1 (`who-knows-what.md#decisions`). Start from these and widen with `node scripts/find.mjs` by root and construction: the tell verb with a receiver and a clause (`zazozon vezuyol balazun darl zodozel veruvol.`, *Azozon tells Alazun that the dog runs*); a REPORTED source, which says the source said it (`zalazun thebam blazozon vudurul.`); an evidence clause ([evidence clause](/evidentiality#evidence-clause)); perception verbs with a clause content; written and quoted speech ([spans as words](/spans-as-words), [inside a quote](/quote-contents)). Check each verb shape against the *tell* and *see* descriptions in `src/interpret/fixtures/actions-wizard.txt` (the call shapes, which role is the receiver, and what the *gives* entry makes the receiver hear or see); a verb shape whose verb has no description there, or whose roles differ from its description, is a finding to report, never a row (U4 reads the verbs from those descriptions). For each shape, give one doc example, its reading (verb root, roles, where the content sits) from one batched `npm run -s reading -- --file` run, who gains access, with what channel, and the grammar sentence that says so. Then the counter-cases that must not give access, each a `standingOf` step that `plain` rejects: the telling denied (`u`, `denied`), under MAY (`possible`), under a holder (a `view` owner), NOTIONAL (`supposed`), in a question or a command (`asked`, `directed`), in a condition (`conditional`). Report as a table, each verb row naming the description entry it was checked against (`tell.call-that`, `see.call`), plus the list of verb roots in one line, at most 500 words. Probe in one batch file; re-probe only surprises.
**May edit:** none.

**O1 Meta note, first part** (*orchestrator*).
After the merge, add a *Knowledge views* section to `docs/meta/interpreter.md`, after *Matching*: parties, the access table, the evidence table, `askView`, the three bullets of asking a view (`who-knows-what.md#asking-a-view`), and the exported names from U1's report. Add *knowledge views* to the `interpreter.md` row of `AGENTS.md`'s editor-notes table. Copy U2's table (shapes, verb roots, channels, counter-cases) under decision 1 in the proposal (`who-knows-what.md#decisions`), dropping any row with no grammar sentence behind it; a dropped row the goals need is a stop-and-alert finding. One commit.
**May edit:** `docs/meta/interpreter.md` (the new section), `AGENTS.md` (that row), the proposal `who-knows-what.md` (decision 1's table only).

**U3 CLI.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
In `reading.mjs`: the `log` command also prints each turn's addressees (`by` and who); a log line `+ alazun heard, ahelan saw` right after a turn adds witnesses to it; `ask --as PARTY` asks over that party's view and prints each match's access and evidence; a new `view FILE PARTY` prints the party's accessed turns with their access and, per reading, the evidence. A `--cases FILE` mode reads several conversations separated by `===` lines, each followed by `? PARTY: question` lines (or `? *: question` for the whole log), and prints one block per case, so a probe of many conversations is one run. Update the usage text. Tests in `cli.test.ts` for each command, the witness line and `--cases`. When `cli.ts` would pass 800 lines, put the new commands in `src/interpret/cli-view.ts`.
**May edit:** `src/interpret/cli.ts`, `src/interpret/cli-view.ts`, `src/interpret/cli.test.ts`.

**U4 Access the text states, and unseen antecedents.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per decision 1 (`who-knows-what.md#decisions`): add `told` access for the shapes in U2's table under decision 1. No code lists verb roots: `view` takes the host's action descriptions in its options (`ActionRecord[]`, from `readActions` in `src/interpret/actions.ts`), and reads from those records which verbs tell and which perceive, and which role receives (the *tell* record's *gives* makes its receiver hear the doer; the *see* record's call makes the doer the one who sees); the tests read them from `src/interpret/fixtures/actions-wizard.txt`. A rule the records do not carry is a finding to report, never a list. `view-told.ts` matches the shapes and holds no verb list. Count a telling only when `plain(match)` (`src/interpret/standing.ts`, the [default verdict](../../meta/interpreter.md#the-default-verdict)'s test) holds, and a REPORTED source only when `commitment(standingOf(match.path), { kind: "told", party })` is `yes` for that source; the party the row names gets the content reading with the channel the row names. Per decision 3: a match whose binding goes through a pronoun whose antecedent sits in a turn outside the view carries `unseen` with that turn's index. Per decision 2, nothing marks belief. Tests for each, including every counter-case in U2's table.
**May edit:** `src/interpret/view.ts`, `src/interpret/view-told.ts`, `src/interpret/view.test.ts`.

**U5 Spell-back.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Add `src/interpret/view-spell.ts` per the proposal's spell-back (`who-knows-what.md#spell-back`): `project` the match's reading, replace the speaker's channel, source and hand members with U1's evidence record (the REPORTED frame shape is the one `npm run -s realize -- view 'zazozon thebam blazozon vudurul.'` prints), call `realize`, and return the line or a decline reason (nested; not a statement, when `statementKind` gives other than `fact`; a holder seam, when `evidenceOf` has an entry with `whose: "holder"`; or the realizer's gap key). Never edit `src/realize/`: a missing realizer rule is a decline with its gap key, and a rule this needs that no other proposal plans is a stop-and-alert finding. Tests in `src/interpret/view-spell.test.ts`: a plain statement heard, a LIVE statement heard (declines with `lexReading:number:th` until `reading-realizer.md`'s number unit lands; the test asserts whichever holds and names the gap), a `said` match, each decline.
**May edit:** `src/interpret/view-spell.ts`, `src/interpret/view-spell.test.ts`.

**O2 Meta note, second part** (*orchestrator*).
After the merge, add to *Knowledge views*: `told` access with its shapes, the `unseen` mark, that the view marks no belief (decision 2, `who-knows-what.md#decisions`, with its reason), spell-back and its declines, and the CLI commands with the `--cases` format. One commit.
**May edit:** `docs/meta/interpreter.md` (that section).

**A1 Audit** (tail of phase 2).
Agent `proposal-worker` (fresh, has seen none of U1 to U5), `model: opus`, effort `high`.
Write 12 to 15 conversations in one `--cases` file, using house cast names as speaker keys, covering: calls and carried calls, two speakers with no call, three speakers with no call, a group call, both witness kinds, a channel chain (LIVE, then retold, then retold again), a carried channel, a holder claim beside the holder's own view (the false-belief case), a reply that resumes a term from a turn the party missed, and the narrated shapes decision 1 admitted with their counter-cases. Run `npm run -s reading -- view --cases <file>` once and check each answer against the proposal's design (`who-knows-what.md#design`) and decisions (`who-knows-what.md#decisions`). For spell-back, add cases to a new test file and run it. Sort each failure by owning area (core, access, evidence, CLI, spell-back) and report it with its conversation and output. Fix nothing; add the passing cases as tests.
**May edit:** `src/interpret/view-audit.test.ts`.

Phase 3's fix units (*F-core*, *F-access*, *F-cli*, *F-spell*) are each `proposal-worker`, `model: opus`, effort `high`, briefed with A1's failures for their area and the failing cases, adding each as a test that fails before the fix. Each may edit its own area's files from the units above, plus `src/interpret/view-audit.test.ts` for the one unit that owns a failing case there (the plan names it then, so no two share it).

### Rule digest (pasted into every brief)

> - Read `AGENTS.md` first; it routes. This is tooling: never change a form, a reading, or what the parser accepts.
> - A view selects from the log's one parse and readings; it never re-parses a turn for a party and never strips a frame from a reading.
> - Access: `said` (speaker), `addressed` (`LogEntry.addressees`, never the call frames directly), `heard` / `saw` (host witnesses on `Turn`), `told` (text, only as the brief's decision says, counted only when `plain` of `standing.ts` holds, or for a REPORTED source when `commitment` is `yes` for it). A turn with no addressee is the speaker's alone.
> - Evidence is read with `evidenceOf` (`src/interpret/evidence.ts`), never from the channel or number frames directly, and follows the evidentiality pages: heard from a LIVE or MEMORY speaker is REPORTED from that speaker, `th#2`; from REPORTED `th#N`, `th#N+1`; otherwise REPORTED with no number; `saw` is MEMORY. A channel under a holder is the holder's.
> - The view decides nothing about truth or belief; the verdict and the consumer do. Never patch the reader, the matcher's rules, or `src/realize/` from here: a missing field or rule is a finding to report.
> - Check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one call; see readings with `npm run -s reading -- --file <f>` in one call. Use `parse.mjs --llm-prompt` only when a reading leaves a sentence's meaning in doubt. Probe in batches; re-probe only surprises.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need. Source files: about 800 lines soft, 1500 a ceiling that warns; split with `npm run move-decl`.
> - Scripted edits go in a file under `tmp/scratch/`, never inline (`node -e`, heredoc to an interpreter).
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the item, plus `npm test -- FILE` for each test file you changed; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or `npm test`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case.
> - Do not commit. Report in these fields, about 150 words plus any table the brief asks for: **done**, **files touched** (count), **API** (exported names and signatures later units use), **reader findings** (a missing field or wrong reading, each with its sentence), **verify** line, **edited beyond the brief**, **skips** with reasons, **left**, **inefficient**.

### Gates

- At the start of each phase, `npm run verify -- --baseline`, before `npm run unit-worktree -- add`.
- Each wave unit: its scoped `npm run verify -- --changed` and `npm test -- FILE` for its tests, before its commit in its worktree.
- After the merge (and O1 or O2, and the tail), the [rebase onto `main`](../../meta/procedures/conducting.md#rebase-before-the-final-check), then one full `npm run verify` against the phase's baseline. A new test that reads a doc is recorded with `npm run test-doc-reads -- --write FILE…` before it.
- The final gate is the last phase's full `npm run verify`, passing with an empty baseline; neither `npm run build` nor `npm test` runs after it.
- No style gate: no unit edits `docs/grammar/`. No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`. No round-trip check: no unit edits `src/realize/` or adds doc examples.

### Commits

One commit per unit after its gate; U2 makes none (its table goes under decision 1 in O1's commit). Phase 1: U1, O1 (with the `AGENTS.md` row and U2's table under decision 1), the consolidation: three. Phase 2: U3, U4, U5, O2, A1 (if it adds tests), then the consolidation, or the deletion of this plan and the proposal when A1 reports no failures: five or six. Phase 3: one per fix unit, then the deletion. Messages start `who-knows-what U1:` (and so on; `who-knows-what phase 1:` for a consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Open decisions

None yet. The conductor logs its decisions here (autonomous and review later); a decision the user must settle goes into the proposal's **Open decisions**.
