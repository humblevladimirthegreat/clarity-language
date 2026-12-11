---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make `npm run -s procedure` print a heading's pinned `{#id}` in its left-out list, and let a later task call of the same page leave out the core, so the phase owner's staged calls stop printing `conducting.md`'s core five times.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): the left-out list of `npm run -s procedure` prints a slug of the heading where the page pins another id (`#translating-to-english` for `{#translating}` in `read-ageben.md`, `#unique-ids-on-a-page` for `{#unique-ids}` in `grammar-docs.md`, `#running-the-helper` for `{#running}` in `english-helper.md`); print the pinned id, the one other pages link, and check that `NAME#ID` resolves with it.
- 2026-12-09 (`meta-docs-briefs-by-task.md` P2): each task call of `npm run -s procedure` prints its page's core again (about 600 tokens on `docs/meta/procedures/conducting.md`), and `run-wave` brings *Folders and links*, so the conductor's five staged calls print about 15.9k tokens where its old list named about 12.5k. Give the resolver a way to leave out the core on a later call of the same page (`scripts/procedure.ts`, `scripts/lib/procedure-sections.ts`), and use it in `.claude/agents/conductor.md`.

**State at the refill (2026-12-10):** the first item holds: `npm run -s procedure -- docs/meta/grammar-docs.md#nope` lists `#unique-ids-on-a-page`, though `docs/meta/grammar-docs.md` line 40 pins `{#unique-ids}`; `NAME#ID` already resolves the pinned id (`read-ageben#translating` prints its section). The second holds with new names: the conductor is now the phase owner, `.claude/agents/phase-owner.md` lines 19 to 23 run `conducting own-phase`, then `run-leaf`, `commit`, `settle-decision` and `hand-off` or `land-story`, and `conducting.md`'s core is about 650 tokens (`npm run -s procedure -- conducting`).

**The change.**

1. `scripts/lib/procedure-sections.ts` `parsePage` (line 147; the `id` at line 165): when the heading's title ends in `{#id}`, take that id, before the `<a id>` line and the slug. Check `headingText` already strips the suffix from `heading`. Add a case to `scripts/lib/procedure-sections.test.ts`: a page with `## Translating to English {#translating}` gives the section id `translating`, and `leftOut` lists `#translating`.
2. `scripts/procedure.ts` `readArgs` (line 105) and `USAGE` (line 27): add `--no-core`, valid only with `PAGE TASK…`, which prints the sections tagged for the tasks without the core; refuse it (exit 1, with the usage) with `PAGE`, `PAGE#ID` or `--edits`/`--runs`. A flag on the call, not state kept between calls, because the resolver keeps none and each call is its own process.
3. `scripts/lib/procedure-sections.ts` `selectTasks` (line 245): take an option `{ core: false }` that skips the lead and the untagged sections (lines 252 to 256), and pass it from `runProcedure` (line 123). The left-out list then names the core's sections, so a reader who needs one can still pull it by id. Add cases to `scripts/procedure.test.ts`: `PAGE TASK --no-core` prints no core line and lists the core sections as left out; `PAGE#ID --no-core` exits 1.
4. `.claude/agents/phase-owner.md` lines 20 to 23: add `--no-core` to every call after the first (`run-leaf`, `commit`, `settle-decision`, `hand-off`, `land-story`); keep `own-phase` and `own-phase resume` as they are, since they bring the core. Check `npm run -s lint:meta-docs -- .claude/agents/phase-owner.md` still passes (its `procedure-calls` rule skips a call with a flag).

**Files:** `scripts/lib/procedure-sections.ts`, `scripts/lib/procedure-sections.test.ts`, `scripts/procedure.ts`, `scripts/procedure.test.ts`, `.claude/agents/phase-owner.md`.

## Definition of Done

- `npm test -- scripts/lib/procedure-sections.test.ts scripts/procedure.test.ts` passes
- `npm run -s procedure -- docs/meta/grammar-docs.md#nope 2>&1 | grep -c "#unique-ids,"` prints 1
- `npm run -s procedure -- conducting commit --no-core` prints fewer tokens than `npm run -s procedure -- conducting commit` (compare `| wc -c`)
- `npm run -s lint:meta-docs -- .claude/agents/phase-owner.md` passes
- `npm run verify -- --changed` passes
