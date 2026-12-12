---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
Narrow a story's `areas` to the areas it changes in substance. Today the rule asks a story to name every area it expects to touch, so an engine story that adds a few grammar examples also names `language`. The slot preference then treats that small touch like a rewrite and keeps other `language` work waiting for nothing. After this story, a story names an area only when its changes there are **major**. **Minor** changes (local additions and fixes) name no area: footprints and the run merger already handle the rare clash they cause. A measure computed from the story's own commits checks the tags after the merge, and a second phase retags every open story under the new rule.

**Design authority:** none. This is tooling only. [backlog.md](../../meta/procedures/backlog.md) and [queues.md](../../meta/procedures/queues.md) change in the same commit as the code (see **Docs**).

## Why

- **Areas are over-tagged.** `npm run backlog -- areas --done` measured 140 merged stories: 26% touched one area, 34% two, and 38% three or more.
- **Small changes rarely collide with large ones.** A probe paired merged stories whose run branches overlapped in time and, for each area both touched, asked whether they edited a common file there, calling a side small when it changed at most 40 lines and 3 files in that area. Two large sides shared a file in 41% of 131 pairs. A small side and a large side did so in 12% of 74 pairs, and the probe's result held between 12% and 21% for thresholds from 15 lines and 2 files to 200 lines and 8 files. The files those pairs shared were hubs (`.claude/agents/worker.md`, `docs/meta/grammar-docs.md`, `docs/meta/procedures/backlog.md`, `scripts/lib/backlog.ts`), and the run merger's conflicts on hubs like those were settled by keeping both sides.
- **So holding back on a minor touch costs more than it saves.** Treating a minor touch as sharing the area holds a start back in the 80% to 88% of cases with no shared file, to spare a hold or a kept-both rebase that [footprints](../../meta/procedures/queues.md#footprints) and the [run merger](../../meta/procedures/queues.md#the-run-merger) already absorb.

## The change

1. **The rule** ([areas](../../meta/procedures/backlog.md#areas)). A story names an area when it changes something other work in that area relies on, or when it cannot yet say which of the area's files it will touch. It leaves an area out when its changes there are local additions or fixes that a story built at the same time could rebase over without rereading them. When unsure, name it. The section lists:
   - **Major:** changes a rule, a reading, an API or exported type, a file or data format, a CLI flag, or a procedure step; moves, renames, splits or deletes files; reshapes headings, ids or tables that other pages link to or read; adds a module, page or section other work will build on; makes a mechanical rewrite across many files (a `retie-docs` respelling, a `--write` sweep); or has open-ended scope ("every page that…").
   - **Minor:** adds examples, test cases, fixtures or table and CSV rows inside an existing structure; fixes wording, a link or a typo; updates a cross-reference because of a change elsewhere; makes a one- or two-line call-site change that follows from the story's real work; adds a row to a hub list.
   - One example per area of each kind, replacing today's "an engine story that adds grammar examples names `engine` and `language`".
   - A story still names at least one area: a story whose changes are minor everywhere names the area it mostly works in. A global story still counts as every area.
2. **The measure** (`scripts/lib/backlog-areas.ts`, thresholds beside `AREA_PATTERNS` in `scripts/lib/story-areas.ts`). For each area a story's own commits touched (`ownPaths`: the same commits, upkeep left out), it is **measured major** when any of these holds, and **measured minor** otherwise. Generated files (`*.generated.*`, `src/generated/`) count toward no criterion.
   - **Size:** more than 40 changed lines, or more than 3 changed files, in the area.
   - **Structure:** a rename or delete of a path in the area (`--name-status` `R` or `D`; a rename counts for both paths' areas).
   - **Shape:** in Markdown, an added or removed heading line or a removed `<a id>` line; in `.ts` and `.mjs`, a removed or changed `export` line.
   Each result names the criteria that made it major (`major: 2 renames, 118 lines`), so a reader can check it.
3. **Calibration.** Before the thresholds are fixed, run the measure over every merged story and read the stories where size and the other two criteria disagree (major by structure or shape but under the size limit, or over the size limit with no structure or shape change), at least 10 of them. Adjust the thresholds or a criterion where the reading shows the measure is wrong, and record the cases read, what changed and why in the handoff, then in the final phase report.
4. **What reads it.**
   - `npm run backlog -- areas <id>` prints each touched area with its measured weight and reasons, then the undeclared measured-major areas, then the declared areas that measured minor.
   - `areas --done` prints each done story's areas with their weights, and in its summary counts the stories by number of measured-major areas as it counts touched areas today. A flag (owner's choice of name) lists the disagreement cases of change 3.
   - **The merge note** (`undeclaredAreaLines`, logged by `scripts/lib/run-queue-phases.ts`) names only an undeclared area that measured major, with its reasons. An undeclared minor touch logs nothing.
   - **The retro pack's `## Areas`** (`scripts/lib/retro-pack.ts`) lists the same undeclared measured-major areas, and each declared area that measured minor as a possible over-tag.
   - `npm run backlog -- areas <id> --set A,B` writes a story's own `areas` as the script writes the frontmatter (two-space JSON, the one key changed), refused for a done story and for an area that is not one of the five; `--set ''` removes the story's own `areas` so its epic's **Areas:** line applies, refused when the epic has none.
5. **What is unchanged.** The slot preference (`areaFirst`, `areaBlock`), footprints, `global`, the story checks of [what the tests check](../../meta/procedures/backlog.md#story-checks), and `prioritize: widest`, which counts declared areas and so now counts major ones.
6. **The retag** (its own phase, after changes 1 to 5 are committed). Apply the rule to every open story and epic:
   - **In scope:** every story in `docs/backlog/stories/` whose status is `todo` when the phase starts, the stories of standing epics and of epics with no priority included, and each epic's **Areas:** line. Stories past `todo` (under way, held, in the cloud, claimed by an interactive session) are left alone, since their own merges move their files, and are listed in the phase report.
   - **How:** read each story's body, and the epic section it cites where the body alone does not say what it changes. Name the areas the rule makes major. Where an epic's stories differ, give a story its own `areas` (`--set`) rather than widening the epic's line. Edit an epic's **Areas:** line by hand.
   - **Subagents:** the owner should probably give the reading to subagents, since some 45 story bodies and the epic sections they cite would fill its own context, and only the verdicts are needed back. Split the in-scope stories into batches by epic (lone stories in a batch of their own), one read-only `researcher` per batch. Each one gets the rule as committed in phase 1 (cite `backlog.md#areas`), the area of each path from `scripts/lib/story-areas.ts`, and its batch's ids. Each writes a report file with one row per story or epic line, `<id>: <old> → <new>: <one-line reason>`, and edits nothing. The owner reads the reports, checks a few rows from each batch against their stories, and makes every change itself (`--set` and the epic lines), so all retags land in the one commit below.
   - **Record:** one commit holds all the retags, made after a rebase onto `main`. Its message lists each changed story and epic as `<id>: <old> → <new>: <one-line reason>`. A story whose areas stay the same is not listed.
   - **Before and after:** the phase report gives the number of in-scope stories with one, two, and three or more areas, before and after.

**Out of scope.** Changing the five areas or the paths each owns; making the slot preference anything but a preference; a minor or major weight in the frontmatter (the rule leaves minor touches out instead).

## Docs

- `backlog.md`: [areas](../../meta/procedures/backlog.md#areas) (the rule, its examples, the measure), the `new --areas` and `areas` rows of [commands and checks](../../meta/procedures/backlog.md#commands-and-checks) (`--set`, the weights, the disagreement flag).
- `queues.md`: [the merge](../../meta/procedures/queues.md#the-merge)'s note sentence, the retro pack's `## Areas` sentence in the retro step, and [slots](../../meta/procedures/queues.md#slots) where it says what a story's areas are.
- `standing-epics.md`: the [refill](../../meta/procedures/standing-epics.md#refill) sentence on the areas a refill story names.
- `.claude/agents/auditor.md`: item 4, which checks that a story's `areas` cover each area its spec says it changes, checks the areas it changes in substance.
- The standing epics `follow-ups.md` and `optimization.md`: the `--areas A,B` gloss in each synthesizer step.
- The header comments of `scripts/lib/story-areas.ts` and `scripts/lib/backlog-areas.ts`.

## Definition of Done

- [backlog.md#areas](../../meta/procedures/backlog.md#areas) states the rule of change 1, with its major and minor lists, one example per area of each kind, and the at-least-one-area rule; it no longer tells a story to name every area it touches.
- The measure of change 2 is implemented and tested: one test per criterion (size over the limit, a rename, a delete, a heading change, a removed `export` line), one for a generated file counting toward none, and one for a change under every limit measuring minor.
- The calibration of change 3 has been run on every merged story; the final phase report gives the cases read, the thresholds and criteria that stand, and any change from the starting values with its reason.
- `areas <id>` and `areas --done` print the weights, reasons and counts of change 4, and the disagreement flag lists the cases of change 3; tested.
- The merge note names only an undeclared measured-major area, with its reasons, and logs nothing for an undeclared minor touch; tested.
- The retro pack's `## Areas` lists undeclared measured-major areas and declared areas that measured minor; tested.
- `areas <id> --set` writes and removes a story's own `areas` as change 4 says, with each refusal tested.
- The docs listed under **Docs** describe the new rule and measure, and `npm run verify -- --changed` passes.
- Every in-scope story and epic of change 6 has been read and retagged under the rule; the retags are one commit whose message lists each change with its reason, and the phase report lists the stories left alone because they were past `todo`.
- The phase report gives the before-and-after counts of change 6, and `npm test`'s story checks pass after the retag.
