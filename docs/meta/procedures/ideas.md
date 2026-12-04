# Ideas (editors)

How to write and keep an **idea**: a loose spec in `docs/proposals/ideas/` for a change nobody has designed yet. This page is all you need to write one. Turning an idea into a proposal, and a proposal into plans someone can build, follows [planning.md](planning.md) instead.

## Folder and links

Work passes through three documents. An **idea** holds a problem and a sketch. A **proposal** holds the settled design, and the user settles its decisions. A **plan** holds the phases and units that build a proposal or a part of one, and the agent writes it. One proposal may lead to several plans. Each document's folder says which stage it is at, and its Status keyword matches its folder:

| Folder | Holds | Status keyword |
|--------|-------|----------------|
| `docs/proposals/ideas/` | ideas: a problem, a sketch, open questions | `IDEA` |
| `docs/proposals/ideas/optimization/` | token or time waste found at the end of a run ([runs.md](runs.md)); the `optimization-applier` trims these files as it applies them and deletes a file once nothing is left in it ([optimizations.md](optimizations.md)) | `IDEA` |
| `docs/proposals/draft/` | proposals with a user decision still open ([ready to implement](planning.md#ready-to-implement)) | `DRAFT` |
| `docs/proposals/accepted/` | proposals with no user decision open | `READY` |
| `docs/proposals/rejected/` | ideas and proposals turned down, kept as they were | `REJECTED` |
| `docs/plans/ready/` | plans written from a ready proposal, no phase started | `READY` |
| `docs/plans/active/` | plans with a phase under way or stopped partway | `IN PROGRESS` |
| `docs/plans/run-state/<plan>/` | a plan's run state: phase reports and unit notes | none |
| `docs/plans/queues/` | queues: JSON files `npm run run-queue` reads and writes ([queues.md](queues.md)) | none |

How each ends:

- An idea becomes a proposal, or is rejected.
- A proposal is deleted when every part of it has landed, since the grammar pages and meta notes then own the result. Or it is cut back to an idea ([rules](#rules)).
- A plan is deleted, with its run state, when its run merges.

Files move between these folders, so **never markdown-link to one** under `docs/proposals/` or `docs/plans/`, from anywhere, including other ideas. Name it by filename in backticks (`diphone-tts.md`). An idea may link out to `docs/grammar/`, `docs/meta/`, `data/`, and code.

Grammar pages never mention any of this.

## What an idea holds

An idea answers *what problem, roughly what fix, and what is still undecided*. It is not design authority and needs no plan: no phases, units, digest, checks, or commit plan.

**Header lines:**

| Line | Holds |
|------|-------|
| **Status:** | `IDEA`, the date it was written, and each user decision with its date. When an earlier version shipped, one clause naming what shipped and the doc that now owns it. |
| **Related:** | Links out to the pages, data, and code it would touch. Optional. |

**Body sections:**

1. **Problem**: what a learner or editor cannot do now, or does badly.
2. **Sketch**: the rough design. Enough that a reader can judge whether it is worth a proposal; one or two worked examples beat a spec.
3. **Open questions**: each states the question, lists the options, and ends with a **Recommendation:** when you have one, weighed by its effect on the learner, with its confidence (**high**, **medium** or **low**, as in [open decisions](conducting.md#open-decisions)). Say so when you have no basis to choose.

Add **Non-goals** or **Not yet** only when they head off a likely misreading. Keep an idea short: under about 100 lines. Research that runs longer (measurements, library surveys) goes in its own section at the end, so a reader can stop before it.

## Rules
<a id="rules"></a>

- Grammar decisions belong to the user. An idea may leave them open; it never settles one by writing it into a grammar page.
- Do not write a design or an implementation plan into an idea. When the user wants it built, it becomes a proposal per [planning.md](planning.md#what-a-proposal-holds): it moves with `git mv` to `docs/proposals/accepted/` when no user decision is open, otherwise to `draft/`. Its plans follow only once it is ready.
- To drop an idea, `git mv` it to `rejected/` and put `REJECTED`, the date, and the reason on its Status line. A reason beyond *no reading yet* also gets an entry in [design-decisions.md](../design-decisions.md).
- When a run stops for good with part of a proposal left that nobody will plan (a later version, a deferred item), the proposal is cut back to an idea here ([consolidate](conducting.md#consolidate)): it keeps Problem, Sketch, and Open questions for what is left, and moves to `ideas/` with `git mv`. The landed part is owned by its grammar or meta doc; the idea keeps only the one Status clause naming it.
