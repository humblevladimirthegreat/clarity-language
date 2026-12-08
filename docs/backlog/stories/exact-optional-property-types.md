---
{
  "status": "running",
  "epic": null,
  "priority": 0.3,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "global": true
}
---
Turn on TypeScript's `exactOptionalPropertyTypes` and fix every error it raises, so that an optional property `x?: T` no longer silently accepts an explicit `undefined`. Behavior and every tool's output stay the same.

**Design authority:** none. Code only. No form is newly accepted or rejected, no reading changes, and no grammar page, `data/` file or generated table changes.

## Background

A trial on 2026-12-07, at commit `51bf8557a`, set `"exactOptionalPropertyTypes": true` in the root `tsconfig.json`. `docs/grammar/.vitepress/tsconfig.json` and `scripts/runner-ui/tsconfig.json` extend the root config, so they pick it up. Without the flag, `tsc` reported 0 errors. With it:

| Project (`npm run typecheck` runs all three) | Errors |
|---|---|
| root (`src/`, `scripts/`) | 306 in 111 files, 46 of them in 26 test files |
| `docs/grammar/.vitepress` | 150, all in `src/` files the root run also reports, except one in `docs/grammar/.vitepress/config.ts` |
| `scripts/runner-ui` | 0 |

By code: TS2379 147, TS2375 100, TS2322 23, TS2412 20, TS2345 13, TS18048 2, TS18046 1. Almost all of them are one pattern: a value typed `T | undefined` is put into a property declared `x?: T`, as an argument, an object literal, or a direct assignment. No error was in a `*.generated.ts` file.

By folder: `src/parse` (21 files; the most errors are in `enforce-structure.ts` 28, `resolve.ts` 20, `morph-gloss-labels.ts` 17, `sentence-build.ts` 15, `enforce-rows.ts` 9), `src/interpret` (19 files; `translate.ts` 9, `solve.ts` 9, `solve-questions.ts` 8), `src/realize` (11), `scripts/lib` (10), `src/grammar` (6), and the rest spread over `src/` and `scripts/`. Re-run `tsc` at the start for the current list; the counts above will have drifted.

## The change

1. Add `"exactOptionalPropertyTypes": true` to `compilerOptions` in the root `tsconfig.json`, next to `noUncheckedIndexedAccess`.
2. Fix each error by deciding which of two meanings the property has:
   - **"absent" and "undefined" mean the same thing here** (an options bag passed straight through, a field copied from another optional): widen the declaration to `x?: T | undefined`.
   - **the property should be left out when there is no value** (a record that is serialized, compared, or checked with `in`): build the object without the key, for example `...(v !== undefined && { x: v })` or an `if` that assigns. Leave the declaration strict.

   Prefer whichever keeps the declaration simplest for its readers. Do not silence an error with `as`, a non-null `!`, `// @ts-expect-error`, or `any`.
3. Keep runtime shape where it matters. Dropping a key that used to be present as `undefined` changes `Object.keys`, `in`, `hasOwnProperty`, spread-overrides (`{...defaults, ...opts}` with `opts.x` undefined now keeps the default), and `assert.deepStrictEqual`, which tells `{ x: undefined }` from `{}`. Where a site could change behavior, widen the type instead, or check that nothing reads the difference. `JSON.stringify` drops `undefined` either way.
4. Test files: fix the fixture or the helper's parameter type. A test's assertions do not change.
5. The parser and readers (`src/parse/`, `src/interpret/`, `src/realize/`) are browser-bundled through the vitepress paths; keep them free of Node APIs, as now ([browser entries](../../meta/code-layout.md#browser-entries)).

The work splits cleanly by folder into parallel units, for example `src/parse`, `src/interpret` with `src/realize`, the rest of `src/`, and `scripts/` with `docs/grammar/.vitepress/config.ts`. Each unit fixes only its own files. The flag goes in the first commit, so each unit can run `tsc` and see only its own errors.

## Definition of Done

- `npm run typecheck` passes with the flag on.
- `npm test` passes.
- `npm run build` passes.
- `npm run engine-diff -- --diff` against a record saved before the change (`npm run engine-diff -- --save` at the start) reports 0 differences for every kind: parse, sub, read, solve and realize.
- `npm run sweep -- --diff` against a sweep saved before the change (`npm run sweep -- --save`) shows no change.
- `git grep -n '@ts-expect-error\|@ts-ignore' -- src scripts` lists nothing the change added.
