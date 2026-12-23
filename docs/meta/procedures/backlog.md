# Backlog (editors)

How to write and keep the **product backlog**, the one queue of work the runner takes stories from: the story files, the priorities that rank epics and stories and who may set them, how `npm run backlog -- next` picks the next story, and the refinement sitting that keeps it all current. Read this page before you write or edit a story, change a priority, or sit down with the user to refine the backlog. A standing epic, its refill and its auditor are [standing-epics.md](standing-epics.md)'s; running the stories is [queues.md](queues.md)'s; turning an idea into an epic is [planning.md](planning.md)'s.

| Task | Load it with `npm run -s procedure -- backlog <task>` when you |
|------|------|
| `write-story` | write a story file, or edit a story's frontmatter or body |
| `set-priority` | give an epic or a story a priority, or change one |
| `ask-next` | ask which story runs next, or why a story is not ready |
| `refine` | hold a refinement sitting with the user |
| `turn-down` | turn down a story, or record one whose merge was reverted |
| `mark-done` | mark a story built outside the runner done |
| `add-follow-up` | write down a small fix you noticed and left alone |
| `plan-story` | own a phase of a story, map a story at preflight, or split one |
| `audit-story` | audit a standing epic's story |
| `close-epic` | close a finished epic |
| `review` | review the agent decisions ledger |

