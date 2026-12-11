---
{
  "epic": "cli-spec.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Part 1 and part 2 of `cli-spec.md` (`cli-spec.md#part-1-the-helper`, `cli-spec.md#part-2-the-help-test`): the `defineCli` helper, the section on a script's arguments in `docs/meta/code-layout.md`, the help test over every script that uses the helper, and the first three scripts moved over.

**Items** (taken out of the follow-ups stories on 2026-12-10 to wait for this epic):

- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run machine-load` has no `--help`, so `queues.md` keeps what `--since` and `--history` mean.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run -s unit-cap -- --help` prints the cap instead of a help text.
- 2026-12-09 (`meta-docs-notes.md` P1): `scripts/flashcards.ts` has no `--help`; its flags are only in its header comment.

**State at the story (2026-12-10):** no script imports a shared argument helper; `scripts/machine-load.ts` and `scripts/flashcards.ts` call `parseArgs` directly with no `--help`; `scripts/lib/unit-cap.ts` reads no arguments. `scripts/lib/heavy-lock.mjs` with `heavy-lock.d.mts` is the pattern for plain JavaScript that `.ts` code imports.

## Definition of Done

- `defineCli` exists as plain JavaScript with a declaration file, importable from a `.ts` script, a `.mjs` script and a `src/<name>/cli.ts` without breaking `npm run deps` or the browser-entry rule.
- Unit tests show that `--help` and `-h` print the summary, each argument and flag with its help, and the exit codes (an exit code with several cases prints each), and exit 0 before the caller's code after `parse` runs.
- Unit tests show that an unknown flag, a missing value, a missing required argument and a value its `check` rejects are each refused with one line on stderr and exit 2.
- A unit test shows that a relative value marked `path` resolves against `INIT_CWD` when it is set and against the working directory when it is not.
- Unit tests show that a spec with `commands` lists each subcommand with its summary under the parent's `--help`, and prints a subcommand's own help for `<command> --help`.
- A script's spec can be read without running its work (machine-readable help), with a test.
- `docs/meta/code-layout.md` has a section on a script's arguments: every script reads them with `defineCli`, and the header comment says what the script is for and nothing about its flags.
- The help test of part 2 exists, covers every `package.json` script that reads its arguments with `defineCli`, and asserts exit 0, a help text naming each flag of the spec, no file written, and a time limit per script; it does not slow `npm test` by more than a few seconds.
- `machine-load`, `unit-cap` and `flashcards` read their arguments with `defineCli`, with no hand help, hand `--help` branch or direct `parseArgs` call left, and their header comments name no flag.
- `npm run -s unit-cap -- --help` prints a help text, not the cap; `npm run -s unit-cap` still prints the cap.
- What `queues.md` says about `machine-load --since` and `--history` agrees with `npm run machine-load -- --help`, and `docs/meta/flashcards.md` agrees with `npm run flashcards -- --help`.
- `npm run verify -- --since origin/main` reports no new error.
