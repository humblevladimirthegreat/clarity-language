# Conducting (editors)

How a **phase owner** builds a story: each phase is one session that maps what is still open in the story's Definition of Done, works through it in its own context, commits, settles the decisions its class allows, and hands what is left to the next phase in the **handoff**. In a run the owner is the `phase-owner` agent, which the [queue runner](queues.md#the-phase-owner) or a [runner session](runs.md) starts; the session the user talks to owns a phase the same way, with the user there to settle decisions at once ([in a session](#in-session)). What an epic or a story holds is [planning.md](planning.md). Grammar pages must **not** link here or mention `docs/backlog/` or `docs/plans/`. A loose spec that nobody has made an epic of yet is an **idea**, written per [ideas.md](ideas.md) without reading this page.

| Task | Load it with `npm run -s procedure -- conducting <task>` when you |
|------|------|
| `own-phase` | start a phase as its owner: preflight, the work map, the baseline and checks |
| `run-leaf` | hand a leaf or a specialist to a subagent, then merge what it made |
| `settle-decision` | settle an open decision as the phase owner, or write one up for whoever settles it |
| `apply-user-decision` | apply the recommendations the user accepted, or record the user's answer in a parked story |
| `log-decision` | class a decision you leave open in a handoff or an epic |
| `audited-epic` | class or settle a decision of an audited epic, or write its ledger line |
| `commit` | commit your work, or fence a tool's large rewrite |
| `rebase` | rebase a story's branch onto `main`, or settle a rebase conflict |
| `hand-off` | end a phase that leaves work: the handoff, its check, the report |
| `land-story` | end the phase in which the story's Definition of Done holds, or end a story for good with work left |
| `cap-cut` | own the last phase the runner's `phaseCap` allows (`conduct --final`), or cut a story there at a landable cluster end |
| `resume` | take up a story from its handoff, or where a stop left it |
| `in-session` | own a phase as the session the user talks to, which has no agent file |

## Folders and links
<a id="folder-and-links"></a>
<!-- when: task=apply-user-decision, settle-decision, own-phase, hand-off, land-story, resume -->

