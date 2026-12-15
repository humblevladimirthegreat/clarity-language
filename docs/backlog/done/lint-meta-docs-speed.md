---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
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
Speed up `lint meta docs`, the verify job that runs on every `verify`, `--changed` included (`scripts/lib/build-jobs.ts`: `cached(..., { always: "it reads git" })`), by two changes with the same proof: a per-file cache of the declared-name sets, and one `CITE` scan instead of four. The findings, the report and the exit code stay byte-identical.

**Design authority:** none (code and tooling only; output unchanged)

## Evidence

- `time npx --no-install tsx scripts/lint-meta-docs.ts`: 8.4 s and 7.0 s wall (machine loaded). CPU profile: `lint` 4.91 s, of which `loadDeclared` (`scripts/lib/meta-docs-identifiers.ts`, about line 310) takes 2.45 s, all in `scriptDeclarations` (about line 207), which runs `ts.createSourceFile` and a full AST walk on each of the 1,556 sources under `src/` and `scripts/` every run. A probe timed `loadDeclared` at 1,286-1,513 ms; reading and sha256-hashing the same files (a cache hit's cost) takes 56-61 ms. The sets depend only on each file's path and text.
- `scanCodeCites` runs twice a run: the `code-cites` rule (`scripts/lint-meta-docs.ts`, about line 199) calls `codeCites`, which calls `scanCodeCites` again (`scripts/lib/meta-docs-code-cites.ts`, about line 182), though `citeScan` (`lint-meta-docs.ts`, about line 107) already memoizes it. The `CITE` regex (`meta-docs-code-cites.ts`, about line 43) runs over every source four times (about lines 130, 282, 319, plus the second scan), at about 152 ms a pass; it is the run's largest self-time entry (0.81 s).
- Expected saving: about 1.2-1.4 s from the cache and 0.5-0.7 s from the single scan, about 2 s of the job's 7-8 s, on every verify. Scout file: `docs/plans/run-state/optimization-refill-2026-12-14/S2.md` (read it from git history).

## The change

Declared-name cache:

- Give `loadDeclared(root, dirs, { cacheFile })` an optional per-file cache, a JSON file at `tmp/cache/meta-docs-declared.json`. Take its path with `tmpRel("cache", …)` and read and write it as `scripts/lib/script-specs.ts` does (`readCache` and `writeCache`: a broken or missing cache starts over with a `// fallback: optional data` marker; the write goes through a `.part` file and a rename).
- Key each entry by the file's repo path; store the sha256 of its text and the four sets (names, members, ids, libraries) as sorted arrays, after the `LINT_OWN_RE` clearing of `ids` that `declaredIn` applies. Add one top-level key, the sha256 of `meta-docs-identifiers.ts`'s own text, so a scanner change drops the cache.
- On a hit use the stored sets; on a miss run `declarationsIn`. Drop entries for files that are gone, and write the cache only when something changed. Merge the sets in `listSources` order, as now (`identifierFindings` only tests membership).
- Only `scripts/lint-meta-docs.ts` (`const declared = once((root) => loadDeclared(root))`) passes `cacheFile`; the test and any caller over a fixture root stay uncached.

Single cite scan:

- In `scripts/lib/meta-docs-code-cites.ts`, export the filter-and-map of `codeCites` as `codeCiteFindings(scan)` and keep `codeCites` as `codeCiteFindings(scanCodeCites(...))` for its tests. In `scripts/lint-meta-docs.ts`, the `code-cites` rule calls `codeCiteFindings(citeScan(ctx.root, ctx.git))`.
- Add `citeMatches(source)`, returning `[...source.text.matchAll(CITE)]` memoized in a module-level `WeakMap<MetaPage, RegExpMatchArray[]>`, returning `[]` without the regex for a source with no `.md` in its text. Use it in `scanCodeCites`, `citeNumber` and `citeBacklog` (and `codeCitesOf` if it fits). The match arrays are only read.

## Files

- `scripts/lib/meta-docs-identifiers.ts`, `scripts/lib/meta-docs-identifiers.test.ts`
- `scripts/lib/meta-docs-code-cites.ts`
- `scripts/lint-meta-docs.ts`

## Definition of Done

- Before the change, saved under `tmp/scratch/`: the output and exit code of `npx --no-install tsx scripts/lint-meta-docs.ts`; of `--report` with a copy of `tmp/logs/meta-docs-report.txt`; and of `--rule code-cites`, `--rule cite-number` and `--rule cite-backlog`.
- After the change, each of those is byte-identical (`cmp`) to its saved copy, run once with no `tmp/cache/meta-docs-declared.json` (cold) and once with it present (warm).
- `npm test -- scripts/lib/meta-docs-identifiers.test.ts` passes, with a new test that `loadDeclared` with a temp cache file returns equal sets cold, warm, and after one source's text changed; and the test files of `meta-docs-code-cites.ts` and `lint-meta-docs.ts` that exist pass.
- `time npx --no-install tsx scripts/lint-meta-docs.ts` (warm), twice, is faster than before; record both timings in the final report.
- `npm run verify -- --changed` passes.
