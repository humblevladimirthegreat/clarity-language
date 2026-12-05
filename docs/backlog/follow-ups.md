# Follow-ups

Small fixes someone noticed and left alone: a dead link, a stale name, a page that disagrees with the code, a file past its size limit, a tooling bug with an obvious fix. The `follow-ups.md` standing epic reads this file: when it has a priority and nothing ready, its refill groups similar items into stories and removes the items it wrote ([standing epics](../meta/procedures/backlog.md#follow-ups)).

An item belongs here when it needs no design decision and about one phase of work at most. A design question goes to an epic's **Open decisions** or an idea ([ideas.md](../meta/procedures/ideas.md)); a waste of tokens or time goes to a phase report's *Inefficient* line, or to the retro.

Add an item as one bullet at the end of `## Items`: the date, where it was found in parentheses (a plan and phase, a retro, or *user*), then what is wrong and where, with file and line when known. Git merges this file by keeping both sides' lines (`.gitattributes`).

## Items

- 2026-12-05 (`backlog-tracker.md` P2): the epics `ageben-spec.md` and `mind-map-view.md` link to `meta/procedures/proposals.md`, which no longer exists; no lint flags the dead link.
- 2026-12-05 (`backlog-tracker.md` P3): `optimization-ledger.test.ts` asserts that the live ledger `docs/meta/optimization-ledger.md` is empty, so it fails whenever the ledger holds an entry (2 baseline failures on `main`).
- 2026-12-05 (`standing-epics.md` P2): `scripts/run-queue.ts` is 1384 lines, past the 800-line soft limit of `docs/meta/code-layout.md`.
