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
Make backlog files, procedure pages, one agent definition and one test comment agree with the code and the process as they now stand.

It runs in 2 parts, in this order (1. backlog-texts-agree; 2. procedure-cites-agree). Each part keeps its items, its state at the refill and its change; the story is done when every bullet of its Definition of Done is met.

## Part 1: backlog-texts-agree

Make five backlog files agree with the pages and the process as they now stand: two epics' sentence on a planner that no longer exists, a third epic's description of tables the interpreter page dropped, an old-style page cite, and two ideas' wording of rows and examples that changed.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`done-sections.md` P1): the epic-wide text of `follow-ups.md` and `optimization.md` (epics) still says "A story's proof commands are its Definition of Done: the planner copies them into its plan's checks"; there is no planner, and a phase owner reads the story's `## Definition of Done` list itself. Reword both.
- 2026-12-09 (`meta-docs-briefs-by-task.md` P1): `docs/backlog/epics/ready/optimization.md`, unit Y item (3) of the Refill section, still names `docs/meta/procedures/backlog.md` (*Stories*) in the old way beside an agent line that now cites `backlog#stories`.
- 2026-12-09 (`meta-docs-engine-interpreter.md` P1): `docs/backlog/epics/ready/trait-tables.md` lines 7 and 61 describe tables of `docs/meta/interpreter.md` that the trim deleted (the family profiles, and the boundary overrides *as tables*); the two `#family-profiles` links now point at `#pair-table` so the build passes, but the sentences should name `src/parse/scope-profiles.ts` and `src/parse/boundaries.ts` as where the tables are.
- 2026-12-08 (`simplify-numbers-prefix-rule.md` P3): `docs/backlog/ideas/grammar-tables-numbers-rulings.md` lines 37–38 still call `numeric.reserved.zeroAtMagnitude` and `numeric.reserved.wipeAtScale` *the kind twin*; the row notes now word them as gaps the one prefix rule names (`src/grammar/numeric-prefixes.ts`). Reword the idea's two lines to match.
- 2026-12-09 (`meta-docs-engine-solver-realizer.md` P1): `docs/backlog/ideas/realizer-reads-rows-rulings.md` line 26, option (b), speaks of dropping *the choice's example from `realizer.md`*; the canonical choices index and its examples are gone from `docs/meta/realizer.md`, so the option should drop those words.

**State at the refill (2026-12-10):** every item holds. The trait-tables sentences are now at lines 6 and 60.

**The change.**

1. `docs/backlog/epics/ready/optimization.md` line 39 (under *Kinds*): the sentence becomes *A story's proof commands are its Definition of Done: its phase owner runs each before it reports `DONE`.*, the wording `follow-ups.md`'s *Kinds* already has (its half of this item was fixed when its refill was rewritten, 2026-12-10).
2. `docs/backlog/epics/ready/optimization.md` line 90 (*Refill*, step 3): *the `cloud` field's rule in `docs/meta/procedures/backlog.md` (*Stories*)* becomes *the `cloud` field's rule (`backlog#stories`)*, the form line 86 uses.
3. `docs/backlog/epics/ready/trait-tables.md` line 6 (**Related:**): the *family profiles* link names `src/parse/scope-profiles.ts` as where the family profiles are, in place of the `interpreter.md#pair-table` link. Line 60 (*Test*): *lists only the overrides as tables* becomes *the overrides are in `src/parse/boundaries.ts`*, and *[family profiles](…#pair-table) says which properties are derived* names `src/parse/scope-profiles.ts` instead. Read both source files' header comments first, so each sentence says only what the file holds.
4. `docs/backlog/ideas/grammar-tables-numbers-rulings.md` lines 37 and 38: replace *The kind twin `numeric.reserved.…`* with the wording of each row's note in `src/grammar/numeric-prefixes.ts` (grep the two ids), a gap the one prefix rule names.
5. `docs/backlog/ideas/realizer-reads-rows-rulings.md` line 26, option (b): drop *and the choice's example from `realizer.md`*. Lines 3 and 4 link `realizer.md#canonical-choices`; if that anchor is gone, retarget the two links to the closest section that remains (`grep -n "^#" docs/meta/realizer.md`), since the build's link check would otherwise fail.

**Files:** `docs/backlog/epics/ready/follow-ups.md`, `docs/backlog/epics/ready/optimization.md`, `docs/backlog/epics/ready/trait-tables.md`, `docs/backlog/ideas/grammar-tables-numbers-rulings.md`, `docs/backlog/ideas/realizer-reads-rows-rulings.md`.


## Part 2: procedure-cites-agree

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

- Part 1: `grep -n "planner copies\|kind twin\|choice's example\|lists only the overrides as tables" docs/backlog/epics/ready/follow-ups.md docs/backlog/epics/ready/optimization.md docs/backlog/epics/ready/trait-tables.md docs/backlog/ideas/grammar-tables-numbers-rulings.md docs/backlog/ideas/realizer-reads-rows-rulings.md` prints nothing
- Part 1: `npm run verify -- --changed` passes
  **Audit:** moved to review: step 4 does not reproduce: row `numeric.reserved.wipeAtScale` is gone from `src/grammar/` (it became a reading in `simplify-numbers-magnitude-and-spelling`, commit `70fec39b8`), so there is no row note to copy, and item 12 of `grammar-tables-numbers-rulings.md` may now be settled rather than reworded, which is a judgment for the user.
  **User decision (2026-12-10):** mark item 12 settled in place, its number kept and its body one line naming `simplify-numbers-magnitude-and-spelling`; item 11 says its free `+0e0` now reads as zero to the ones place and words `zeroAtMagnitude` from its row note.
- Part 2: `grep -n "page in full\|ideas.md#rules\|after-each-phase\|backlog.md#commands-and-checks\|docs/grammar/<file>.md" docs/meta/procedures/optimizations.md docs/meta/procedures/planning.md .claude/agents/retro.md docs/meta/procedures/standing-epics.md scripts/backlog-data.test.ts docs/meta/procedures/drill-generation.md` prints nothing
- Part 2: `grep -c "^#.* Opportunities$" docs/meta/procedures/optimizations.md` prints 1
- Part 2: `npm run -s procedure -- optimizations apply-fixes` and `npm run -s procedure -- drill-generation#execute` run without error
- Part 2: `npm run -s lint:meta-docs` passes
- Part 2: `npm test -- scripts/backlog-data.test.ts` passes
- `npm test -- scripts/backlog.test.ts` passes.
- `npm run verify -- --changed` passes.
