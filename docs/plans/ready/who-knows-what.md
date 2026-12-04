# Who knows what: per-party knowledge views over the log

**Status:** READY, 2026-12-02. Decided 2026-12-02 (user, recommendations applied): (1) the view gives `told` access from narration for the closed list of shapes U2 finds, each with the channel its row names, counted only when the telling's reading is plain; (2) a said entry is a claim, never a belief; (3) a match bound through a pronoun into a turn outside the view is kept and marked `unseen`. When carried out, the rules live in a *Knowledge views* section of `docs/meta/interpreter.md` and this file is deleted.

**Related:** the log and matcher ([interpreter.md](../../meta/interpreter.md): [the log](../../meta/interpreter.md#the-log), [matching](../../meta/interpreter.md#matching), [the host](../../meta/interpreter.md#the-host), [the default verdict](../../meta/interpreter.md#the-default-verdict)); code [log.ts](../../../src/interpret/log.ts), [ask.ts](../../../src/interpret/ask.ts), [match.ts](../../../src/interpret/match.ts), [cli.ts](../../../src/interpret/cli.ts), the realizer's [meaning view](../../meta/realizer.md#meaning-view); grammar [vocative](/speech-moves#vocative), [past a period](/sentence-linkers#past-a-period), [evidentiality](/evidentiality#evidentiality), [second-hand and further](/evidentiality#hand-depth), [source](/evidentiality#source), [carrying a channel forward](/evidentiality#carry-forward), [holder](/holder#what-the-holder-covers). Consumers: `wizard-adventure.md` (witnesses, mysteries, `Entity.knows`), `knowledge-store.md`, `argument-map.md`, `ageben-agent.md`, `structural-search.md`.

**Depends on:** nothing unlanded. **Order:** spelling back a hand number (`th#N`) realizes only once `reading-realizer.md` lands its number unit (`lexReading:number:th` is a `noRule` gap today); until then U5 returns that gap. Both proposals edit `src/interpret/`, but not the same files (this one: `log.ts`'s `Turn` type, new `view*.ts`, `cli.ts`); the phase rebase handles the rest.

**Design authority:** *none*. Tooling only: no form or reading changes, and the parser's accept / reject behavior does not change. Decisions 1 to 3 choose what the view counts as access and what it reports, not what any form means.

## Problem

The matcher answers what a text says: `ask(question, log)` finds the claims that fit and the frames each sits under (*reported by Azozon, denied*). It cannot answer who is in a position to know a claim. Questions about a conversation often turn on that: where will Alazun look for the book that Azozon moved while Alazun was out; could Ahelan have heard; does Azozon know that Alazun lied. The wizard needs the same for its characters (what a witness can tell you, and how they know it), the agent and the knowledge store need it for whose belief an entry is, and an argument map needs it to tell a disagreement from a gap in what each side was told.

## Goals

1. `view(log, party)`: the turns a party has access to, each with how they came by it, read from the text where the text says it and from the host where it does not.
2. `askView(question, view)`: the matcher run over one party's view, each match carrying the access and the **evidence** the party would mark, the channel, source and hand depth the [evidentiality](/evidentiality#evidentiality) pages give for that route.
3. A spell-back of a view match as an Ageben line under the party's own evidence, through the realizer, for the wizard's witnesses and the familiar's hints.
4. One shared module beside `ask.ts`, with a CLI that probes many conversations in one run.

## Non-goals

- **Presence from what the text says** (*Alazun left the hall*). Following locative claims to decide who was in the room needs inference over world state, which is the [solver](../../meta/solver.md)'s; a host's witnesses cover the game meanwhile.
- **Belief.** The view says who had access to a claim, never that they believe it ([decision 2](#decisions)).
- Truth maintenance or retraction: the knowledge store and the solver own those.
- Reading a turn as the party would parse it alone. The log's one parse is the text's; a party's view selects from it.
- Adopting the view in the wizard, agent, knowledge store or argument map: each consumer's own proposal does that.
- Any new form, reading, or parser change.

## Design

### Parties

A **party** is a log speaker key plus the name it is called by. By default a speaker key that spells a name word (`alazun`) is called by that name, so a log written with Ageben names as speakers needs no map. A host passes `calledAs(term)` to map a call's party (through its antecedent, as `turnPersons` does) to a speaker key otherwise. A group call (`yazozonx`, [vocatives](/collectives)) reaches the named party; its associates have access only when the host lists them as witnesses.

### Access

Access is per turn, kept by the turn's index in the log, so turn persons and `listener(N)` ids stay as the whole log gives them.

| Access | Who | From |
|--------|-----|------|
| `said` | the turn's speaker | the log |
| `addressed` | each of the turn's addressees | `LogEntry.addressees`: the turn's own calls, else the speaker's last call, else the other of two speakers (decision D16 in `log.ts`; [past a period](/sentence-linkers#past-a-period): `zawan` in the next sentence is the one called, until the next call) |
| `heard` | a bystander who overheard the speech | the host: `Turn.witnesses`, `{ party, how: "heard" }` |
| `saw` | someone who saw what the turn reports (a narration line, a game event) | the host: `Turn.witnesses`, `{ party, how: "saw" }` |
| `told` | the receiver of a narrated telling | the text: the closed list of shapes U2 finds, when the telling's reading is plain ([decision 1](#decisions); phase 2) |

A turn that names no addressee (three speakers, no call yet) is its speaker's alone unless the host lists witnesses. This settles the idea's first question: the log already decides who a turn is for, and the grammar backs it.

### Evidence

Each match in a view carries the evidence the party would mark for it, by the [evidentiality](/evidentiality#evidentiality) rules. The speaker's channel is read from the match's frame path, carried frames included ([carrying a channel forward](/evidentiality#carry-forward)).

| Access | The speaker's channel on the reading | The party's evidence |
|--------|--------------------------------------|----------------------|
| `said` | any | the reading's own frames; nothing added |
| `addressed`, `heard` | LIVE or MEMORY | REPORTED, source the speaker, `th#2` ([second-hand](/evidentiality#hand-depth): told by someone who was there) |
| `addressed`, `heard` | REPORTED with `th#N` | REPORTED, source the speaker, `th#N+1` |
| `addressed`, `heard` | any other channel, or none | REPORTED, source the speaker, no hand number |
| `saw` | (the turn's words are a report of the event) | MEMORY |

A channel under a holder seam is the holder's, not the speaker's ([holder](/holder#what-the-holder-covers)), so a reading with a holder gets the *any other channel* row.

### Asking a view

`askView(question, view, host, options)` runs `ask` over the whole log and keeps the matches whose top reading's turn the party has access to, each with its access and evidence. The question is read against the whole log (`readQuestion`), because it is the asker's question about the party, not the party's own. The verdict does not change: a consumer hands the view's matches to the [default verdict](../../meta/interpreter.md#the-default-verdict) or its own.

- **Frames are never stripped.** A claim Azozon passed on from Ahelan stays under its REPORTED frame with Ahelan as source in Alazun's view, one remove deeper by the evidence table. This settles the idea's third question.
- **Stated belief stays apart.** What the text says someone believes ([holder](/holder)) is a claim in the log like any other; `ask` with a holder filter finds it. A holder claim that differs from what that holder's view answers is the false-belief case. The view supplies both sides and decides nothing.
- **Pronouns keep the log's binding.** A turn the party heard may resume a term from a turn they did not hear. The match stays, marked `unseen` with the turn the antecedent sits in ([decision 3](#decisions)), so a verdict or consumer can treat it as unknown.

Worked case, in English, house cast:

1. Azozon, calling Alazun: *The book is in the box.*
2. Azozon, calling Ahelan: *The book is on the shelf.*

`ask` over the whole log answers *where is the book?* with both places. Over `view(log, alazun)` it answers the box, `addressed`, with evidence REPORTED, source Azozon; over `view(log, ahelan)` the shelf. *Where does Alazun think the book is?* has no answer from the text: no holder claim says it, and the view is evidence for one, not a reading of one.

### Spell-back

`spellView(match)` builds the match reading's [meaning view](../../meta/realizer.md#meaning-view) (`project`), replaces the speaker's channel, source and hand members with the party's evidence, and realizes it. *The book is in the box* in Alazun's view spells as the claim under `thebam blazozon` (*according to Azozon*). It declines, with a reason, when the reading is nested (not a top reading), is not a statement (an ask force or a command), has a holder seam, or the realizer files a gap (the hand number, until `reading-realizer.md`'s number unit lands). Checked 2026-12-02: `zazozon thebam blazozon vudurul.` round-trips; `zazozon thebam blazozon throdol vudurul.` files `gap:noRule lexReading:number:th`.

### Where it lives

`src/interpret/view.ts` beside `ask.ts` (the idea's fifth question): every consumer asks the same thing, and a second copy would drift. Spell-back is `src/interpret/view-spell.ts`. The CLI is `reading.mjs`, beside its `log` and `ask` commands.

## Implementation plan

The work runs through subagents in two phases, and a third only when the audit finds failures. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends. Each unit is one item, briefed from earlier units' results (the view's exported API, the CLI's case format), not from their reports or diffs.

### Phases

- **Phase 1, view core and research.** Wave: U1, U2. After the merge, O1 (orchestrator). U1 writes code in new files plus one optional field on `Turn` in `log.ts`; U2 edits nothing, so the two share no file, and U2's probes use only the existing reader. The phase ends here because U4 builds on U2's findings: the shapes and verb roots decision 1 admits.
- **Phase 2, CLI, text access, spell-back.** Wave: U3, U4, U5. After the merge, O2 (orchestrator). Tail: A1. U3 edits `cli.ts` and its test (plus a new `cli-view.ts` if `cli.ts` would pass 800 lines), U4 edits `view.ts` and its test (plus a new `view-told.ts`), U5 adds `view-spell.ts` and its test, so no file is shared. None needs another's output: U3 calls `view` and `askView`, whose signatures U1 set, U4 changes only what `view` returns inside them, and U5 reads U1's evidence record. When A1 reports no failures, the proposal ends here.
- **Phase 3, fixes** (only when A1 reports failures). Wave: one fix unit per owning area (U3's CLI, U4's access, U5's spell-back, U1's core), up to four; then the proposal's deletion. A single failure of a few edits is fixed by the orchestrator at the end of phase 2 instead.

### Units

**U1 View core.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Add `src/interpret/view.ts` per [parties](#parties), [access](#access), [evidence](#evidence) and [asking a view](#asking-a-view): the `Party` type and the default name matching, with a `calledAs` option; `view(log, party, options)` returning each accessed turn's log index, access kind (`said`, `addressed`, `heard`, `saw`) and the speaker it came from; `evidence(match, access)` per the evidence table, reading the speaker's channel (`overlay:evidential:th`, its `values.gloss`, the `hosted` source), hand number (`lexReading:number:th`) and holder frames from the match's frame path, carried frames included; `askView(question, view, log, host, options)` as `ask` filtered to the view, each match with its access and evidence. Add the optional `witnesses?: { party: string; how: "heard" | "saw" }[]` to `Turn` in `log.ts` (it already reaches `LogEntry` through `{ ...turn }` in `appendTurn`, `reread` and `addressed`). Tests in `src/interpret/view.test.ts` for each access row, each evidence row (a speaker's LIVE, MEMORY, REPORTED `th#2`, REPORTED alone, no channel, a holder seam, a carried channel), a three-speaker log with no call, a group call, both witness kinds, and the worked case written in Ageben. Report the exported names and signatures for U3, U4 and U5.
**May edit:** `src/interpret/view.ts`, `src/interpret/view.test.ts`, `src/interpret/log.ts` (the `Turn` type only).

**U2 Research: access the text states.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Find every construction by which a text, outside the turn structure, states that someone said, was told, saw or heard a claim. Start from these and widen with `node scripts/find.mjs` by root and construction: the tell verb with a receiver and a clause (`zazozon vezuyol balazun darl zodozel veruvol.`, *Azozon tells Alazun that the dog runs*); a REPORTED source, which says the source said it (`zalazun thebam blazozon vudurul.`); an evidence clause ([evidence clause](/evidentiality#evidence-clause)); perception verbs with a clause content; written and quoted speech ([spans as words](/spans-as-words), [inside a quote](/quote-contents)). For each shape, give one doc example, its reading (verb root, roles, where the content sits) from one batched `npm run -s reading -- --file` run, who gains access, with what channel, and the grammar sentence that says so. Then the counter-cases that must not give access: the telling denied (`u`), under MAY, under a holder, NOTIONAL, in a question or a command, in a condition. Report as a table, plus the list of verb roots in one line, at most 500 words. Probe in one batch file; re-probe only surprises.
**May edit:** none.

**O1 Meta note, first part** (*orchestrator*).
After the merge, add a *Knowledge views* section to `docs/meta/interpreter.md`, after *Matching*: parties, the access table, the evidence table, `askView`, the three bullets of [asking a view](#asking-a-view), and the exported names from U1's report. Add *knowledge views* to the `interpreter.md` row of `AGENTS.md`'s editor-notes table. Copy U2's table (shapes, verb roots, channels, counter-cases) under decision 1 in this proposal, dropping any row with no grammar sentence behind it; a dropped row the goals need is a stop-and-alert finding. One commit.
**May edit:** `docs/meta/interpreter.md` (the new section), `AGENTS.md` (that row), this proposal.

**U3 CLI.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
In `reading.mjs`: the `log` command also prints each turn's addressees (`by` and who); a log line `+ alazun heard, ahelan saw` right after a turn adds witnesses to it; `ask --as PARTY` asks over that party's view and prints each match's access and evidence; a new `view FILE PARTY` prints the party's accessed turns with their access and, per reading, the evidence. A `--cases FILE` mode reads several conversations separated by `===` lines, each followed by `? PARTY: question` lines (or `? *: question` for the whole log), and prints one block per case, so a probe of many conversations is one run. Update the usage text. Tests in `cli.test.ts` for each command, the witness line and `--cases`. When `cli.ts` would pass 800 lines, put the new commands in `src/interpret/cli-view.ts`.
**May edit:** `src/interpret/cli.ts`, `src/interpret/cli-view.ts`, `src/interpret/cli.test.ts`.

**U4 Access the text states, and unseen antecedents.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per decision 1: add `told` access for the shapes and verb roots in U2's table under decision 1 (copied into the brief), counting a telling only when its reading is plain by the [default verdict](../../meta/interpreter.md#the-default-verdict)'s test (every frame on its path passes the pass-through list, no unsettled pair, no switch); the party the row names gets the content reading with the channel the row names. Per decision 3: a match whose binding goes through a pronoun whose antecedent sits in a turn outside the view carries `unseen` with that turn's index. Per decision 2, nothing marks belief. Tests for each, including every counter-case in U2's table.
**May edit:** `src/interpret/view.ts`, `src/interpret/view-told.ts`, `src/interpret/view.test.ts`.

**U5 Spell-back.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Add `src/interpret/view-spell.ts` per [spell-back](#spell-back): `project` the match's reading, replace the speaker's channel, source and hand members with U1's evidence record (the REPORTED frame shape is the one `npm run -s realize -- view 'zazozon thebam blazozon vudurul.'` prints), call `realize`, and return the line or a decline reason (nested, not a statement, holder seam, or the realizer's gap key). Never edit `src/realize/`: a missing realizer rule is a decline with its gap key, and a rule this needs that no other proposal plans is a stop-and-alert finding. Tests in `src/interpret/view-spell.test.ts`: a plain statement heard, a LIVE statement heard (declines with `lexReading:number:th` until `reading-realizer.md`'s number unit lands; the test asserts whichever holds and names the gap), a `said` match, each decline.
**May edit:** `src/interpret/view-spell.ts`, `src/interpret/view-spell.test.ts`.

**O2 Meta note, second part** (*orchestrator*).
After the merge, add to *Knowledge views*: `told` access with its shapes, the `unseen` mark, that the view marks no belief (decision 2, with its reason), spell-back and its declines, and the CLI commands with the `--cases` format. One commit.
**May edit:** `docs/meta/interpreter.md` (that section).

**A1 Audit** (tail of phase 2).
Agent `proposal-worker` (fresh, has seen none of U1 to U5), `model: opus`, effort `high`.
Write 12 to 15 conversations in one `--cases` file, using house cast names as speaker keys, covering: calls and carried calls, two speakers with no call, three speakers with no call, a group call, both witness kinds, a channel chain (LIVE, then retold, then retold again), a carried channel, a holder claim beside the holder's own view (the false-belief case), a reply that resumes a term from a turn the party missed, and the narrated shapes decision 1 admitted with their counter-cases. Run `npm run -s reading -- view --cases <file>` once and check each answer against this proposal's [design](#design), as copied into the brief. For spell-back, add cases to a new test file and run it. Sort each failure by owning area (core, access, evidence, CLI, spell-back) and report it with its conversation and output. Fix nothing; add the passing cases as tests.
**May edit:** `src/interpret/view-audit.test.ts`.

Phase 3's fix units (*F-core*, *F-access*, *F-cli*, *F-spell*) are each `proposal-worker`, `model: opus`, effort `high`, briefed with A1's failures for their area and the failing cases, adding each as a test that fails before the fix. Each may edit its own area's files from the units above, plus `src/interpret/view-audit.test.ts` for the one unit that owns a failing case there (the plan names it then, so no two share it).

### Rule digest (pasted into every brief)

> - Read `AGENTS.md` first; it routes. This is tooling: never change a form, a reading, or what the parser accepts.
> - A view selects from the log's one parse and readings; it never re-parses a turn for a party and never strips a frame from a reading.
> - Access: `said` (speaker), `addressed` (`LogEntry.addressees`, never the call frames directly), `heard` / `saw` (host witnesses on `Turn`), `told` (text, only as the brief's decision says). A turn with no addressee is the speaker's alone.
> - Evidence follows the evidentiality pages: heard from a LIVE or MEMORY speaker is REPORTED from that speaker, `th#2`; from REPORTED `th#N`, `th#N+1`; otherwise REPORTED with no number; `saw` is MEMORY. A channel under a holder is the holder's.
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
- After the merge (and O1 or O2, and the tail), the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check), then one full `npm run verify` against the phase's baseline. A new test that reads a doc is recorded with `npm run test-doc-reads -- --write FILE…` before it.
- The final gate is the last phase's full `npm run verify`, passing with an empty baseline; neither `npm run build` nor `npm test` runs after it.
- No style gate: no unit edits `docs/grammar/`. No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`. No round-trip check: no unit edits `src/realize/` or adds doc examples.

### Commits

One commit per unit after its gate; U2 makes none (its table goes under decision 1 in O1's commit). Phase 1: U1, O1 (with the `AGENTS.md` row and U2's table under decision 1), the consolidation: three. Phase 2: U3, U4, U5, O2, A1 (if it adds tests), then the consolidation, or this proposal's deletion when A1 reports no failures: five or six. Phase 3: one per fix unit, then the deletion. Messages start `who-knows-what U1:` (and so on; `who-knows-what phase 1:` for a consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Decisions
<a id="decisions"></a>

Decided by the user 2026-12-02, each the recommendation. Later decisions a unit raises are logged here per the [proposal procedure](../../meta/procedures/proposals.md#open-decisions).

1. **Access the text states.** The view gives `told` access from narration for a closed list of shapes, each with the channel its row names: a telling with a receiver and a clause content (`zazozon vezuyol balazun darl zodozel veruvol.` gives Alazun the content), a REPORTED source (`thebam blazozon` gives Azozon a `said` entry), and perception verbs with a clause content, as U2 finds them. A telling counts only when its reading is plain by the default verdict's test. Why: stories are mostly narrated, so without it a view helps only dialogue logs, and a closed list with a grammar sentence per row keeps the view from guessing. Rejected: the tell verb alone; no text access at all. O1 copies U2's table here.
2. **A plain statement is not its speaker's belief.** A said entry is a claim, never a belief; belief comes only from a holder or a stance. Why: what is not stated stays empty, and *Azozon said* stays apart from *Azozon thinks*, the distinction the bias-awareness theme of [purpose](/purpose) rests on. Rejected: a firm plain statement marking belief.
3. **A pronoun bound into a turn the party missed.** Turn 1 (Azozon to Ahelan): *Alazun has a cat.* Turn 2 (Azozon to Alazun): *It is black.* In Alazun's view, *is Alazun's cat black?* still matches through the log's binding, marked `unseen` with the turn the antecedent sits in. Why: the binding is the text's and the match is real; the mark lets a verdict or consumer treat it as unknown. Rejected: no mark (overstates what the party knows); dropping the match (hides what the text says).