| Folder | Holds | Status keyword |
|--------|-------|----------------|
| `docs/backlog/ideas/` | loose specs ([ideas.md](ideas.md)) | `IDEA` |
| `docs/backlog/ideas/agent-created/` | ideas an AI process wrote with minimal human input (little more than approval) that change little: follow-up refills, leftovers cut back from a landed story; a new feature goes in the root ([ideas.md](ideas.md)) | `IDEA` |
| `docs/backlog/ideas/root-cause/` | root-cause ideas: one cause that several fixes made one case at a time share ([ideas.md](ideas.md#folder-and-links), [same fix again](#same-fix-again)) | `IDEA` |
| `docs/backlog/epics/<name>.md` | epics: `REFINING` has a decision open that the user settles (a runner's blocking decision changes no keyword, but parks the epic in the [store](backlog.md#story-state-files)), `READY` has none (the [Definition of Ready](planning.md#definition-of-ready)) | `READY` or `REFINING` |
| `docs/backlog/rejected/` | ideas and epics turned down | `REJECTED` |
| `docs/backlog/stories/<id>.md` | stories not done, each a part of an epic or a lone story ([backlog.md](backlog.md)) | none |
| `docs/backlog/done/<id>.md` | done stories ([Definition of Done](planning.md#definition-of-done)) | none |
| `docs/plans/active/<id>.md` | a story's handoff, from its first phase's preflight until its Definition of Done holds ([the handoff](#consolidate)) | `IN PROGRESS` |
| `docs/plans/run-state/<id>/` | a story's run state, kept between sessions ([runs.md](runs.md)) | none |

A story's status and priority, an epic's priority, and a run's state are in no tracked file: they are in the [store](backlog.md#story-state-files), written only by its commands. Move a file between folders with `git mv`, never by copying. An epic's Status keyword changes from `REFINING` to `READY` when the user settles its last open decision, and back to `REFINING` when a phase finds a new one outside a run ([stop and alert](#stop-and-alert)).

**Do not link to epics, stories or handoffs.** Files move between these folders; a markdown link to one will break. If another editor note must name one, use a backtick filename (`diphone-tts.md`), never a markdown link whose target is a file under `docs/backlog/` or `docs/plans/`. The same rule applies in grammar, meta, examples, `AGENTS.md`, `TODO.md`, and **other epics, stories and handoffs**. A story or handoff cites its epic's design as a backtick file and anchor, `` `name.md#id` ``, which names the file and not its folder.

Epics, stories and handoffs may link **out** to `docs/grammar/`, `docs/meta/`, `data/`, and code. They are not where a built design lives: what a story lands is absorbed into grammar or meta, and the epic is deleted once every story of it has landed ([a story that lands](#a-plan-that-lands)), or rejected.

## Owning a phase
<a id="phases"></a>
<!-- when: task=own-phase, in-session -->

A phase is one owner's session. It ends when the story's Definition of Done holds ([a story that lands](#a-plan-that-lands)), when the context hook warns or the next cluster would not fit ([handing off](#consolidate)), or when a decision is the user's ([stop and alert](#stop-and-alert)). The rules for choosing work, closing each file you open, handing off at a cluster boundary and handing off leaves are the *Choosing your work* section of `.claude/agents/phase-owner.md`; the session the user talks to reads that section too. A **cluster** is a set of open Done items that share files. A file the owner finished is **closed**, and no later phase reopens it, except to fix it when a later cluster shows it is wrong (a failing test, a bug); the owner fixes it there and names it under **Incidents**.

**Preflight.** Phase 1 starts with no handoff. When its story quotes the items or ideas of a refill, the owner [checks them](#check-items) first. Before its first edit, the owner writes the work map into the handoff (`docs/plans/active/<id>.md`, with the sections of [the handoff](#consolidate)) and lists under it the decisions the story leaves open, each with its [class](#decision-classes). It looks for the user's decisions first, in the story, its epic and the pages they name; until those are settled it maps code with `grep` and `outline`, and reads a body only where a decision turns on it. When one is the user's, it parks then ([stop and alert](#stop-and-alert)), before any work the answer could waste. The map's file list is the story's [footprint](slots.md#footprints) once it is committed, so the owner commits the handoff before its first edit. The map marks each cluster `landable` or `not landable (<reason>)` ([landable cluster ends](#cap-cut)), and the order of the clusters puts landable ends early where it can, so the last phase the cap allows cuts at one rather than hunting for one. With the map made, the owner forecasts the phases from its clusters' sizes (`outline --cluster`) plus the [fixed phases](planning.md#phases) that apply. When `size` is `null`, or the forecast differs from it as [the trigger](planning.md#phases) measures, it resizes its own story with `npm run backlog -- resize`, the reason naming the clusters, their sizes and the cost that drove the forecast. When the forecast passes [`phaseCap`](queues.md#standing-keys), it parks then, before any edit, with the phase cap's one decision: to split the work into stories of their own, the recommendation naming which clusters each takes, split at landable cluster ends so that each new story starts and ends where a branch would merge, or to raise `phaseCap`; the map stays in the handoff. It resizes no other story. When the work list is three or more cases of one recipe, each touching more than one file, the map names the general change that would settle them all, and the owner chooses between it and one case at a time before any case is built. That choice is autonomous ([decision classes](#decision-classes)), and goes under **Decisions settled** with its reason.

**A later phase** reads the story, the handoff and the files of its own clusters. It never rereads a file the handoff lists as closed, and uses the handoff's **Facts** instead; a fact it finds missing goes under **Incidents** in its report, so the retro's file-closure measure has its cause. Before its first edit it runs [the approach check](#approach-check) when the handoff names a root-cause idea that no check has judged, or when it starts past the forecast.

**The context hook.** In a run, `PHASE_OWNER_CONTEXT` sets the threshold, and the [context hook](queues.md#the-context-hook) warns the owner once when its context passes it. The owner then finishes the cluster it is in, runs its tests, commits, rewrites the handoff and stops; it starts no new cluster after the warning.

### Checking a refill's items
<a id="check-items"></a>
<!-- when: task=own-phase, in-session -->

A story of the standing epic `follow-ups.md` or `agent-ideas.md` quotes items or ideas as they were found. Its refill grouped them and did not check them ([the refill's work](standing-epics.md#refill-work)). So phase 1 first checks whether each one still holds, and maps only those that do. The check reads what it needs for that answer and no more: the names the item gives (`grep -n`, `git log --oneline -5 -- <file>`), and one batched call of each Ageben tool (`parse.mjs`, `reading`, `realize -- view`) for the whole story. For a root-cause idea it finds whether the general change has landed and which cases are still open (`git log -S` at the site). The story gives no steps for a fix, so the owner works each one out when its cluster starts.

Each item goes one of three ways:

- **It holds,** and goes on the map.
- **It is dropped:** it is already fixed, another story covers it, it repeats another item, or what it describes does not happen.
- **It is sent on:** it holds, but this story should not do it. The story goes on without it and does not park. What is sent on is written anew with what the owner found, an idea under a file name of its own, since a refill passes over an item or an idea file that a story already names:
  - One that needs a blocking decision ([decision classes](#decision-classes)), or more than about one phase on its own, becomes an idea in `docs/backlog/ideas/agent-created/` ([ideas](ideas.md#what-an-idea-holds)).
  - In an `auto` story, one whose fix would touch the always-review list of the epic's `## Kinds` waits for a story the user reviews: an item goes to the end of `## Items` in `docs/backlog/follow-ups.md`, and an idea to `docs/backlog/ideas/agent-created/`.

The owner still parks ([stop and alert](#stop-and-alert)) on a decision the story lists under **Open decisions**, and on a blocking one that all of its work waits on.

**The record.** The owner adds a `## Dropped` section to the story, before its `## Definition of Done`, with a bullet for each item dropped or sent on: its first words, then the commit or the output that settles it, or where it went. The quoted item stays as it is, word for word, since the runner clears `docs/backlog/follow-ups.md` by the quote. A Done item counts what `## Dropped` lists as done. The story is committed with the handoff. An item that a later cluster finds settled goes there too. When nothing is left, the story lands with that record alone.

### Quiet verification
<a id="quiet-verification"></a>
<!-- when: task=own-phase, run-leaf -->

At the start of each phase the owner starts `npm run verify -- --baseline --reuse --snapshot` with `run_in_background` and a Bash timeout of 3600000 ms, adding `--harness` when the story's Definition of Done names `npm run engine-diff -- --diff` ([the harness diff](#harness-diff)). The snapshot builds the commit the command started on, not the tree the owner edits, so the owner may edit and commit at once. When the story wants a heavy run on the tree before its first edit (`npm run forms -- --drill --save`), the owner starts that run first, in the background, and the baseline after it: edits wait for a run that reads the working tree, and behind the baseline it waits for the whole build. The first scoped check waits for the baseline, as does `engine-diff -- --diff` for its save; nothing else needs it, so the owner runs scripts, generators, `npm run typecheck` and `npm test -- FILE` while it builds. The owner does not check the baseline's log or task output, since the completion notice says when it ends. When a scoped check is the next step and another cluster is left, the owner does the next work first, leaving the tracked files as the check needs them: when that cluster's size plus its context stays under the context threshold, it reads for the cluster and drafts it under `tmp/scratch/`; when not, it reads nothing for it and drafts the handoff there from what it already knows. Only with nothing left to read or draft does it run `npm run verify -- --wait` in the foreground, which blocks until the baseline ends and prints its line. `npm run unit-worktree -- add <ID>…` for a leaf waits for nothing, and a leaf's first scoped check reads the baseline from the parent checkout.

The owner checks each cluster with `npm run verify -- --changed`, plus `npm test -- FILE` for code it changed, before the cluster's commit. A change that adds or edits a test records it with `npm run test-doc-reads -- --write FILE…`. In a unit worktree, a stale generated block whose inputs the change touches counts as expected for the leaf, which never runs `--write`: the merge's generators refresh it. In any other checkout, the owner's or a run's, the scoped check fails on such a block, as the full `verify` does, and ends with a `fix:` line naming each `--write` to run, or for a stale section stamp the `npm run grammar-rows -- --render <pages>` that names its sections. So before the first scoped check of a cluster it edits itself, the owner runs each `--write` its change touches, from `POST_MERGE_GENERATORS` in `scripts/unit-worktree.ts` (`grammar-rows -- --render --write` after a row or grammar-page edit, `page-readers --write` after an edit under `src/`), and settles each section whose stamp the rows no longer match (`npm run grammar-rows -- --render <pages>` names them, then `--confirm PAGE#ID` once the prose is right), each tool's output committed alone ([fence automated rewrites](#fence-automated-rewrites)). When the full `verify` is the next check, with only the cluster's commit, the [post-merge steps](#commits) and `round-trip` between, the cluster takes no `verify --changed`: the full run is its check, and its `npm test -- FILE` still runs. The owner runs the one full `verify` at the phase's end, after the last leaf's merge ([commits](#commits)), with no `npm test` before it: its `test` job runs the same suite. Never repeat a green run: rerun only after an edit or a fix. A `round-trip variants` key that verify lists under `inherited from main` fails at the branch's fork from `main` too (its record, `scripts/lib/variant-fork-record.ts`), so it is `main`'s: name it in the report and leave it.

Each owner runs one heavy run (a full `verify`, `npm run build`, or a full `npm test`) at a time; a lock makes a second one, or a scoped check started during it, wait. A heavy run also takes one of the `HEAVY_SLOTS` slots shared by every checkout of the clone, so it can wait on another run's build ([the leaf cap](planning.md#the-unit-cap), [overload](slots.md#overload)). A heavy run waits for memory too: it takes a free slot only while the machine has `HEAVY_MIN_FREE_MB` available (50% of its memory by default), and after `HEAVY_MEMORY_WAIT_MS` (10 minutes) gives up without running (exit 69); then find what holds the memory (a stray test shard, a probe) rather than retry. A scoped check takes no heavy slot, but its test step waits for the same memory, saying so, and gives up the same way, so scoped checks run side by side only while the machine has room. The test step then takes one of the `TEST_SLOTS` test slots, which every `npm test -- FILE` on the machine shares, and waits for one, saying so ([the leaf cap](planning.md#the-unit-cap)). A heavy run stopped at `HEAVY_RUN_TIMEOUT_MS` (exit 124) is a hang to find, not a failure to retry. A heavy run refuses to start inside a unit worktree, so only the owner runs one, in its own checkout.

#### A docs-only story
<a id="docs-only"></a>
<!-- when: task=own-phase -->

A story is **docs-only** when every file it changes is Markdown outside `docs/grammar/`. Nothing it changes reaches the site build, and `npm run verify -- --since main` runs every check that reads it (`lint meta docs` and the tests that read a changed doc). So its owner starts no baseline and edits at once:

- **No full verify.** Wherever a step calls for the full `verify` (a phase's end, a landing, after a rebase onto `main`), it runs `npm run verify -- --since main`.
- **A FAIL.** With no baseline, every error counts as new. When one is outside the lines the story changed, the owner runs `npm run verify -- --baseline --reuse` then and checks again, so an error already on `main` drops out.
- **Leaving it.** Before its first other edit (code, data, a grammar page), the owner commits the checked docs work and runs the baseline, and the rules above hold from then on.

A leaf runs each long check (`verify`, `grammar-check`, `round-trip`, `npm test`) in its own Bash call, since a call that outlives the prompt cache makes the next one write the whole context again. A leaf has no safe way to wait on a background run, since it cannot end its turn for the completion notice; `guard-wait-loop.mjs` denies a wait loop.

An owner that runs as a subagent of [the driver session](driver-session.md#the-driver-session) cannot end its turn to wait either, since the end of its turn ends it. It starts the leaves that run at once in the foreground, all their Agent calls in one message, and runs each of its own longer clusters as one more leaf in that message, within the leaf cap, keeping only the work that waits on the leaves' results or needs its own context (settling a decision, the approach check). It runs each long check in the foreground with a Bash timeout of 600000 ms; only the start baseline runs in the background, and `npm run verify -- --wait` blocks on it alone: it returns at once for a scoped check, so a scoped check never goes to the background. When a check passes its timeout and moves to the background, the owner runs that check's `--wait` in the foreground until it prints its line, then `npm run verify -- --last` for a verify's result.

Nobody pastes raw build output into their context. When verify reports a new error, read only that line of `tmp/logs/verify-last.log`. Fix every test file a failed verify's `rerun:` line names and check with that rerun before the next verify; `npm run verify -- --last` prints the last run's new errors again, so never start another verify to see them. A job under *baseline only* failed before the phase began and has no new error. Read a raw `npm run build` or `npm test` by its failure footer, not the full log, and never rerun a failed check before editing.

### Script bulk mechanical work
<a id="script-bulk-work"></a>
<!-- when: task=own-phase, run-leaf -->

Renames and the same edit across many files go in one script, written, run and checked with one `verify`, not one edit per row. A type change that ripples (a new brand, a narrowed parameter) is bulk work too: first list every declaration of the old type with `grep` and every error with one `npm run -s typecheck` saved to a file under `tmp/scratch/`, convert them all with one script, then type-check again; never fix one level per round. A script that edits files goes in a file under `tmp/scratch/` (the Write tool, or a quoted `<<'EOF'` heredoc) and runs from there, so a fix-up is a small Edit, not the whole script again; `node -e` and `python -c` break on shell quoting. Choose between the Edit tool and a script by the shape of the change, not by the task:

- **Edit tool** when the text being replaced is short: a line, a sentence, a table row. The tool needs the exact old text, so it suits text that is cheap to quote. A script whose replacements quote the old text word for word is Edit calls in disguise, with escaping on top (backticks, `${`, `\b` in a template literal), so make those Edit calls instead, several in one response when they belong together.
- **Script file** when whole sections are cut or replaced, or the same change repeats in many places. The script finds a section by its headings (from this heading up to that one), so it never has to reproduce the old text. Have the script assert that each anchor matches exactly once, so that a miss stops it before it writes.

Moves, peels and `movedFrom` entries go through `npm run move-heading` and `npm run peel-headings`, which cut the clusters, rewrite every `page.md#id` link, and write the `movedFrom` entries; never retarget links by hand.

### Probe in batches
<a id="probe-in-batches"></a>
<!-- when: task=own-phase, run-leaf -->

Research that tests many sentences (a triage of solver or parser gaps, a survey of what a construction reads as) costs turns, not reads, and every turn re-sends the context.

- **One probe file.** Write every probe of a cluster into one `node scripts/reading.mjs probe` file, run it once, and re-probe only what surprised you. A case is a `--- <label>` line, then its turn lines (an optional `Name:` sets the speaker), then `? <text>` for each question (`?~ <text>` asks with couldBe); for one conversation's turns, glosses and readings, run `node scripts/reading.mjs log <file>`. Run `--help` only for a flag this bullet does not name. Never add `--program` to a batch: the program is for debugging one case or confirming a new row's terms, with `--case N` and `--terms a,b`. Ask `find.mjs` for `--all` only when the work needs every example.
- **Before a leaf.** When a leaf's rows or code must agree with engine code (spelling, parsing, a reader field, a solver or realizer site), the owner runs one probe over 5 to 10 of its samples first (for the realizer, `npm run realize -- spell` or `view`) and pastes the compact result into the leaf's prompt. A failing probe on a layer the leaf may not edit makes the blocker the owner's own cluster, taken first.

## Leaves and specialists
<a id="running-with-subagents"></a>
<!-- when: task=run-leaf -->

A **leaf** goes to a subagent so that its files stay out of the owner's context; a cluster that shares a file with another is never split between two agents. Registry files count as shared, so a cluster that edits one is no leaf: level reviews, cheat sheets, the round-trip ratchet, `AGENTS.md` and `.claude/`. A leaf edits the other registries as usual: git merges the sidebar and the lexicon CSVs row by row through their [merge drivers](slots.md#merge-safe-paths), and a page's redirects and allowlist entry sit in its own front matter, so the cluster that edits the page owns them.

| Agent | For |
|-------|-----|
| `worker` | a leaf, whatever its work, when no specific agent fits |
| `checkpoint-writer` | a `### Practice` checkpoint ([drill generation](drill-generation.md)) |
| `style-editor` | the style pass, and the style tail of a story that touched grammar prose |
| `researcher` | a read-only question whose answer is a written report |

1. **At once, in worktrees.** At most the [leaf cap](planning.md#the-unit-cap) of leaves run at once (`npm run -s unit-cap` prints it), whatever their work: their test runs share the machine's test slots, so a leaf's `npm test -- FILE` or scoped check waits for one when they are taken. Each leaf runs in its own worktree: `npm run unit-worktree -- add <ID>…`, the ID the cluster's. `add` refuses uncommitted changes to tracked files, so commit first; it lets the user's `TODO.md` through (`UNIT_IGNORED_PATHS`), which no leaf reads or changes. A leaf's `cd` does not carry over between its Bash calls, so its prompt gives the worktree's absolute path `<wt>`; the agent files tell it to start every Bash command with `cd <wt> && ` and every path with `<wt>/`. The owner never `cd`s into a worktree: it uses `git -C <wt>` or a subshell, and a hook refuses a bare `cd` into one.
2. **The prompt.** It names the leaf's items and the files it may edit, the files it must not touch, how to check its work, and the facts it needs from the owner's context (ids, names, settled choices, probe output), so the leaf does not search for what the owner already knows. The [edit-time hook](queues.md#the-edit-time-hook) brings each procedure section the leaf's edits and scripts are tagged for; the prompt names any other section by `PAGE#ID`. A prompt that writes grammar prose names the [checklist](../doc-style.md#checklist). When a leaf makes only a change that one tool writes and checks (fragment tags by `npm run forms -- --tag-fragments --apply`), its prompt says *no `verify -- --changed`* and names the quick check to run in its place (for tags, that the diff is empty once they are stripped). The owner's next check after the merge covers such leaves: the full `verify` when it comes next, else one `npm run verify -- --since <the commit before the merge>`.
3. **Model and effort.** Pass the Agent tool's `model` and `effort` on every launch; an omitted one uses a default that may not be the owner's. Under the runner's [`modelOverrides`](../model-providers.md#runner-models), a hook runs a launch whose `model` the map names on the alias it maps to. The owner's own effort is the story's ([choosing effort](planning.md#choosing-effort)); a leaf's follows its own work, not the story's. Read-only subagents (`Explore`, `researcher`) run at low effort unless the question needs judgment; `researcher` sets it in its file, and an `Explore` launch passes `effort: low`. Mechanical leaves (renames, backfills, link retargets) may run on a smaller model at low effort; grammar judgment, teaching prose, Practice, placement and audits stay on the strongest model.
4. **The report.** Read each report and `git -C <wt> diff --stat`, not whole diffs. Open a hunk only when a report flags it, a check fails, or the stat shows a file outside the leaf's list. A leaf that stopped at the context threshold reports **left:** and **read:**; a fresh worker's prompt starts from both. A check that fails goes back to the leaf's worker while it is under the threshold, else to a fresh worker with the failing lines and the diff stat.
5. **One writer for `AGENTS.md` and `.claude/`.** Leaves never edit them. They report each change those files need as exact old and new text, and the owner applies it.
6. **Style reviews are batched** into the story's style tail ([a story that lands](#a-plan-that-lands)).

## Open decisions
<a id="open-decisions"></a>
<!-- when: task=settle-decision, apply-user-decision -->

- A leaf settles no decision its prompt does not hand it. It writes the decision up, skips the item, and carries on with the rest. The owner sorts it into a [decision class](#decision-classes), which says who settles it.
- Each write-up states the problem, lists the options, and ends with a recommendation: the option the agent would pick and why, in a sentence or two, weighed by its effect on the learner. The recommendation saves whoever decides a round of analysis. When the agent has no basis to choose, it recommends *none*, says why, and names what would settle it. A write-up whose *If accepted* text adds a link on a stage page checks that link first with `npm run -s lint:forward-links -- --from PAGE[#ID] --to PAGE[#ID]`.
- **The shape.** An **Open decisions** section, under a `##` or `###` heading or a `**Open decisions:**` lead, holds only numbered items at column 0, or the single word *none*. Each item takes this shape:

  ```
  1. **Title.** The problem, in a sentence or more.
     - (a) …
     - (b) …

     **Class:** blocking, Weaker checks.
     **Recommendation (medium):** (a). Why, weighed by its effect on the learner.
     **Settled by:** what would settle it.
     **User decision (2026-12-14):** (b).
  ```

  - The **title** is a bold lead on the item's first line. `decide` finds the item by it.
  - The **options** are a list of lettered items, at least two. An item whose class is *Stated by an owner* writes **Settled by owner:** in place of options.
  - An option that makes the story wait on new work says who writes the new story and the `after` on `main`: the user, or `npm run backlog -- new` run from the main checkout. A story the owner writes on the run branch reaches `main` only with this story's merge, so the runner would relaunch the phase at once.
  - **Class:** names the class and, for a blocking decision, the test that makes it blocking, by its bold name in [decision classes](#decision-classes) or [audited runs](#audited-runs).
  - **Recommendation (confidence):** is the one spelling. It names one option letter, or *none* with a reason.
  - **Settled by:** is required when the confidence is low, and optional otherwise.
  - **User decision (date):** is the one spelling of an answer, and `decide` writes it. An answered item is checked only for its bold title and its one **User decision** line.
  - `npm test`'s story checks hold every epic, and every story not done, to this shape. The runner holds a phase report's Open decisions to it before it parks, and stops the story on one that departs from it ([a parked story](stops.md#a-parked-story)).
- Each recommendation states its confidence, **(high)**, **(medium)** or **(low)**, in its lead. The runner parses the shape into a park's decisions, and `decide --accept` takes the recommendation it reads.
  - **High:** the grammar pages or a stated design goal point to one option, and the others cost the learner something clear.
  - **Medium:** a judgment call with a clear reason, where another option is still defensible.
  - **Low:** a slight lean only, because the options are close or the agent lacks something that would settle it. Name what that is.
- A settled reading goes on its grammar page. A rejection with a reason beyond *no reading yet* also gets an entry in [design-decisions.md](../design-decisions.md).
- **Applying recommendations.** When the user says to apply or accept the recommendations (*apply the recs*, *do what you recommend*), the instruction covers the recommendation of **every** open decision in the epic and the story, blocking ones included, even when the conversation just discussed only one. It is narrower only when the user names the decisions to apply or to leave out. What the agent does depends on where the decisions sit:
  - **In an epic or story still being written or refined** (no phase started): it answers them with `npm run backlog -- decide <id|epic file>`, never by hand: `<n> "<answer>"` for each decision the user changed, then `--accept-all` for the rest ([decide](backlog.md#decide)). It makes no code, parser, data or grammar change and runs no build or `verify`.
  - **In a park:** `npm run backlog -- decide <id|epic file> --accept-all`, or `<n> --accept` for each one named.
  - **In a story being built** (a handoff exists): it carries them all out in one pass, with one full `verify`, and records each under the handoff's **Decisions settled** as the user's.
- **Settling a parked story.** A story or epic the runner parked waits on decisions its park in the [store](backlog.md#story-state-files) holds (`npm run backlog -- show <id>`). Answer each with `npm run backlog -- decide`, never a hand edit: it commits the answer into the story or epic file on `main` and records it in the store, and the last answer lifts the park. While a decision is open, say which one in the reply ([lifting a park](stops.md#lifting-a-park)).

### Decision classes
<a id="decision-classes"></a>
<!-- when: task=settle-decision, log-decision, audited-epic -->

| Class | Who settles it | Record |
|-------|----------------|--------|
| **Autonomous** | the phase owner | the cluster's commit, the handoff's **Decisions settled** with its reason, and the grammar page or `design-decisions.md` entry |
| **Review later** | the phase owner; the user looks it over afterwards | its own commit and a line of the agent decisions ledger ([settling a decision](#settling-a-decision)) |
| **Blocking** | the user; the phase owner when its recommendation is high confidence ([accepted at high confidence](#high-confidence-blocking)) | when the owner accepts it, as review later, marked *flagged*; otherwise outside a run, the write-up under Open decisions in the epic, after which the epic's Status keyword is `REFINING`; in a run, under **Open decisions** in the phase report, which the runner records as the story's park in the [store](backlog.md#story-state-files), committing nothing on `main` ([settling a parked story](#open-decisions)) |

The handoff holds the first two classes; the epic holds only blocking ones. The class comes from what the decision touches, not from the confidence. The confidence decides only whether a blocking decision waits for the user ([accepted at high confidence](#high-confidence-blocking)), and an autonomous one is still settled when confidence is low. A story from an [audited epic](#audited-runs) moves most blocking and review-later decisions to the phase owner.

#### What each class holds

**Blocking** decisions:

- **Language goals.** It makes a parse ambiguous, touches one of the psychological themes of [purpose.md](../../grammar/purpose.md) or a test in [feature-criteria.md](../feature-criteria.md), or changes phonology, orthography or singability.
- **Contradiction.** It goes against a `design-decisions.md` entry.
- **Maintainability.** It adds a library or other dependency, or chooses between one and custom code.
- **Weaker checks.** It loosens a test, adds to an allowlist, turns off a lint rule, or leaves out a coverage row to get the tree green.
- **Process.** It changes a procedure page, an agent file, or this policy in a way the story does not spell out.
- **Public surface.** It changes a public URL or redirect, a sidebar group or a page name, or starts a deploy.
- **Spending.** It runs a paid eval or would take the window past the run's [ceiling](queues.md#the-window).
- **Scope.** It drops an epic item or a teaching section, rather than deferring it. Choosing between a general fix and one case at a time before the work starts is not scope: it is autonomous. Stopping a story under way for the general change is ([the approach check](#approach-check)). A story's scope changes without the user in one case only: [the cut at the phase cap](#cap-cut), which this policy authorises ahead and which is recorded as review later.

**Review later** decisions:

- **New learning.** It adds a form, an exception, or a distinction a learner has to learn.
- **Meanings.** It gives a reading to an open spelling, or moves an overlay to another anchor.
- **Names.** It sets a learner-facing English name in [terminology.md](../../grammar/terminology.md).
- **Band.** It places a form in a band within the gates of [learning-levels.md](../learning-levels.md). Changing a gate is blocking.

**Autonomous** decisions:

- **Combining readings.** How two readings combine, unless a blocking test applies.
- **Lexicon detail.** A root's sense, alias or gloss, and the `core` order.
- **Following the grammar.** How the parser, interpreter or solver carries out what the owning grammar section already says.
- **Writing.** Wording, example sentences, house cast choices, checkpoint content.
- **Code shape.** File splits, internal helpers, script flags, so long as no format that other code relies on changes.
- **Stated by an owner.** The owning page (the one `AGENTS.md` names for the subsystem) already states the rule or reading, and another page leaves it out or disagrees with it: add the owner's sentence there, with an example or a link, or bring the page in line. The write-up says **Settled by owner:** with the anchor and the sentence to add, in place of options.
- **Pages and tools in line.** A change that brings a page, its examples and the tools into line and states no reading that no page states: drop a statement that no form, reader row or design note supports and that the parser rejects; state that a form is allowed when the page's own rule already covers it, the parser and reader accept it, and no page gives a cost (this is not *new learning*); place an example on the first page where all its forms are taught, with a link from the page that mentions it; fix an anchor or gloss that lags behind the page.
- **General fix or case by case.** Whether to fix a cause once for all its cases or one case at a time, so long as the choice changes no spelling, no reading beyond what a page states, and weakens no check. Stopping a story under way for the general change stays blocking ([the approach check](#approach-check)).

The last three stay autonomous at any confidence. A point inside such a write-up that needs a reading no page states, or that meets a blocking test (a stage page linking the recipe track, say), is split off and takes its own class.

#### Accepted at high confidence
<a id="high-confidence-blocking"></a>

A blocking decision whose recommendation is **(high)** ([open decisions](#open-decisions)) does not wait for the user, in a run or in a session. The phase owner accepts the recommendation and goes on, and the user looks it over afterwards:

- It lands as a review-later decision does ([settling a decision](#settling-a-decision)): its own commit, *`<id>`: decide <topic> (agent, high)*, and a line of the agent decisions ledger with the class `blocking`, marked *flagged* so `review` lists it first. The handoff names it under **Decisions settled** as accepted, and the phase report names its ledger line under **Incidents**; in a session, the owner tells the user each one it accepted.
- A **Spending** decision waits for the user at any confidence.
- A decision with a medium or low recommendation, or none, waits for the user as before: in a run it parks the story, and in a session it is asked at once ([in a session](#in-session)). When a phase has both, the owner accepts the high ones first and waits on the rest.
- The confidence is the definition's: the grammar pages or a stated design goal point to one option, and the others cost the learner something clear. A recommendation the owner raised to high only to avoid asking is a medium one.

#### Breaking ties

Two rules break ties:

- When the class is unclear, take the stricter one, and say why in the write-up.
- When later clusters or phases would build on the decision, so that undoing it takes more than reverting its commit, move it up one class.

### Settling a decision
<a id="settling-a-decision"></a>
<!-- when: task=settle-decision, land-story, cap-cut -->

The phase owner settles autonomous and review-later decisions itself, and a blocking one with a high-confidence recommendation ([accepted at high confidence](#high-confidence-blocking)), so that one context keeps a phase's decisions consistent with each other, and the handoff carries them to the next phase.

- **High or medium confidence.** It takes the recommendation, unless something it knows from other clusters argues against it.
- **Low confidence.** It first starts a `researcher` whose prompt names the question, the options, and what would raise the confidence. Research uses the grammar pages, `design-decisions.md`, and batched probes with `parse.mjs`, `find.mjs` and `reading.mjs`, never the web. The report gives the evidence and the new confidence.
- **Still low after research.** It decides anyway and flags the decision. A flagged autonomous decision becomes review later.
- **A value a leaf can measure.** When the settled answer is a value a leaf can measure and the owner has not (a split point, a size, a count), the owner settles the rule and its bounds and lets the leaf pick the value by trying it.

Each decision lands the way a user's decision would: the settled reading on its grammar page, and a `design-decisions.md` entry for a rejection with a reason. An autonomous decision lands in the commit of the cluster it unblocks, and goes under the handoff's **Decisions settled** with its reason. A review-later decision also gets:

- **its own commit**, named *`<id>`: decide <topic> (agent, <confidence>)*, with the story's id, so the user can revert it alone
- **a line of the [agent decisions ledger](backlog.md#agent-decisions)**, `docs/backlog/agent-decisions.tsv`, appended in that commit: the decision and its reason, its confidence, whether it is flagged or load-bearing, and the commit by its subject (the form above), never its hash, since the runner rebases the branch between phases and before its merge. A later commit that carries the decision out may be added to the `commits` cell by its subject too, the items separated by `; `. The review cells stay `-` for the user. Its cells are `DECISION_COLUMNS` in `scripts/lib/agent-decisions.ts`, with the meaning of each on the type `AgentDecision`. The line stays where it is when the story lands; the handoff holds no copy of it.

At the end of the phase the owner names the phase's new ledger lines by id, flagged ones first, in its report's **Incidents** (in a session, it tells the user). A blocking decision that later clusters or phases build on is a [stop-and-alert](#stop-and-alert) finding.

### Audited epics
<a id="audited-runs"></a>
<!-- when: task=audited-epic -->

An epic whose header has the line **Decisions:** *audited* is an audited epic. The user audits the whole grammar after the work the epic belongs to, so the phase owner of its stories settles nearly every decision about the language and logs it for that audit.

The user keeps what the audit cannot see or cannot undo. These stay **blocking**:

- **Weaker checks**, as in the classes. Changing or deleting a row's witness so that it passes is one of them. The audit relies on the checks.
- **Scope**, as in the classes. The audit reviews what exists and does not notice what was dropped.
- **Spending**, **Public surface** and **Process**, as in the classes.
- **Maintainability:** a library or other dependency, or a change to a format that removes or changes what other code reads. Adding a column or an optional field is autonomous.
- **Language identity:** it changes phonology, orthography or singability, or touches one of the psychological themes of [purpose.md](../../grammar/purpose.md) or a test in [feature-criteria.md](../feature-criteria.md).
- **Overriding the user:** it goes against a `design-decisions.md` entry or a design goal of [purpose.md](../../grammar/purpose.md) or [introduction.md](../../grammar/introduction.md).

[Stop and alert](#stop-and-alert) is unchanged. An option that makes a parse ambiguous is never taken, so it is not a decision.

#### Ruling rules

Every other blocking or review-later decision is settled by the phase owner and logged under one of these rules. A ruling on what the language accepts or means lands on its grammar row, with the page and the engine changed to match ([settling a difference](../grammar-tables.md#settling)); the third column names the settling rule it applies.

| Rule | The decision | How it is settled |
|------|--------------|-------------------|
| `page-wins` | A page sentence rules out a form the parser takes, and the form is not one a learner would reach for. | The form becomes a `reject` witness of the row that cites the sentence, and the engine rejects it ([settling](../grammar-tables.md#settling) rules 1, 3 and 4). |
| `rule-covers` | The page is silent, or teaches a reading the engine leaves out, and a rule it teaches gives the form a reading. | The row states the reading (`reads` or `solve`, encoded as its same-meaning form is) with an `accept` witness, the engine gains it, and the page says so (rules 6 and 7). |
| `no-reading` | The page is silent and no taught rule gives the form a reading. | A reservation row with status `open` and a reject witness, rendered into [unassigned-reserved.md](../unassigned-reserved.md). It is `closed` only where an existing `design-decisions.md` entry already closes it. |
| `loosen-page` | The page's own rule bans a form a learner would reach for and names no cost, or the page disagrees with what it teaches elsewhere. | The row is `allowed` with the form as an `accept` witness, and the page changes (rules 1, 8 and 9). Always marked *flagged*. |
| `precedent` | It sets a general rule for a family of constructions. | As recommended, stated on the family row (its fields or traits). Always marked *load-bearing*. |
| `new-form`, `meaning`, `name`, `band` | The four review-later kinds: new learning, meanings, names, band. | As recommended; a `meaning` ruling follows settling rule 2. |

The two [tie-break rules](#breaking-ties) change:

- When the class is unclear, take the looser one and mark the ruling *flagged*.
- When later clusters or phases would build on the decision, mark it *load-bearing*. It does not move up a class.

#### Low confidence

No decision waits until its confidence reaches medium: the confidence is the agent's own report, and a question of taste never gets there. What the owner does follows from what the write-up names as settling the decision:

| What would settle it | What the phase owner does |
|----------------------|-------------------------|
| Evidence already in the repo: a page, a design note, a batch of probes | It starts one `researcher`, as [settling a decision](#settling-a-decision) describes, and then decides at whatever confidence results. It does not start a second. |
| Doing the work: the premise can be tested, such as the witnesses pass, `engine-diff` stays clean outside the target, or the pair composes | It proceeds, and marks the ruling *tentative*. Before the work starts, the write-up names the tripwire: the observation that would show the premise is faulty (*more than two exceptions needed*, *a reject witness parses*). |
| Nothing: the options are close | It does no research and takes the option that is cheapest to reverse. |

Every ruling settled at low confidence is marked *flagged*.

- **Cheapest to reverse** means allow over reject, *open* over *closed*, no new sense over a new one, and the page's wording over new wording.
- **When a tripwire fires,** the item is reverted, and the owner takes the other option or leaves the decision open. The ruling's ledger line goes with the revert.
- **A low-confidence load-bearing ruling** has the clusters that build on it taken last, so a tripwire that fires reverts one cluster. When it fires after a later phase has built on the ruling, that is a [stop-and-alert](#stop-and-alert) finding.

#### The rulings ledger

Each logged decision is one line of [`src/grammar/agent-rulings.tsv`](../../../src/grammar/agent-rulings.tsv), in place of its own commit and its line of the [agent decisions ledger](backlog.md#agent-decisions). The line lands in the commit of the cluster that carries the decision out; a leaf's prompt gives it the line to append. Its cells are `RULING_COLUMNS` in `src/grammar/rulings.ts`, with the meaning of each on the type below it; a tentative line's note names its tripwire, and `reviewed` stays empty for the user's audit.

A decision that was already autonomous gets no line. The file merges by union, so parallel leaves each append; nobody reorders or rewrites a line. `npm run grammar-rows -- --rulings` checks the file and counts the unreviewed lines, and the build runs it.

At the end of the phase the owner names that count and any blocking decision in its report (in a session, it tells the user). The handoff leaves the ledger alone. In the audit, the user undoes a ruling by changing its row, not by reverting a commit.

## Stop and alert
<a id="stop-and-alert"></a>

Skipping an item is for a decision that stays local to it. When a finding changes the story itself, the owner parks the story for the user. Such findings include:

- a premise of the story or its epic no longer holds, such as a dependency not landed or a finding that the tree has already resolved
- later clusters or phases would need a different design, a different order, or different pages
- later work would rest on a broken or half-made state if the item were skipped
- enough items are skipped that the story's Definition of Done can no longer be met
- a blocking decision the owner may not accept ([accepted at high confidence](#high-confidence-blocking))

An item or idea quoted from a refill is no such premise: when it no longer holds, the owner drops it and goes on ([checking a refill's items](#check-items)).

Leaves report such findings to the owner and stop there; they do not work around them. The `worker` agent file restates this list; keep it in step. The owner then:

1. Starts no new cluster and no new leaf.
2. Leaves the tree green. It commits work that is complete and green, per [commits](#commits), and reverts or leaves uncommitted any half-done item, and says which.
3. Rewrites the handoff ([the handoff](#consolidate)) with the finding, each decision under **Decisions for the user** with its recommendation, and commits it.
4. In a run, reports `PARKED` with the decisions under the report's **Open decisions**, in the [shape](#open-decisions) the runner checks; it edits neither the epic nor the story. The runner parks the story in the [store](backlog.md#story-state-files) and goes on with other stories; once the user has answered each decision with `npm run backlog -- decide`, the runner takes the story up at its next pick ([a parked story](stops.md#a-parked-story)). In a session, it tells the user what it found and the options it sees, and waits.

## Commits
<a id="commits"></a>
<!-- when: task=commit, run-leaf -->

The phase owner commits its own work as it goes, and only the owner commits, never a leaf:

- commit once a cluster's check is green, or more often within a long cluster; never leave a cluster's work uncommitted across a handoff
- start the message with the story's id and the cluster's (`<id> C2: …`), then the co-author line
- a revert is committed the same way: `git revert --no-commit <commit>`, then `git commit` with `<id> C<n>: revert <the reverted commit's subject>` and the co-author line; `git revert --no-edit` writes git's default message, with neither
- stage only your own paths (never `git add -A` or `-a`), and never amend or force-push, except the `--force-with-lease` push that follows a [rebase onto `main`](#rebasing-onto-main) outside a run
- commit the handoff at preflight and at the phase's end ([the handoff](#consolidate))

**A leaf's work.** The owner commits each leaf in its worktree as its report comes in. It stages only the files the prompt let the leaf edit and those its report names under *Edited beyond the prompt*, after checking each one's diff (`git -C <wt> add …`, then `git -C <wt> commit`), sends back one that settles something new, and never commits generated output from a worktree: that stays uncommitted and goes with the worktree. Then `npm run unit-worktree -- merge <ID>… --generate <id> --trailer "<trailer>"` cherry-picks the leaves' branches onto the story's branch; since leaves share no file, the order does not matter. After the last merge, in this order:

1. the generators, which `--generate` runs in order and commits, each one that writes anything alone ([fence automated rewrites](#fence-automated-rewrites)); `POST_MERGE_GENERATORS` in `scripts/unit-worktree.ts` lists them. A generator that fails stops the run with its writes uncommitted: fix it, then run the rest by hand, each committed alone
2. the registry edits the leaves reported
3. `npm run round-trip -- --lower` (or `--check` first, when the only question is whether anything rose). When it names a key that rose, sort the rise now, from its log or `npm run round-trip -- --texts KEY`. A failing text on a page this story changed and new in its diff is coverage: record it with `npm run round-trip -- --lower --accept KEY … --reason "coverage: PAGE"`, which refuses a key that is new or at 0. A text that was there before and now fails is a regression: fix it, or send it back to the leaf that caused it. `npm run round-trip` names its saved log on its last line: grep that log, and never rerun round-trip with no edit to see another part of its output.
4. a style tail, if the phase has one
5. outside a run, the [rebase onto `main`](#rebasing-onto-main); in a run the runner rebases between phases instead
6. the phase's one full `verify`. When it fails, fix every error it prints and check them with its `rerun: npm test -- …` line and `npm run verify -- --changed`. Run the full `verify` once more only when no later step runs one: in a run the runner's gate or merge does, and in a [session build](session-builds.md#landing) `--land` does.

Then `npm run unit-worktree -- remove <ID>…` deletes the worktrees and their branches.

### The harness diff
<a id="harness-diff"></a>
<!-- when: task=own-phase, run-leaf -->

When the story's Definition of Done names `npm run engine-diff -- --diff`, the owner needs a start record. The start save is `--harness` on the start baseline ([quiet verification](#quiet-verification)), not a separate run, and the owner edits meanwhile. Its record is of the branch's fork from `main`, not of HEAD, so every phase's diff covers the whole story, also after the runner rebases the branch; a record that no longer matches the fork's engine inputs is saved again. `npm run sweep -- --diff` needs no start record: it compares against the counts of the fork from `main` (or `--base REF`), which it takes from the clone's shared store or computes once on a miss, outside the heavy slot. The owner runs the diff before the phase's full verify and reads it after. A leaf in a worktree needs no save either: its `engine-diff --diff` compares with its fork commit, taking the record the parent checkout holds when it serves that commit, else the clone's store's, else computing it once, and its last line says which. To block until a background diff ends, run `npm run engine-diff -- --wait` (or `npm run sweep -- --wait`) in the foreground, never a loop.

### Rebasing onto main
<a id="rebasing-onto-main"></a>
<!-- when: task=rebase -->

Other work that lands on `main` meets a story's work before the story merges, not after it. Who rebases depends on what sits above the phase:

- **In a run**, the runner rebases ([rebase between phases](runs.md#rebase-between-phases); [running in a worktree](runs.md#running-in-a-worktree), step 5), and the phase owner never rebases. Each phase's start baseline then already holds `main` as it stood, so the phase's full `verify` shows only the phase's own errors.
- **Outside a run**, the session owning the phase rebases right before the full `verify`: `git fetch origin main` and, when `origin/main` has commits the branch lacks, `git rebase origin/main`. Gate it on a real count, as in `[ -n "$(git rev-list -1 HEAD..origin/main)" ] && git rebase origin/main`: chaining `… | wc -l && git rebase` always rebases, and a plain rebase flattens the branch's merge commits even when `main` is already an ancestor.
- **A session's own branch** (work in a worktree that is not a story) lands with `npm run land`. While it works, it runs `npm test -- FILE` for the files it changed and `npm run verify -- --changed`; once the work is committed, no further check and no rebase of its own. `npm run land`, run in the worktree with everything committed, waits for the [merge lock](cloud-runs.md#the-merge-lock) and, holding it, rebases onto `main`, runs `npm run verify -- --since main` once and fast-forwards `main`, so no runner merge moves `main` under the check and the branch moves it under none of theirs. Run it in the background with a Bash timeout of 3600000 ms: the wait and the check can pass 10 minutes. On a conflict it aborts the rebase and frees the lock: run `git rebase main`, settle it as below, and land again; after a failed check, fix it, commit, and land again. A hook (`scripts/hooks/deny-merge-main.mjs`) denies a session `git merge <branch>` into `main` by hand.

Whoever rebases settles each conflict the same way:

- **A file a tool writes** (`scripts/lib/test-doc-reads.json`, a file under `src/generated/`, a `*.generated.ts` realizer table, the round-trip ratchet), or a conflict inside a grammar page's generated block (`read-by`, `grammar-rows`, a generated table's `<!-- generated: … -->` block on a cheat sheet or a stage page, less the hand-written cells of a mixed table's `hand=` columns, which are settled as hand-written), or a conflict inside a [generated block of the word grammar](../grammar-tables.md#word-grammar) (`// generated: forms …` in `src/forms/word.peggy`): take `main`'s side and go on. During a rebase, git's *ours* is the branch being rebased onto, so `git checkout --ours FILE` takes `main`'s side of a whole file; inside a page's block, keep `main`'s lines of that hunk and settle the page's other hunks as hand-written. On a [stamp line](../grammar-tables.md#stamps), confirm its section again after the rebase, never pick a side. After the rebase, rerun each tool that writes such a file or block (`grammar-sets --write` and then `generate:word`, `cheat-sheet-blocks --write`, `page-readers --write`, `grammar-rows --render --write`, `realizer-tables --write`, `test-doc-reads --write FILE…`, the baseline's `--write-baseline`, `round-trip -- --lower` and `--variants --lower`, with `--accept` again for any rise the branch had accepted) and commit its output alone ([fence automated rewrites](#fence-automated-rewrites)).
- **A file written by hand:** keep both sides' changes. When both sides changed the same rule, reading or teaching, so that keeping both means choosing between them, run `git rebase --abort` and stop: for a phase owner it is a [stop-and-alert](#stop-and-alert) finding, and a runner, or the queue's run merger, stops the run for the user.

After a phase owner's own rebase, the check runs as usual. Its baseline predates the rebase, so an error in a file the story did not change (outside `git diff --name-only origin/main...HEAD`) came from `main`: name it in the report and leave it. When the branch was pushed before the rebase, its next push is `git push --force-with-lease`, to the story's own branch only, never to `main` or a branch someone else pushes to.

### Fence automated rewrites
<a id="fence-automated-rewrites"></a>
<!-- when: task=commit -->

When a script or tool is about to make a large automated change (`retie-docs --write`, `rename-language --write`, a `find.mjs … --write` edit, `convert-word --all`, `peel-band --write`, `cheat-sheet-blocks --write`, a codemod), commit the hand-made work first, then commit the tool's output on its own, then continue by hand. The tool's commit holds only what the tool wrote, so a reviewer can skim it as mechanical and anyone can revert or rerun it without losing hand edits. Name the command in that commit's message. Hand fixes the tool's review list asks for go in the next commit, not the tool's.

## The handoff
<a id="consolidate"></a>
<!-- when: task=hand-off, own-phase, resume -->

Only the handoff, `docs/plans/active/<id>.md` on the story's branch, carries anything from one phase to another. The owner writes it at preflight and rewrites it whole at each phase's end, so the next owner reads only what it still needs; the git log holds what is done. It opens with a **Status:** line (`IN PROGRESS`, the date, and the phase reached; the review-later decisions are in the [agent decisions ledger](backlog.md#agent-decisions), not here), then a **Landable cut:** line: the last [landable](#cap-cut) cluster whose commits are on the branch and the Done items that hold through it (`C3: D1, D2 and D5 hold through it`), or `none` with why (`none (C2's parser change is still without its page)`). Then come its `##` sections, in order:

| Section | Holds |
|---------|-------|
| `Work map` | each Definition of Done item, as `D1`, `D2`, … in the order of the story's `## Definition of Done` bullets (a part adds a letter, `D1a`), with its cluster and state; name each id, since the check reads no range (`D10 to D16`). Then one line per cluster that starts with its id and says `landable` or `not landable (<reason>)` ([landable cluster ends](#cap-cut)): `- C2 (D3): not landable (D3's parser change without its page).` Each phase updates a cluster's mark when its scope changes |
| `Done items that hold` | the ids that hold, each with the phase or test that shows it |
| `Closed files` | every file a phase finished; no later phase reopens one |
| `Clusters left` | in order, each with its files and the items it settles; after a preflight that parks, also each file's line ranges the cluster's edits need (`<path>:LINE-LINE`), from the reads that built the map |
| `Open files` | each file a cluster left partway, with its remaining edits and line anchors |
| `Facts` | what the remaining work needs from closed files: exported names, signatures, field names, defaults, settled choices; and each file the story deleted |
| `Decisions settled` | each decision an owner settled, with its class and reason |
| `Decisions for the user` | only while the story is parked: each decision with its recommendation |

A preflight that parks writes this same handoff, with `Decisions for the user`; write it from this table and run `handoff-check` on the draft rather than looking for an earlier handoff or the check's source.

**At the phase's end**, in this order:

1. Finish the cluster you are in, run its tests, and commit it ([commits](#commits)). Run `npm run test-doc-reads -- --write` on each test file the branch changed and commit the record alone: `npm run verify -- --since main` fails on a changed test with no current record.
2. Run the phase's full `verify` once.
3. Rewrite the handoff, its clusters' landable marks and its **Landable cut:** line brought up to date. Each small fix the phase noticed outside the story, its own and those under *Follow-ups* in the leaves' reports, it fixes and commits when it lies in a file the branch already changes ([fix it instead](backlog.md#follow-ups)); it appends the rest to `docs/backlog/follow-ups.md`, one item each. A fix the story still needs goes in the handoff instead, a design question under its decisions, and a waste of tokens or time in the report's **Inefficient**.
4. Run `npm run -s handoff-check -- <handoff> <story>` ([the handoff check](queues.md#the-handoff-check)) and fix every issue it prints.
5. Commit the handoff and the follow-ups as the phase's last commit.
6. In a run, write the [phase report](runs.md#phase-report) `HANDOFF` to the path the prompt names. The runner then runs the handoff check and [the gate](queues.md#the-gate), the full `npm test` and `npm run verify -- --since main`, where a new error in a closed file fails the phase: leave none. In a session, tell the user what the phase settled and the prompt that starts the next one in a fresh session (*Carry out phase 2 of story `<id>.md` as its phase owner*); never start the next phase in the same session.

### Same fix again
<a id="same-fix-again"></a>
<!-- when: task=hand-off, land-story -->

Some sites grow one case per shape, and a fix there is often the same fix made again. Before its report, the owner checks each fix of the phase that added a case to such a site, one of:

- another row copying an existing row's pattern for another key;
- another entry in a list of allowed frames or keys;
- another exception to a guard;
- another branch of a splice;
- another case of a recipe the story has built before: the same pieces written again, across files, for another set or key (a reader, a table entry, a call at each site that writes it).

It counts the earlier fixes of that kind at the site, with `git log -L <start>,<end>:<file>` on the site, `git log -S '<text>'`, or `npm run backlog -- follow-ups-prune --clusters`; for a recipe, it counts the cases the story's commits built. At the third, this one and two earlier, it still makes the fix, and it also writes a root-cause idea in `docs/backlog/ideas/root-cause/` ([ideas.md](ideas.md#folder-and-links)) naming the site, the earlier fixes with their commits or items, and the general change, and commits it with the phase's work. It names the idea under the handoff's **Facts**, so a later phase sees it, and runs [the approach check](#approach-check) on it before its report. The [phase report](runs.md#phase-report)'s `- Same fix again:` line names each such idea, or says `none`.

### The approach check
<a id="approach-check"></a>
<!-- when: task=own-phase, hand-off, land-story, resume -->

A story that builds one recipe once per case can run phase after phase before anyone asks whether one general change would settle every case. The approach check asks it. The owner runs it:

- when it writes a root-cause idea ([same fix again](#same-fix-again)), before its report;
- at the start of a later phase whose handoff names a root-cause idea that no check has judged;
- at the start of a later phase that starts **past the forecast**: the phases before it are more than the story's first estimate and run far from it by [the trigger](planning.md#phases), which `npm run backlog -- resize-candidates <id>` measures on its first line.

At preflight no case is built and there is no story under way to stop, so the owner makes the choice itself ([owning a phase](#phases)).

**The test.** Are the work items still open (the handoff's **Clusters left**, and the rest of the cluster under way) more cases of the recipe: the same pieces written again for another case? For past the forecast, the recipe is what the phases so far did again and again; when each did different work, the test fails.

**When they are,** the owner starts no other case and raises a blocking decision, class **Scope** ([open decisions](#open-decisions)):

- (a) carry on case by case;
- (b) stop for the general change: the user answers with `decide`, which prints the `npm run backlog -- cut <id>` left to run, and the cut lands the story's next phase at a landable cut while a new story takes the cases left ([cutting a story](stops.md#cutting-a-story)); `npm run backlog -- new <id> --epic <epic> --kind K --audit review --areas A --effort E --cloud|--no-cloud --part TEXT` writes the general change as a story, its body from the root-cause idea, and the new story's `after` names it.

The write-up names the recipe, the cases done and the cases left, and compares the cases left times the phases a case has taken with the general change's size. In a run the owner commits what is green and reports `PARKED` with it ([stop and alert](#stop-and-alert)); in a session it asks the user at once.

**When they are not,** it writes one line under the handoff's **Facts**, `Approach check: <signal>: kept, <why>`, so that no later phase judges that signal again, and carries on.

**The report.** The [phase report](runs.md#phase-report)'s `- Approach check:` line says `raised` with the decision's title, `kept` with each signal and why, or `none` when nothing called for the check.

## A story that lands
<a id="a-plan-that-lands"></a>
<!-- when: task=land-story -->

**When the Definition of Done holds,** the owner checks each item against the tree, runs the full `verify`, and in its last commit `git rm`s the handoff and the story's run-state folder, `docs/plans/run-state/<id>/`, if it has one. A refill story's folder stays: its run-state files record what each story quotes and what was left, and the standing epic's refill commits them with the stories. Nothing moves: the story's review-later decisions are in the [agent decisions ledger](backlog.md#agent-decisions) already. A handoff the last phase leaves behind, the runner lands the same way. In a queue run the runner moves the story to `docs/backlog/done/` and deletes an epic whose last story this was, in the commit of the done step ([finished epics](backlog.md#finished-epics)). The report is `DONE`.

**The style tail.** A grammar edit made mid-story, such as the sentence that settles an open decision, joins the story's style tail, one `style-editor` pass over every changed section (`npm run changed-sections -- <rev>`). When the story's grammar edits total a few sentences and add no section, whoever wrote them checks them against the [checklist](../doc-style.md#checklist) in `doc-style.md`, and no `style-editor` runs.

When a story stops for good with work left that nobody will build (a later version, a deferred item), delete the handoff and the run-state folder, and cut what is left down to an idea per [ideas.md](ideas.md#dropping-and-cutting-back).

## The cut at the phase cap
<a id="cap-cut"></a>
<!-- when: task=cap-cut, own-phase -->

The runner's [`phaseCap`](queues.md#standing-keys) bounds a story's phases. The last phase it allows is the **final phase**, and the runner launches it, its rest and its fixes with `conduct --final`, whose prompt says so. A final phase ends with the Definition of Done holding, or at a **landable cut**: the branch merges with the Done items that hold, and the rest becomes a new story. The runner parks the story at the cap only when the final phase reaches neither ([a parked story](stops.md#a-parked-story)). A phase the user cut (`conduct --final --cut`, [cutting a story](stops.md#cutting-a-story)) is a final phase too, whatever the cap: its owner starts no new cluster and cuts at the nearest landable end, by the same three steps, its notes saying *cut by the user* where these say *at the phase cap*. With `--cut-rest idea` its step 1 cuts the rest back to an idea ([dropping and cutting back](ideas.md#dropping-and-cutting-back)) in place of a new story, and with `--cut-rest drop` writes nothing for it; either way step 2 names where the rest went, and step 3 reports `DONE` with no `- Split:`. A cut now (`backlog cut --now`) needs no owner when a commit on the branch names the **Landable cut:** cluster: the runner lands it itself. Otherwise it runs this final phase as a short owner session, which lands at the handoff's **Landable cut:**, or fixes a branch that failed the gate after the runner's landing, and starts no cluster.

**Landable cluster ends.** A cluster is `landable` when the branch, once that cluster's commits are in, holds no half-made change: `verify` and the full tests pass, and no rule that ties two changes into one is split. A parser change lands with the grammar page that teaches it and its `unassigned-reserved.md` entry (`AGENTS.md`'s *Parser changes ship with grammar changes*), a rename with every link and path to it, and a migration with every caller on the new shape. Any other cluster is `not landable`, with the reason in a few words (`D3's parser change without its page`). Phase 1 marks each cluster in the handoff's `Work map`, each phase updates a mark when a cluster's scope changes, and the **Landable cut:** line names the last landable cluster whose commits are on the branch ([the handoff](#consolidate)).

**Planning the final phase.** Its owner forecasts from the clusters left whether the Definition of Done will hold in this phase. When it will not, the owner works up to the next landable end, or stops at the handoff's **Landable cut:** when that is nearer to what its context allows, and keeps enough context for the cut's three steps:

1. **The new story.** `npm run backlog -- new <new-id>` with no `--priority`, and this story's `--epic`, `--areas`, `--effort`, `--model` and cloud value (`--cloud` or `--no-cloud`, which the runner writes again from this story's when it takes the split); then, in its front matter, `"from": "<id>"` and its `size` from the clusters it takes ([sizing a story](planning.md#phases)). Its body opens with one line saying it was split from `<id>` at the phase cap on that date. Then comes the design text the remaining items need, cited from this story or its epic as `` `<id>.md#<anchor>` `` rather than copied. Its `## Definition of Done` holds the items that do not hold, reworded where the cut changed them. The owner leaves the rest to the runner: the new story's `capSplit` mark, its priority and the dependents' `after`.
2. **This story's scope.** Its `## Definition of Done` keeps only the items that hold, and one line under the body's opening says the rest moved to `<new-id>` at the phase cap. This is the one scope change an owner makes without the user ([decision classes](#decision-classes)). It lands as a review-later decision ([settling a decision](#settling-a-decision)): its own commit, *`<id>`: decide the cut at the phase cap (agent, <confidence>)*, with the new story's file, and a line of the [agent decisions ledger](backlog.md#agent-decisions) naming the new story and the items it took.
3. **The landing.** The owner checks the Definition of Done that is left, runs the full `verify` and deletes the handoff ([a story that lands](#a-plan-that-lands)). It reports `DONE` with a `- Split: <new-id>` field ([phase report](runs.md#phase-report)).

**No cut.** When no landable end is in reach, or a cut would leave no Done item holding, the owner hands off as in any phase ([the handoff](#consolidate)), with its **Landable cut:** line saying why, and reports `HANDOFF`; the runner then parks the story at the cap, or stops a story the user cut ([cutting a story](stops.md#cutting-a-story)). Only a final phase cuts. A phase that parks keeps its branch whole, since the answer to its decision may change the work already done.

**What the runner does with a split.** It takes a `- Split:` only on a `DONE` from the final phase, naming a story file on the run branch whose `from` names the story; any other `- Split:` stops the story with the reason. It marks the new story `"capSplit": true` ([frontmatter fields](backlog.md#frontmatter-fields)), stages its priority as the parent's plus 0.001, set by `runner`, or none when the parent has none ([who sets a priority](backlog.md#who-sets-a-priority)), and merges as for any `DONE`. Before the merge commit, after its last rebase onto `main`, a commit on the run branch adds the new story to the `after` of each story not done whose `after` names the parent, except one the new story already waits on, directly or through others, which would close a cycle and is skipped with a log line, and the merge's log notes the split ([the merge](queues.md#the-merge)).

## Resuming
<a id="resuming"></a>
<!-- when: task=resume -->

A phase starts from the story, the handoff, and the commits after it (`git log`). A decision the user settled for a parked story is in the story's body under **Open decisions**, with its **User decision** line. A phase started again (*the rest of phase N*) finds what it already committed on the branch: it reads `git log` and the stat of each commit since the handoff's, takes the cluster those commits leave partway, and goes on from the open files' anchors. A phase that resumes a park reads the ranges its handoff's `Clusters left` names, not the whole file or a wide span. Uncommitted edits a phase left when it ended with no report (a crash or a kill) were never checked: read a test among them, and the source of any process it starts, before you run it. A rest whose prompt says the phase ended partway ([a phase ended partway](stops.md#an-ended-phase)) also names each unit worktree its leaves left, with its branch and whether it holds uncommitted changes. Take up each as it stands: continue that leaf in it, or launch the leaf again from it with a brief that says what the worktree already holds, and remove none, nor reset or drop its edits. Those edits were never checked either, so the rule above holds for them too. When the machine went down, `npm run -s token-report -- --around <time>` lists what ran around it, in every session and checkout: each Bash call (one with no result was cut off), the heavy runs, the memory guard's reports and the load samples. Take the time from the last line of the crashed transcript. It saves a fresh baseline ([quiet verification](#quiet-verification)) before its first edit.

## In a session
<a id="in-session"></a>
<!-- when: task=in-session -->

The session the user talks to owns a phase the same way: the same work map, file closure, handoff and parking. It has no agent file loaded, so it reads `.claude/agents/phase-owner.md` from *Rules that hold throughout* through *The handoff* first (`sed -n '/^## Rules that hold/,/^## Phase report/p' .claude/agents/phase-owner.md`). Then:

- **Decisions.** The user is there, so a blocking decision the owner may not accept ([accepted at high confidence](#high-confidence-blocking)) is asked at once, with its write-up ([open decisions](#open-decisions)), and the work it would waste waits for the answer.
- **The context threshold.** No `PHASE_OWNER_CONTEXT` is set, so no hook warns; hand off at a cluster boundary when the context passes the run's default threshold (`DEFAULT_THRESHOLD` in `scripts/hooks/count-calls.mjs`), or when the user asks.
- **The rebase.** The session rebases onto `main` before the phase's full `verify` ([rebasing onto main](#rebasing-onto-main)).
- **The report.** There is no report file: the session tells the user what the phase settled, which decisions wait on them, and how the next phase starts ([the handoff](#consolidate), step 6).

When the user asks for a whole story in one session, the session either runs each phase in its own owner, per [runs.md](runs.md), or builds the story in its own context with no phases, per [session-builds.md](session-builds.md), whichever the user asked for.
