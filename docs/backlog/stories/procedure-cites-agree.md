---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Bring procedure pages, one agent definition and one test comment in line with how the staged procedures now load: say what the optimization applier loads, rename a duplicate heading, point four cites at their closer sections, and make the drill procedure name the band folder and say how to get one allowlist row.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-procedures-by-task.md` P1): `docs/meta/procedures/optimizations.md` still says, in its lead and in *The applier*, that the applier reads the page in full, and `.claude/agents/optimization-applier.md` (line 14) says the same; the page now has the stage tasks `apply-fixes`, `apply-verdicts` and `record-opportunities`, so make the three sentences name them.
- 2026-12-09 (`meta-docs-briefs-by-task.md` P2): `docs/meta/procedures/optimizations.md` line 236 (*The applier*) still says the applier *reads this page in full*; `.claude/agents/optimization-applier.md` now runs `npm run -s procedure -- optimizations apply-fixes` and two id calls at its steps 4 and 5. Say what it loads, as `docs/meta/procedures/queues.md` does for the planner.
- 2026-12-09 (`meta-docs-briefs-by-task.md` P1): `docs/meta/procedures/optimizations.md` has two headings named *Opportunities* (lines 119 and 196); the second pins the id `opportunities`, which is also the first one's slug, so a link to that id on the rendered page can land on the ledger's field table. Rename the `###` heading (its id `ledger-opportunities` stays).
- 2026-12-09 (`meta-docs-procedures-by-task.md` P1): two cites now have a closer target than the section they name: `docs/meta/procedures/planning.md` (line 27) links `ideas.md#rules` for the cut-back, which is `ideas.md#dropping-and-cutting-back`, and `.claude/agents/retro.md` (line 10) cites `runs.md#after-each-phase`, whose retro step is `runs.md#ending-the-run`.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P1): small gaps in the tagged procedures: `planning.md` says *a phase's wave* in *The unit cap* and defines *wave* nowhere, and several of its link texts read *running with subagents* where the heading says *workers*; *A parked story* of `queues.md` names *the `left:` line* of the runner's log without saying what it is; *Audited epics* of `conducting.md` says *The two tie-break rules change:* with no link to *Decision classes* (the stretch is at the section cap); *The plan section* of `planning.md` could carry `edits=scripts/lib/brief-plan.ts`, the file that parses that shape.
- 2026-12-09 (`meta-docs-task-resolver.md` P2): `docs/meta/procedures/standing-epics.md` (line 37) and the header comment of `scripts/backlog-data.test.ts` cite `backlog.md#commands-and-checks` for what `npm test` checks about the stories; that text is now the subsection with the id `story-checks`, so `npm run -s procedure -- backlog#commands-and-checks` prints only the command table. Point both cites at `backlog.md#story-checks`.
- 2026-12-09 (`meta-docs-lint-references.md` P2): `docs/meta/procedures/drill-generation.md` line 32 names the target page as `docs/grammar/<file>.md`, though every grammar page now sits in a band folder (`docs/grammar/<band>/<file>.md`); the reference lint skips the placeholder.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P1): step 2 of *Execute* in `docs/meta/procedures/drill-generation.md` (and step 2 of *Level review*) says only to find the row in the allowlist, and `npm run -s procedure -- drill-generation#allowlist` prints about 11,000 tokens of tables; say how to get one row (a `grep` on the page's file name, or the pack of `scripts/checkpoint-pack.mjs`, which already carries it).

**State at the refill (2026-12-10):** `.claude/agents/optimization-applier.md` line 14 already names `apply-fixes` and its step 4 and 5 id calls, so of that file nothing is left to change. The gaps item holds only for `conducting.md`: `planning.md` no longer says *wave*, *running with subagents* or *The plan section*, and `queues.md` no longer names a `left:` line. The other items hold, at these lines: `optimizations.md` lead line 3, *The applier* line 240, the two headings at lines 121 and 200; `planning.md` line 34; `.claude/agents/retro.md` line 10; `standing-epics.md` line 54; `scripts/backlog-data.test.ts` line 2; `conducting.md` line 217 (*Decision classes* at line 124); `drill-generation.md` line 40 (*docs/grammar/<file>.md*), line 44 (*Execute* step 2) and line 131 (*Level review* step 2).

**The change.**

1. `docs/meta/procedures/optimizations.md` line 3: *The applier reads this page in full before it starts* becomes a sentence naming the stage tasks (`apply-fixes`, `apply-verdicts`, `record-opportunities`) and saying the applier loads `apply-fixes` and pulls the rest by id at the step that needs it.
2. `docs/meta/procedures/optimizations.md` line 240 (*The applier*): *It reads this page in full* becomes what it loads, as `.claude/agents/optimization-applier.md` lines 14 to 17 run it: `npm run -s procedure -- optimizations apply-fixes`, then the id calls at steps 4 and 5.
3. `docs/meta/procedures/optimizations.md` line 121: rename the `### Opportunities` heading to `### Ledger opportunities`; its pinned id `ledger-opportunities` stays. Run `grep -rn "optimizations.md#opportunities\|optimizations#opportunities" docs .claude scripts` and check each hit still means the `## Opportunities` section at line 200.
4. `docs/meta/procedures/planning.md` line 34: link `ideas.md#dropping-and-cutting-back` in place of `ideas.md#rules`.
5. `.claude/agents/retro.md` line 10: cite `runs#ending-the-run` in place of `runs#after-each-phase`, after checking with `npm run -s procedure -- runs#ending-the-run` that it prints the sessions-and-costs text the sentence wants; if it does not, leave the cite.
6. `docs/meta/procedures/conducting.md` line 217: link *The two tie-break rules* to `#decision-classes`. The stretch is at its section cap, so take the link's characters out of the same section's wording, or raise the cap in `scripts/lib/meta-docs-sizes.json` only as far as `lint:meta-docs` asks.
7. `docs/meta/procedures/standing-epics.md` line 54 and the header comment of `scripts/backlog-data.test.ts` (line 2): cite `backlog.md#story-checks` in place of `backlog.md#commands-and-checks`.
8. `docs/meta/procedures/drill-generation.md` line 40: `docs/grammar/<file>.md` becomes `docs/grammar/<band>/<file>.md`.
9. `docs/meta/procedures/drill-generation.md` line 44 (*Execute*, step 2) and line 131 (*Level review*, step 2): say how to get one row: `grep -n "<file>.md" docs/meta/procedures/drill-generation.md` prints the page's allowlist rows; a run that packs with `scripts/checkpoint-pack.mjs` already has them in its pack. Pick the `grep`, since it needs no pack; name the pack as the alternative.

**Files:** `docs/meta/procedures/optimizations.md`, `docs/meta/procedures/planning.md`, `.claude/agents/retro.md`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/standing-epics.md`, `scripts/backlog-data.test.ts`, `docs/meta/procedures/drill-generation.md`, and `scripts/lib/meta-docs-sizes.json` only if step 6 needs it.

## Definition of Done

- `grep -n "page in full\|ideas.md#rules\|after-each-phase\|backlog.md#commands-and-checks\|docs/grammar/<file>.md" docs/meta/procedures/optimizations.md docs/meta/procedures/planning.md .claude/agents/retro.md docs/meta/procedures/standing-epics.md scripts/backlog-data.test.ts docs/meta/procedures/drill-generation.md` prints nothing
- `grep -c "^#.* Opportunities$" docs/meta/procedures/optimizations.md` prints 1
- `npm run -s procedure -- optimizations apply-fixes` and `npm run -s procedure -- drill-generation#execute` run without error
- `npm run -s lint:meta-docs` passes
- `npm test -- scripts/backlog-data.test.ts` passes
- `npm run verify -- --changed` passes
