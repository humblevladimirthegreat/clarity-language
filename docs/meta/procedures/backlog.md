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
| `close-epic` | close a finished epic, or review the agent decisions log |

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
  "size": 2,
  "defer_until": null
}
---
The spans and causation families.
```

The script (`scripts/lib/backlog.ts`, which `npm run backlog` and the runner both write a story with) writes the block as JSON indented two spaces. Write it the same way by hand, so that a field the script changes shows in a diff as that one line.

- **The id** is the file name without `.md`. It also names the handoff, `docs/plans/active/<id>.md`, the run branch `run/<id>` and the run worktree, so it is unique across the backlog.
- **`epic`** is the file name of the epic the story is a part of, which nests the story in that epic. A story in an epic is a part of a ready epic; an idea never gets stories. `null` makes a lone story, which sits at the queue's top level beside the epics ([the top level](#the-top-level)).
- **`size`** is the forecast in phases, and `null` reads as one. No check reads it ([the window](queues.md#the-window)); refinement compares it with the phases the story ran, a rest phase's again.
- **`defer_until`** is a date, or `null`. Before that date the story is not ready.
- **`reload`** is `true` to have the runner reload on its new code after this story merges: the merge, whoever lands it, sets the runner's [`reload`](queues.md#run-keys). It is left out otherwise. A merge that changes the runner's code does not reload it by itself, so the flag is how a story gets the runner onto its new code.
- **`cloud`** is `true` when the story is safe to run in a [cloud session](cloud-runs.md#a-story-in-the-cloud); it is left out otherwise, and the cloud launch refuses the story. Mark a story only when everything its phases and its **Definition of Done** need is in git or made during the run. The cloud session clones `origin`, so the story must not need a local transcript, a file under the local `tmp/`, a key from `.env`, or a check done by hand, such as looking at a page in a browser. Its proofs must also not leave probe commits on the run branch, since that branch lands on `main`.
- **`global`** is `true` for a story whose change reaches across much of the repo, such as a compiler flag that touches every folder of `src/`, so that it conflicts with any other run. The runner starts it only while `parallel` is `1` and no other story is under way, and starts no other story beside it ([slots](queues.md#slots)); it is left out otherwise.
- **`areas`**: the story's [areas](#areas); left out, its epic's **Areas:** line gives them.
- **`kind`**, **`audit`** and **`opportunity`** are a standing epic's story fields: the story's kind, `auto` or `review`, and the ledger opportunity it fixes ([standing epics](standing-epics.md)).
- **`standing`** is a [refill](standing-epics.md#refill) story's standing epic, its file name, such as `"optimization.md"`; it is left out on every other story. A refill story has `epic: null`, so it is a lone story that names the epic it refills.

Four things are the story's **record**'s, in [the store](#story-state-files), and never keys of its file:

- **Its status** is `todo`, `planned`, `running`, `finishing` or `done`; only the runner and [`done`](#marking-a-story-done) move it. A new story is `todo`. A done story's file is in `done/`, others in `stories/`.
- **Its priority** is a number, lower first, set with `npm run backlog -- priority` ([who sets a priority](#who-sets-a-priority)). Decimals are allowed, so `1.5` slots between `1` and `2` with no renumbering. In an epic it ranks the story among that epic's stories only; for a lone story it ranks the story among the epics and the other lone stories. A story with none is not ready yet ([no priority](#no-priority-not-ready)).
- **`skipRetro`** is set for a story whose run needs no retro and no optimize ([the loop](queues.md#the-loop), step 7): the runner skips both, whatever the retro gate or the runner's settings say. `npm run backlog -- skip-retro <id> on|off` and the runner UI's **Skip retro** button set and clear it ([the runner UI](queues.md#the-runner-ui)); both are refused once the story's retro has run.
- **Its park** is there while the story waits on decisions the user must settle that the runner met (a phase's `PARKED`, or the [phase cap](queues.md#the-loop)): who raised it and when, each decision with its recommendation, and each answer. The runner sets it; `npm run backlog -- decide` records each answer, and the last one lifts it ([lifting a park](queues.md#lifting-a-park)). It is apart from a stop and a hold: setting one never changes another. While a decision is open the story is not ready, and the runner takes a story parked mid-run up again once its park is lifted, at its next launch.

A lone story has no epic to work from, so its body holds the whole spec, in words a phase owner with no other context can work from, with a **Design authority:** line as an epic has. A decision the user must settle when the story is written goes into the body under **Open decisions**, as in an epic, and keeps the story from being ready until the user settles it. One the runner meets parks the story in the store, and `decide` writes the user's answer into the body.

### Areas
<a id="areas"></a>
<!-- when: task=write-story, plan-story, audit-story, refine; edits=docs/backlog/stories/**, docs/backlog/epics/** -->

A story's `areas` name the sides of the repo it changes in substance, of five: `language`, `engine`, `learner`, `workflow` and `tooling`. The paths each owns are one table in `scripts/lib/story-areas.ts`; a path two areas' patterns match belongs to the more specific one, and the backlog and plan folders, the merge-safe and `merge=union` paths, and the hub paths that are not grammar belong to none. A story's own `areas` replaces its epic's **Areas:** line ([epics](planning.md)); a refill story needs none, and a global story counts as every area. A free slot prefers a story whose areas are free ([slots](queues.md#slots)), so an area named for a small touch holds other work back for nothing, while [footprints](queues.md#footprints) and the [run merger](queues.md#the-run-merger) absorb the rare clash a small touch causes.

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

**The measure.** `npm run backlog -- areas <id>` checks a story's areas against its own commits (`scripts/lib/backlog-areas.ts`, the limit beside `AREA_PATTERNS` in `story-areas.ts`). An area is **measured major** when those commits changed more than 40 lines there, test files left out; renamed or deleted a path there (a rename counts for both paths' areas); added or removed a Markdown heading line, or removed an `<a id>` line; or removed or changed an `export` line in a `.ts` or `.mjs` file. Otherwise it is **measured minor**. Generated files count toward none of these. Each result names what made it major (`major: 2 renames, 118 lines`). The merge's note and the retro pack name an undeclared area that measured major ([the merge](queues.md#the-merge)), and the retro pack also names each declared area that measured minor, a possible over-tag. The measure checks the tags after the work and never sets them.

### Links
<a id="links"></a>
<!-- when: task=write-story, refine; edits=docs/backlog/stories/** -->

- **`after`** lists the stories that must be `done` before this one is ready. It may name a story of any epic, or a lone story.
- **`related`** and **`supersedes`** record a tie for refinement and never block.
- **`from`** names the story this one carries on from; among stories tied on priority it goes first ([ready and next](#ready-and-next)).

A story in an epic also waits on each epic named on its epic's **Depends on:** line. That block lifts when the epic it names is deleted, which is when its last story has landed ([done](#definition-of-done)).

### The store
<a id="story-state-files"></a>
<!-- when: edits=scripts/lib/backlog-store*.ts, scripts/lib/backlog-schemas.ts; runs=run-queue -->

**The store** holds what no tracked file does: each story's record (its status, its priority with who set it and when, `skipRetro`, and what the runner records while the story runs: its phases, each step's cost, its sessions, a hold, a stop, a park), each epic's priority and park, and the [runner's settings](queues.md#the-settings), one row per key. `scripts/lib/backlog-record.ts` has the record's fields.

- **Where a story is built.** A record holds at most one of two parts. Its `cloud` part is there while the story runs [in the cloud](cloud-runs.md#a-story-in-the-cloud) or waits for a held launch. Its `sessionBuild` part is there while a session build has claimed the story ([session builds](session-builds.md)): the ids of the sessions that worked on it, when it was claimed, the window reading its next `spent` entry starts from, the run worktree, a forced claim's stories and reason, when its session stopped with work left, and its landing's stop and journal. While either part is there, that session owns the story's run fields: the store takes a command that changes them only from the cloud's watcher or the claim's own commands (the writer `session`), and refuses it from anyone else, the runner and `backlog` included.

- **Parks.** A park's decisions and their answers are in the store. The runner parks a story on a phase's `PARKED` or at the phase cap ([a parked story](queues.md#a-parked-story)). An epic with a park stays `READY`, and none of its stories is ready while the park has an open decision. No park writes a file. `decide` writes each answer into the story file, or the epic with a clause on its **Status:** line, commits that file alone on `main`, and then records the answer in the store; the last answer lifts a story's park and removes an epic's ([lifting a park](queues.md#lifting-a-park)).

- **Where.** It is one database, `backlog/store.db` under the folder `git rev-parse --git-common-dir` prints. That folder is outside every working tree, so git tracks none of it, and the main checkout and every worktree of the clone share the one store. The store runs in SQLite's WAL mode: a commit goes into `store.db-wal` first and reaches `store.db` only at a checkpoint, so `store.db` alone is not the whole database. A copy made by hand is made with `VACUUM INTO`, which reads through the WAL, never with `cp`.
- **One module.** Only `scripts/lib/backlog-store.ts` opens the database for writing; the run-queue hook (`scripts/hooks/deny-run-queue.mjs`) reads a claim read-only. Every other reader and every writer gets the store from `storeFor(root)` (`scripts/lib/backlog-store-for.ts`). A write is a command that names who made it, is checked by the backlog's rules, and is logged as one event. Never change the database any other way.
- **Reading it.** `npm run backlog -- show <id>` prints a story with its record, and `state-log [<id>]` prints the events; `state-log settings` prints the settings' changes, each with its writer. No commit records a status or a priority, so the events are where to find who changed one and when. The token report (`npm run token-report -- --story`) reads a story's costs from the store, and from the state file of a story that still has one.
- **No record.** A story file with no record reads as `todo` with no priority, and its record is made at its first write. So a new story file needs no command, and no record exists for a file `main` does not have.
- **Backup and restore.** `backup` commits the store as a snapshot on `refs/backlog/state` and pushes it to `origin`, never forced; the runner does the same after each push of `main`, and `backup` refuses while the clone has no store. Nothing reads the snapshot but `restore`, which builds the store from it, only when asked by name and only in a clone that has none. One clone writes: a second clone that restores and then writes has diverged, nothing merges the two, and its backup push is refused as not a fast-forward.
- **A missing store.** A command that needs the store and finds no database stops with one line that names what to run: `migrate --write` while the story files still hold their state, `restore` when the clone or `origin` has a snapshot, and `migrate --write` for an empty store when neither holds.
- **Versions.** The store's version is the number in `scripts/lib/backlog-store-version.json`. A change to the record's schema or to the tables raises it and adds an upgrade step. Code that meets a store at another version writes nothing and prints both versions: a checkout behind the store is rebased onto `main`. Only the runner upgrades a store, at startup with no story in flight; when a merge raises the version, it starts no new story, lets those under way merge, reloads and upgrades. With no runner alive, `migrate --write` upgrades it by hand. Before `migrate --write`, and before landing a story that raises the version, run `npm run backlog -- migrate`: on a store older than the code it upgrades a copy, checks that every record of it reads, and prints the steps' lines, the checkout steps `--write` would run first, and the counts before and after with the records and events the steps rewrote, writing nothing. It only reads, so it runs beside a live runner.

The runner makes no commit on `main` for a story's state, a park's included. What a run changes in the backlog's files (the stories a refill writes, the story file's move to `done/`, a closed epic) is committed on its run branch and reaches `main` with the merge. Every other story and every epic stay yours to edit while the runner runs.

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
<!-- when: task=set-priority, write-story, refine, plan-story, audit-story; edits=docs/backlog/stories/** -->

A story is ready only with a priority, and the priority is the user's word that the story is to be built. It stands in for the user asking for the story ([Definition of Ready](planning.md#definition-of-ready)), so its phase owners build it with no one there to ask. Only these set one:

- **the user**, in refinement or in [the runner UI](queues.md#the-runner-ui); a [refill](standing-epics.md#refill) story gets its priority this way, as any lone story;
- **the [auditor](standing-epics.md#auditor)**, for an `auto` story it passes (the user's priority on the standing epic covers what its charter labels `auto`).

`npm run backlog -- priority <id|epic file> <n|none>` is the one way to set a story's or an epic's priority, and `new --priority` sets it the same way. The record keeps who set it, from `--by`. With none, a Claude Code session (`CLAUDECODE` set) writes as `agent` and any other shell as `user`, and such a session is refused `--by user` and `--by ui`. `skip-retro <id> on|off` sets `skipRetro` under the same rule.

A story whose file is not on `main` yet (a refill's story on its run branch) has no record: its priority, set from that run branch, is **staged** on the record of the branch's story until that story is done.

Every other story an agent writes, with `backlog new` in a split or as a refinement suggestion, gets no priority. The refinement report lists each story not done whose priority was set by `agent` ([refinement](#refinement)), so a slip shows at the next refinement.

## Ready and next
<a id="ready-and-next"></a>
<!-- when: task=ask-next -->

A story is **ready** when all of these hold ([Definition of Ready](planning.md#definition-of-ready) has the epic's and the plan's lists beside it):

- its status is `todo`, it has a priority, every `after` story is `done`, `defer_until` has passed, neither it nor its epic has a park in [the store](#story-state-files) with a decision still open, and its own **Open decisions** has no item without a **User decision** line ([stories](#stories));
- it has a Done list ([stories](#stories)): at least one bullet under its top-level `## Definition of Done` (an inline `**Definition of Done:**` paragraph or a `###` section does not count), or, for a [refill](standing-epics.md#refill) story, under its standing epic's `### Definition of Done` in `## Refill`. Without one, `next --explain`, the refinement report and the runner UI name the block *no Definition of Done*. It is a readiness block, as a missing priority is, not a test failure;
- in an epic: the epic is `READY` and has a priority, and every epic on its **Depends on:** line has landed;
- a lone story: it meets a lone story's [Definition of Ready](planning.md#definition-of-ready).

