# Split the MiniSearch index out of lexicon-search.ts

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `optimization.md`, the story `lexicon-search-index-split.md` (all of it): move the MiniSearch index and its ranked search, 28 declarations, from `src/lexicon-search.ts` to a new `src/lexicon-index.ts` with `npm run move-decl`, after a new site alias `@lexicon-index` and a split import in `LexiconSearch.vue`. Kind `other`, output unchanged (`optimization.md#charter`); the user decided on 2026-12-07 that the smaller site bundles do not count as changed output. Nothing is handed back.
**Related:** `src/lexicon-search.ts`, `src/lexicon-index.ts` (new), `docs/meta/code-layout.md`.
**Depends on:** none.

## Implementation plan

One phase of one unit: the `.vue` import must point at the new file before `move-decl` runs, and one `move-decl` call writes every TypeScript importer, so the work is one cluster and cannot split. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main`, 2026-12-07:

- `src/lexicon-search.ts` has 1041 lines, and `npm run -s outline` agrees with the story's ranges. Moved (28 names): the types `LexiconSearchResult` 96-102 (exported), `IndexedDoc` 104-109, `CompoundIndexedDoc` 111-118, `OverlayIndexedDoc` 120-131; the consts `SEARCH_FIELDS` 165-173, `COMPOUND_SEARCH_FIELDS` 174, `OVERLAY_SEARCH_FIELDS` 175-183, `FIELD_BOOSTS` 185-193, `COMPOUND_FIELD_BOOSTS` 195-201, `OVERLAY_FIELD_BOOSTS` 203-211, `SEARCH_OPTIONS` 213-217, `COMPOUND_SEARCH_OPTIONS` 219-223, `OVERLAY_SEARCH_OPTIONS` 225-229, `EMOJI_QUERY_RE` 231, `MATCH_FIELD_LABELS` 233-251; the functions `createCompoundIndex` 632-650, `createLexiconIndex` 652-675, `createOverlayIndex` 677-698 (the three exported), `normalizeMatchFields` 700-708, `queryHasEmoji` 710-712, `findEmojiMatches` 714-726, `exactMatchBoost` 728-759, `exactOverlayBoost` 761-801, `overlayResultFromPublished` 803-815, `overlayOnlyResult` 817-832, `exactCompoundBoost` 834-857, `compoundResultFromRow` 859-878, and `searchLexicon` 880-1041 (exported), the end of the file. The `minisearch` import is line 1. Line 133, `export { parseCompoundCsv, type CompoundRow } from "./lexicon-compounds.js";`, stays (it is not a moved name).
- `npm run -s deps -- --split src/lexicon-search.ts "src/lexicon-index.ts:96-131,165-251,632-1041"`: no cycle, no load-time read. The new file imports from the old one `attachOverlays`, `emptyPosEnglish`, `posEnglishLemmaList`, `senseFormEnding`, `senseFormRoot`, `splitPosPrefixedQuery`, `tokenizeConcrete` and the types `OverlayRow`, `PublishedRow`, all already exported; the old file imports nothing back.
- Only four files name a moved name: `scripts/lexicon-search.ts` (import at lines 11-20: `createCompoundIndex`, `createLexiconIndex`, `createOverlayIndex`, `searchLexicon`, `type LexiconSearchResult`, beside `parseCompoundCsv`, `parseOverlayCsv`, `parsePublishedCsv`), `src/lexicon-search.test.ts` (import ending line 19: `createLexiconIndex`, `createOverlayIndex`, `searchLexicon` beside eight row-part names), and `docs/grammar/.vitepress/components/LexiconSearch.vue` (lines 7-16 import `createLexiconIndex`, `createOverlayIndex`, `searchLexicon`, `type LexiconSearchResult` beside `parseOverlayCsv`, `parsePublishedCsv`, `type OverlayRow`, `type PublishedRow` from `'@lexicon-search'`; line 2 imports `minisearch` itself and stays).
- `move-decl`'s check for unseen importers looks only at relative imports, so it does not see the `.vue` file's alias import at all: repointing it by hand first is what keeps the site working.
- The aliases: `docs/grammar/.vitepress/config.ts` line 63, `'@lexicon-search': `${srcDir}/lexicon-search.ts`,`; `docs/grammar/.vitepress/tsconfig.json` line 11, `"@lexicon-search": ["../../../src/lexicon-search.ts"],`. `src/browser-entries.test.ts` reads every `${srcDir}` alias from `config.ts` (line 19), so the new alias gets its browser-bundle test with no edit there.
- The moved code names no grammar path, so the new file needs no `scripts/page-readers.ts` entry. No doc under `docs/meta/` names a moved declaration's file (the mentions of `lexicon-search.ts` in `parser-pipeline.md` line 165 and `realizer.md` line 37 are about `OVERLAY_KINDS` and the row types, which stay), so no prose changes.
- `npm run -s lexicon-search -- --json --limit 10 <q>` returns results for `water` (10), `v eat` (10, POS-prefixed), `uze` (10) and `🔥` (3, the emoji path); `happy` and `uhunum`, the script's usage examples, return none today, so the checks use the four above.
- Playwright's Chromium does not start in the dev container (`libnspr4.so` missing, `follow-ups.md`, 2026-12-07), so the story's by-hand browser check goes to the user as a follow-up; the site build (`docs:publish`, part of `npm run build`) proves the `.vue` import resolves.

### Phases

- **P1 The split.** Units: L1. It is the only phase and the only unit, so no file is shared. Before launching L1, the conductor runs, in its own checkout (the pre-change tree), each in its own Bash call in the foreground: `npm run verify -- --baseline --reuse` (it falls back to a full baseline when it cannot reuse), then the "before" commands of [the checks](#checks), and notes `git rev-parse HEAD` as BASE. After the merge, the conductor runs the rest of [the checks](#checks) in order. This is the last phase. `npm run brief` may warn `split` on L1; it is expected: the `.vue` repoint must precede the one `move-decl` call that writes every other file, so the unit cannot split.

### Units

**L1 Move the MiniSearch index and search to `src/lexicon-index.ts`.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; [code layout](../../meta/code-layout.md) (*Splitting a file*, *Browser entries*). Design: `optimization.md#charter` (output never changes), `optimization.md#kinds`.
(1) Before any edit, in your unit worktree, each in its own Bash call: `npm run engine-diff -- --save --reuse`, then `for q in water "v eat" uze 🔥; do npm run -s lexicon-search -- --json --limit 10 "$q"; done > tmp/scratch/lexsearch-before.txt`. Check the ranges with `npm run -s outline -- src/lexicon-search.ts` against the plan's list (take the names from the outline if lines moved).
(2) Site wiring, by hand: in `docs/grammar/.vitepress/config.ts` add `'@lexicon-index': `${srcDir}/lexicon-index.ts`,` on the line after `'@lexicon-search'` (line 63), and in `docs/grammar/.vitepress/tsconfig.json` add `"@lexicon-index": ["../../../src/lexicon-index.ts"],` after line 11, each in the surrounding style. In `docs/grammar/.vitepress/components/LexiconSearch.vue`, split the import at lines 7-16: `createLexiconIndex`, `createOverlayIndex`, `searchLexicon` and `type LexiconSearchResult` from `'@lexicon-index'`; `parseOverlayCsv`, `parsePublishedCsv`, `type OverlayRow` and `type PublishedRow` stay on `'@lexicon-search'`. Change nothing else in the component.
(3) Run `npm run -s move-decl -- src/lexicon-search.ts LexiconSearchResult,IndexedDoc,CompoundIndexedDoc,OverlayIndexedDoc,SEARCH_FIELDS,COMPOUND_SEARCH_FIELDS,OVERLAY_SEARCH_FIELDS,FIELD_BOOSTS,COMPOUND_FIELD_BOOSTS,OVERLAY_FIELD_BOOSTS,SEARCH_OPTIONS,COMPOUND_SEARCH_OPTIONS,OVERLAY_SEARCH_OPTIONS,EMOJI_QUERY_RE,MATCH_FIELD_LABELS,createCompoundIndex,createLexiconIndex,createOverlayIndex,normalizeMatchFields,queryHasEmoji,findEmojiMatches,exactMatchBoost,exactOverlayBoost,overlayResultFromPublished,overlayOnlyResult,exactCompoundBoost,compoundResultFromRow,searchLexicon src/lexicon-index.ts`. A pure move prints nothing; if it refuses, stop and report its message, and never move the code by hand. Then `git diff --stat`: `src/lexicon-search.ts` lost the moved text and re-exports none of it, and `scripts/lexicon-search.ts` and `src/lexicon-search.test.ts` changed only their import lines (moved names now from `lexicon-index.js`). `grep -c minisearch src/lexicon-search.ts` is 0: if the `import MiniSearch from "minisearch";` line was left behind, delete it, and if `src/lexicon-index.ts` lacks it, add it as its first import. Give `src/lexicon-index.ts` a one- or two-line header comment at the top: the MiniSearch index over the published roots, compounds and overlays, and the ranked search the lexicon page and `npm run lexicon-search` run. Leave a type-only import as `move-decl` wrote it.
(4) Before you commit: `npm run -s deps -- --check-move HEAD:src/lexicon-search.ts src/lexicon-search.ts src/lexicon-index.ts` prints nothing; `for q in water "v eat" uze 🔥; do npm run -s lexicon-search -- --json --limit 10 "$q"; done > tmp/scratch/lexsearch-after.txt` and `cmp tmp/scratch/lexsearch-before.txt tmp/scratch/lexsearch-after.txt` prints nothing.
(5) Run `npm test -- src/lexicon-search.test.ts`, `npm test -- src/browser-entries.test.ts` (the new `@lexicon-index` entry must bundle), `npx --no-install tsc -p docs/grammar/.vitepress`, then `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), each in the foreground in its own Bash call. Commit the alias lines, the component's import and the move together.
**May edit:** `src/lexicon-search.ts`, `src/lexicon-index.ts`, `scripts/lexicon-search.ts`, `src/lexicon-search.test.ts`, `docs/grammar/.vitepress/config.ts`, `docs/grammar/.vitepress/tsconfig.json`, `docs/grammar/.vitepress/components/LexiconSearch.vue`.

### Rule digest

> Story `lexicon-search-index-split` (epic `optimization.md`): move the MiniSearch index and ranked search out of `src/lexicon-search.ts` into `src/lexicon-index.ts`, with a site alias `@lexicon-index`. No output changes.
>
> - Output never changes: no parse, reading, realization, page text, search result or generated file differs (the site's JavaScript chunks may: the user ruled on 2026-12-07 that a smaller bundle is not changed output). The moved text is copied verbatim by `npm run move-decl`; importers change only their import lines, and `src/lexicon-search.ts` re-exports nothing it lost.
> - Move declarations only with `npm run -s move-decl`, never by hand ([code layout](../../meta/code-layout.md#splitting-a-file)). If it refuses, stop and report its message.
> - Engine checks: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Then `npm run round-trip -- --check`, which says whether the change raised the ratchet and writes nothing.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/`, or any `docs/grammar/` file but the three `.vitepress/` files on your list. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Match the surrounding code's formatting by hand (the `.vitepress/` files use single quotes and no semicolons in the component); no prettier. Run `.ts` probes with `npx --no-install tsx`, in `tmp/scratch/`.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first. Run each long command (`npm test`, `npm run verify`, `npm run engine-diff`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/` (but the three `.vitepress/` files on the **May edit** line), `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 100 words): done: one line | files: count, and `wc -l` of `src/lexicon-search.ts` and `src/lexicon-index.ts` | check: the `check-move` result, the `cmp` result, the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`lexicon-search-index-split.md`), run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before L1's merge** (the pre-change tree): `npm run engine-diff -- --save --reuse`, then `for q in water "v eat" uze 🔥; do npm run -s lexicon-search -- --json --limit 10 "$q"; done > tmp/scratch/lexsearch-before.txt`; note `git rev-parse HEAD` as BASE.
- **L1:** `check-move` and the `cmp` before its commit, its two test files, the VitePress `tsc`, its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, per its items.
- **After the merge:**
  1. `npm run -s deps -- --check-move BASE:src/lexicon-search.ts src/lexicon-search.ts src/lexicon-index.ts`: it prints nothing (BASE as noted, since `HEAD` is now the merge).
  2. The same four queries to `tmp/scratch/lexsearch-after.txt`, then `cmp tmp/scratch/lexsearch-before.txt tmp/scratch/lexsearch-after.txt`: it prints nothing.
  3. `npm run engine-diff -- --diff`: no difference.
  4. `npm run round-trip -- --check`: no change.
  5. One full `npm run verify` against the phase's baseline. It runs `npm test` (with `src/browser-entries.test.ts`, which bundles the new `@lexicon-index` entry) and the build, whose `docs:publish` step is the site build, so it is the final check; don't run `npm test` or `npm run build` again after it.

  A difference in 1 to 4 is a stop: the move altered output.
- **The by-hand check** (the lexicon search page still finds words in a browser): Chromium does not start in the dev container, so add one line to `docs/backlog/follow-ups.md` asking the user to open the lexicon page in a browser and search for `water` and `🔥` once this story has merged. It is not a stop.
- No style tail, recall check or checkpoint work: no grammar prose, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. L1's commit, the aliases, the component's import and the move: `lexicon-search-index-split L1: move the MiniSearch index to src/lexicon-index.ts`.
2. The follow-up line for the browser check, alone: `lexicon-search-index-split: follow-up for the browser check`.
3. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 3.
