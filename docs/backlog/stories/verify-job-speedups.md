---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "script-speed",
  "audit": "auto"
}
---
Three speedups to scripts the verify jobs run, each under `scripts/` with byte-identical output: a specifier prefilter in `importersOf`, a per-page id memo in `page-readers`, and one TypeScript parse per source in the meta-docs code-cite rules. Together they take about 1.8 s off `page readers` and 0.2 to 0.6 s off `lint meta docs` on every build and verify, and make `npm run deps -- --importers` several times faster.

## 1. Prefilter `importersOf`

**Evidence.** `importersOf` (`scripts/lib/deps.ts`, about line 732) runs `importsOf` (a full `ts.createSourceFile` and AST walk) on every source file under `src/`, `scripts/` and `docs/grammar/.vitepress`, 1,663 files, to find the few that import one target. A profile of `deps --importers` puts 6.84 s of 9.56 s in `importersOf`, 5.30 s of it in `createSourceFile`. A prototype that parses only files whose text matches `/<stem>(?:\.<ext>)?["']` returned equal results for 5 targets: `src/page-contracts.ts` 1,324 ms to 52 ms (15 files parsed), `scripts/lib/meta-docs-code-cites.ts` 1,119 to 45 ms, `scripts/lib/deps.ts` 2,941 to 166 ms, `src/grammar/check.ts` 2,877 to 103 ms, `src/parse/index.ts` 2,169 to 191 ms. Over the whole repo, 0 of 7,830 resolved relative imports come from a file whose text lacks that pattern. The `page readers` verify job calls it once (`scripts/page-readers.ts`, `contractInfos`, 2.5 to 5 s in profiles). `scripts/move-decl.ts` already filters the same way before it calls `importsOf`.

**Change.** In `importersOf`, build one regex from `target` before the loop: a `/`, the target's file stem regex-escaped, an optional extension `(?:\.\w+)?`, then a closing `"` or `'`; when the stem is `index`, also accept the target's folder name in place of the stem and a bare `"."` or `".."` specifier. In the loop, after the `text.includes("import")` check, `continue` when the text does not match. Say why in the doc comment (a relative specifier that resolves to the target names its stem, or its folder for an index file, after a `/` and before the closing quote; a specifier written with escapes is the one miss, and the repo has none). Leave `directImporterIndex` and `importsOf` alone. In `scripts/lib/deps.test.ts`'s `importersOf` cases, add: `./a.js`, `./a.ts` and an extensionless `./a`; an `index.ts` imported as `./dir`, `./dir/index.js` and `.`; a `.mjs` target; a file naming the stem only in a comment or a longer name (`./ab.ts`), parsed and not counted.

## 2. Memoize page ids in `page-readers`

**Evidence.** `anchorRef` (`scripts/page-readers.ts`, about line 240) runs `pageIds(readFileSync(file, "utf8"))` (about lines 247 and 253) for every registry anchor: 4,679 calls over 121 pages per run. A prototype memo cut `registryRefs` from 1.2 to 2.0 s to 0.1 to 0.18 s, and the script's wall time from about 3.05 s to about 2.45 s, output byte-identical.

**Change.** Add a module-level `idsOf(path: string, github: boolean): Set<string>` that caches `pageIds(readFileSync(path, "utf8"), github)` in a `Map` keyed by `` `${github} ${path}` ``, and use it at both calls; each call still pushes its own problem line. Confirm on the code that `--write` writes pages only after every `pageIds` read, so no cached set goes stale within a run.

## 3. One parse per source in the meta-docs code-cite rules

**Evidence.** `sourceRanges` (`scripts/lib/meta-docs-code-cites.ts`, about lines 115-140) parses a source with `ts.createSourceFile` and walks it on every call, through `testFileRanges` or `commentRanges`, from `scanCodeCites`, `codeCitesOf`, `citeNumber`, `citeBacklog` and `scanRetired` (`scripts/lib/meta-docs-retired.ts`), which all get the same `MetaPage` objects from one `citeInputs` load (`scripts/lint-meta-docs.ts`). One run makes 183 calls over 139 distinct texts; `sourceRanges` takes 2,047 ms inclusive, 30% of the job. A memo saved 0.2 to 0.6 s a run, stdout byte-identical. `lint meta docs` runs in every verify, `--changed` included.

**Change.** Add `const parseCache = new WeakMap<MetaPage, { file?: ts.SourceFile; ranges: Map<boolean, [number, number][]> }>()` and `rangesOf(source: MetaPage, titles: boolean)`, which returns the cached ranges or computes them with today's `sourceRanges` logic (reusing the page's cached `SourceFile`; a `.vue` source keeps its regex path), as `citeMatches`'s `citeCache` already does. Callers holding a `MetaPage` call `rangesOf(source, true)` for `testFileRanges(...)` and `rangesOf(source, false)` for `commentRanges(...)`, `meta-docs-retired.ts` included. Keep `testFileRanges` and `commentRanges` uncached for their tests and bare-text callers. Callers only read the ranges, so one shared array per (page, titles) is safe. Add a test in `scripts/lib/meta-docs-code-cites.test.ts`: `rangesOf(page, true)` and `rangesOf(page, false)` equal `testFileRanges` and `commentRanges` on the same text, and a second call returns the same array.

## Files

`scripts/lib/deps.ts`, `scripts/lib/deps.test.ts`, `scripts/page-readers.ts`, `scripts/lib/meta-docs-code-cites.ts`, `scripts/lib/meta-docs-retired.ts`, `scripts/lib/meta-docs-code-cites.test.ts`.

## Definition of Done

- Before the change, save: `for f in src/page-contracts.ts src/parse/index.ts src/grammar/check.ts scripts/lib/deps.ts scripts/lib/meta-docs-code-cites.ts src/define-cli.mjs src/parse/word.ts; do npx --no-install tsx scripts/deps.ts --importers "$f"; done > tmp/scratch/importers-before.txt 2>&1`; `npx --no-install tsx scripts/page-readers.ts > tmp/scratch/page-readers-before.txt 2>&1; echo $? >> tmp/scratch/page-readers-before.txt`; `npx --no-install tsx scripts/lint-meta-docs.ts > tmp/scratch/md-before.txt 2>&1; echo $? >> tmp/scratch/md-before.txt`. After it, the same three into `-after` files; `cmp` of each pair prints nothing.
- With one registry anchor temporarily broken (a `CONSTRUCTIONS` anchor's id), `page-readers`'s output before and after the change is the same under `cmp`; the anchor is then restored.
- `npx --no-install tsx scripts/page-readers.ts --write` leaves `git status --short docs/grammar` empty.
- `npm test -- scripts/lib/deps.test.ts scripts/lib/page-readers.test.ts scripts/move-decl.test.ts scripts/lib/meta-docs-code-cites.test.ts scripts/lib/meta-docs-retired.test.ts` passes.
- Timing, twice before and twice after: `time npx --no-install tsx scripts/deps.ts --importers src/page-contracts.ts` and `time npx --no-install tsx scripts/page-readers.ts` are faster.
- `npm run verify -- --changed` passes, then the full `npm run verify`.