A story whose record has a cloud part is not ready for `next` either, since it is already running in a [cloud session](cloud-runs.md#a-story-in-the-cloud) or waits for one: a [held launch](cloud-runs.md#a-held-launch) writes the cloud part too, before it fires. `next` passes either over.

`npm run backlog -- next` names what the runner starts **when each story under way ends**, one line per story in a slot (`whenEachEnds` in `scripts/lib/backlog-queue.ts`). `when <id> ends: <story>` is the runner's pick with that story counted as merged and every other story under way still busy, so the slot checks, the area preference with its fallback, `prioritize` and `after` apply as they will when that slot frees. A pick the area preference fell back to names the area it shares and the story that holds it, and a pick `prioritize` took out of priority order has its `prioritize` line under it. A free slot's pick comes first, as `now:`, and counts as busy in each case after it. A held story that waits off a slot, a story in the cloud and a session build's claim stay under way in every case and have no line of their own; a stopped story in a slot has a line with no pick, since it ends only after `resume`. With no story in a slot, `next` prints one bare line, the pick now. `--explain` prints each case's walk under its line, and each story it skips for an `after` on a story still under way. `--count` starts its list from those cases: each free slot's pick, then the pick of the case of the story it expects to end first (a `finishing` one, else the one furthest through its phases, ties to the one taken up first), which a line above the list names; from there it is a forecast that counts each story under way as merged. Every view of the next story (`next`, `--count`, `--slots`, the runner UI's **next** badge) and the runner itself pick through one function, `pickStory` in `scripts/lib/backlog-queue.ts`: a story under way outside a slot is carried on first, a stopped story waits for [`resume`](queues.md#stops), the runner's [`forceNext`](queues.md#run-keys) story is started ahead of every other once it is ready but for a priority (the mark is the user's word, as a priority is) and passes the slot checks (while it waits, `next` ends with a `force next <id> waits:` line that says why), the [`prioritize`](queues.md#standing-keys) order, the [slot](queues.md#slots) checks and the area preference apply, and then:

1. It takes the highest-priority open item at the top level: a lone story that is not `done`, an epic that holds one, or a [standing epic](standing-epics.md), which is never done.
2. For an epic, it returns the epic's highest-priority ready story. Ties go to a story with a `from` ([links](#links)), then to the story that unblocks the most (counting stories reached through others), then to the oldest file. A lone story is returned when it is ready.
3. A standing epic ranks by its stories, as any epic; with none ready, it is passed over. `next` never writes a story: a [refill](standing-epics.md#refill) is a lone story someone wrote, and it ranks by its own priority.
4. When the item has nothing to return, `next` passes it over for the next item by priority and logs it with each story's block, or, for a standing epic, that nothing is ready; `--explain` prints that walk. A block that waits on the user, such as an epic refining, then shows in the log and in the runner's `--status` instead of holding the queue.

With no ready story anywhere, `next` names none, and the runner exits with the blocks it found ([stops](queues.md#stops)).

A **standing epic** writes its own stories: how to write one, its refill, its auditor and its kinds are on [standing-epics.md](standing-epics.md).

## Turning down
<a id="turning-down"></a>
<!-- when: task=turn-down, refine -->

`npm run backlog -- turn-down <id> "<reason>"` deletes a standing epic's story that has not started, adds its line to its epic's `## Turned down`, and sets its opportunity, if it has one, to `dismissed`. It refuses when another story names it in `after`, and names those stories. A [refill](standing-epics.md#refill) story that has not started is deleted with its record and leaves no `## Turned down` line, since it only asked the epic for more stories; one that has started is refused. With `--reverted`, for a done `auto` story whose merge the user reverted, it keeps the story file, adds the line, and sets its kind's tier to `review` in `## Kinds` for good.

## Follow-ups
<a id="follow-ups"></a>
<!-- when: task=add-follow-up; edits=docs/backlog/follow-ups.md -->

`follow-ups.md` is the standing epic for small fixes someone noticed and left alone. Its **Source:** file, `docs/backlog/follow-ups.md`, lists them as items under `## Items`, one bullet each: the date, where it was found in parentheses (a story and phase, a retro, or *user*), then what is wrong and where. An item needs no design decision and about one phase of work at most; a design question goes to an epic's **Open decisions** or an idea instead.

**Fix it instead** of adding an item when it needs no decision, is a few lines that a check already run proves, and lies in a file the run branch already changes (`git diff --name-only main...HEAD`; for a leaf, one its prompt lets it edit), so it adds no [footprint](queues.md#footprints) overlap with another run. The owner commits it alone as `<id> follow-up: …`. A fix outside the branch's diff, however small, is an item.

**Who adds:** the user, a [phase owner](queues.md#the-phase-owner) at the end of its phase for what it or its subagents noticed outside the story, and the retro for a small fix, not about cost, that the run named and nobody made. Each appends at the end of `## Items` and commits the file with its own work. Git merges the file by keeping both sides' lines (`.gitattributes`), so two runs that append never conflict.

### The follow-ups refill
<a id="follow-ups-refill"></a>
<!-- when: edits=docs/backlog/follow-ups.md -->

**The refill** of the standing epic `follow-ups.md`, whose items wait under `## Items` in `docs/backlog/follow-ups.md` ([follow-ups](#follow-ups)), writes a handful of stories, each filled to about a phase, since every story costs an audit or a review, a retro and a merge however few items it holds. Before the owner reads that file, the runner removes each item a story already quotes (`npm run backlog -- follow-ups-prune --write`, run when it takes up a refill of an epic with a **Source:** line, and committed alone on the run branch ([the loop](queues.md#the-loop), step 2)), since the file's `union` merge can bring back an item a refill removed when a run appended next to it. Before it splits the items into areas, the owner runs `npm run backlog -- follow-ups-prune --stale` and marks each item it lists, in its area's file, *likely obsolete (<commit>)* or *repeat of item <n>*, so the checker drops it after one check rather than searching for its cause again. A **checker** per area (grammar pages and data, the language engine under `src/`, the runner, other tooling, notes and the rest), which the owner may give to subagents in parallel since they share no file, drops the items already fixed, covered by an open or done story of any epic, or turned down; writes an item too big for a story as an idea; and sorts the rest into groups by subsystem, each with its kind, tier, change and proof commands, in the area's run-state file. One **synthesizer** then merges the groups across areas into stories: an `auto` story holds only `auto` groups, two stories never edit the same file, each story holds at least 5 items (about 8 to 15 per phase, at most 2 phases) unless an urgent item stands alone, and **Standing:**'s `stories` caps the whole refill as a ceiling, not a target. It marks each story that meets the `cloud` field's rule ([stories](#stories)) cloud-safe and lists what it wrote and left. The clean-up removes from `## Items` every item written, dropped or made an idea. Items left past the cap stay for the next refill, which someone writes on demand ([the refill](standing-epics.md#refill)). While `## Items` holds no item, `npm run backlog -- refill follow-ups.md` refuses ([the refill](standing-epics.md#refill), case 3).

## Commands and checks
<a id="commands-and-checks"></a>
<!-- when: task=ask-next, refine; edits=scripts/backlog.ts, scripts/lib/backlog*.ts; runs=backlog -->

`npm run backlog -- …` (`scripts/backlog.ts`):

| Command | Does |
|---------|------|
| `next [--explain] [--count N] [--slots] [--parallel N]` | Names what the runner starts when each story in a slot ends, one line per story, a free slot's pick first ([ready and next](#ready-and-next)), as the runner UI's **next** badges do. `--count N` lists N, starting from `next`'s free-slot picks and the case of the story it expects to end first, which a line above the list names; after those, each story under way, and each story taken, counts as merged before the next pick, so a story `after` one of them comes up once it is taken; a stopped story never counts as merged, an epic is never counted as landed, and a [refill](standing-epics.md#refill) story ends the list, since the stories it writes do not exist yet. `--slots` lists the stories under way (the running runner's lock, then any story past `todo` or stopped and not parked; a [held story that waits](queues.md#footprints) takes no slot and shows on an `off slot:` line after them), then `next`'s pick for each free slot, each checked against every story under way and every pick before it with the [slot](queues.md#slots) checks; with `--count`, the list goes on after the slots, and `--parallel` takes 1 to 5 |
| `ready [--epic E]` | Lists the ready stories, or those of one epic |
| `show <id> [--json]` | Prints one story with its record in [the store](#story-state-files); `--json` adds its events |
| `graph [--epic E] [--mermaid]` | Prints the top level, or one epic, as a tree, or its `after` links as a Mermaid block |
| `new <id>` | Writes a story file from flags; only those [who set a priority](#who-sets-a-priority) pass `--priority`. `--areas A,B` sets [`areas`](#areas), the areas it changes in substance, needed unless the epic has an **Areas:** line |
| `areas <id> [--set A,B\|none] \| --done [--disagree]` | Prints a story's declared areas, the areas its own commits touched (its merge's, or its run branch's), each one's [measured](#areas) weight and reasons, the undeclared major ones, the declared minor ones, and each path no area owns. `--set A,B` writes the story's own `areas` (the file's one key changed), and `--set none` removes them so its epic's **Areas:** line applies; both are refused for a done story, and `none` for a story whose epic has no such line. `--done` prints every done story's areas from its merge with their weights, each path no area owns, and how many stories touched, and measured major in, one area, two, or three or more; `--disagree` lists in place of the stories each area where the line limit and the structure and shape criteria disagree. The retro's and the optimize's commits are left out |
| `refill <epic>` | Writes standing epic `<epic>`'s refill story, a lone story with no priority, and commits it alone, or prints why it writes none ([the refill](standing-epics.md#refill)) |
| `done <id> "<reason>" [--by WHO]` | Marks a story built outside the runner done ([marking a story done](#marking-a-story-done)) |
| `turn-down <id> "<reason>" [--reverted]` | Turns a standing epic's story down, or records a reverted one ([turning down](#turning-down)) |
| `close-epic <name>` | Closes a finished epic: moves its *Decided by agent* entries to the audit log and deletes its file ([finished epics](#finished-epics)) |
| `refine` | Prints the refinement report ([refinement](#refinement)) |
| `priority <id\|epic file> <n\|none> [--by WHO]` | Sets a story's or an epic's priority in the store, or takes it away ([who sets a priority](#who-sets-a-priority)) |
| `skip-retro <id> on\|off` | Sets or clears a story's `skipRetro` |
| `resume <id>` | Clears a stopped story's stop once it is settled; the runner takes the story up at its next pick or launch ([stops](queues.md#stops)) |
| `decide <id\|epic file> <n> "<answer>"` | Answers decision `<n>` of a story's or an epic's park: writes it and its **User decision** line into the file, commits that file alone on `main`, then records the answer in the store; `--accept` and `--accept-all` take the recommendations ([lifting a park](queues.md#lifting-a-park)) |
| `doctor` | Compares the store with the files and git, and prints each mismatch with the command that settles it ([the doctor](#the-doctor)) |
| `state-log [<id>]` | Prints the store's events, or those about one story or epic file |
| `backup` | Pushes a snapshot of the store to `origin` ([the store](#story-state-files)) |
| `restore` | Builds the clone's store from the snapshot; it never replaces a store |
| `migrate [--write]` | With no `--write`, a dry run that writes nothing: of the upgrade, on a clone whose store is older than the code; of the move from the story files, on a clone with no store. With `--write`, makes the clone's store from the story files, or upgrades an older one; refused while a runner is alive |

`new`, `turn-down`, `close-epic` and `decide` write as `agent` in a Claude Code session, as `user` otherwise.

### The doctor
<a id="the-doctor"></a>
<!-- when: edits=scripts/backlog.ts, scripts/lib/backlog*.ts, scripts/lib/run-queue-doctor.ts; runs=backlog, run-queue -->

`npm run backlog -- doctor` (`scripts/lib/backlog-doctor.ts`) compares the store with what is on disk and in git: each record with its story file's folder, each story under way with its run worktree and branch (and the branch with the one epic folder: an epic it still has in an old folder is a `stop`, with the `git mv` that settles it), each step the runner began with git (quiet on a branch the step has moved, or a merge main already holds, while a live runner is still in that step), each park's answers with its file's **User decision** lines, each story in the cloud with its branch on `origin` and its watcher, each story claimed by a session build with its worktree and branch (a `stop` when either is missing, until its landing has merged) and its sessions' activity (a `note` on a stale claim, idle for 6 hours), and the store with its backup. It prints each mismatch with the command that settles it, and nothing on a clean backlog. A line is a `stop` or a `note`; the doctor exits 1 when any is a `stop`. It writes nothing.

The runner runs it at each start and resume, before it takes a story (`runDoctor`, `scripts/lib/run-queue-doctor.ts`). A line that carries a store command the runner may apply itself, as when a file holds an answer the store lacks, it applies as `runner`; it logs each `note`, and it stops on any other `stop` line until you settle it and launch again. The runner UI shows the lines above the slots, all but the backup's when the backup only trails the store, which it does through every run since the runner backs up after each push of `main`.

### What the tests check
<a id="story-checks"></a>
<!-- when: task=write-story; edits=docs/backlog/stories/**, docs/backlog/done/*.md, scripts/lib/backlog*.ts -->

The backlog reads both story folders, `docs/backlog/stories/` and `docs/backlog/done/`: a done story still counts for `after`, for refinement and for `turn-down --reverted`. `npm test` checks every story: each frontmatter block parses, ids are unique across both folders and match their file names, every link names a story, no `after` links form a cycle, and every story not `done` names an epic that exists or none. On a story not `done` it also checks the [refill](standing-epics.md#refill) rules: a refill story has no `epic` and names a `READY` standing epic in `standing`, no other story has `standing`, and a standing epic has at most one refill story. Every area a story's `areas` or an epic's **Areas:** line names is one of the five, and a story not `done` has areas, its own or its epic's, unless it is a refill story; a done story needs none. A missing priority is not a check, since it only keeps a story from being ready.

## Definition of Done
<a id="definition-of-done"></a>
<!-- when: task=close-epic, refine; edits=docs/backlog/done/** -->

A story is **done** when it meets the [Definition of Done](planning.md#definition-of-done), which also says when an epic is done. The runner then sets its record to `done`. The story file's move to `docs/backlog/done/` is committed on the run branch and reaches `main` with the merge; what else the done step carries is in [the loop](queues.md#the-loop), step 8. A done story keeps naming its epic after the epic is deleted.

### Marking a story done
<a id="marking-a-story-done"></a>
<!-- when: task=mark-done -->

A story built outside the runner, by hand or in a trial, is marked done with `npm run backlog -- done <id> "<reason>"`, once its work is on `main`. It moves the story file to `docs/backlog/done/`, deletes its handoff and run state, if any, and sets the [ledger opportunity](optimizations.md#ledger-opportunities) it names, if any, to `done`, committing those paths alone, then records the story `done` in the store with the reason, from whatever status it was in; a priority it staged becomes its story's own, as on the runner's `done`. Last, as the runner's cleanup does, it folds the run worktree's run state into the checkout's and removes the worktree and `run/<id>`, never forced: git keeps a worktree with uncommitted or untracked work and a branch with commits `main` lacks, and the command names what it kept. It refuses a story done already, one in the cloud, and one a live runner holds. A ledger that refuses the change, as for a key it lacks, leaves the rest done and names the `--set` that settles it. It closes nothing else: when it says the story's epic is finished, close the epic with `close-epic`.

## Finished epics
<a id="finished-epics"></a>
<!-- when: task=close-epic, refine; edits=docs/backlog/epics/** -->

An epic is **finished** when it is `READY`, is not a [standing epic](standing-epics.md), and at least one story names it and every story that names it is done (`finishedEpic`, `scripts/lib/backlog.ts`). A finished epic is **closed**: the *Decided by agent* part of its **Status:** paragraph, if it has one, moves to the [agent decisions](#agent-decisions) log, and its file and its record are deleted. It then counts as landed for each **Depends on:** line that names it. Unreviewed agent decisions never hold an epic back.

When the runner lands an epic's last story, it closes the epic on the story's run branch, so the deletion reaches `main` with the merge. An epic finished outside the runner shows up under *finished epics* at the next [refinement](#refinement), and `npm run backlog -- close-epic <name>` closes it.

### Agent decisions
<a id="agent-decisions"></a>
<!-- when: task=close-epic, refine; edits=docs/backlog/agent-decisions.md -->

`docs/backlog/agent-decisions.md` is the audit log of *Decided by agent* entries ([settling a decision](conducting.md#settling-a-decision)) whose epic or handoff is gone. It gets one `## ` section per source, named with the date it moved:

- a [finished epic](#finished-epics)'s entries, when the epic is closed;
- a lone story's handoff's entries, when the runner removes a handoff its last phase left in the tree and no epic can take them ([phases and rebases](queues.md#phases-and-rebases)).

The entries are copied word for word, with their confidence, flag and commit hash. The user reviews a section, then deletes it. To undo a decision, revert its commit. The [refinement](#refinement) report lists the sections still in the log. An audited epic's rulings go to [the ledger](conducting.md#audited-runs) instead.

## Refinement
<a id="refinement"></a>
<!-- when: task=refine -->

`npm run backlog -- refine` prints one report:

- stories whose epic changed after the story's last edit (by git dates, passing over the commit of `migrate --write`), or whose epic is `REFINING` or in `rejected/`;
- epics and lone stories with no priority, which wait until they get one;
- **no Definition of Done**: each `todo` story with no Done list ([ready and next](#ready-and-next)), with its epic's file name or `lone`, which waits until it gets one;
- ready epics with no story, and ideas past an age (`IDEA_AGE_DAYS`, `scripts/lib/backlog-refine.ts`) with no epic;
- **finished epics**: each [finished epic](#finished-epics) the runner did not close, for `close-epic`;
- **agent decisions to review**: each section of the [agent decisions](#agent-decisions) log;
- stories blocked on what will never land (a rejected epic, a cycle), and epics whose open stories are all blocked;
- each epic's stories, and the lone stories, with `size` beside what the done ones spent;
- **standing epics**: one line per [standing epic](standing-epics.md): its priority, how many of its stories are ready and how many await review, its open [refill](standing-epics.md#refill), if any, and its last refill's outcome, for the user to write a refill or give the open one a priority;
- **awaiting review**: each standing epic's stories not `done` with no priority, with their kind and `audit` label, for the user to give a priority or [turn down](#turning-down);
- **agent-set priorities**: each story not `done` whose record's priority was set by `agent` (`priority.by`), with the day it was set ([who sets a priority](#who-sets-a-priority));
- **no retro (skipRetro)**: each story not `done` whose record sets `skipRetro`, with its epic's file name or `lone`, for the user to check that it should skip its retro;
- the [optimization ledger](../optimization-ledger.md)'s open opportunities.

A **refinement** is a sitting with the user that walks the report from top to bottom. Each decision goes where it belongs: a story's part, links or size into the story; a priority into the store, with `priority`; an answer to a parked story's or epic's decision into its file and the store, with `decide`; a story turned down into its epic's `## Turned down`, with `turn-down`; a runner settings change into a command for the user to run or a runner UI control to use (a launch flag, [the settings](queues.md#the-settings)); an epic's design or, for a standing epic, its kinds into the epic. Hold one before the first unattended run and whenever the runner exits with no ready story, since that is when the backlog's order and the user's word on it are what is missing.
