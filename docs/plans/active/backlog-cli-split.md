**Status:** IN PROGRESS, 2026-12-17, phase 1 parked on a decision for the user

## Work map

- D1 (`--help` byte for byte, `cmp`): C1, open.
- D2 (`deps --check-move` prints nothing): C1, open.
- D3 (`typecheck`, `lint:load-order`): C1, open.
- D4 (`hygiene --check soft-target` lists no file of this story): C1, open.
- D5 (`npm test`): C1, open.
- D6 (`verify --changed`): C1, open; failed in phase 1's trial move (see **Decisions for the user**).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C0, only if decision 1 is (a): `scripts/lib/cli-entry-lint.ts:146-170` (`lintCliEntries`: an entry with no `defineCli(` of its own), `scripts/lib/script-specs.ts:180-225` (`repoSpecs`: the `defineCli(` test on the entries), their tests `scripts/lib/cli-entry-lint.test.ts`, `scripts/lib/script-specs.test.ts`, and a sentence in `docs/meta/code-layout.md` (`#script-arguments`).
2. C1, the move (D1, D2, D3, D4, D5, D6): `scripts/backlog.ts:57-104`, `scripts/backlog.ts:108-708` to new `scripts/lib/backlog-cli.ts`; `scripts/backlog.test.ts` (the `parseArgs` import line, and section banners for D4).

## Open files

None.

## Facts

- `npm run -s deps -- --split scripts/backlog.ts "scripts/lib/backlog-cli.ts:57-104,108-708"`: no cycles, no load-time reads; `scripts/backlog.ts -> scripts/lib/backlog-cli.ts: backlogArgs, cli, parseArgs; type BacklogArgs, Key, Subject`. Lines 105-107 (`FOLLOW_UPS_EPIC`) stay.
- Phase 1 made the move by the fallback and reverted it uncommitted; the diff is saved at `tmp/scratch/backlog-cli-split-move.patch` in the run worktree, with the scripts `tmp/scratch/backlog-cli-move.mjs` (the copy, asserting each range), `backlog-cli-imports.mjs` (the imports) and `backlog-test-banners.mjs`. With it: `typecheck` and `lint:load-order` pass, `--help` is byte-identical, `check-move` prints nothing, `backlog.ts` 763 lines, `backlog-cli.ts` 666, `npm test -- scripts/backlog.test.ts` passes.
- The move adds `export` to `type Subject` and `type Key` (the only change to a moved line); `defineCli`, `CliRefusal` come from `../../src/define-cli.mjs` and `Parsed` by `import type`.
- `scripts/backlog.test.ts` is 1232 lines with no `// ── Title ──` banner, so `hygiene --check soft-target` lists it whatever the move does: D4 needs banners there. The trial added eight, before the `describe` blocks at lines 57, 175, 390, 601, 787, 963, 1044 and 1115.
- What broke: `npm run lint:cli-entries` (`scripts/backlog.ts:1  npm run backlog: reads its arguments without defineCli`) and `lint meta docs` (16 findings, ``npm run backlog` gave no spec``). Both look for the text `defineCli(` in the package script's entry files (`cli-entry-lint.ts` `lintCliEntries`, `script-specs.ts` `repoSpecs`), and the lint also wants the entry to reach a parse of a `defineCli` result. The only exception today is a bundled CLI's `src/<name>/cli-args.ts`.

## Decisions settled

1. **Banners in `scripts/backlog.test.ts`.** Code shape, autonomous: D4 names every file of the story, and the test file is past the soft target with no banner; banners are what the soft target asks for, and they change no test.

## Decisions for the user

1. **Where `backlog`'s spec may live.** Both CLI lints require the entry file to call `defineCli(` itself, so moving the `cli` spec to `scripts/lib/backlog-cli.ts` fails `lint:cli-entries` and the meta-docs flag check. Recommendation (medium): (a).
   - (a) Teach `lint:cli-entries` and `repoSpecs` to follow an entry's import of a module that calls `defineCli(` (read whole for work, as a bundled `cli-args.ts` is), and say so in `code-layout.md#script-arguments`; then move as the story says.
   - (b) Keep `cli` (the `defineCli` call, about 445 lines) in `scripts/backlog.ts` and move only the types and the parse; `backlog.ts` stays about 1200 lines, with banners.
   - (c) Turn the story down; add banners to `scripts/backlog.ts` and `scripts/backlog.test.ts` only.
