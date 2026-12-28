# Backlog (editors)

How to write and keep the **product backlog**, the one queue of work the runner takes stories from: the story files, the priorities that rank epics and stories and who may set them, and how `npm run backlog -- next` picks the next story. Read this page before you write or edit a story or change a priority. The refinement sitting that keeps it all current, closing an epic and the agent decisions ledger are [refinement.md](refinement.md)'s; the store that holds each story's state, and its doctor, are [backlog-store.md](backlog-store.md)'s. A standing epic, its refill and its auditor are [standing-epics.md](standing-epics.md)'s; running the stories is [queues.md](queues.md)'s; turning an idea into an epic is [planning.md](planning.md)'s.

| Task | Load it with `npm run -s procedure -- backlog <task>` when you |
|------|------|
| `write-story` | write a story file, or edit a story's frontmatter or body |
| `set-priority` | give an epic or a story a priority, or change one |
| `ask-next` | ask which story runs next, or why a story is not ready |
| `turn-down` | turn down a story, or record one whose merge was reverted |
| `mark-done` | mark a story built outside the runner done |
| `add-follow-up` | write down a small fix you noticed and left alone |
| `plan-story` | own a phase of a story, map a story at preflight, or split one |
| `audit-story` | audit a standing epic's story |

## Stories
<a id="stories"></a>
<!-- when: task=write-story, plan-story, audit-story; edits=docs/backlog/stories/**, docs/backlog/done/*.md -->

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
- **`effort`** is the effort its phase owners run at, one of `low`, `medium`, `high`, `xhigh` and `max`, and every story not done has one ([what the tests check](#story-checks)). Whoever writes the story sets it, by [choosing effort](planning.md#choosing-effort): `npm run backlog -- new <id> --effort E` refuses a story without one, a refill's work names one for each story it writes ([the refill's work](standing-epics.md#refill-work)), and the refill writer takes its standing epic's ([the refill](standing-epics.md#refill)). No phase owner starts for a story without one. A [session build](session-builds.md#no-phases) runs at the session's own effort instead. [Refinement](refinement.md#refinement) and the [retro](queues.md#retro-and-optimize) judge the choice by the effort each phase ran at.
- **`model`** is the model its phase owners run on, a [model word](../model-providers.md#runner-models), one of the registry's tiers or aliases (`deep`, `opus`, `fable`), and may be left out; [what the tests check](#story-checks) fails on any other. Left out, they run on the tier `deep` through [`modelOverrides`](queues.md#standing-keys). Set, it resolves to its alias and no override applies to it. Only the phase owner's model changes: the subagents it starts keep their own rules ([model and effort](conducting.md#running-with-subagents)), `modelOverrides` included. Whoever writes the story chooses it apart from the effort ([choosing effort](planning.md#choosing-effort)), with `npm run backlog -- new <id> --model M`. The `--model` of `npm run conduct` overrides it, and a [session build](session-builds.md#no-phases) runs on the session's own model instead. [Refinement](refinement.md#refinement) and the [retro](queues.md#retro-and-optimize) weigh it against the story's spend.
- **`size`** is the forecast in phases, and `null` reads as one. Whoever writes a story whose scope is known sets it, by [sizing a story](planning.md#phases); `npm run backlog -- new` takes no size, so set it in the file, with no event. Once the file is on `main`, it changes only through `npm run backlog -- resize` ([the store](backlog-store.md#story-state-files)). No check reads it ([the window](queues.md#the-window)); refinement compares it with the phases the story ran, a rest phase's again.
- **`defer_until`** is a date, or `null`. Before that date the story is not ready.
- **`reload`** is `true` to have the runner reload on its new code after this story merges ([reload](queues.md#reload)); it is left out otherwise.
- **`cloud`** is `true` when the story is safe to run in a [cloud session](cloud-runs.md#a-story-in-the-cloud) and `false` when it is not, which the cloud launch refuses. Every story not done has one ([what the tests check](#story-checks)); a done story needs none. **The rule:** it is `true` only when everything its phases and its **Definition of Done** need is in git or made during the run, read from its own Done items. The cloud session clones `origin`, so the story must not need a local transcript, a file under the local `tmp/`, a key from `.env`, or a check done by hand, such as looking at a page in a browser. Its proofs must also not leave probe commits on the run branch, since that branch lands on `main`. Whoever writes the story sets it by that rule: `npm run backlog -- new <id>` takes `--cloud` or `--no-cloud` and refuses a story with neither, a refill's work names it for each story it writes ([the refill's work](standing-epics.md#refill-work)), and the refill writer writes `false`, since a refill writes stories into the local store. A [cap split](final-phase.md#cap-cut) and a cut's rest story take their parent's value, which the runner writes.
- **`global`** is `true` for a story whose change reaches across much of the repo, such as a compiler flag that touches every folder of `src/`, so that it conflicts with any other run. The runner starts it only while `parallel` is `1` and no other story is under way, and starts no other story beside it ([slots](slots.md#slots)); it is left out otherwise.
- **`areas`**: the story's [areas](#areas); left out, its epic's **Areas:** line gives them.
- **`capSplit`** is `true` on a story that a final phase cut from another at the phase cap ([the cut at the phase cap](final-phase.md#cap-cut)), written by the runner when it takes the split, and left out otherwise; no one else writes it. With `from` naming the parent, it tells `--status`, the runner UI and the merge a cap split from any other story that carries on from one. While it has no priority, `--status` and the runner UI list it as waiting on one, as `no priority: split from <parent> at the phase cap, it waits on one`.
- **`kind`**, **`audit`**, **`opportunity`**, **`standing`** and **`scope`** are a standing epic's story fields ([standing epics](standing-epics.md)). A refill story has `epic: null` and names the epic it refills in `standing`; `scope` is `"urgent"` on an urgent refill and left out on a full one and on every other story.

### The record

Five things are the story's **record**'s, in [the store](backlog-store.md#story-state-files), and never keys of its file:

- **Its status** is `todo`, `planned`, `running`, `finishing` or `done`; only the runner and [`done`](#marking-a-story-done) move it. A new story is `todo`. A done story's file is in `done/`, others in `stories/`.
- **Its priority** is a number, lower first, set with `npm run backlog -- priority` ([who sets a priority](#who-sets-a-priority)). Decimals are allowed, so `1.5` slots between `1` and `2` with no renumbering. In an epic it ranks the story among that epic's stories only; for a lone story it ranks the story among the epics and the other lone stories. A story with none is not ready yet ([no priority](#no-priority-not-ready)).
- **`skipRetro`** is set for a story whose run needs no retro and no optimize ([the loop](queues.md#the-loop), step 7): the runner skips both, whatever the retro gate or the runner's settings say. `npm run backlog -- skip-retro <id> on|off` sets and clears it, and is refused once the story's retro has run.
- **`last`** marks a story the runner starts only when no other story can ([last stories](slots.md#last-stories)). `npm run backlog -- last <id> on|off` sets it and takes it off; a record with no mark has no key.
- **Its park** is there while the story waits on decisions the user must settle that the runner met (a phase's `PARKED`, or the [phase cap](queues.md#the-loop)): who raised it and when, each decision with its recommendation, and each answer. The runner sets it; `npm run backlog -- decide` records each answer, and the last one lifts it ([lifting a park](stops.md#lifting-a-park)). It is apart from a stop and a hold: setting one never changes another. While a decision is open the story is not ready, and the runner takes a story parked mid-run up again once its park is lifted, at its next launch.

### Lone stories

A lone story has no epic to work from, so its body holds the whole spec, in words a phase owner with no other context can work from, with a **Design authority:** line as an epic has. A decision the user must settle when the story is written goes into the body under **Open decisions**, as in an epic, and keeps the story from being ready until the user answers it with [`decide`](#decide). One the runner meets parks the story in the store, and `decide` writes the user's answer into the body.

### Areas
<a id="areas"></a>
<!-- when: task=write-story, plan-story, audit-story; edits=docs/backlog/stories/**, docs/backlog/epics/** -->

A story's `areas` name the sides of the repo it changes in substance, of five: `language`, `engine`, `learner`, `workflow` and `tooling`. The paths each owns are under `areas` in the [project's settings](../project-settings.md), and those of none under `shared.noArea`; a path two areas' patterns match belongs to the more specific one, and the backlog and plan folders, the merge-safe and `merge=union` paths, and the hub paths that are not grammar belong to none. A story's own `areas` replaces its epic's **Areas:** line ([epics](planning.md)); a refill story needs none, and a global story counts as every area. A free slot prefers a story whose areas are free ([slots](slots.md#slots)), so an area named for a small touch holds other work back for nothing, while the [rebase between phases](runs.md#rebase-between-phases) and the [run merger](queues.md#the-run-merger) absorb the rare clash a small touch causes.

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

**The measure.** `npm run backlog -- areas <id>` checks a story's areas against its own commits (`scripts/lib/backlog-areas.ts`, the limit `MAJOR_LINES` in `story-areas.ts`). An area is **measured major** when those commits changed more than 40 lines there, test files left out; renamed or deleted a path there (a rename counts for both paths' areas); added or removed a Markdown heading line, or removed an `<a id>` line; or removed or changed an `export` line in a `.ts` or `.mjs` file. Otherwise it is **measured minor**. Generated files count toward none of these. The merge's note and the retro pack name an undeclared area that measured major ([the merge](queues.md#the-merge)), and the retro pack also names each declared area that measured minor, a possible over-tag. The measure checks the tags after the work and never sets them.

### Links
<a id="links"></a>
<!-- when: task=write-story; edits=docs/backlog/stories/** -->

- **`after`** lists the stories that must be `done` before this one is ready. It may name a story of any epic, or a lone story.
- **`related`** and **`supersedes`** record a tie for refinement and never block.
- **`from`** names the story this one carries on from; among stories tied on priority it goes first ([ready and next](#ready-and-next)).

When a story is cut at the phase cap ([`capSplit`](#frontmatter-fields)), each story that waits on the parent, in its epic or not, waits on the new story too: the runner adds it to their `after` before the parent's merge ([the cut at the phase cap](final-phase.md#cap-cut)), with no judgment of which items each needs, so a story that waited on the whole of the parent still waits on the whole of it.

A story in an epic also waits on each epic named on its epic's **Depends on:** line. That block lifts when the epic it names is deleted, which is when its last story has landed ([done](#definition-of-done)).

## The queue
<a id="the-queue"></a>

The product backlog is the one queue, and no command takes a queue name. The runner's settings are in the [store](backlog-store.md#the-store), outside git ([the settings](queues.md#the-settings)).

What runs is never set there: a story runs once it is ready, and its priority is the user's word that it is to be built ([who sets a priority](#who-sets-a-priority)).

The repo has no stories until the first refinement writes them; with none, the backlog reads as empty.

## The top level
<a id="the-top-level"></a>
<!-- when: task=set-priority, ask-next; edits=docs/backlog/epics/** -->

The queue's top level holds epics and lone stories together, each with a priority. Both priorities are in [the store](backlog-store.md#story-state-files), an epic's set by its file name. Lower goes first, and items tied on priority go oldest first by the `created` time in the item's record, or by its file's first commit when it has none, then by name.

An epic nests its stories. While an epic is the next item, every story in it ranks above every item outside it, whatever their own priorities, so a priority-`9` story of the next epic runs before a priority-`1` story of a later one. That keeps an epic's stories together: each builds on the code the one before it left. A lone story with a priority between two epics' runs after the first epic's stories and before the second's.

### No priority, not ready
<a id="no-priority-not-ready"></a>
<!-- when: task=set-priority, ask-next, write-story; edits=docs/backlog/epics/**, docs/backlog/stories/** -->

An epic or a story with no priority is not ready to run yet. That is never an error. You can write stories for such an epic, `npm test` passes, and refinement lists it; `npm run backlog -- next` passes it by until it gets a priority ([ready and next](#ready-and-next)). Leave a priority out when the work is written down but its turn has not been decided.

## Who sets a priority
<a id="who-sets-a-priority"></a>
<!-- when: task=set-priority, write-story, plan-story, audit-story; edits=docs/backlog/stories/**, scripts/lib/backlog-priority-grant.ts -->

A story is ready only with a priority, and the priority is the user's word that the story is to be built. It stands in for the user asking for the story ([Definition of Ready](planning.md#definition-of-ready)), so its phase owners build it with no one there to ask. Only these set one:

- **the user**, in refinement or in [the runner UI](runner-ui.md#the-runner-ui); a [refill](standing-epics.md#refill) story gets its priority this way, as any lone story;
- **the [auditor](standing-epics.md#auditor)**, for an `auto` story it passes (the user's priority on the standing epic covers what its charter labels `auto`);
- **the runner**, for a story cut at the phase cap ([`capSplit`](#frontmatter-fields)), the one priority the agent side of a run sets: its parent's plus 0.001, staged when it takes the split and the new story's own once the parent is done, so the rest ranks right after its parent's place (the user's priority on the parent covers the work it moved). A parent with no priority gives it none, and it waits on one ([the cut at the phase cap](final-phase.md#cap-cut)). The rest story a [cut now](stops.md#cutting-a-story) writes is taken as such a split, and gets its priority the same way.

`npm run backlog -- priority <id|epic file> <n|none>` is the one way to set a story's or an epic's priority, and `new --priority` sets it the same way. The record keeps who set it, from `--by`. With none, a Claude Code session (`CLAUDECODE` set) writes as `agent` and any other shell as `user`, and such a session is refused `--by user` and `--by ui`.

**An epic's priority is the user's alone**, to set or to take away: the store refuses it from every writer but `user` and `ui`, so no Claude Code session, auditor or runner changes one. An agent asked to change one gives the user the message that grants it or the command to run in their own terminal, both of which the refusal prints, or points to the runner UI.

**A granted priority.** With no terminal at hand, the user sets a story's or an epic's priority by sending, as a whole message of one line, `authorize backlog priority <id|epic file> <n|none>`. The UserPromptSubmit hook `scripts/hooks/grant-run-queue.mjs` reads it (`priorityGrantOf`, `scripts/lib/backlog-priority-grant.ts`) and sets it at once as `user`, with no launcher, and its note on the message says what the backlog answered. The entry points that may grant one, and the guards against a forged one, are those of a [granted runner command](queues.md#granted-commands).

`skip-retro <id> on|off` sets `skipRetro`, and `last <id> on|off` the [last](slots.md#last-stories) mark, with the writer named as for a story's priority.

A story whose file is not on `main` yet (a refill's story on its run branch) has no record: its priority, set from that run branch, is **staged** on the record of the branch's story until that story is done.

Every other story an agent writes, with `backlog new` in a split or as a refinement suggestion, gets no priority; a final phase's owner writes its cap split with none too, and the runner gives it one. The refinement report lists each story not done whose priority was set by `agent` ([refinement](refinement.md#refinement)), so a slip shows at the next refinement.

## Ready and next
<a id="ready-and-next"></a>
<!-- when: task=ask-next -->

A story is **ready** when all of these hold ([Definition of Ready](planning.md#definition-of-ready) has the epic's and the plan's lists beside it):

- its status is `todo`, it has a priority, every `after` story is `done`, `defer_until` has passed, neither it nor its epic has a park in [the store](backlog-store.md#story-state-files) with a decision still open, and its own **Open decisions** has no item without a **User decision** line ([stories](#stories));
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

`npm run backlog -- next` names what the runner starts **when each story under way ends**: each case counts that story as merged and every other story under way as still busy, so the slot checks, the area preference with its fallback, `prioritize` and `after` apply as they will when that slot frees. Every view of the next story and the runner itself pick through one function (`scripts/lib/backlog-queue.ts`), so none can differ from the runner's pick: a story under way outside a slot is carried on first, a stopped story waits for [`resume`](stops.md#stops), the runner's [`forceNext`](queues.md#run-keys) story is started ahead of every other once it is ready but for a priority (the mark is the user's word, as a priority is) and passes the slot checks, then a ready story of the [focus epic](queues.md#standing-keys) (`focusEpic`), which stands in for no priority, ahead of every other new story while none of a non-parallel focus epic is under way, the [`prioritize`](queues.md#standing-keys) order, the [slot](slots.md#slots) checks and the area preference apply, a second story of a [parallel epic](slots.md#parallel-epics) waits until no other story can start, and then:

1. It takes the highest-priority open item at the top level: a lone story that is not `done`, an epic that holds one, or a [standing epic](standing-epics.md), which is never done.
2. For an epic, it returns the epic's highest-priority ready story. Ties go to a story with a `from` ([links](#links)), then to the story that unblocks the most (counting stories reached through others), then to the oldest file. A lone story is returned when it is ready.
3. A standing epic ranks by its stories, as any epic; with none ready, it is passed over. `next` never writes a story: a [refill](standing-epics.md#refill) is a lone story someone wrote, and it ranks by its own priority.
4. When the item has nothing to return, `next` passes it over for the next item by priority and logs it with each story's block, or, for a standing epic, that nothing is ready; `--explain` prints that walk. A block that waits on the user, such as an epic refining, then shows in the log and in the runner's `--status` instead of holding the queue.

With no ready story anywhere, `next` names none, and the runner [idles](queues.md#idling), logging the blocks it found. Every view of the next story counts the session builds' claims against `parallel` as the runner does ([slots](slots.md#slots)): with no room left, or at `parallel` `0`, each says why nothing starts (`now: none, parallel 0 starts no story`).

A **standing epic** writes its own stories: how to write one, its refill, its auditor and its kinds are on [standing-epics.md](standing-epics.md).

## Turning down
<a id="turning-down"></a>
<!-- when: task=turn-down -->

`npm run backlog -- turn-down <id> "<reason>"` deletes a standing epic's story that has not started, adds its line to its epic's `## Turned down`, and sets its opportunity, if it has one, to `dismissed`. It refuses when another story names it in `after`, and names those stories. A [refill](standing-epics.md#refill) story that has not started is deleted with its record and leaves no `## Turned down` line, since it only asked the epic for more stories; one that has started is refused. With `--reverted`, for a done `auto` story whose merge the user reverted, it keeps the story file, adds the line, and sets its kind's tier to `review` in `## Kinds` for good.

Turning down means "never propose this again". To drop a story that has not started for any other reason, such as merging it into another, use `npm run backlog -- remove <id> "<reason>" [--merged-into <id>]`: it deletes the story file in one commit on `main`, `<id>: removed (<reason>)`, then removes its record from the store, and writes no `## Turned down` line. With `--merged-into`, the story it was merged into takes its priority when it has none. It refuses a story that has started, one in the cloud, claimed by a session build or held by the live runner, and one another story names in `after`.

A story that has started is removed or turned down only through `npm run backlog -- abort <id> "<reason>" --remove` or `--turn-down`, which first removes its run ([cutting a story](stops.md#cutting-a-story)); `--to-idea` cuts it back to an idea, and `--requeue`, the default, leaves it `todo`.

## Follow-ups
<a id="follow-ups"></a>
<!-- when: task=add-follow-up; edits=docs/backlog/follow-ups.md -->

`follow-ups.md` is the standing epic for small fixes someone noticed and left alone. Its **Source:** file, `docs/backlog/follow-ups.md`, lists them as items under `## Items`, one bullet each: the date, where it was found in parentheses (a story and phase, a retro, or *user*), then what is wrong and where. An item needs no design decision and about one phase of work at most; a design question goes to an epic's **Open decisions** or an idea instead.

**Urgent items.** An item is urgent only when it harms the development pipeline (the build, tests, verify, landing, the runner, their caches): it makes a check pass when it should fail, hides a check's failure or its cause, makes a check fail on `main`, or blocks other work. A fault in what the pipeline builds or checks (the parser, solver, realizer, an application, a page) is not urgent, even when it gives a wrong answer with no error. A check that misses it for lack of a case is not a check that passes when it should fail. Whoever writes it applies that test and tags an urgent item `**urgent:** <reason>.` right after its `(<where>): ` head, the reason running to the first period that ends a sentence: `- 2026-12-14 (story P2): **urgent:** a check fails on main. <what is wrong and where>`. The refill judges every tag by the item's text, and may drop one or treat an untagged item as urgent. Where a standing epic's refill state is shown ([the refill](standing-epics.md#refill)), tagged items add `N urgent, oldest D days`, and an [urgent refill](#follow-ups-refill) takes them alone; a tag blocks nothing. `npm test` fails on a head that names `urgent` in another shape ([what the tests check](#story-checks)).

**Fix it instead** of adding an item when it needs no decision, is a few lines that a check already run proves, and lies in a file the run branch already changes (`git diff --name-only main...HEAD`; for a leaf, one its prompt lets it edit), so it adds no file for another run's rebase to meet. The owner commits it alone as `<id> follow-up: …`. Decide it before the phase's full `verify` starts: once that runs or waits for its slot, a fault the story did not cause is an item, and only a fault in the story's own work stops the run. A fix outside the branch's diff, however small, is an item.

**Who adds:** the user, a [phase owner](queues.md#the-phase-owner) at the end of its phase for what it or its subagents noticed outside the story, the retro for a small fix, not about cost, that the run named and nobody made, and the runner for a [missing model price](queues.md#sessions-and-costs), tagged urgent. Each appends at the end of `## Items` and commits the file with its own work. Git merges the file by keeping both sides' lines (`.gitattributes`), so two runs that append never conflict.

### The follow-ups refill
<a id="follow-ups-refill"></a>
<!-- when: edits=docs/backlog/follow-ups.md -->

**The refill** of the standing epic `follow-ups.md` sorts the items under `## Items` in `docs/backlog/follow-ups.md` ([follow-ups](#follow-ups)) into a handful of stories, each filled to about a phase, by the steps of `follow-ups.md#refill`. It groups and does not check: the phase owner that builds a story checks first whether each item still holds ([checking a refill's items](conducting.md#check-items)).

- **Before it starts,** the runner removes each item a story already quotes (`npm run backlog -- follow-ups-prune --write`, run when it takes up a refill of an epic with a **Source:** line, and committed alone on the run branch ([the loop](queues.md#the-loop), step 2)), since the file's `union` merge can bring back an item a refill removed when a run appended next to it.
- **What it drops:** an item an open story covers or the epic turned down, and what `npm run backlog -- follow-ups-prune --stale` lists, a repeat of an earlier item or one whose files are all deleted, once a look at the commit shows that they were not moved.
- **Clusters:** `npm run backlog -- follow-ups-prune --clusters` lists each hand-written source file under `src/` or `scripts/` that three or more items name in backticks (the items under `## Items` and those the stories not done quote, each once), with the names they share. The refill judges from the items' text whether a cluster has one cause or is only a busy file. One with a shared cause becomes a **root-cause idea** in `docs/backlog/ideas/root-cause/` ([ideas](ideas.md#folder-and-links)), not point stories. An item too big for a story becomes an idea too.
- **The stories:** an `auto` story holds only `auto` groups, two stories never name the same file, and each story holds at least 5 items (about 8 to 15 per phase, at most 2 phases) unless an urgent item stands alone. **Standing:**'s `stories` caps the whole refill as a ceiling, not a target. Each story gets its `cloud` value by the field's rule ([stories](#frontmatter-fields)).
- **What is left:** the clean-up removes from `## Items` every item written, dropped or made an idea. Items left past the cap stay for the next refill, which someone writes on demand ([the refill](standing-epics.md#refill)). While `## Items` holds no item, `npm run backlog -- refill follow-ups.md` refuses (case 3 there).
- **An urgent refill** (`npm run backlog -- refill follow-ups.md --urgent`) takes only the items tagged urgent, with no 5-item minimum, by *Urgent scope* in the epic's `## Refill`. It may be open beside a full refill, which drops each item its stories already quote.

## Commands and checks
<a id="commands-and-checks"></a>
<!-- when: task=ask-next; edits=scripts/backlog.ts, scripts/lib/backlog*.ts; runs=backlog -->

`npm run backlog -- --help` (`scripts/backlog.ts`) lists the commands, and `npm run backlog -- <command> --help` gives each one's flags. These sections own what a command may do: [ready and next](#ready-and-next) for `next` and `ready`, [who sets a priority](#who-sets-a-priority) for `priority`, `new`, `skip-retro` and `last`, [turning down](#turning-down) for `turn-down` and `remove`, [cutting a story](stops.md#cutting-a-story) for `cut`, `pause`, `unpause` and `abort`, [marking a story done](#marking-a-story-done), [finished epics](refinement.md#finished-epics) for `close-epic`, [refinement](refinement.md#refinement) for `refine`, [sizing a story](planning.md#phases) for `size-hint` and `resize-candidates`, [the store](backlog-store.md#story-state-files) for `resize`, `show`, `state-log`, `backup`, `restore` and `migrate`, [the doctor](backlog-store.md#the-doctor) for `forget`, [answering a decision](#decide) for `decide`, and [agent decisions](refinement.md#agent-decisions) for `review`. `migrate --write` is refused while a runner is alive.

`new`, `turn-down`, `remove`, `forget`, `close-epic`, `decide` and `review` write as `agent` in a Claude Code session, as `user` otherwise.

### Answering a decision
<a id="decide"></a>
<!-- when: task=write-story; runs=backlog -->

`npm run backlog -- decide <target> <n> "<answer>"` answers decision `n` of a story (by its id) or an epic (by its file name), parked or not, in the [shape](decisions.md#open-decisions) of its **Open decisions**. In place of the answer, `<n> --accept` takes the decision's recommendation, `<n> --pick <letter>` takes that option and writes its letter and text as the answer, and `--accept-all`, with no `n`, takes the recommendation of each decision left open. It is refused, with nothing written, for a target with no **Open decisions** section or no decision `n`, for `--accept` of a recommendation that is missing or *none*, and for a `--pick` letter the decision lacks. Never answer a decision by hand.

- **With a park,** the park's decisions are the ones answered, and the answer goes to the file and then the store ([lifting a park](stops.md#lifting-a-park)).
- **With no park,** the file is the record. `decide` writes the answer into it as for a park: the **User decision (date):** line under the item, and for an epic a clause on its **Status:** line. Nothing is written to the store. `--accept-all` skips each decision the file has answered already, so `<n> "<answer>"` for each decision the user changed and then `--accept-all` settles the rest on their recommendations. When the target is an epic whose Status keyword is `REFINING` and the answer leaves no decision in its Open decisions open, `decide` also changes the keyword to `READY`, dated that day, in the commit that holds the answer. A parked epic's keyword is left alone.

Either way, the commit holds the file alone, on `main`. When an answered **Scope** decision's answer names `npm run backlog -- cut <id>` (the [approach check](conducting.md#approach-check)'s option (b)), `decide` prints that command after the commit line as `next:`, the decision's title its reason, and writes no cut mark itself: `cut` keeps its own checks.

### What the tests check
<a id="story-checks"></a>
<!-- when: task=write-story; edits=docs/backlog/stories/**, docs/backlog/done/*.md, scripts/lib/backlog*.ts -->

The backlog reads both story folders, `docs/backlog/stories/` and `docs/backlog/done/`: a done story still counts for `after`, for refinement and for `turn-down --reverted`. `npm test` checks every story: each frontmatter block parses, ids are unique across both folders and match their file names, every link names a story, no `after` links form a cycle, and every story not `done` names an epic that exists or none. On a story not `done` it also checks the [refill](standing-epics.md#refill) rules: a refill story has no `epic` and names a `READY` standing epic in `standing`, no other story has `standing`, and a standing epic has at most one refill story of each scope (a full one, and an urgent one with `scope: "urgent"`). A `scope` field on a story that is not a refill fails, done or not. `npm test` also reads the items of every **Source:** file ([follow-ups](#follow-ups)) and fails on an item whose head names `urgent` in another shape than the tag: the word in another spelling (`urgent:` without bold, `**Urgent**`, a tag with no reason), a bold `**urgent` later in the text, `urgent` as a word of the `(<where>)`, or a tagged item whose date is not an ISO date. Every area a story's `areas` or an epic's **Areas:** line names is one that the settings name, and a story not `done` has areas, its own or its epic's, unless it is a refill story; a done story needs none. A story not `done` has an [`effort`](#frontmatter-fields) and a [`cloud`](#frontmatter-fields) of `true` or `false`, a refill story's included; a done story needs neither. A [`model`](#frontmatter-fields), done or not, is a tier or an alias the registry knows. The **Open decisions** of every epic and every story not `done` hold to [their shape](decisions.md#open-decisions), and a citation of a decision, in one of these or in an item of a **Source:** file, holds to [its form](planning.md#what-a-plan-holds) and names a decision that is there. A missing priority is not a check, since it only keeps a story from being ready.

## Definition of Done
<a id="definition-of-done"></a>
<!-- when: edits=docs/backlog/done/** -->

A story is **done** when it meets the [Definition of Done](planning.md#definition-of-done), which also says when an epic is done. The runner then sets its record to `done`. The story file's move to `docs/backlog/done/` is committed on the run branch and reaches `main` with the merge; what else the done step carries is in [the loop](queues.md#the-loop), step 8. A done story keeps naming its epic after the epic is deleted.

### Marking a story done
<a id="marking-a-story-done"></a>
<!-- when: task=mark-done -->

A story built outside the runner, by hand or in a trial, is marked done with `npm run backlog -- done <id> "<reason>"`, once its work is on `main`; its `--help` lists what it moves, deletes and records, and it sets the [ledger opportunity](optimizations.md#ledger-opportunities) the story names to `done`. It refuses a story done already, one in the cloud, and one a live runner holds. It closes nothing else: when it says the story's epic is finished, close the epic with `close-epic`.
