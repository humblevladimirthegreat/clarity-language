# Agent ideas

**Status:** READY, 2026-12-19. Written at the user's request; decided 2026-12-19: each idea a story takes is deleted from the folder, a ruling or decision story carries the refill's recommendation, a big new feature is one story of its own, and a refill may write more than 5 stories; decided 2026-12-22: the refill takes the root-cause ideas too, as stories of the kind `root-cause`; decided 2026-12-23: an idea a done story names but did not take is in scope; decided 2026-12-23: the refill settles the choices of `root-cause` and `ruling` stories by its own recommendation, and both kinds are `auto`; decided 2026-12-23: a refill groups and does not check, and the phase owner that builds a story checks first whether each idea still holds.
**Standing:** stories 12
**Parallel:** yes
**Related:** [ideas.md](../../../.runner/node_modules/story-runner/docs/ideas.md), [backlog.md](../../../.runner/node_modules/story-runner/docs/backlog.md), [standing-epics.md](../../../.runner/node_modules/story-runner/docs/standing-epics.md), [planning.md](../../../.runner/node_modules/story-runner/docs/planning.md)
**Design authority:** the grammar rows and the page that teaches each (`docs/grammar/`, `src/grammar/`); a reading no page states is settled as [settling a decision](../../../.runner/node_modules/story-runner/docs/decisions.md#settling-a-decision) says, for the user to look over afterwards

## Charter
<a id="charter"></a>

Turn the ideas in `docs/backlog/ideas/agent-created/` and `docs/backlog/ideas/root-cause/` into stories, so both folders drain instead of growing. A root-cause idea names one cause that several fixes made one case at a time share, and the general change that would end them. The ideas in `agent-created/` were written by AI processes (a follow-ups refill's leftovers, a story's cut-back leftovers) and most of them stopped where an unattended run cannot go on: a reading no grammar page states, or a call the retros tiered *needs-user* (spending, worker counts, the runner's machinery, a check made weaker). So each story lays out the options, their effect on the learner or the user, and a recommendation. A `root-cause` or `ruling` story takes the recommendation and is built without asking ([decisions the refill settles](#settled-decisions)); a `decision` or `feature` story's first phase parks on the user's pick.

It covers every idea file directly in `docs/backlog/ideas/agent-created/` that no open story and no epic names and no story under `docs/backlog/done/` took, and every one directly in `docs/backlog/ideas/root-cause/` that no open story, no epic and no handoff in `docs/plans/active/` names. A done story took an idea when it lists it under its **Ideas:**. A mention elsewhere in a done story never leaves an idea out: the story may name it only to say that it waits for a later refill, or, for a root-cause idea, because it wrote it. It covers none that a line under *Turned down* names. That includes a big new feature filed there: it stays in scope and gets a story of its own. It does not cover:

- **Optimization tips** in `docs/backlog/ideas/optimization/`: S4 of `optimization.md`'s refill takes them.
- **Ideas in `docs/backlog/ideas/` itself**: those are the user's to turn into epics.

## Kinds
<a id="kinds"></a>

A story is `auto` only when its kind's tier is `auto`, it meets its kind's rules, and it touches nothing on the always-review list.

| Kind | Tier | Effort | Rules |
|------|------|--------|-------|
| `ruling` | auto | high | ideas that need a reading no grammar page states, grouped by subsystem (knowing, solver, speech acts, relations, …), at least 3 rulings a story unless one idea is all a subsystem has; each ruling with its options, the effect of each on a learner, the refill's recommendation, and the batched `parse.mjs` and `reading.mjs` probes behind it; the recommendations are taken ([decisions the refill settles](#settled-decisions)), and the story makes the row change with its page per [settling a difference](../../meta/grammar-tables.md#settling) |
| `decision` | review | high | ideas a retro tiered *needs-user*, or that change spending (models, efforts, workers, budgets), the runner's machinery, or weaken a check; grouped by subsystem, at least 3 a story unless one idea is all a subsystem has; each decision with its options, the effect of each on the user's runs, and the refill's recommendation; phase 1 parks on the user's choices |
| `feature` | review | by the idea | one big new feature: an idea needing more than about 2 phases, or a capability the repo does not have; one idea a story, its Problem and Sketch carried over, its open questions listed as the story's decisions with a recommendation each; `size` from its clusters by [sizing](../../../.runner/node_modules/story-runner/docs/planning.md#phases), never `null` when the sketch names each change |
| `root-cause` | auto | high | the general change a root-cause idea names, one cause a story; the story lists the fixes made so far and the cases still open, as the idea gives them, and the open stories the change would trim or replace; its first decision is the general change against carrying on case by case, comparing the phases each would take, with the refill's recommendation, which is taken ([decisions the refill settles](#settled-decisions)); `size` from its clusters by [sizing](../../../.runner/node_modules/story-runner/docs/planning.md#phases) |
| `solver-row` | auto | high | a solver or interpreter row for a reading a grammar page already teaches, the page's sentence quoted verbatim in the story; `npm run engine-diff -- --diff` changes only the story's rows; `npm run round-trip -- --check` and `npm test` pass; no `docs/grammar/` edit |
| `tooling` | auto | medium | a change under `scripts/` that touches nothing on the always-review list and whose idea settles every choice; `npm test` and the tool's own check pass |
| `measure` | review | medium | a paid eval or a paid run that answers an idea's question (an English helper eval, a fresh-reader test, a frequency estimate); the story names the run, its estimate and what each result would decide |

**Always review:** a change to any output, the runner's machinery (`.runner/node_modules/story-runner/src/run-queue.ts`, `.runner/node_modules/story-runner/src/lib/run-queue-*.ts`, `.runner/node_modules/story-runner/src/conduct.ts`, `.runner/node_modules/story-runner/src/lib/plan-paths.ts`, `.runner/node_modules/story-runner/src/optimize.ts`, `.runner/node_modules/story-runner/src/runner-ui.ts`, `.runner/node_modules/story-runner/src/runner-ui/`, `.runner/node_modules/story-runner/src/lib/runner-lock.ts`, `.runner/node_modules/story-runner/src/lib/runner-status.ts`, `.runner/node_modules/story-runner/src/lib/runner-launch.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check. For a `ruling` or `root-cause` story, two things are not on the list: an edit to `docs/grammar/` that states a reading the story settles or a page already states, and a change to an engine's output that the story names. `data/` stays on it. For these two kinds the auditor also sets the effort `xhigh` where it fits; `max` stays the user's.

### Decisions the refill settles
<a id="settled-decisions"></a>

In a `ruling` or `root-cause` story the refill takes its own recommendation on each decision whose [class](../../../.runner/node_modules/story-runner/docs/decisions.md#decision-classes) is autonomous or review later:

- **High or medium confidence:** it takes the recommendation.
- **Low confidence:** one `researcher` looks into it first; then the refill decides and marks the decision *flagged*.
- **Where it goes:** under the story's `## Decisions settled`, with its options, class, confidence, pick and reason. It never goes under **Open decisions**, where an unanswered item keeps the story from running.
- **The record:** the phase owner that builds a review-later or flagged decision gives it its own commit and its line of the agent decisions ledger ([settling a decision](../../../.runner/node_modules/story-runner/docs/decisions.md#settling-a-decision)), so the user can look it over and revert it alone.

A blocking decision is the user's at any confidence here (one that contradicts `design-decisions.md`, makes a parse ambiguous, touches phonology or a psychological theme, drops promised work): it goes under **Open decisions**, and its story is `review`. Where one decision of several is blocking, give it a story of its own, so the rest can run.

A story's proof commands are its Definition of Done: its phase owner runs each before it reports `DONE`. A story under `src/` runs `npm run engine-diff -- --save --reuse` before and `npm run engine-diff -- --diff` after, `npm run round-trip -- --check` and `npm test`; a story that edits `docs/grammar/` runs `npm run build`.

## Turned down
<a id="turned-down"></a>

- 2026-12-20, `recall-write-gate-decision`, `decision`: the user's word, 2026-12-20: no gate on english-helper-recall --write-baseline while --check is deferred
- 2026-12-22, `decisions-hook-form-row`, `decision`: Folded into forms-spelling-code-types: the word parser reads a hook word's members by its own inventory, so hookShape and the decoded-form step-around go, and HookForm.1 keeps its code value.

## Refill
<a id="refill"></a>

**Effort:** xhigh

The effort is above `high` because the refill settles decisions itself ([decisions the refill settles](#settled-decisions)), and the auditor checks a story's rules and evidence, not whether its ruling is right.

Agent ideas refill `{story}` reads the idea files in `docs/backlog/ideas/agent-created/` and `docs/backlog/ideas/root-cause/` and turns them into at most **Standing:**'s `stories` stories of this epic, deleting each idea a story takes. Every story costs the same overhead however many ideas it holds (an audit or the user's review, a phase owner's start, a retro, a merge), so the refill groups the small ones and fills each story; only a `feature` or a `root-cause` story stands alone, on one feature or one cause.

Terms are the backlog's (`.runner/node_modules/story-runner/docs/backlog.md`, `.runner/node_modules/story-runner/docs/standing-epics.md`): epic, story, **standing epic**, **refill**, **kind**, **audit** (`auto` or `review`). Procedure: `backlog#stories` and `backlog#commands-and-checks`; `read-ageben#parsing` for the probes.

**It groups and does not check.** Whether an idea's Problem still holds is checked by the phase owner that builds its story, before anything else ([checking a refill's items](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items)): other stories land between the refill and the build, and that owner reads the same code anyway. So the refill works from the ideas' text and spends its reading on the decisions it settles. It searches neither the code nor `git log` for a fix, opens no source file, looks up no line numbers, and writes no steps for a change: each story's **Files:** come from the ideas' text and `npm run -s outline`. It reads no done story as a model, since step 3 of [the stories](#the-stories) and `npm run -s procedure -- backlog write-story` hold the shape.

An idea the refill does not write stays in its folder: the next refill reads it again, so this epic keeps no list of ideas left out.

### The ideas

1. List the idea files directly in `docs/backlog/ideas/agent-created/` and `docs/backlog/ideas/root-cause/`. Read `agent-ideas.md#kinds` and `agent-ideas.md#turned-down`, and the open stories of every epic (`npm run -s backlog -- graph`, then read the stories whose names suggest an overlap). Leave out, and leave in its folder, each idea `agent-ideas.md#charter` does not cover: one that an open story, an epic or a line under *Turned down* names, one in `agent-created/` that a story under `docs/backlog/done/` lists under its **Ideas:**, and one in `root-cause/` that a handoff in `docs/plans/active/` names.
2. **Take each Problem as written**, with no check of its own and no subagent for one. An idea is *stale* only when something this refill reads for another reason shows that it is settled: a story read in step 1, or a probe of step 4.
3. **Classify** each idea as one kind of `## Kinds`. An idea that is really two (a ruling and the build after it) is the kind of its first step. An idea from `root-cause/` is the kind `root-cause`. Ideas that share one cause, a list that grows a case per idea or a mechanism each works around, are one `root-cause` story together, whichever folder they came from.
4. For each `ruling` idea, gather every form its options cite and check them in one `node scripts/parse.mjs` call and one `node scripts/reading.mjs` call for the whole refill. Write the recommendation from the probes and the owning section's agent summary (`npm run -s outline -- --summaries`), weighing options by their effect on the learner per `AGENTS.md`'s *Evaluating ideas*.

### The stories

1. **Group** the ideas by kind, then by subsystem. Two stories never edit the same file. A story of grouped ideas has `size` at most 2; a `feature` or a `root-cause` story is sized by its clusters.
2. **Rank** the stories best first: a `ruling`, `decision` or `root-cause` story that other ideas or open stories wait on (for a `root-cause`, open stories that would add more cases), then `solver-row` and `tooling`, then the other `root-cause` stories, those whose ideas name the most cases first, then the other `ruling` and `decision` stories, then `measure`, then `feature` from the smallest down. Write at most **Standing:**'s `stories`; the cap is a ceiling, not a target.
3. **Write** each with `npm run backlog -- new <id> --epic agent-ideas.md --kind K --audit auto|review --areas A,B --effort E`, after checking the id is free in `docs/backlog/stories/` and `docs/backlog/done/`. The areas follow `backlog.md#areas`, each area the story changes in substance. The effort is the one its hardest idea needs, by `planning.md#choosing-effort`, never below the kind's in `## Kinds`. Add `--after` each open story of another epic that edits the same file, and `--cloud` when the [`cloud` field](../../../.runner/node_modules/story-runner/docs/backlog.md#frontmatter-fields) allows. When the scope is known, set `size` in the written file's frontmatter before the commit, as [the `size` field](../../../.runner/node_modules/story-runner/docs/backlog.md#frontmatter-fields) says (`new` takes no size). Never pass `--priority`: the auditor sets an `auto` story's, and the user a `review` story's. Write the body after the frontmatter: one sentence on what the story does, then *Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*; **Ideas:** each idea's file name, its title, and its Problem and Sketch quoted verbatim, since its file is deleted; for a `ruling` or `root-cause`, a `## Decisions settled` section (`agent-ideas.md#settled-decisions`); for a `decision` or `feature`, or a blocking decision, an **Open decisions** section, a numbered list in [the shape](../../../.runner/node_modules/story-runner/docs/decisions.md#open-decisions) the conductor's page gives, each with its options, their effect, and **Recommended:** the refill's pick and why; every question for the user goes under that section, never under another heading; **The change.** a sentence or two for each idea whose decisions change its Sketch, saying what is built under the picks, and for a decision left to the user what another option would change; **Files:** the files the ideas name; and a `## Definition of Done` as `- ` bullets: *every idea is built, or listed under `## Dropped` with its reason*, the kind's proof commands, and `npm run verify -- --changed` once, last.
4. Write `docs/plans/run-state/{story}/S.md` with three sections, each idea by its folder and file name (`root-cause/x.md`): `## Written` (a `### <story id>` per story with its ideas), `## Stale` (each idea dropped, with the story or the probe that shows it settled), and `## Left` (the ideas not written for rank, and those left out in step 1 of the ideas, each with why). Write `None.` under an empty section.
5. Run `npm test -- .runner/node_modules/story-runner/src/backlog.test.ts`, and commit the stories and `S.md` as `{story} S: write N stories from M ideas`.

### The clean-up

1. `git rm` every idea file `S.md` lists under *Written* or *Stale*, and no other. Leave each idea under *Left*.
2. For each file removed, run `git grep -n '<name>' -- ':!docs/backlog' ':!docs/plans'` with its file name (`page-refs` reads no idea) and fix any link to it, naming the story that took it by filename in backticks.
3. Run `npm test -- .runner/node_modules/story-runner/src/backlog.test.ts` again, and commit as `{story} C: remove N ideas the stories took`. Then run `npm run verify -- --since main` once, for the whole branch: no `--changed` comes before it, since it checks the same files.

The refill fixes nothing itself: it writes stories and run-state files, removes the idea files its stories took, and probes in `tmp/scratch/`. It never edits `AGENTS.md`, anything under `.claude/`, `data/`, `docs/grammar/`, `src/` or `scripts/`, `package.json`, or this epic, never writes into `docs/backlog/ideas/agent-created/` or `docs/backlog/ideas/root-cause/`, and never links to a file under `docs/backlog/` or `docs/plans/`: it names it by filename in backticks. No style pass, recall check or checkpoint work. The owner's final report ends with the line `refill: written N, auto N, stale N, left N`, and names, story by story, each decision the refill settled, flagged ones first, and each one the user is still asked for.

### Definition of Done

- `docs/plans/run-state/{story}/S.md` names every idea file the refill read, under *Written*, *Stale* or *Left*, and is committed with the stories it names.
- The refill wrote at most **Standing:**'s `stories` stories, each of one kind of `## Kinds`, no story of grouped ideas with `size` over 2 but a `root-cause`, and no two of them naming the same file under **Files:**.
- Every story the refill wrote has `priority: null`, an `audit` label its kind's tier allows, its ideas' Problems and Sketches quoted, the sentence that says phase 1 checks them, a recommendation for each decision it settles or asks, no unanswered **Open decisions** item in an `auto` story, and a `## Definition of Done` that lets an idea be built or dropped with its reason; no `auto` story names a file on the always-review list, but for what `## Kinds` takes off it.
- No idea file `S.md` lists under *Written* or *Stale* remains in `docs/backlog/ideas/agent-created/` or `docs/backlog/ideas/root-cause/`, and every one under *Left* does.
- `npm test -- .runner/node_modules/story-runner/src/backlog.test.ts` and `npm run verify -- --since main` pass after the last edit.
