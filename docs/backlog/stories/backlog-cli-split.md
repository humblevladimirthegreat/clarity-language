---
{
  "epic": "hygiene.md",
  "after": [
    "backlog-views-split"
  ],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "split",
  "audit": "review"
}
---
After `backlog-views-split`, move the command line of `scripts/backlog.ts` (its CLI spec, `--help` and the parse into `BacklogArgs`) to a new `scripts/lib/backlog-cli.ts`, taking the file from about 1425 lines to about 780, under the 800-line soft target. `move-decl` refuses this move, so it takes the code layout page's fallback copy.

**Why review.** A move by the fallback (a line-range copy script, imports fixed from `tsc`) is not the `split` kind's `move-decl` move, so a reviewer gives it a priority.

## Evidence

Measured for `optimization-refill-2026-12-16` (`S1.md`, `backlog-cli-split`), before `backlog-views-split`; re-measure the ranges once it lands.

- The command line runs from the types `Subject`, `Key`, `BacklogArgs`, through the arg readers `subjectArg`, `keyArg`, `wholeAbove0`, `priorityText`, `areaList`, `BY`, `STORE_REFUSED`, the spec `cli` (about 445 lines), `Line`, `backlogArgs` and `parseArgs`: about 645 lines. `FOLLOW_UPS_EPIC` stays: only `followUpsPrune`, `followUpsStale` and `reviewDecisions` read it.
- `npm run -s deps -- --split scripts/backlog.ts "scripts/lib/backlog-views.ts:62-63,113-113,719-1055;scripts/lib/backlog-cli.ts:65-111,118-717"` gave no cycles: `scripts/backlog.ts -> scripts/lib/backlog-cli.ts: backlogArgs, cli, parseArgs; type BacklogArgs, Key, Subject`, and `backlog-cli.ts` takes only `md` from `backlog-views.ts`. The one outside importer is `scripts/backlog.test.ts` (`parseArgs`).
- The `move-decl` dry run is refused: `scripts/lib/backlog-cli.ts: new type error: A declaration file cannot be imported without 'import type'. Did you mean to import an implementation file '../../src/define-cli.mts' instead?`, from the moved code's `defineCli` / `CliRefusal` import of `../src/define-cli.mjs`, which has a `src/define-cli.d.mts` beside it.

## The change

1. Re-run the `--split` check above on the ranges as they stand after `backlog-views-split` (the views' range is gone; the command line now ends before `checkKind`'s group).
2. Move the declarations by the fallback of [code layout](../../meta/code-layout.md#splitting-a-file), step 3: a script under `tmp/scratch/` copies the line ranges, asserting that each starts and ends where expected; then fix the imports from the `tsc` errors, writing `defineCli` and `CliRefusal` as a value import of `../../src/define-cli.mjs` and `Parsed` as a type import, as `scripts/lib/backlog-doctor.ts` does. Never edit a moved body.
3. Repoint `scripts/backlog.test.ts`'s `parseArgs` import; never re-export from `scripts/backlog.ts`. Give the new file a leading doc comment (the `backlog` command line: its spec, `--help` and the parse into `BacklogArgs`).

## Files

`scripts/backlog.ts`, new `scripts/lib/backlog-cli.ts`, `scripts/backlog.test.ts` (import line only).

## Definition of Done

- `npm run backlog -- --help` saved before the move and compared byte for byte after (`cmp`).
- `npm run -s deps -- --check-move HEAD:scripts/backlog.ts scripts/backlog.ts scripts/lib/backlog-cli.ts` prints nothing.
- `npm run typecheck` and `npm run lint:load-order` pass.
- `npm run -s hygiene -- --check soft-target` lists no file of this story.
- `npm test` passes.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Where `backlog`'s spec may live.** Both CLI lints (`lintCliEntries` in `scripts/lib/cli-entry-lint.ts`, `repoSpecs` in `scripts/lib/script-specs.ts`) require the package script's entry file to call `defineCli(` itself, so moving the `cli` spec to `scripts/lib/backlog-cli.ts` fails `lint:cli-entries` and the meta-docs flag check.
   - (a) Teach `lint:cli-entries` and `repoSpecs` to follow an entry's import of a module that calls `defineCli(` (reading that module whole for work, as a bundled `cli-args.ts` is read), and say so in `code-layout.md#script-arguments`; then move as the story says.
   - (b) Keep `cli` (the `defineCli` call, about 445 lines) in `scripts/backlog.ts` and move only the types and the parse; `backlog.ts` stays about 1200 lines, with banners.
   - (c) Turn the story down; add banners to `scripts/backlog.ts` and `scripts/backlog.test.ts` only.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). It keeps the check as strict (the spec module must still do no work), matches the existing bundled `cli-args.ts` exception, and lets the story reach the soft target; (b) leaves the file far over 800 lines.

   **User decision (2026-12-17):** (a). It keeps the check as strict (the spec module must still do no work), matches the existing bundled `cli-args.ts` exception, and lets the story reach the soft target; (b) leaves the file far over 800 lines.
