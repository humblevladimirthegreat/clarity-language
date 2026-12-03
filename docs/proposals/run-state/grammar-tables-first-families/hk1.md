# HK1: discourse hook rows (discourse-hooks.md, here-there.md)

Rows in `src/grammar/hooks/discourse.ts`. Checked 2026-12-03 with `node scripts/parse.mjs --check-lexicon`.

## Differences

### Opening a sentence with stacked hooks (discourse-hooks.md#stacked-discourse)

1. Page: *No other two-vowel hook opens a sentence*, whose rule is `hookDiscourseStack`. `oer`, `uar` and `uor` at the front are caught earlier by the range-hook check, under another page's id (decision 5: they keep the engine's id; `hookDiscourseStack` and `reserved.discourseStackedR` name `stackedHookResume` for them).
   Repro: `node scripts/parse.mjs --check-lexicon 'uor zalazun vezuvel.' 'oer zazozon vowurol.' 'uar zazozon vowurol.'` → each `ERROR …: stacked range hook -r (oer / uar / uor) needs same-role words on both sides — ranges.md#ranges`.
2. The message of `hookDiscourseStack` links `hooks.md#discourse-hooks` (its anchor in `constructions.ts`), while the page that teaches the rule is `discourse-hooks.md#stacked-discourse`. The id is anchored on HK2's page, though its row is in this file.
   Repro: `node scripts/parse.mjs --check-lexicon 'uer zazozon vowurol.'` → `ERROR uer: at the front of a sentence only the one-vowel hooks … — hooks.md#discourse-hooks`.

### Other places these hooks can sit (discourse-hooks.md#discourse-placements)

3. The hook-job decision says a run of at most one after a join (`atOnly.afterJoin.run`). The engine opens every hook that follows a discourse hook, after a join and after a linker (`hook-jobs.ts:177`, `prev.job === "discourse"`), so the run has no bound. The row states the engine: `run: {}` at both.
   Repro: `node scripts/parse.mjs --check-lexicon 'zazozon vowurol xam al el ol zalazun vezuvel.' 'xahom al el ol zalazun vezuvel.'` → `… x-and.open | additionally | instead | in.other.words | …` and `x-therefore | additionally | instead | in.other.words | …`.

## Fields

- **`kind` on a live row.** `{ kind: "hook", endings: ["n"] }` cannot stand on the `-n` rows (`hook.an` … `hook.aen`): they are live (`at: leftEdge`, …) and `SLOT_FIELDS` in `src/parse/enforce-rows.ts` reads only `letters`, `endings`, `notEndings`, `root`, `seam`, `job`, so every parse would fail. The six rows keep `root`. To fold them: `slotMatches` reads `kind: "hook"` (`word.family.kind === "hook"`), then one row `{ kind: "hook", endings: ["n"], job: ["discourse"] }` after `hookDiscourseStack` (which takes `oen`, `uan`, `uen`, `uon` first), and `src/parse/enforce-rows.test.ts` names the new id. The two notes (`aon`, `aen` differ) would need one wording. `kind: "act"` is on the left-edge template only, which no engine runs.
- **`reach` by member.** A set row has one `reach`; `ar`, `or` and `er` now take the set row's `reach: "none"`, where their written rows had `priorSentence`. No engine reads a word row's `reach` (only `render.ts`). A `reach` from `to`, or `reachByMember`, would keep it.
- **The `afterLinker` condition** is written as `when: { side: "after", need: "forbidden", adjacent: true, slot: { letters: ["b"] } }`; `isBNoun` (`hook-jobs.ts`) tests the next unit, not the next word. Not live, so not checked by an engine.

## here-there.md

No id. The worklist's accept witnesses `zodozel vezuvel el bar.` and `zodozel em buwen vehohel.` belong on the extra-noun row (`hookJob:extraNoun`), HK2's file; not written here. All six absolutes are noise.
