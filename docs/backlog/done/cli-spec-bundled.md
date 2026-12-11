---
{
  "epic": "cli-spec.md",
  "after": [
    "cli-spec-helper"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Part 3 of `cli-spec.md` (`cli-spec.md#part-3-the-bundled-clis`), with the batch of part 4 that it names: the eight bundled CLIs (`parse`, `mind-map`, `reading`, `spec`, `find`, `find-english`, `pegs`, `english-helper`) read their arguments with `defineCli`, and their `--help` prints from the current sources with no rebuild.

**Item** (taken out of the follow-ups stories on 2026-12-10 to wait for this epic):

- 2026-12-09 (`meta-docs-procedures.md` P1): `scripts/find.mjs`, `scripts/find-english.mjs` and `scripts/parse.mjs` reach their CLI through `scripts/lib/run-bundled.mjs`, which can rebuild the bundle before `--help` runs; let `--help` / `-h` print from a fresh bundle without the rebuild, or say in the help that the first run builds.

**State at the story (2026-12-10):** each launcher is a six-line `scripts/<name>.mjs` calling `runBundled`; `reading` runs `src/interpret/cli.ts`. The CLIs parse `process.argv` by hand, and none calls `parseArgs`; `src/spec/cli.ts` has no `--help` at all. `runBundled` regenerates the Peggy word parser and rebuilds the bundle whenever a file under `src/` or `docs/grammar/.vitepress/lib/` is newer, before the CLI sees its arguments.

## Definition of Done

- Each of the eight CLIs reads its arguments with `defineCli`, with no hand argument loop, hand help text or hand `--help` branch left.
- With a source file under `src/` touched after the bundle, `npm run <name> -- --help` and `-h` print the help of the current sources, exit 0, and leave the bundle, `src/generated/word-parser.js` and their mtimes untouched, for each of the eight; a test shows it.
- The help test of part 2 covers the eight.
- The pages that name these CLIs' flags (`read-ageben.md`, `english-helper.md`, `ageben-spec.md`, `mind-map.md` and any other `page-refs` or a grep finds) agree with the new help texts.
- A normal run of each CLI gives the same output as before for the same arguments, shown for `parse`, `find --count` and `reading` on a few doc examples.
- `npm run verify -- --since origin/main` reports no new error.
