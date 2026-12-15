# Decisions: one record from question to answer

**Status:** READY, 2026-12-15. *User decision*, 2026-12-15: the lone story `decision-records` and the draft story `decisions-in-place` (never committed) merge into the story `decision-records`, and the agent-decisions ledger of the first becomes the story `agent-decision-ledger`, both parts of this epic. *User decision*, 2026-12-15: the story `story-model`, a story's own phase-owner model, defaulting to `opus`, joins this epic at priority 3; its design is in its own body.

**Related:** [open decisions](../../meta/procedures/conducting.md#open-decisions), [decision classes](../../meta/procedures/conducting.md#decision-classes), [audited runs](../../meta/procedures/conducting.md#audited-runs), [what an epic holds](../../meta/procedures/planning.md#what-an-epic-holds), [how a story is built](../../meta/procedures/planning.md#what-a-plan-holds), [the store](../../meta/procedures/backlog.md#story-state-files), [follow-ups](../../meta/procedures/backlog.md#follow-ups), [a parked story](../../meta/procedures/queues.md#a-parked-story), [lifting a park](../../meta/procedures/queues.md#lifting-a-park); code `scripts/lib/backlog-decisions.ts`, `scripts/lib/backlog-decide.ts`, `scripts/lib/backlog.ts` (`hasOpenDecision`), `scripts/lib/run-queue-phases.ts`, `src/grammar/agent-rulings.tsv` (the model for the ledger).

**Areas:** `workflow`, `tooling`

**Design authority:** none (backlog tooling and procedure pages; no form or reading changes).

## Problem

Decisions are written down in several ways, and each fails in its own way.

**The shape of an open decision is not checked.** Open decisions the user settles (the blocking class) are Markdown in an epic, a lone story or a phase report, read by `parseDecisions` and `hasOpenDecision`. The shape has mostly settled in practice, but nothing checks it when a decision is written, and the readers are loose enough to miss one without any error:

- A decision written as a `###` heading under `## Open decisions`, as `trait-tables.md` does, ends the section, so the readers see none. A story body `## Open decisions` / `### Which way` / `**Recommendation:** (high) (a).` with no answer gives `hasOpenDecision(body)` → `false`: the story reads as ready with a decision open.
- An answer written `**Decided 2026-12-07 (user):**` or `**Decided: (a).**` is not read as an answer; only `**User decision` is.
- Confidence has three spellings, and options have none fixed, so `decide` can only accept the recommendation or take free text.
- A section with no numbered item parks as one decision holding the whole prose.

**Settling a decision takes two paths.** A parked decision is answered by `npm run backlog -- decide`, which writes `**User decision (date):**` under the item, adds a clause to an epic's **Status:** line, and commits that one file on `main`. A decision settled while an epic or story is still being written or refined is recorded by hand (*Applying recommendations*, its first case): the agent writes it on the Status line and removes the item from **Open decisions**. `decide` cannot help, because it refuses any target with no park: `npm run -s backlog -- decide recall-check-back-on 1 --accept` → `backlog: story \`recall-check-back-on\` is not parked`. The hand path has no fixed layout, so on 2026-12-15 the ready epics recorded settled decisions in at least five ways: a `### Decisions` section beside *None.* (`grammar-rulings.md`), a `#decided` section (`units.md`), Status clauses only with the items gone (`prose-in-step.md`, and possibly `idea-rulings.md`, `lean-tests.md`, `hygiene.md`), a paragraph of the design (`effect-v4.md`), and `**Decided: (a).**` under each item (`simplify-joins.md`). Settling `grammar-rulings.md` by hand took a one-off script that garbled three Definition of Done lines, plus a new anchor that needed 16 links moved.

**Citations of a decision go stale or drift.** The seven `rulings-*` stories said *Open decision N is built as the user settled it*, so settling meant editing all seven, and the edit restated each answer in their Definitions of Done, so each answer now lives in two places. `simplify-joins-front-joins.md` cites *decision 5* with no file. `rulings-user-decisions.md` says *open decision 1* about decisions it has since answered.

**Decisions an agent settles for review are never reviewed.** Review-later decisions, and autonomous ones flagged at low confidence, go as *Decided by agent* prose onto a handoff's or an epic's **Status:** line, and are copied word for word into `docs/backlog/agent-decisions.md` when the epic closes or the handoff goes (`backlog.md#agent-decisions`). That log holds about 80 entries in 23 sections, and none has ever been reviewed: its history only grows. Each entry is already a record (date, decision, confidence, flag, commits) written as prose, so the user cannot list the flagged and low-confidence ones first, mark one reviewed, or see across sections what is left. Audited epics already solve this with `src/grammar/agent-rulings.tsv`, which has a `reviewed` cell and a checker.

## Goals

- An open decision the user must settle has one shape, checked where it is written, so that no reader misses or misreads one.
- Every decision the user settles is answered by the same command, whether or not it was parked: the item stays where it is, numbered, with its `**User decision (date):**` line, and its anchor never moves. Settling an epic's last open decision makes it `READY` in the same commit.
- A story cites a decision by number and file, in words that stay true once it is answered, and never restates the answer.
- The epics and stories not under way hold their decisions that way, with no answer lost or changed.
- Each decision an agent settles for review is one line in one ledger that a command lists, flagged and low confidence first, and on which a review is recorded per decision.

## Non-goals

- No frontmatter or schema for the rest of a story's body: phase owners read it as prose, and the store holds its state.
- No change to how the handoff check numbers the Definition of Done, by position.
- No tracking of how often the user takes a recommendation at each confidence.
- No change to `src/grammar/agent-rulings.tsv` or to audited epics: a ruling is undone by changing its row, not by reverting a commit, so it keeps its own ledger.
- No change to the decision classes or to who settles what, nor to parks, the runner's park and lift, or an epic's Status text beyond the clause `decide` adds and the keyword.
- A story under way, and the epic it is a part of, are not moved (see [moving the backlog](#migration)).

## Design

### The open-decision shape
<a id="shape"></a>

An **Open decisions** section (a `##` or `###` heading, or a `**Open decisions:**` lead) holds only numbered items at column 0, or the single word *none*. Each item is:

```
1. **Title.** The problem, in a sentence or more.
   - (a) …
   - (b) …

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). Why, weighed by its effect on the learner.
   **Settled by:** what would settle it.
   **User decision (2026-12-14):** (b).
```

- **Title** is a bold lead on the item's first line; `decide` finds the item by it.
- **Options** are a list of lettered items, `(a)`, `(b)`, …, at least two. An item whose class is *Stated by an owner* writes **Settled by owner:** in place of options, as `conducting.md#decision-classes` says.
- **Class:** names the class and, for a blocking decision, the test that makes it blocking, by its bold name in `conducting.md#decision-classes` (*Language goals*, *Weaker checks*, …) or in `conducting.md#audited-runs` (*Language identity*, *Overriding the user*). The names are one constant beside the parser, and a test checks it against the bold leads of those two sections, so a renamed test fails there and not in a run.
- **Recommendation (confidence):** is the one spelling. It names one option letter, or *none* with a reason.
- **Settled by:** is required when the confidence is low, and optional otherwise.
- **User decision (date):** is the one spelling of an answer. `decide` writes it.
- **An answered item** is checked only for its bold title and its one `**User decision (date):**` line. The rest of the shape applies while a decision is open, so an older item answered in another layout keeps its text once its answer is moved under it.

The readers (`parseDecisions`, `hasOpenDecision`, `decide`'s write-back) read this shape only, and a check reports every way a section departs from it, each with the file, the item and what is wrong. The check runs:

- in `npm test`'s story checks, on every epic in `docs/backlog/epics/` and every story not done (`done/` and `docs/backlog/ideas/` are left out);
- in the runner, on a phase report's **Open decisions** before it parks: a report that fails it is treated as a report that fails the runner's other report checks (`scripts/lib/run-queue-phases.ts`), never parked on a misread decision.

`decide <id> <n> --pick <letter>` answers with that option, writing its letter and text as the answer, beside the existing `--accept` and free text.

### `decide` with no park
<a id="decide"></a>

`npm run backlog -- decide <target> <n> <answer>`, `<n> --accept`, `<n> --pick <letter>` (see [the shape](#shape)) and `--accept-all` work on a story or epic that has no park.

- **The file is the record.** The answer is written into the target's file exactly as for a park (`withAnswer` in `scripts/lib/backlog-decisions.ts`): the `**User decision (date):**` line under the item, and for an epic the clause on its Status line. Nothing is written to the store, since there is no park to lift. The decisions are read from the file's own **Open decisions** with the same parser.
- **Already answered.** `--accept-all` answers each decision the file has not answered and skips the rest, so running `<n> <answer>` for the decisions the user changed and then `--accept-all` settles the remainder on their recommendations.
- **`READY`.** When the target is an epic whose Status keyword is `REFINING`, and after the answer no decision in its **Open decisions** is unanswered, `decide` sets the keyword to `READY` with the day's date in the same commit. A parked epic's keyword is left alone, as today.
- **The commit.** It is unchanged: the file alone, on `main`, as `decide` commits a park's answer beside the runner.
- **Refusals.** A target with no **Open decisions** section, or no decision `n`, is refused with nothing written, as an unknown decision is today.

### Citing a decision
<a id="citing"></a>

- From another file: `decision N of \`epic.md#open-decisions\`` (or `decisions 3, 11 and 12 of …`, `decisions 5 to 10 of …`). Within the file that holds it: `decision N`.
- Never *open decision N*, and never *as the user settled it*: the item, its answer and its anchor are the same before and after it is settled, so the citation is too.
- A Definition of Done item that builds a decision says only that: `- Decision N of \`epic.md#open-decisions\` is built as its User decision says.` The owner reads the answer from the item.
- **The check.** `npm test`'s story checks, on every epic and every story not done, report each citation of the cross-file form whose decision number is not an item of that file's **Open decisions**, and each *open decision N* (any case) outside an **Open decisions** section. It runs beside the shape check, reading decisions with the same parser.

### Moving the backlog
<a id="migration"></a>

**Which files.** Files the shape check flags and files whose answers live elsewhere are moved in the same pass, by one script, with one proof list. A story is under way when it has a handoff (`docs/plans/active/<id>.md`) or a status other than `todo`. Move every epic none of whose stories is under way, and every story not done and not under way. For each epic or story skipped because of a story under way, add a follow-up (`backlog.md#follow-ups`) that names it, to be moved once that story lands. On 2026-12-15, `lean-tests-recorded-git` and `units` had handoffs.

**What moves.** A departure from the shape is brought into it with its answer kept (`trait-tables.md`'s `###` decisions, `simplify-joins.md`'s `**Decided: (a).**`). A settled decision is also moved when it was once a numbered item under the file's **Open decisions** (find it with `git log -S '<title words>' -- <file>`), or when a story cites it by number:

- **Item still there**, answered in another spelling or in another section: the answer goes under the item as `**User decision (date):**`, its date and words those of the record (Status clause, `#decided`, `#decisions`, `**Decided:**`).
- **Item removed**: restore its text from the commit before the one that removed it, with its original number, and add the answer under it. When the history has no such item, write a short item: its number, a bold title from the record, and the answer line.
- **A section made only to hold settled decisions** (`grammar-rulings.md`'s `### Decisions`, `units.md`'s `#decided`): its answers go under their items, and the section is removed, its links pointed at `#open-decisions` (`npm run page-refs -- <file> --id <id>` lists them).
- **Status lines** keep their text. Status prose that gives the epic a direction and was never a numbered item is not a decision to move.

**Stories.** Each citation of a decision is rewritten to the form of [citing a decision](#citing), and a Definition of Done item that restates an answer becomes the one-line form. On 2026-12-15 those were the seven `rulings-*` stories of `grammar-rulings.md`, `rulings-user-decisions.md`, `simplify-joins-front-joins.md` and `recall-check-back-on.md`.

**Proof.** The script lists, for every moved decision, its file, number, the answer as the old record stated it and the answer now under the item, and the phase report gives that list. Every moved answer says the same thing as its record.

### The agent decisions ledger
<a id="ledger"></a>

`docs/backlog/agent-decisions.tsv` replaces `docs/backlog/agent-decisions.md` and the *Decided by agent* entries on Status lines. It is tab-separated, with a `#` header naming its cells, and merges by union (a `merge=union` line in `.gitattributes`): lines are appended, never reordered; only the review cells of an existing line are ever filled in. Its cells, one constant in code with each cell's meaning on its type, as `RULING_COLUMNS` is:

| Cell | Holds |
|------|-------|
| `id` | `<story>-<n>`, unique; `n` counts that story's lines |
| `date` | the day it was settled |
| `story` | the story's id |
| `epic` | the epic's file name, or `-` for a lone story |
| `class` | `review-later`, or `autonomous` for a flagged autonomous decision |
| `topic` | a few words, as in the commit's *decide <topic>* |
| `decision` | the decision and its reason, in a sentence or two |
| `confidence` | `high`, `medium` or `low` |
| `marks` | `flagged`, `load-bearing`, both, or `-` |
| `commits` | the commit hashes that carry it out, comma-separated |
| `reviewed` | the review's date and who made it (`2026-12-15 user`), or empty |
| `verdict` | `ok` or `revert`, or empty |
| `note` | a reviewer's note, or empty |

- **Writing a line.** The phase owner appends the line in the decision's own commit (`conducting.md#settling-a-decision`), with that commit's hash added in a later commit of the same phase if need be. The *Decided by agent* entry on the handoff's Status line, and its copy at `close-epic` and when the runner removes a leftover handoff, go; the phase report's **Incidents** names the new lines by id, flagged first.
- **Reviewing.** `npm run backlog -- review` lists the unreviewed lines grouped by story, flagged and low confidence first, and `--all` lists every line. `review <id> --ok [--note TEXT]` fills `reviewed` and `verdict`. `review <id> --revert [--note TEXT]` fills them with `revert` and adds a follow-up (`backlog.md#follow-ups`) that names the line and its commits; it never runs `git revert`. Each writes as `agent` in a Claude Code session and as `user` otherwise, as `priority` does, and the refinement report lists the lines an agent marked reviewed and counts the unreviewed ones in place of the log's sections.
- **Checking.** `npm test` checks the file: each line has every cell, ids are unique, `story` names a story in either folder, and `confidence`, `class`, `marks` and `verdict` hold allowed values.
- **Moving the log.** The entries of `docs/backlog/agent-decisions.md` and any *Decided by agent* entry still on a live epic's or handoff's Status line become lines of the ledger, unreviewed. The prose is regular enough (`(n) date, decision (confidence, flag, commits)`) for a one-off script in `tmp/scratch/`; entries it cannot split are moved by hand. Then the `.md` log is deleted.

### Pages
<a id="pages"></a>

- `conducting.md#open-decisions`: the template of [the shape](#shape); *Applying recommendations*, for an epic or story still being written or refined, answers with `decide` (`<n> <answer>` for each decision the user changed, then `--accept-all`), never by hand, and makes no code, parser, data or grammar change and runs no build or `verify`, as now; the text that has the item leave **Open decisions** goes. *Settling a decision* and *a story that lands* write a ledger line in place of a *Decided by agent* entry.
- `planning.md`: the Status row and the paragraph on the keyword say that `decide` sets `READY` when the last decision is answered, and no *Decided by agent* entries go on the Status line; *Cites, not copies* gives the form of [citing a decision](#citing).
- `backlog.md`: `decide` with no park and `--pick`; `backlog review`; agent decisions, finished epics and refinement as the ledger changes them.
- `queues.md`, `runs.md` and `session-builds.md`: the ledger in place of *Decided by agent* entries, and a phase report whose Open decisions fail the check.

### The stories
<a id="stories"></a>

- **`decision-records`**: [the shape](#shape), [`decide` with no park](#decide), [citing a decision](#citing), [moving the backlog](#migration), and the open-decision half of [pages](#pages). They share the parser, `decide`, the story checks and the one migration, so they are one story.
- **`agent-decision-ledger`**: [the ledger](#ledger) and the ledger half of [pages](#pages). It shares only procedure pages with the other, so it may run before or after it.
- **`story-model`**: an optional `model` on a story, which its phase owners run on over the runner's `owner` setting and `fableOverride`. It shares no file with the other two but the procedure pages, so it may run before or after them; its design is in its own body.

## Open decisions
<a id="open-decisions"></a>

None.
