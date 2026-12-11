---
{
  "epic": null,
  "after": [],
  "related": [
    "runner-and-cloud-fixes"
  ],
  "size": 2,
  "defer_until": null,
  "reload": true,
  "cloud": true,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Tag each story with the **areas** of the repo it changes, and have the runner fill a free slot with the highest-priority ready story whose areas are free, before it falls back to any ready story.

**Design authority:** this story's body (asked for by the user, 2026-12-11: the soft preference, not a hard check). The pages it changes, `docs/meta/procedures/backlog.md` and `docs/meta/procedures/queues.md`, teach the result.

## Problem

With `parallel` above `1`, the runner fills a free slot with `next`'s pick, under three checks against the stories under way: not the same epic, no `after` path either way, and not a refill (`queues.md#slots`). A story's **footprint** exists only once phase 1's preflight has written its work map (`queues.md#footprints`). So two stories that will clash can both be taken up, and the later one finds out only after a phase, when it is held and gives its slot up.

The repo has sides that rarely meet. A rough count of the files changed by the last ~60 merged runs (`git log --merges`, files bucketed by path) shows the runner and backlog stories (`runner-*`, `backlog-store-*`, `retro-*`) almost never touched `docs/grammar/` or the engine, and the grammar, realizer and `simplify-*` stories almost never touched the runner. Within a side, overlap is common: engine stories edit grammar pages for their examples, and runner stories edit procedures and `.claude/`.

## Goals

1. Each open story names its areas, from a closed list, before it is taken up.
2. When a slot frees, the runner and `next --slots` prefer the highest-priority ready story whose areas share none with the stories under way, and fall back to the plain pick when no such story is ready. Priority order still wins within each of the two passes. A slot is never left empty because of areas.
3. The list of areas and the paths each owns live in one table in code, so a run's merged diff can be checked against the areas it declared, and the list can be measured against the done stories.
4. Footprints keep the last word: areas only steer which story starts, and holds still come from footprints.

## The areas

| Area | Owns (paths) |
|------|--------------|
| `language` | `docs/grammar/` but `claritish/`; `data/lexicon-*.csv`, `data/closed-words.csv`, `data/sound-names.csv`; `src/grammar/`, `src/parser/`; the grammar's editor notes (`docs/meta/grammar-docs.md`, `doc-style.md`, `design-decisions.md`, `unassigned-reserved.md`, `glosses.md`, `learning-levels.md`, `translation-exercises.md`, `feature-criteria.md`) |
| `engine` | `src/interpret/`, `src/realize/`, `src/round-trip/`, `src/spec/`, `src/mind-map/`, `src/game/`; `docs/meta/interpreter.md`, `solver.md`, `realizer.md`, `ageben-spec.md`, `mind-map.md`, `grammar-tables.md`, `wizard-game.md` |
| `learner` | `docs/grammar/claritish/`, `data/claritish-*`; flashcards, the English helper, TTS, the site build (`docs/grammar/.vitepress/` but its `reading-order.ts`, which is `language`'s); `docs/meta/claritish-*.md`, `flashcards.md` |
| `workflow` | the runner, the backlog store and CLI, conduct (`scripts/run-queue*`, `scripts/backlog*`, `scripts/conduct*`, `scripts/lib/run-queue*`, `scripts/lib/backlog*`, …); `docs/meta/procedures/`; `.claude/`; retro and optimize; `docs/meta/optimization-ledger.md`, `releases.md` |
| `tooling` | every other script and lint, verify, the test harness, `define-cli` and the CLI specs, `find`, `parse`, `deps`, `move-decl`; `docs/meta/code-layout.md`, `meta-docs.md` |

The exact path patterns are the owner's to write; the table above is the intent. A path in two areas' patterns belongs to the more specific one. Paths every run may add to without clashing (`docs/backlog/`, `docs/plans/`, `MERGE_SAFE_PATHS`, the `merge=union` files of `.gitattributes`) belong to no area. Hub paths that are not grammar (`HUB_PATHS` in `scripts/lib/run-queue-slots.ts`, such as `package.json`) belong to no area either; footprints keep handling them.

A story names every area it expects to change: an engine story that adds grammar examples names `engine` and `language`. A [global](../../meta/procedures/backlog.md#stories) story counts as every area.

## The change

1. **The table.** A new module (such as `scripts/lib/story-areas.ts`, the owner's choice) exports the area names, each area's path patterns, and `areaOf(path): Area | null`, with tests for a path of each area, a path in two patterns, and a path in none.
2. **Measure before wiring.** A command (a flag of an existing script such as `npm run backlog -- areas`, not a new script, per AGENTS.md's tooling rule) buckets one merged story's diff by area (`git diff <merge>^1 <merge>` of its `merge run/<id>` commit), and with `--done` lists every done story's areas, the paths no area owns, and how many stories touched one area, two, or more. Run it over the done stories and adjust the patterns until no changed path in a done story's diff, outside the no-area paths, is unowned. Record the counts in the handoff. If more than about a third of done stories touch three or more areas, stop and park with the counts: the list is too fine or too coarse, and the user decides.
3. **The field.** Stories get an `areas` frontmatter key, a list of area names (`scripts/lib/backlog.ts`'s `FRONT_KEYS`, as an optional key). An epic may set a default with a header line, `**Areas:** `language`, `engine``, read as **Depends on:** is (`headerLine`); a story's own `areas` replaces its epic's. `npm run backlog -- new` takes `--areas A,B`. `npm test` (the story checks, `backlog.md#story-checks`) refuses an unknown area name, and refuses an open story that has no areas of its own and no epic default; a done story needs none.
4. **Tag the open work.** Give each open epic an **Areas:** line and each open lone story an `areas` key, from what each body names, checked with the command of step 2 against its files where its work map exists. Commit that alone.
5. **The preference.** One helper, used both by the runner's `pickNext` (`scripts/run-queue.ts`) and by `fillSlots` (`scripts/lib/backlog-queue.ts`, which `next --slots` prints), so the two never differ: call `next` once with the slot's usual `exclude` plus "shares area X with Y under way", and when that pick is empty call it again with the usual `exclude` alone. A story under way with no areas (one taken up before this change) counts as sharing no area. A refill story, held as today, is unchanged. With `--explain`, and in the runner's log, a story passed over in the first pass is logged as `area <name>: <id> under way`, and a fallback pick is logged once, naming the area it shares and with which story.
6. **Shown where slots are shown.** `next --slots`, `backlog show`, `--status` and the runner UI list a story's areas.
7. **The check after a merge.** After a story merges, the runner logs each area its merged diff touched that it did not declare (the helper of step 2), as a `note`, never a stop. The retro pack names those lines, so refinement can correct the tags.
8. **Refills and the auditor.** A refill writes `areas` on each story it makes (`docs/meta/procedures/standing-epics.md#refill-work`), and the auditor refuses `auto` for a story with none.
9. **Docs.** `backlog.md#stories` gains an `areas` bullet, and `planning.md`'s epic header table (beside **Depends on:**) gains the **Areas:** line. `queues.md#slots` gains the preference and its fallback; `queues.md#footprints` says that areas only steer the pick and that footprints still hold. `standing-epics.md` gains the refill and auditor lines.

**Files:** the new area module and its test; `scripts/lib/backlog.ts` (front keys, epic header), `scripts/backlog.ts` (`new --areas`, the measuring command, `show`, `--slots`), `scripts/lib/backlog-queue.ts` (`fillSlots`), `scripts/run-queue.ts` (`pickNext`, the merge note), the retro pack, the runner UI, the story checks' tests; open epic and story files; `docs/meta/procedures/backlog.md`, `queues.md`, `planning.md`, `standing-epics.md`.

**Overlap:** `runner-and-cloud-fixes` changes `scripts/run-queue.ts` too; find `pickNext` and `fillSlots` by name.

## Definition of Done

- The area module exports the five areas and their path patterns, with `areaOf` tested for a path of each area, a path in two patterns, and a path in none.
- The measuring command prints a merged story's areas, and with `--done` every done story's areas and the unowned paths; the handoff records the counts of done stories that touched one, two, and three or more areas, and no path outside the no-area paths is unowned.
- `areas` is a story frontmatter key and **Areas:** an epic header line; a story's own list replaces its epic's, and `backlog new --areas` writes it.
- `npm test` refuses an unknown area name and an open story with no areas, its own or its epic's, and passes on the repo.
- Every open epic has an **Areas:** line, or each of its open stories has `areas`, and every open lone story has `areas`.
- One helper chooses a slot's story for both `pickNext` and `fillSlots`: a ready story whose areas share none with the stories under way first, by priority, then the plain pick. A test with two ready stories, the higher-priority one sharing an area with a story under way, picks the other. A second test, where every ready story shares an area, picks the higher-priority one.
- `npm run backlog -- next --slots --parallel 3 --explain` logs each story the first pass passed over with its shared area, and names a fallback pick's shared area.
- `next --slots`, `backlog show`, the runner's `--status` and the runner UI show a story's areas.
- After a merge the runner logs each area the merged diff touched that the story did not declare, as a note that stops nothing, and the retro pack includes those lines.
- `standing-epics.md` has a refill write `areas` on each story, and the auditor gives no `auto` to a story without them.
- `backlog.md`, `queues.md` (`#slots`, `#footprints`) and `planning.md` teach the field, the epic line, the preference and its fallback, and that footprints still decide holds.
- `npm test` and `npm run verify -- --changed` pass.

**User decision (2026-12-11):** keep the five areas. Measured with `npm run backlog -- areas --done` over the 102 done stories that have a merge commit (23 without one left out), from each story's own commits (the retro's and the optimize's left out): no area 3, one area 26 (25%), two 38 (37%), three or more 35 (34%), right at the park line of about a third; no changed path is unowned. Merging `workflow` and `tooling` would have given 26% three or more, merging `language` and `engine` 26%.
