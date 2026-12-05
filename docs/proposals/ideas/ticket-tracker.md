# Ticket tracker: queues of tickets the runner picks from

**Status:** IDEA, 2026-12-05. User decisions 2026-12-05: build the tracker in the repo, borrowing the model of Beads (`bd`), not adopt Beads or Linear (survey under [Research](#research)); queues hold related tickets and carry a priority; the runner has no selector and always asks for the next ticket, which comes from the highest-priority non-empty queue, as its highest-priority unblocked ticket; only parts of accepted proposals get tickets, and `groom` reports on ideas; JSON frontmatter; a window stop still stops; a queue's standing request lists the ticket ids it covers; execution state is kept in git after the merge; no `touches:` field; a carryover ticket joins its parent's standing request on its own; a queue with open tickets but none ready is passed over for the next queue; priority is a number, decimals allowed, lower first.
**Related:** [queues.md](../../meta/procedures/queues.md), [planning.md](../../meta/procedures/planning.md) ([ready to implement](../../meta/procedures/planning.md#ready-to-implement), the **Depends on:** header line), [ideas.md](../../meta/procedures/ideas.md), `scripts/run-queue.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-prompts.ts`, `docs/plans/queues/grammar-tables.json`, [optimization-ledger.md](../../meta/optimization-ledger.md).

## Problem

A queue file (`docs/plans/queues/<queue>.json`) does three jobs at once: it is the backlog (each ticket's proposal and part), the priority (array order is the only signal), and the execution state (phases, costs, `spent`, sessions, stops, trial results). So:

- **No grooming while a queue runs.** The script rewrites the whole file, so the user may edit it only while the queue is stopped.
- **No dependencies.** Order stands in for "lands after". Seven proposals carry a `**Depends on:**` line, but it is prose, and nothing reads it; a ticket whose dependency has not landed is caught only when its planner trips on it.
- **No priority across queues.** Each queue is run by name, on its own. Nothing says which queue matters most, so the user picks by hand each time one ends.
- **No grooming aid.** Stale tickets (the proposal changed since the ticket was written), tickets stuck behind a proposal moved to `draft/`, and ideas that have sat for weeks are found only by reading folders.

## Sketch

**Queues hold tickets; tickets are files.** A queue keeps its settings file, `docs/plans/queues/<queue>.json`, which gains a `priority` and loses `tickets`. Its tickets are files in `docs/tickets/<queue>/<id>.md`, so the folder is membership and moving a ticket between queues is a `git mv`. A ticket is a JSON frontmatter block, then the `part` as prose and any grooming notes.

```
---
{ "status": "todo", "proposal": "grammar-tables-later-batches.md", "priority": 2,
  "after": ["grammar-tables-pronouns"], "related": [], "size": 4, "defer_until": null }
---
The spans and causation families, per the batch template in grammar-tables.md.
```

- **Typed links.** `after` blocks, and may name a ticket in any queue; `related` and `supersedes` do not block. A ticket also stays blocked until each proposal on its proposal's **Depends on:** line has landed (been deleted). A carryover ticket is a new file in the same queue with `after: [<its ticket>]` and `from: <its ticket>` (Beads' `discovered-from`).
- **Standing request.** It stays in the queue's settings and lists the ticket ids it covers. A ticket it does not list is never ready, so a ticket added later needs the user's word before it runs unattended. The exception is a carryover ticket: the script adds its id to the standing request when it writes the ticket, since the user's word on its parent covers the rest of that part.
- **Execution state moves out.** Phases, costs, `spent`, sessions, stops and trial results go to `docs/plans/run-state/<id>/ticket-state.json`, kept in git after the merge for `size` calibration and `groom`. The script writes back to a ticket only its `status`, one file per commit, so the user can groom every other ticket meanwhile.

**Next.** The runner takes no queue name: `npm run run-queue` asks `npm run tickets -- next` before each ticket, and runs it under its queue's settings (standing request, models, trial, `phasePrice`). `next`:

1. Takes the highest-priority queue that is non-empty: it holds a ticket not `done`.
2. Returns that queue's highest-priority ready ticket; ties go to the ticket that unblocks most, then the oldest.
3. When that queue has open tickets but none ready (each waits on another queue's ticket, a proposal in `draft/`, or `defer_until`), passes it over for the next queue by priority, and logs each passed-over queue with its blocks, so a block that waits on the user shows in the log and in `--status`. With no ready ticket in any queue, the runner exits and says why.

`priority`, on queues and tickets alike, is a number, lower first, with decimals allowed so a queue or ticket slots between two others without renumbering (`1.5` between `1` and `2`).

A ticket is *ready* when it is `todo`, every `after` ticket is `done`, every inherited proposal dependency has landed, its proposal is in `accepted/`, `defer_until` has passed, and its queue's standing request lists it. A window stop still stops the runner; it does not reach for a smaller ticket.

```
$ npm run tickets -- next --explain
queue grammar-tables (p1): 3 open
  grammar-tables-spans-causation   ready   p2  unblocks 2   <- next
  grammar-tables-numbers           blocked after grammar-tables-spans-causation (todo)
  grammar-tables-feelings          blocked proposal grammar-tables-feelings.md in draft/
```

**Commands** (`scripts/tickets.ts`): `next [--explain]`, `ready [--queue]`, `show <id>`, `graph [--queue]` (a tree, or a Mermaid block), `new`, `groom`. `npm test` checks every ticket and queue: frontmatter parses, ids are unique and match file names, every link names a ticket, no cycles, every `proposal` exists in some proposals folder, every queue folder has a settings file.

**Grooming.** `tickets -- groom` prints one report:

- tickets whose proposal changed after the ticket's last edit (git dates), or whose proposal is in `draft/` or `rejected/`;
- accepted proposals with no ticket, and ideas older than a set age with no proposal;
- tickets blocked on something that will never land (a rejected proposal, a cycle), and queues whose open tickets are all blocked;
- `size` against what past tickets in the same queue spent (from their state files);
- the ledger's open opportunities, as `--status` prints them now.

A grooming sitting with the user walks the report and records each decision in a ticket, a queue's settings or a proposal; it replaces *writing the queue file is one sitting with the user* in [queues.md](../../meta/procedures/queues.md#the-queue-file). An optional read-only `groomer` agent could draft the report's suggested edits beforehand, settling nothing.

**Migration.** A one-off script splits `grammar-tables.json`: each ticket becomes a file under `docs/tickets/grammar-tables/` (done ones included, for history and `size` calibration), its state goes to its `ticket-state.json`, and the settings file keeps `settings` plus a `priority`.

## Open questions

None. The idea is ready to become a proposal ([planning.md](../../meta/procedures/planning.md)).

## Research
<a id="research"></a>

Surveyed 2026-12-05, before the user's decision.

- **Beads (`bd`, v1.0, April 2026).** `bd ready` lists open issues with no open blocking dependency (`--explain`, `--label`, `--parent`); typed links (`blocks`, `parent-child`, `waits-for` block; `related`, `discovered-from`, `supersedes` do not); epics with dotted child ids; `--json` and `bd batch`. Against it: storage is Dolt, synced to `refs/dolt/data`, not text in git, so ticket changes are not reviewable commits; its docs say issue state is decoupled from code state; worktree behavior is undocumented and embedded mode has one writer; frequent schema migrations; little grooming beyond `bd compact` and `bd doctor`. This idea borrows its link types, its ready rule, `--explain`, `defer_until`, and priorities.
- **Linear.** The best grooming UI (triage inbox, cycles, projects, estimates); official MCP server at `mcp.linear.app/mcp`; GraphQL API and `@linear/sdk` on the free plan. Against it: the free plan caps at 250 issues; no documented API filter for unblocked issues, so the client computes readiness anyway; no confirmed custom fields; ticket state outside git, so an unattended queue depends on the network and a reverted merge does not revert a ticket. Worth revisiting only as a read-only board synced from the ticket files, if grooming in Markdown proves the real pain.
