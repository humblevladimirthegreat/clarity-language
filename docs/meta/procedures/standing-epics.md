# Standing epics (editors)

Read this page to write a refill, to audit the stories a refill wrote, or to write or edit a standing epic. The rest of the backlog, its story files and its order, is [backlog.md](backlog.md)'s; running a refill story is [the loop](queues.md#the-loop)'s.

A **standing epic** is an epic in `docs/backlog/epics/` whose **Status:** keyword is `READY` that writes its own stories: a [refill](#refill), a research story written on demand, finds work in its charter and writes it as stories of the epic. It carries a **Standing:** header line, and it is never done and never deleted. With no priority it does nothing, as any epic ([what an epic holds](planning.md#what-an-epic-holds)). The backlog loads every `READY` epic with a **Standing:** line, even one no story names yet.

| Task | Load it with `npm run -s procedure -- standing-epics <task>` when you |
|------|------|
| `write-standing-epic` | write a standing epic, or edit its header, its kinds or its lists |
| `write-refill` | write a refill story for a standing epic, or ask why none was written |
| `write-refill-plan` | write an epic's `## Refill` section, or own a phase of a refill story |
| `audit-story` | audit the stories a refill added |

## The epic's file
<a id="the-epic-file"></a>
<!-- when: task=write-standing-epic, write-refill-plan; edits=docs/backlog/epics/**/optimization.md, docs/backlog/epics/**/follow-ups.md -->

A standing epic's header carries its **Standing:** line:

```
## Optimization
**Status:** READY, 2026-12-08.
**Standing:** stories 5
**Design authority:** none (code and tooling only; output unchanged)
```

The **Standing:** line's number is the most stories one refill writes. Nothing caps how many of a refill's stories are `auto` or `review`. An epic whose refill reads a list of items, rather than searching, also carries a **Source:** line naming that file in backticks, such as **Source:** `` `docs/backlog/follow-ups.md` ``; the items are the `- ` bullets of the file's `## Items` section. An epic whose refill runs checks that no build runs carries a **Passes:** line naming the file of their last passes, such as **Passes:** `` `scripts/lib/full-check-passes.json` ``, so that every view of the epic shows [how old they are](#passes-age). The epic's body holds four sections, and a fifth, `## Left out`, where its refill keeps one:

- **`## Charter`**: what the epic covers, in words a scout with no other context can search from.
- **`## Kinds`**: a table, one row per [kind](#kinds) of story: the kind, its tier (`auto` or `review`), and the rules a story of that kind must meet to run unattended.
- **`## Turned down`**: one line per story the user [turned down](backlog.md#turning-down) or reverted: date, story id, kind, reason. Scouts read it and never propose the same thing again.
- **`## Left out`**: one line per candidate a refill's synthesizer left out for rank, not for scope: date, proposed story id, kind, the change in one sentence, and the scout file that holds its evidence. The next refill's scouts start from it; its synthesizer removes what it writes, what a scout found stale and what it leaves out a second time. `optimization.md` keeps one.
- **`## Refill`**: the refill story's work, which the story's [phase owner](queues.md#the-phase-owner) reads as its spec ([the refill's work](#refill-work)), with `{story}` where the refill story's id goes.

## The stories' fields
<a id="story-fields"></a>

A standing epic's stories carry three more fields: `kind` (a row of `## Kinds`), `audit` (`auto` or `review`), and `opportunity`, the [optimization ledger](../optimization-ledger.md) opportunity the story fixes, if any. Its refill story is not one of them: it is a lone story with `kind: "refill"`, `standing` naming the epic, and `scope: "urgent"` when it is an urgent refill ([the refill](#refill)). The standing epics are `optimization.md`, `follow-ups.md`, `hygiene.md`, `agent-ideas.md` and `full-check.md` ([follow-ups](backlog.md#follow-ups)).

## The refill
<a id="refill"></a>
<!-- when: task=write-refill -->

A **refill** is the research story that finds a standing epic's work. Nothing writes one by itself, and `next` never does: you write one on demand, with `npm run backlog -- refill <epic>` or from the epic's head in [the runner UI](runner-ui.md#the-runner-ui).

Either way, the writer adds the lone story `<epic stem>-refill-<date>`, dated the day it is written (a `-2` suffix when the id is taken). Its frontmatter has `epic: null`, `standing` naming the epic, `kind: "refill"`, an [`effort`](backlog.md#frontmatter-fields), a `size` of `null` (one phase) and no links, `cloud: false`, since a refill never runs in the cloud, and no `areas`, since it writes only backlog files, which no area owns. The writer sends the store nothing, so the story reads as `todo` with no priority. Its body sends its owner to the epic's `## Refill` section and copies the epic's **Design authority:** line, so the story meets a lone story's [Definition of Ready](planning.md#definition-of-ready) once it has a priority. Its `effort` is the one the epic's `## Refill` section names for its owner on an `**Effort:** E` line, else `high`. The writer commits that file alone.

A refill has a **scope**. A full refill, the default, takes all of the epic's work. An epic with a **Source:** line also takes an **urgent refill**, `npm run backlog -- refill <epic> --urgent` or the **New urgent refill** button, which takes only the items tagged urgent ([follow-ups](backlog.md#follow-ups)). Its id is `<epic stem>-urgent-refill-<date>`, its frontmatter adds `scope: "urgent"` after `standing`, and its body names its scope, so its owner also reads the `### Urgent scope` subsection of the epic's `## Refill`. `--urgent` on an epic with no **Source:** line is a bad argument (exit 2).

It writes nothing, and says why (exit 1), when the first of these holds:

1. `not a standing epic`: the epic is missing, is not `READY`, or has no **Standing:** line;
2. `open refill <id>`: the epic already has a refill story of the same scope that is not `done`;
3. `no follow-up items`: the epic has a **Source:** line and the source file's `## Items` holds no item; for an urgent refill, `no urgent items`: it holds no tagged item.

So a standing epic has at most one open refill of each scope, and `npm test` checks that too ([story checks](backlog.md#story-checks)): an open full refill does not refuse an urgent one, nor the other way round. While the **Source:** file holds tagged items, the epic's refill state shows `N urgent, oldest D days`, D in whole days from the oldest tagged item's date: in the epic's head in the runner UI, next to the **New refill** and **New urgent refill** buttons, in `npm run run-queue -- --status`, on its line in `npm run backlog -- refine`, which raises each urgent item first, and in one line after `npm run backlog -- next`'s pick while no urgent refill has a priority. The count is a nudge: it fails no check and stops no run. The new story has no priority: the user gives it one, as any lone story ([who sets a priority](backlog.md#who-sets-a-priority)), in the runner UI, in refinement, or with `npm run backlog -- priority <id> <n>`. With one, it ranks at the top level by that priority, and `next` picks it when it is ready, as any lone story ([ready and next](backlog.md#ready-and-next)). It runs beside any story but one of its own epic ([slots](slots.md#slots)).

### How old the last passes are
<a id="passes-age"></a>

Nothing starts a refill by itself, so for an epic with a **Passes:** line the age of its checks' passes is the one sign that a fault may be sitting on `main`. The epic shows it where a **Source:** file's urgent count shows: its head in the runner UI, beside **New refill**, `npm run run-queue -- --status`, and its line in `npm run backlog -- refine`.

- **The age** is that of the oldest pass, in whole days: `last full pass 9 days ago`.
- **While a check has no pass,** the view names it instead: `never passed: truth-check`. The file holds an entry for every check, `null` for one that never passed.
- **A file that is missing or does not parse** is an error that names the file, in each view and in `npm test`.

Like the urgent count, it stops no run and fails no check, however old the passes are. [A release](../releases.md#releasing) prints the same words and warns past 14 days.

### The refill's work
<a id="refill-work"></a>
<!-- when: task=write-refill-plan -->

The runner runs a refill story as any story, a [phase owner](queues.md#the-phase-owner) a phase ([the loop](queues.md#the-loop)), and writes no plan for it. The story's body sends its owner to the epic's `## Refill` section, which the owner reads as the story's spec, with `{story}` read as the story's id. The section ends with its `### Definition of Done`, a list of `- ` bullets, which [the handoff check](queues.md#the-handoff-check) reads as the refill story's own.

The refill's work finds the epic's work and writes it down. The refills of `follow-ups.md` and `agent-ideas.md` group items and ideas that were written earlier, and do not check whether one still holds: other stories land between the refill and the build, and the phase owner that builds a story reads the same code anyway, so it checks each one first ([checking a refill's items](conducting.md#check-items)). The refills of `optimization.md` and `hygiene.md` find their work by measuring the code as it stands, and `full-check.md`'s by running the checks too slow for a build.

Every story a refill writes names its [`areas`](backlog.md#areas) (`npm run backlog -- new … --areas A,B`), each area its spec says it changes in substance and none it only touches in passing, since a standing epic has no **Areas:** line. Each also names its [`effort`](backlog.md#frontmatter-fields) (`npm run backlog -- new … --effort E`), the effort its work needs by [choosing effort](planning.md#choosing-effort), which `new` refuses to leave out, and whether it is cloud-safe by the [`cloud` field](backlog.md#frontmatter-fields)'s rule (`--cloud` or `--no-cloud`), which `new` refuses to leave out too. In `optimization.md`: read-only scouts in parallel, one per lens, each writing its candidates (evidence, kind, proof commands) to the run-state folder, starting from the lines of its kinds on `## Left out` and skipping anything on `## Turned down` or already an open story of the epic; then a synthesizer, once the scouts are done, that writes at most `stories` story files with `npm run backlog -- new`, each with its whole spec, evidence, kind, `audit` label and proof commands, none with a priority, and `--cloud` on each story the [`cloud` field](backlog.md#frontmatter-fields) allows, `--no-cloud` on the rest. It labels a story `auto` only for a kind whose tier is `auto`. A story for a ledger opportunity names it in `opportunity`, and the synthesizer sets the opportunity to `queued: <story id>`. A candidate it leaves out for rank gets a line on `## Left out`.

## The auditor
<a id="auditor"></a>
<!-- when: task=audit-story -->

After a [refill](#refill)'s phases, before the retro, the runner starts an **auditor** agent in the run worktree, on the stories the refill added. It is a fresh context and made none of them. For each story labeled `auto` it checks the story against its kind's row in the epic's `## Kinds` table and the [always-review list](#kinds), re-running a measurement where the story gives a command, and checks that the story names its [`areas`](backlog.md#areas), each area the story changes in substance; a story without them gets no `auto`. An item or idea that a story of `follow-ups.md` or `agent-ideas.md` quotes was not checked by its refill, so the auditor does not check it either, and fails no story because one is out of date:

- A story that passes gets a priority, by expected benefit, after the epic's existing priorities, with `npm run backlog -- priority <id> <n> --by auditor` and no commit. The story's file is not on `main` yet, so the priority is staged on the refill's record and becomes the story's when the refill is done ([who sets a priority](backlog.md#who-sets-a-priority)).
- A story that fails becomes `audit: "review"`, gets no priority, and gets one line saying why, in a commit whose message starts `audit <id>:`.
- A story whose [`effort`](backlog.md#frontmatter-fields) does not fit its work by [choosing effort](planning.md#choosing-effort) gets the effort that fits when that is `medium` or `high`: the auditor sets it, in a commit whose message starts `audit <id>:`, and the story passes or fails on the rest. It sets `xhigh` too for a kind whose epic's `## Kinds` says so, as `agent-ideas.md#kinds` does for `ruling` and `root-cause`. When the effort that fits is any other `xhigh` or a `max`, which the user confirms, the story fails, its line naming the effort that fits.

It never touches a `review` story: that one waits for the user at [refinement](refinement.md#refinement). What the runner records of the refill's outcome, and what an auditor that fails leaves, are in [the loop](queues.md#the-loop), step 6.

## Kinds
<a id="kinds"></a>
<!-- when: task=audit-story, write-standing-epic, write-refill-plan -->

A story is `auto` only when its kind's tier is `auto`, it meets its kind's rules in the epic's `## Kinds` table ([the epic's file](#the-epic-file)), and it touches nothing on the always-review list. An `auto` story runs once [the auditor](#auditor) passes it; a `review` story runs once the user gives it a priority.

**Always review:** a change to any output, the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/lib/plan-paths.ts`, `scripts/optimize.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-launch.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check. An epic's `## Kinds` may take a named kind off part of this list, as `agent-ideas.md#kinds` does for its `ruling` and `root-cause` stories.

A story's proof commands are its Definition of Done: its phase owner runs them before it reports `DONE`. A `refactor` story under `src/` must run `engine-diff --diff`, `round-trip -- --check` and `npm test`.