## Stories
<a id="stories"></a>
<!-- when: task=write-story, plan-story, audit-story, refine; edits=docs/backlog/stories/**, docs/backlog/done/*.md -->

A **story** is one part of an epic, or a **lone story** outside any epic, run on one branch in phases, one [phase owner](queues.md#the-phase-owner) a phase. Each is a file, `docs/backlog/stories/<id>.md` until it is done and `docs/backlog/done/<id>.md` after ([Definition of Done](#definition-of-done)): a JSON frontmatter block between `---` lines, then the part as prose, then any notes refinement added. The prose holds a top-level `## Definition of Done`, one bullet per item, which the [handoff check](queues.md#the-handoff-check) reads; without one a story is not [ready](#ready-and-next).

```
---
{
  "epic": "grammar-tables-later-batches.md",
  "after": [
    "grammar-tables-pronouns"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
The spans and causation families.
```

The script (`scripts/lib/backlog.ts`, which `npm run backlog` and the runner both write a story with) writes the block as JSON indented two spaces. Write it the same way by hand, so that a field the script changes shows in a diff as that one line.

### Frontmatter fields

- **The id** is the file name without `.md`. It also names the handoff, `docs/plans/active/<id>.md`, the run branch `run/<id>` and the run worktree, so it is unique across the backlog.
- **`epic`** is the file name of the epic the story is a part of, which nests the story in that epic. A story in an epic is a part of an epic whose **Status:** keyword is `READY` or `REFINING`: `npm run backlog -- new` writes one into either, so the settled parts of an epic with a decision open can be written and split while it waits, and refuses an epic with neither keyword. Readiness gates only whether the story runs: a `REFINING` epic's stories are not ready (`epic refining`, [ready and next](#ready-and-next)) until the epic is `READY`. An idea never gets stories. `null` makes a lone story, which sits at the queue's top level beside the epics ([the top level](#the-top-level)).
- **`effort`** is the effort its phase owners run at, one of `low`, `medium`, `high`, `xhigh` and `max`, and every story not done has one ([what the tests check](#story-checks)); a done story needs none, since its phases have run. Whoever writes the story sets it, by [choosing effort](planning.md#choosing-effort): `npm run backlog -- new <id> --effort E` refuses a story without one, a refill's work names one for each story it writes ([the refill's work](standing-epics.md#refill-work)), and the refill writer takes its standing epic's ([the refill](standing-epics.md#refill)). The runner and `npm run conduct` launch each phase owner at it, and the [`owner`](queues.md#standing-keys) setting or the story's own `model` gives only the model; neither starts a phase owner for a story without one. A [session build](session-builds.md#no-phases) runs at the session's own effort instead. Each phase owner's line in `tmp/state/full-runs.jsonl` records the effort it ran at, so [refinement](#refinement) and the [retro](queues.md#retro-and-optimize) can judge the choice. The runner UI shows it left of `model`, and `none` as a warning on a story without one.
- **`model`** is the model its phase owners run on, a [model word](../model-providers.md#runner-models), one of the registry's tiers or aliases (`deep`, `opus`, `fable`), and may be left out; [what the tests check](#story-checks) fails on any other. Left out, they run on the tier `deep` through [`modelOverrides`](queues.md#standing-keys). Set, it resolves to its alias and no override applies to it. Only the phase owner's model changes: the subagents it starts keep their own rules ([model and effort](conducting.md#running-with-subagents)), `modelOverrides` included. Whoever writes the story chooses it apart from the effort ([choosing effort](planning.md#choosing-effort)): `npm run backlog -- new <id> --model M` writes it, and `show` prints it beside the effort. The runner reads it from the story's file on `main`, and `npm run conduct` from the story's file unless its own `--model` overrides it. A [session build](session-builds.md#no-phases) runs on the session's own model instead. Each phase owner's line in `tmp/state/full-runs.jsonl` records the alias it ran on as `owner_model`, a line written before the field reading as unknown, and the phase's `costs` and `spent` entries record it too, so [refinement](#refinement) and the [retro](queues.md#retro-and-optimize) can weigh a story's model against its spend. The runner UI shows it right of `effort`, empty and with no warning on a story without one.
- **`size`** is the forecast in phases, and `null` reads as one. Whoever writes a story whose scope is known sets it, by [sizing a story](planning.md#phases); `npm run backlog -- new` takes no size, so set it in the file, with no event. Once the file is on `main`, it changes only through `npm run backlog -- resize` ([the store](#story-state-files)). No check reads it ([the window](queues.md#the-window)); refinement compares it with the phases the story ran, a rest phase's again.
- **`defer_until`** is a date, or `null`. Before that date the story is not ready.
- **`reload`** is `true` to have the runner reload on its new code after this story merges ([reload](queues.md#reload)); it is left out otherwise.
- **`cloud`** is `true` when the story is safe to run in a [cloud session](cloud-runs.md#a-story-in-the-cloud) and `false` when it is not, which the cloud launch refuses. Every story not done has one ([what the tests check](#story-checks)); a done story needs none. **The rule:** it is `true` only when everything its phases and its **Definition of Done** need is in git or made during the run, read from its own Done items. The cloud session clones `origin`, so the story must not need a local transcript, a file under the local `tmp/`, a key from `.env`, or a check done by hand, such as looking at a page in a browser. Its proofs must also not leave probe commits on the run branch, since that branch lands on `main`. Whoever writes the story sets it by that rule: `npm run backlog -- new <id>` takes `--cloud` or `--no-cloud` and refuses a story with neither, a refill's work names it for each story it writes ([the refill's work](standing-epics.md#refill-work)), and the refill writer writes `false`, since a refill writes stories into the local store. A [cap split](conducting.md#cap-cut) and a cut's rest story take their parent's value: the runner writes it onto the split when it takes the split, and onto the rest story it writes for a cut `--now`.
- **`global`** is `true` for a story whose change reaches across much of the repo, such as a compiler flag that touches every folder of `src/`, so that it conflicts with any other run. The runner starts it only while `parallel` is `1` and no other story is under way, and starts no other story beside it ([slots](queues.md#slots)); it is left out otherwise.
- **`areas`**: the story's [areas](#areas); left out, its epic's **Areas:** line gives them.
- **`capSplit`** is `true` on a story that a final phase cut from another at the phase cap ([the cut at the phase cap](conducting.md#cap-cut)), written by the runner when it takes the split, and left out otherwise; no one else writes it. With `from` naming the parent, it tells `--status`, the runner UI and the merge a cap split from any other story that carries on from one. While it has no priority, `--status` and the runner UI list it as waiting on one, as `no priority: split from <parent> at the phase cap, it waits on one`.
- **`kind`**, **`audit`**, **`opportunity`**, **`standing`** and **`scope`** are a standing epic's story fields ([standing epics](standing-epics.md)). A refill story has `epic: null` and names the epic it refills in `standing`; `scope` is `"urgent"` on an urgent refill and left out on a full one and on every other story.

### The record

Five things are the story's **record**'s, in [the store](#story-state-files), and never keys of its file:

- **Its status** is `todo`, `planned`, `running`, `finishing` or `done`; only the runner and [`done`](#marking-a-story-done) move it. A new story is `todo`. A done story's file is in `done/`, others in `stories/`.
- **Its priority** is a number, lower first, set with `npm run backlog -- priority` ([who sets a priority](#who-sets-a-priority)). Decimals are allowed, so `1.5` slots between `1` and `2` with no renumbering. In an epic it ranks the story among that epic's stories only; for a lone story it ranks the story among the epics and the other lone stories. A story with none is not ready yet ([no priority](#no-priority-not-ready)).
- **`skipRetro`** is set for a story whose run needs no retro and no optimize ([the loop](queues.md#the-loop), step 7): the runner skips both, whatever the retro gate or the runner's settings say. `npm run backlog -- skip-retro <id> on|off` sets and clears it, and is refused once the story's retro has run.
- **`last`** marks a story the runner starts only when no other story can ([last stories](queues.md#last-stories)). `npm run backlog -- last <id> on|off` sets it and takes it off; a record with no mark has no key.
- **Its park** is there while the story waits on decisions the user must settle that the runner met (a phase's `PARKED`, or the [phase cap](queues.md#the-loop)): who raised it and when, each decision with its recommendation, and each answer. The runner sets it; `npm run backlog -- decide` records each answer, and the last one lifts it ([lifting a park](queues.md#lifting-a-park)). It is apart from a stop and a hold: setting one never changes another. While a decision is open the story is not ready, and the runner takes a story parked mid-run up again once its park is lifted, at its next launch.

### Lone stories

A lone story has no epic to work from, so its body holds the whole spec, in words a phase owner with no other context can work from, with a **Design authority:** line as an epic has. A decision the user must settle when the story is written goes into the body under **Open decisions**, as in an epic, and keeps the story from being ready until the user answers it with [`decide`](#decide). One the runner meets parks the story in the store, and `decide` writes the user's answer into the body.

### Areas
<a id="areas"></a>
<!-- when: task=write-story, plan-story, audit-story, refine; edits=docs/backlog/stories/**, docs/backlog/epics/** -->

A story's `areas` name the sides of the repo it changes in substance, of five: `language`, `engine`, `learner`, `workflow` and `tooling`. The paths each owns are one table in `scripts/lib/story-areas.ts`; a path two areas' patterns match belongs to the more specific one, and the backlog and plan folders, the merge-safe and `merge=union` paths, and the hub paths that are not grammar belong to none. A story's own `areas` replaces its epic's **Areas:** line ([epics](planning.md)); a refill story needs none, and a global story counts as every area. A free slot prefers a story whose areas are free ([slots](queues.md#slots)), so an area named for a small touch holds other work back for nothing, while the [rebase between phases](runs.md#rebase-between-phases) and the [run merger](queues.md#the-run-merger) absorb the rare clash a small touch causes.

**The rule.** A story names an area when it changes something other work in that area relies on, or when it cannot yet say which of the area's files it will touch. It leaves an area out when its changes there are local additions or fixes that a story built at the same time could rebase over without rereading them. When unsure, name it. A story still names at least one area: one whose changes are minor everywhere names the area it mostly works in.

- **Major:** changes a rule, a reading, an API or exported type, a file or data format, a CLI flag, or a procedure step; moves, renames, splits or deletes files; reshapes headings, ids or tables that other pages link to or read; adds a module, page or section other work will build on; makes a mechanical rewrite across many files (a `retie-docs` respelling, a `--write` sweep); or has open-ended scope ("every page that…").
- **Minor:** adds examples, test cases, fixtures, or table and CSV rows inside an existing structure; fixes wording, a link or a typo; updates a cross-reference because of a change elsewhere; makes a one- or two-line call-site change that follows from the story's real work; adds a row to a hub list.

| Area | A major change names it | A minor change does not |
|------|-------------------------|-------------------------|
| `language` | a new reading on a grammar page, or a respelled root | grammar examples added for an engine change |
| `engine` | a solver row family added, or a reader field renamed | an interpreter test case for a new parse |
| `learner` | a new Claritish lesson, or a flashcard note type changed | a flashcard fixture for a new root |
| `workflow` | a runner step or a procedure step changed | a call site updated after a shared helper moved |
| `tooling` | a script's flag or output format changed | a typo fixed in a script's help |

**The measure.** `npm run backlog -- areas <id>` checks a story's areas against its own commits (`scripts/lib/backlog-areas.ts`, the limit beside `AREA_PATTERNS` in `story-areas.ts`). An area is **measured major** when those commits changed more than 40 lines there, test files left out; renamed or deleted a path there (a rename counts for both paths' areas); added or removed a Markdown heading line, or removed an `<a id>` line; or removed or changed an `export` line in a `.ts` or `.mjs` file. Otherwise it is **measured minor**. Generated files count toward none of these. The merge's note and the retro pack name an undeclared area that measured major ([the merge](queues.md#the-merge)), and the retro pack also names each declared area that measured minor, a possible over-tag. The measure checks the tags after the work and never sets them.

### Links
<a id="links"></a>
<!-- when: task=write-story, refine; edits=docs/backlog/stories/** -->

- **`after`** lists the stories that must be `done` before this one is ready. It may name a story of any epic, or a lone story.
- **`related`** and **`supersedes`** record a tie for refinement and never block.
- **`from`** names the story this one carries on from; among stories tied on priority it goes first ([ready and next](#ready-and-next)).

A story cut at the phase cap ([`capSplit`](#frontmatter-fields)) copies its parent into its dependents' `after`: before the parent's merge, the runner adds the new story to the `after` of each story not done whose `after` names the parent, in its epic or not, with no judgment of which items it needs, so a story that waited on the whole of the parent still waits on the whole of it ([the merge](queues.md#the-merge)).

A story in an epic also waits on each epic named on its epic's **Depends on:** line. That block lifts when the epic it names is deleted, which is when its last story has landed ([done](#definition-of-done)).

### The store
<a id="story-state-files"></a>
<!-- when: edits=scripts/lib/backlog-store*.ts, scripts/lib/backlog-schemas.ts; runs=run-queue -->

**The store** holds what no tracked file does: each story's record (its status, its priority with who set it and when, `skipRetro`, `last`, the user's `cut`, `paused` and `abort` marks ([cutting a story](queues.md#cutting-a-story)), and what the runner records while the story runs: its phases, each step's cost, its sessions, a hold, a stop, a park), each epic's priority and park, and the [runner's settings](queues.md#the-settings), one row per key. `scripts/lib/backlog-record.ts` has the record's fields.

- **Where a story is built.** A record holds at most one of two parts. Its `cloud` part is there while the story runs [in the cloud](cloud-runs.md#a-story-in-the-cloud) or waits for a held launch. Its `sessionBuild` part is there while a session build has claimed the story ([session builds](session-builds.md)). While either part is there, that session owns the story's run fields: the store takes a command that changes them only from the cloud's watcher or the claim's own commands (the writer `session`), and refuses it from anyone else, the runner and `backlog` included.

- **Parks.** A park's decisions and their answers are in the store. The runner parks a story on a phase's `PARKED` or at the phase cap ([a parked story](queues.md#a-parked-story)). An epic with a park stays `READY`, and none of its stories is ready while the park has an open decision. No park writes a file. `decide` writes each answer into the story file, or the epic with a clause on its **Status:** line, commits that file alone on `main`, and then records the answer in the store; the last answer lifts a story's park and removes an epic's ([lifting a park](queues.md#lifting-a-park)).

- **Resizes.** `npm run backlog -- resize <id> <n> --reason TEXT [--after STORY] [--by WHO]` changes the story's `size` line alone, commits the file alone on `main`, and records one `resize` event: the old and the new size, who, the reason, the `--after` story with its size and phases ran, and the phase when it came from the story's own run. For the story whose run the caller is in, it commits on the run branch instead; it refuses any other story under way, a done story, and a file not on `main`. The record keeps the `sizes` history, oldest first, which `show` prints under size, a phase-1 resize marked as the *map forecast*; the doctor's `size` check reports a file whose size differs from the last resize's ([sizing a story](planning.md#phases)).

The runner makes no commit on `main` for a story's state, a park's included. What a run changes in the backlog's files (the stories a refill writes, the story file's move to `done/`, a closed epic) is committed on its run branch and reaches `main` with the merge. Every other story and every epic stay yours to edit while the runner runs.

#### The database

- **Where.** It is one database, `backlog/store.db` under the folder `git rev-parse --git-common-dir` prints. That folder is outside every working tree, so git tracks none of it, and the main checkout and every worktree of the clone share the one store. The store runs in SQLite's WAL mode: a commit goes into `store.db-wal` first and reaches `store.db` only at a checkpoint, so `store.db` alone is not the whole database. A copy made by hand is made with `VACUUM INTO`, which reads through the WAL, never with `cp`.
- **One module.** Only `scripts/lib/backlog-store.ts` opens the database for writing; the run-queue hook (`scripts/hooks/deny-run-queue.mjs`) reads a claim read-only. Every other reader and every writer gets the store from `storeFor(root)` (`scripts/lib/backlog-store-for.ts`). A write is a command that names who made it, is checked by the backlog's rules, and is logged as one event. Never change the database any other way.
- **Reading it.** `npm run backlog -- show <id>` prints a story with its record, and `state-log` prints the events. No commit records a status or a priority, so the events are where to find who changed one and when. The token report (`npm run token-report -- --story`) reads a story's costs from the store, and from the state file of a story that still has one.
- **No record.** A story file with no record reads as `todo` with no priority, and its record is made at its first write. So a new story file needs no command, and no record exists for a file `main` does not have.

#### Backup, restore and versions

- **Backup and restore.** `backup` commits the store as a snapshot on `refs/backlog/state` and pushes it to `origin`, never forced; the runner does the same after each push of `main`, and `backup` refuses while the clone has no store. Nothing reads the snapshot but `restore`, which builds the store from it, only when asked by name and only in a clone that has none. One clone writes: a second clone that restores and then writes has diverged, nothing merges the two, and its backup push is refused as not a fast-forward.
- **A missing store.** A command that needs the store and finds no database stops with one line that names what to run: `migrate --write` while the story files still hold their state, `restore` when the clone or `origin` has a snapshot, and `migrate --write` for an empty store when neither holds.
- **Versions.** The store's version is the number in `scripts/lib/backlog-store-version.json`. A change to the record's schema or to the tables raises it and adds an upgrade step. Code that meets a store at another version writes nothing and prints both versions: a checkout behind the store is rebased onto `main`. Only the runner upgrades a store, at startup with no story in flight; when a merge raises the version, it starts no new story, lets those under way merge, reloads and upgrades. With no runner alive, `migrate --write` upgrades it by hand. A `backlog` command that only reads (`next`, `ready`, `show`, `graph`, `state-log`, `doctor`, `refine`, `resize-candidates`, `size-hint`, `areas` without `--set`, `follow-ups-prune` without `--write`; `readsOnly` in `scripts/backlog.ts`) reads an older store from an upgraded copy, as the runner's status does, and says so in one line on stderr. Before `migrate --write`, and before landing a story that raises the version, run `npm run backlog -- migrate`, a dry run on a copy that writes nothing and so runs beside a live runner.

## The queue
<a id="the-queue"></a>

The product backlog is the one queue, and no command takes a queue name. The runner's settings are in the [store](#the-store), outside git ([the settings](queues.md#the-settings)).

What runs is never set there: a story runs once it is ready, and its priority is the user's word that it is to be built ([who sets a priority](#who-sets-a-priority)).

The repo has no stories until the first refinement writes them; with none, the backlog reads as empty.

## The top level
<a id="the-top-level"></a>
<!-- when: task=set-priority, ask-next, refine; edits=docs/backlog/epics/** -->

The queue's top level holds epics and lone stories together, each with a priority. Both priorities are in [the store](#story-state-files), an epic's set by its file name. Lower goes first, and items tied on priority go oldest first by the `created` time in the item's record, or by its file's first commit when it has none, then by name.

An epic nests its stories. While an epic is the next item, every story in it ranks above every item outside it, whatever their own priorities, so a priority-`9` story of the next epic runs before a priority-`1` story of a later one. That keeps an epic's stories together: each builds on the code the one before it left. A lone story with a priority between two epics' runs after the first epic's stories and before the second's.

### No priority, not ready
<a id="no-priority-not-ready"></a>
<!-- when: task=set-priority, ask-next, refine, write-story; edits=docs/backlog/epics/**, docs/backlog/stories/** -->

An epic or a story with no priority is not ready to run yet. That is never an error. You can write stories for such an epic, `npm test` passes, and refinement lists it; `npm run backlog -- next` passes it by until it gets a priority ([ready and next](#ready-and-next)). Leave a priority out when the work is written down but its turn has not been decided.

## Who sets a priority
<a id="who-sets-a-priority"></a>
<!-- when: task=set-priority, write-story, refine, plan-story, audit-story; edits=docs/backlog/stories/**, scripts/lib/backlog-priority-grant.ts -->

A story is ready only with a priority, and the priority is the user's word that the story is to be built. It stands in for the user asking for the story ([Definition of Ready](planning.md#definition-of-ready)), so its phase owners build it with no one there to ask. Only these set one:

- **the user**, in refinement or in [the runner UI](queues.md#the-runner-ui); a [refill](standing-epics.md#refill) story gets its priority this way, as any lone story;
- **the [auditor](standing-epics.md#auditor)**, for an `auto` story it passes (the user's priority on the standing epic covers what its charter labels `auto`);
- **the runner**, for a story cut at the phase cap ([`capSplit`](#frontmatter-fields)), the one priority the agent side of a run sets: its parent's plus 0.001, staged when it takes the split and the new story's own once the parent is done, so the rest ranks right after its parent's place (the user's priority on the parent covers the work it moved). A parent with no priority gives it none, and it waits on one ([the cut at the phase cap](conducting.md#cap-cut)). The rest story a [cut now](queues.md#cutting-a-story) writes is taken as such a split, and gets its priority the same way.

`npm run backlog -- priority <id|epic file> <n|none>` is the one way to set a story's or an epic's priority, and `new --priority` sets it the same way. The record keeps who set it, from `--by`. With none, a Claude Code session (`CLAUDECODE` set) writes as `agent` and any other shell as `user`, and such a session is refused `--by user` and `--by ui`.

**An epic's priority is the user's alone**, to set or to take away: the store refuses it from every writer but `user` and `ui`, so no Claude Code session, auditor or runner changes one. An agent asked to change one gives the user the message that grants it or the command to run in their own terminal, both of which the refusal prints, or points to the runner UI.

**A granted priority.** With no terminal at hand, the user sets a story's or an epic's priority by sending, as a whole message of one line, `authorize backlog priority <id|epic file> <n|none>`. The UserPromptSubmit hook `scripts/hooks/grant-run-queue.mjs` reads it (`priorityGrantOf`, `scripts/lib/backlog-priority-grant.ts`) and sets it at once as `user`, with no launcher, and its note on the message says what the backlog answered. The entry points that may grant one, and the guards against a forged one, are those of a [granted runner command](queues.md#granted-commands).

`skip-retro <id> on|off` sets `skipRetro`, and `last <id> on|off` the [last](queues.md#last-stories) mark, with the writer named as for a story's priority.

A story whose file is not on `main` yet (a refill's story on its run branch) has no record: its priority, set from that run branch, is **staged** on the record of the branch's story until that story is done.

Every other story an agent writes, with `backlog new` in a split or as a refinement suggestion, gets no priority; a final phase's owner writes its cap split with none too, and the runner gives it one. The refinement report lists each story not done whose priority was set by `agent` ([refinement](#refinement)), so a slip shows at the next refinement.

## Ready and next
<a id="ready-and-next"></a>
<!-- when: task=ask-next -->

A story is **ready** when all of these hold ([Definition of Ready](planning.md#definition-of-ready) has the epic's and the plan's lists beside it):

- its status is `todo`, it has a priority, every `after` story is `done`, `defer_until` has passed, neither it nor its epic has a park in [the store](#story-state-files) with a decision still open, and its own **Open decisions** has no item without a **User decision** line ([stories](#stories));
- it has a Done list ([stories](#stories)): at least one bullet under its top-level `## Definition of Done` (an inline `**Definition of Done:**` paragraph or a `###` section does not count), or, for a [refill](standing-epics.md#refill) story, under its standing epic's `### Definition of Done` in `## Refill`. Without one, `next --explain`, the refinement report and the runner UI name the block *no Definition of Done*. It is a readiness block, as a missing priority is, not a test failure;
- in an epic: the epic is `READY` and has a priority, and every epic on its **Depends on:** line has landed;
- a lone story: it meets a lone story's [Definition of Ready](planning.md#definition-of-ready).

A story whose record has a cloud part is not ready for `next` either, since it is already running in a [cloud session](cloud-runs.md#a-story-in-the-cloud) or waits for one: a [held launch](cloud-runs.md#a-held-launch) writes the cloud part too, before it fires. `next` passes either over.

Each block a story has is of one **kind**, which says what clears it. The code that writes a block gives it its kind (`readiness` in `scripts/lib/backlog.ts`, kinds in `scripts/lib/block-kinds.ts`), and every reader groups or filters on the kind, never on the text. The texts below are as `next --explain` prints them, most urgent kind first:

| Kind | Blocks | What clears it |
|------|--------|----------------|
| `decision` | `user decision open`, `parked: N open decisions`, `epic X parked: N open decisions` | the user answers, or lifts the park |
| `broken` | `after X (no such story)`, `epic X not found`, `epic X has no **Status:** keyword` | a data fix: the reference or the epic's header is wrong |
| `incomplete` | `no Definition of Done`, `no **Design authority:** line`, `epic refining` | more writing or refinement on the story or its epic |
| `waiting` | `after X (<status>)`, `epic depends on X (not landed)`, and the reason `next` adds for a story another slot's story holds back | clears by itself when other work lands |
| `deferred` | `deferred until D` | clears by itself on that date |
| `priority` | `no priority`, `epic has no priority` | the user sets a priority ([who sets a priority](#who-sets-a-priority)) |
| `status` | `status <s>` | none to act on: the story is already past `todo` |

When a standing epic's **Source:** file has [urgent items](#follow-ups) and no urgent refill of it has a priority, plain `next` (and `--explain`, not `--count` or `--slots`) prints one last line naming the epic, the count, the oldest one's age and the command that writes the urgent refill, or the open urgent refill that waits for a priority. The pick does not change.

### How next picks

`npm run backlog -- next` names what the runner starts **when each story under way ends**: each case counts that story as merged and every other story under way as still busy, so the slot checks, the area preference with its fallback, `prioritize` and `after` apply as they will when that slot frees. Every view of the next story and the runner itself pick through one function (`scripts/lib/backlog-queue.ts`), so none can differ from the runner's pick: a story under way outside a slot is carried on first, a stopped story waits for [`resume`](queues.md#stops), the runner's [`forceNext`](queues.md#run-keys) story is started ahead of every other once it is ready but for a priority (the mark is the user's word, as a priority is) and passes the slot checks, then a ready story of the [focus epic](queues.md#standing-keys) (`focusEpic`), which stands in for no priority, ahead of every other new story while none of a non-parallel focus epic is under way, the [`prioritize`](queues.md#standing-keys) order, the [slot](queues.md#slots) checks and the area preference apply, a second story of a [parallel epic](queues.md#parallel-epics) waits until no other story can start, and then:

1. It takes the highest-priority open item at the top level: a lone story that is not `done`, an epic that holds one, or a [standing epic](standing-epics.md), which is never done.
2. For an epic, it returns the epic's highest-priority ready story. Ties go to a story with a `from` ([links](#links)), then to the story that unblocks the most (counting stories reached through others), then to the oldest file. A lone story is returned when it is ready.
3. A standing epic ranks by its stories, as any epic; with none ready, it is passed over. `next` never writes a story: a [refill](standing-epics.md#refill) is a lone story someone wrote, and it ranks by its own priority.
4. When the item has nothing to return, `next` passes it over for the next item by priority and logs it with each story's block, or, for a standing epic, that nothing is ready; `--explain` prints that walk. A block that waits on the user, such as an epic refining, then shows in the log and in the runner's `--status` instead of holding the queue.

With no ready story anywhere, `next` names none, and the runner [idles](queues.md#idling), logging the blocks it found. Every view of the next story counts the session builds' claims against `parallel` as the runner does ([slots](queues.md#slots)): with no room left, or at `parallel` `0`, each says why nothing starts (`now: none, parallel 0 starts no story`).

A **standing epic** writes its own stories: how to write one, its refill, its auditor and its kinds are on [standing-epics.md](standing-epics.md).

## Turning down
<a id="turning-down"></a>
<!-- when: task=turn-down, refine -->

`npm run backlog -- turn-down <id> "<reason>"` deletes a standing epic's story that has not started, adds its line to its epic's `## Turned down`, and sets its opportunity, if it has one, to `dismissed`. It refuses when another story names it in `after`, and names those stories. A [refill](standing-epics.md#refill) story that has not started is deleted with its record and leaves no `## Turned down` line, since it only asked the epic for more stories; one that has started is refused. With `--reverted`, for a done `auto` story whose merge the user reverted, it keeps the story file, adds the line, and sets its kind's tier to `review` in `## Kinds` for good.

Turning down means "never propose this again". To drop a story that has not started for any other reason, such as merging it into another, use `npm run backlog -- remove <id> "<reason>" [--merged-into <id>]`: it deletes the story file in one commit on `main`, `<id>: removed (<reason>)`, then removes its record from the store, and writes no `## Turned down` line. With `--merged-into`, the story it was merged into takes its priority when it has none. It refuses a story that has started, one in the cloud, claimed by a session build or held by the live runner, and one another story names in `after`.

A story that has started is removed or turned down only through `npm run backlog -- abort <id> "<reason>" --remove` or `--turn-down`, which first removes its run ([cutting a story](queues.md#cutting-a-story)); `--to-idea` cuts it back to an idea, and `--requeue`, the default, leaves it `todo`.

## Follow-ups
<a id="follow-ups"></a>
<!-- when: task=add-follow-up; edits=docs/backlog/follow-ups.md -->

`follow-ups.md` is the standing epic for small fixes someone noticed and left alone. Its **Source:** file, `docs/backlog/follow-ups.md`, lists them as items under `## Items`, one bullet each: the date, where it was found in parentheses (a story and phase, a retro, or *user*), then what is wrong and where. An item needs no design decision and about one phase of work at most; a design question goes to an epic's **Open decisions** or an idea instead.

**Urgent items.** An item is urgent when it makes a check pass when it should fail, hides a failure or its cause, makes a check fail on `main`, or blocks other work. Whoever writes it applies that test and tags an urgent item `**urgent:** <reason>.` right after its `(<where>): ` head, the reason running to the first period that ends a sentence: `- 2026-12-14 (story P2): **urgent:** a check fails on main. <what is wrong and where>`. The refill's checker checks every tag, and may drop one or treat an untagged item as urgent. Where a standing epic's refill state is shown ([the refill](standing-epics.md#refill)), tagged items add `N urgent, oldest D days`, and an [urgent refill](#follow-ups-refill) takes them alone; a tag blocks nothing. `npm test` fails on a head that names `urgent` in another shape ([what the tests check](#story-checks)).

**Fix it instead** of adding an item when it needs no decision, is a few lines that a check already run proves, and lies in a file the run branch already changes (`git diff --name-only main...HEAD`; for a leaf, one its prompt lets it edit), so it adds no file for another run's rebase to meet. The owner commits it alone as `<id> follow-up: …`. A fix outside the branch's diff, however small, is an item.

**Who adds:** the user, a [phase owner](queues.md#the-phase-owner) at the end of its phase for what it or its subagents noticed outside the story, the retro for a small fix, not about cost, that the run named and nobody made, and the runner for a [missing model price](queues.md#sessions-and-costs), tagged urgent. Each appends at the end of `## Items` and commits the file with its own work. Git merges the file by keeping both sides' lines (`.gitattributes`), so two runs that append never conflict.

### The follow-ups refill
<a id="follow-ups-refill"></a>
<!-- when: edits=docs/backlog/follow-ups.md -->

**The refill** of the standing epic `follow-ups.md`, whose items wait under `## Items` in `docs/backlog/follow-ups.md` ([follow-ups](#follow-ups)), writes a handful of stories, each filled to about a phase, since every story costs an audit or a review, a retro and a merge however few items it holds. Before the owner reads that file, the runner removes each item a story already quotes (`npm run backlog -- follow-ups-prune --write`, run when it takes up a refill of an epic with a **Source:** line, and committed alone on the run branch ([the loop](queues.md#the-loop), step 2)), since the file's `union` merge can bring back an item a refill removed when a run appended next to it. Before it splits the items into areas, the owner runs `npm run backlog -- follow-ups-prune --stale` and marks each item it lists, in its area's file, *likely obsolete (<commit>)* or *repeat of item <n>*, so the checker drops it after one check rather than searching for its cause again. Beside it, the owner runs `npm run backlog -- follow-ups-prune --clusters`, which lists each hand-written source file under `src/` or `scripts/` that three or more items name in backticks (the items under `## Items` and those the stories not done quote, each once), with the names they share, and hands each cluster to the checker of its file's area. That checker judges whether the cluster's items share one cause or only a busy file. A shared cause is a list that grows a case per item, a splice or guard that each item extends, two tables that drift apart, or a mechanism that each item works around. A cluster with one is written as one **root-cause idea** in `docs/backlog/ideas/root-cause/` ([ideas](ideas.md#folder-and-links)), not as point stories: its Problem names the cause with the items as evidence, its Sketch gives the general change, and its Open questions include which open stories the change would trim. Its items leave `## Items` as items made into an idea, and the refill's `S.md` lists such ideas first under *Ideas*. A cluster with no shared cause is grouped as before, and the checker's file says why it has none. A **checker** per area (grammar pages and data, the language engine under `src/`, the runner, other tooling, notes and the rest), which the owner may give to subagents in parallel since they share no file, drops the items already fixed, covered by an open or done story of any epic, or turned down; writes an item too big for a story as an idea; and sorts the rest into groups by subsystem, each with its kind, tier, change and proof commands, in the area's run-state file. One **synthesizer** then merges the groups across areas into stories: an `auto` story holds only `auto` groups, two stories never edit the same file, each story holds at least 5 items (about 8 to 15 per phase, at most 2 phases) unless an urgent item stands alone, and **Standing:**'s `stories` caps the whole refill as a ceiling, not a target. It gives each story its `cloud` value by the field's rule ([stories](#frontmatter-fields)) and lists what it wrote and left. The clean-up removes from `## Items` every item written, dropped or made an idea. Items left past the cap stay for the next refill, which someone writes on demand ([the refill](standing-epics.md#refill)). While `## Items` holds no item, `npm run backlog -- refill follow-ups.md` refuses ([the refill](standing-epics.md#refill), case 3). An **urgent refill** (`npm run backlog -- refill follow-ups.md --urgent`) takes only the items tagged urgent ([follow-ups](#follow-ups)), with one checker, no area split and no 5-item minimum, by `follow-ups.md#urgent-scope`; it may be open beside a full refill, whose checkers drop each item its stories already quote.

## Commands and checks
<a id="commands-and-checks"></a>
<!-- when: task=ask-next, refine; edits=scripts/backlog.ts, scripts/lib/backlog*.ts; runs=backlog -->

`npm run backlog -- --help` (`scripts/backlog.ts`) lists the commands, and `npm run backlog -- <command> --help` gives each one's flags. The sections of this page own what a command may do: [ready and next](#ready-and-next) for `next` and `ready`, [who sets a priority](#who-sets-a-priority) for `priority`, `new`, `skip-retro` and `last`, [turning down](#turning-down) for `turn-down` and `remove`, [cutting a story](queues.md#cutting-a-story) for `cut`, `pause`, `unpause` and `abort`, [marking a story done](#marking-a-story-done), [finished epics](#finished-epics) for `close-epic`, [refinement](#refinement) for `refine`, [sizing a story](planning.md#phases) for `size-hint` and `resize-candidates`, [the store](#story-state-files) for `resize`, `show`, `state-log`, `backup`, `restore` and `migrate`, [the doctor](#the-doctor) for `forget`, [answering a decision](#decide) for `decide`, and [agent decisions](#agent-decisions) for `review`. `migrate --write` is refused while a runner is alive.

`new`, `turn-down`, `remove`, `forget`, `close-epic`, `decide` and `review` write as `agent` in a Claude Code session, as `user` otherwise.

### Answering a decision
<a id="decide"></a>
<!-- when: task=refine, write-story; runs=backlog -->

`npm run backlog -- decide <target> <n> "<answer>"` answers decision `n` of a story (by its id) or an epic (by its file name), parked or not, in the [shape](conducting.md#open-decisions) of its **Open decisions**. In place of the answer, `<n> --accept` takes the decision's recommendation, `<n> --pick <letter>` takes that option and writes its letter and text as the answer, and `--accept-all`, with no `n`, takes the recommendation of each decision left open. It is refused, with nothing written, for a target with no **Open decisions** section or no decision `n`, for `--accept` of a recommendation that is missing or *none*, and for a `--pick` letter the decision lacks. Never answer a decision by hand.

- **With a park,** the park's decisions are the ones answered, and the answer goes to the file and then the store ([lifting a park](queues.md#lifting-a-park)).
- **With no park,** the file is the record. `decide` writes the answer into it as for a park: the **User decision (date):** line under the item, and for an epic a clause on its **Status:** line. Nothing is written to the store. `--accept-all` skips each decision the file has answered already, so `<n> "<answer>"` for each decision the user changed and then `--accept-all` settles the rest on their recommendations. When the target is an epic whose Status keyword is `REFINING` and the answer leaves no decision in its Open decisions open, `decide` sets the keyword to `READY` with the day's date in the same commit. A parked epic's keyword is left alone.

Either way, the commit holds the file alone, on `main`. When an answered **Scope** decision's answer names `npm run backlog -- cut <id>` (the [approach check](conducting.md#approach-check)'s option (b)), `decide` prints that command after the commit line as `next:`, the decision's title its reason, and writes no cut mark itself: `cut` keeps its own checks.

### The doctor
<a id="the-doctor"></a>
<!-- when: edits=scripts/backlog.ts, scripts/lib/backlog*.ts, scripts/lib/run-queue-doctor.ts; runs=backlog, run-queue -->

`npm run backlog -- doctor` (`scripts/lib/backlog-doctor.ts`) compares the store with what is on disk, in git, on `origin` and in the store's backup, down to a session claim idle for 6 hours. It prints each mismatch with the command that settles it, and nothing on a clean backlog. A backup that only trails the store is a mismatch once it lacks 50 events or its oldest missing event is a day old (`BACKUP_EVENTS_BEHIND`, `BACKUP_HOURS_BEHIND` in `scripts/lib/backlog-store-backup.ts`), since each push to main backs the store up and a few dozen events between pushes are normal. The runner's status line and the runner UI's `backup` row hold `origin`'s copy of the snapshot to the same limits. A record whose story file neither folder has, and which is not under way, is a `note` with two fixes: restore the file, or, when the story was deleted on purpose (folded into another, say), `npm run backlog -- forget <id>`, which removes the record and is refused for a story that has a file, is under way, or is claimed by a cloud run or session build. A line is a `stop` or a `note`; the doctor exits 1 when any is a `stop`. It writes nothing.

The runner runs it at each start and resume, before it takes a story. A line that carries a store command the runner may apply itself, as when a file holds an answer the store lacks, it applies as `runner`; it logs each `note`, and it stops on any other `stop` line until you settle it and launch again.

### What the tests check
<a id="story-checks"></a>
<!-- when: task=write-story; edits=docs/backlog/stories/**, docs/backlog/done/*.md, scripts/lib/backlog*.ts -->

The backlog reads both story folders, `docs/backlog/stories/` and `docs/backlog/done/`: a done story still counts for `after`, for refinement and for `turn-down --reverted`. `npm test` checks every story: each frontmatter block parses, ids are unique across both folders and match their file names, every link names a story, no `after` links form a cycle, and every story not `done` names an epic that exists or none. On a story not `done` it also checks the [refill](standing-epics.md#refill) rules: a refill story has no `epic` and names a `READY` standing epic in `standing`, no other story has `standing`, and a standing epic has at most one refill story of each scope (a full one, and an urgent one with `scope: "urgent"`). A `scope` field on a story that is not a refill fails, done or not. `npm test` also reads the items of every **Source:** file ([follow-ups](#follow-ups)) and fails on an item whose head names `urgent` in another shape than the tag: the word in another spelling (`urgent:` without bold, `**Urgent**`, a tag with no reason), a bold `**urgent` later in the text, `urgent` as a word of the `(<where>)`, or a tagged item whose date is not an ISO date. Every area a story's `areas` or an epic's **Areas:** line names is one of the five, and a story not `done` has areas, its own or its epic's, unless it is a refill story; a done story needs none. A story not `done` has an [`effort`](#frontmatter-fields) and a [`cloud`](#frontmatter-fields) of `true` or `false`, a refill story's included; a done story needs neither. A [`model`](#frontmatter-fields), done or not, is a tier or an alias the registry knows. The **Open decisions** of every epic and every story not `done` hold to [their shape](conducting.md#open-decisions), and a citation of a decision holds to [its form](planning.md#what-a-plan-holds). A missing priority is not a check, since it only keeps a story from being ready.

## Definition of Done
<a id="definition-of-done"></a>
<!-- when: task=close-epic, refine; edits=docs/backlog/done/** -->

A story is **done** when it meets the [Definition of Done](planning.md#definition-of-done), which also says when an epic is done. The runner then sets its record to `done`. The story file's move to `docs/backlog/done/` is committed on the run branch and reaches `main` with the merge; what else the done step carries is in [the loop](queues.md#the-loop), step 8. A done story keeps naming its epic after the epic is deleted.

### Marking a story done
<a id="marking-a-story-done"></a>
<!-- when: task=mark-done -->

A story built outside the runner, by hand or in a trial, is marked done with `npm run backlog -- done <id> "<reason>"`, once its work is on `main`; its `--help` lists what it moves, deletes and records, and it sets the [ledger opportunity](optimizations.md#ledger-opportunities) the story names to `done`. It refuses a story done already, one in the cloud, and one a live runner holds. It closes nothing else: when it says the story's epic is finished, close the epic with `close-epic`.

## Finished epics
<a id="finished-epics"></a>
<!-- when: task=close-epic, refine; edits=docs/backlog/epics/** -->

An epic is **finished** when it is `READY`, is not a [standing epic](standing-epics.md), and at least one story names it and every story that names it is done (`finishedEpic`, `scripts/lib/backlog.ts`). A finished epic is **closed**: its file and its record are deleted, and nothing moves, since its stories' [agent decisions](#agent-decisions) are in the ledger already. It then counts as landed for each **Depends on:** line that names it. Unreviewed agent decisions never hold an epic back.

When the runner lands an epic's last story, it closes the epic on the story's run branch, so the deletion reaches `main` with the merge. An epic finished outside the runner shows up under *finished epics* at the next [refinement](#refinement), and `npm run backlog -- close-epic <name>` closes it.

### Agent decisions
<a id="agent-decisions"></a>
<!-- when: task=review, close-epic, refine; edits=docs/backlog/agent-decisions.tsv -->

`docs/backlog/agent-decisions.tsv` is the ledger of the review-later decisions phase owners settle ([settling a decision](conducting.md#settling-a-decision)), and of the blocking ones they accept at high confidence ([accepted at high confidence](conducting.md#high-confidence-blocking)), one line each, with the date, the story, its epic, the decision and its reason, its confidence, and the commits that carry it. Its cells are `DECISION_COLUMNS` in `scripts/lib/agent-decisions.ts`, with the meaning of each on the type `AgentDecision`. It is tab-separated, with a `#` header naming the cells and `-` for an empty cell, and git merges it by union (`.gitattributes`): lines are appended, never reordered, and only a line's review cells are filled in later. A line's id is `<story>-<n>`, `n` counting that story's lines from 1, and a story's lines stay when its file moves or is deleted. The `commits` cell names each commit by its subject, never its hash, since the runner rebases a run branch; lines from before the ledger hold hashes.

`npm run backlog -- review` lists the lines not yet reviewed, grouped by story: flagged ones first, then low, medium and high confidence. `--all` lists every line. A subject in `commits` is shown with the hash it resolves to in the checkout.

- `review <id> --ok [--note TEXT]` fills the line's `reviewed` cell (`YYYY-MM-DD <who>`) and its `verdict`.
- `review <id> --revert [--note TEXT]` fills them with the verdict `revert` and adds a [follow-up](#follow-ups) naming the line and its commits, each subject with its hash. It never runs `git revert`: the follow-up's fix undoes the decision.

`review` writes as `agent` in a Claude Code session and as `user` otherwise, as [`priority`](#who-sets-a-priority) does, `--by` included, and commits its files alone, as [`decide`](#decide) does. `npm test` checks the ledger: every line has every cell, ids are unique, the story id is well formed, and `confidence`, `class`, `marks` and `verdict` hold allowed values. The [refinement](#refinement) report counts the lines not yet reviewed. An audited epic's rulings go to [the rulings ledger](conducting.md#the-rulings-ledger) instead.

## Refinement
<a id="refinement"></a>
<!-- when: task=refine -->

`npm run backlog -- refine` prints one report:

- stories whose epic changed after the story's last edit, or whose epic is `REFINING` or in `rejected/`;
- epics and lone stories with no priority, which wait until they get one;
- **no Definition of Done**: each `todo` story with no Done list ([ready and next](#ready-and-next)), with its epic's file name or `lone`, which waits until it gets one;
- ready epics with no story, and old ideas with no epic;
- **shared causes**: each idea under `docs/backlog/ideas/root-cause/` that no epic names, whatever its age, and each cluster `npm run backlog -- follow-ups-prune --clusters` finds ([the follow-ups refill](#follow-ups-refill)), with its item count and shared names, for the user to turn into an epic, leave to the next refill of `agent-ideas.md`, which writes the ideas as stories, or drop;
- **finished epics**: each [finished epic](#finished-epics) the runner did not close, for `close-epic`;
- **agent decisions to review**: how many lines of the [agent decisions](#agent-decisions) ledger are not yet reviewed, for `review`, and each line an agent marked reviewed, for the user to check;
- stories blocked on what will never land (a rejected epic, a cycle), and epics whose open stories are all blocked;
- **size against spent**: each epic's stories, and the lone stories, with `effort` and `size` beside what the done ones spent, and for a done story the efforts its phases ran at, from their lines in `tmp/state/full-runs.jsonl` in phase order (`phases at high, high/xhigh`: a phase's distinct efforts joined by `/`, `?` for a line that kept none), so effort can be weighed against spend as size is against phases;
- **above high**: each story not `done` at `xhigh` or `max`, with its epic's file name or `lone`, for the user to confirm its effort by [choosing effort](planning.md#choosing-effort);
- **standing epics**: one line per [standing epic](standing-epics.md): its priority, how many of its stories are ready and how many await review, its open [refill](standing-epics.md#refill) and open urgent refill, if any, its last refill's outcome, and, when its **Source:** file has [urgent items](#follow-ups), their count and the oldest one's age, with each urgent item listed first under it, for the user to write a refill or give the open one a priority;
- **awaiting review**: each standing epic's stories not `done` with no priority, with their kind and `audit` label, for the user to give a priority or [turn down](#turning-down);
- **agent-set priorities**: each story not `done` whose record's priority was set by `agent` ([who sets a priority](#who-sets-a-priority));
- **no retro (skipRetro)**: each story not `done` whose record sets `skipRetro`, with its epic's file name or `lone`, for the user to check that it should skip its retro;
- the [optimization ledger](../optimization-ledger.md)'s open opportunities.

A **refinement** is a sitting with the user that walks the report from top to bottom. Each decision goes where it belongs: a story's part, links or size into the story; a priority into the store, with `priority`; an answer to a story's or epic's decision into its file, and the store for a park, with [`decide`](#decide); a story turned down into its epic's `## Turned down`, with `turn-down`; a runner settings change into a command for the user to run or a runner UI control to use (a launch flag, [the settings](queues.md#the-settings)); an epic's design or, for a standing epic, its kinds into the epic. Hold one before the first unattended run and whenever the runner exits with no ready story, since that is when the backlog's order and the user's word on it are what is missing.
