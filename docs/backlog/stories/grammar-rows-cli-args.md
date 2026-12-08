---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make `npm run grammar-rows` take its arguments the way workers give them: flags in any order, several files, a cheat-sheet path, and `--help`, with a usage line instead of a stack trace.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`realizer-reads-rows.md` P2): "`npm run grammar-rows -- --check FILE…` and `--lint FILE…` with several files report only one file checked; each file had to be run alone."
- 2026-12-07 (retro of `realizer-reads-rows.md`): "`npm run grammar-rows -- --help` throws `unknown argument --help` with a stack trace (`scripts/grammar-rows.ts` line 86); print the usage line and exit 0. Two P2 workers ran it first."
- 2026-12-08 (`scope-traits-reading-changes.md` P1): "`npm run grammar-rows -- --prose` crashes when given a cheat-sheet path (`cheat-sheets/word-reach.md`); it takes plain page names only. Accept the path or print a usage error."
- 2026-12-07 (retro of `scope-traits-reading-changes.md`): "`scripts/grammar-rows.ts` `parseArgs` (line 78) takes page names only right after `--render`, so `npm run grammar-rows -- --render --write evidentiality.md`, the order the plan's C1 and F1 units gave, throws *unknown argument evidentiality.md* with a stack trace (C1 calls 22 to 24). Take bare names after `--write` as the render's pages, or have the error name the order `--render PAGE… --write`."
- 2026-12-08 (`scope-traits-row-fields.md` P3): "`npm run grammar-rows -- --render --write PAGE…` fails when `--write` comes before the page names (`scripts/grammar-rows.ts`, `runRender`); accept the flag in any position, or say the order in its usage line."

**State at the refill (2026-12-08):** `parseArgs` (`scripts/grammar-rows.ts` lines 78 to 98) collects names only right after `--check`, `--render`, `--prose` or `--lint`, and throws `unknown argument …` (now with the usage list) for anything else, `--help` and a name after `--write` included; `main` (line 411) lets the error escape as a stack trace.

**Change:** in `parseArgs`, take a bare argument after `--write` as one more name of the flag that last took names (so `--render --write PAGE…` works as `--render PAGE… --write`); take `--help` (and `-h`) to print the usage line and exit 0; in `main`, catch an argument error and print its message and the usage line to stderr with exit 2, no stack trace. Have `--prose` accept a page given as a path (`cheat-sheets/word-reach.md`, `docs/grammar/…/x.md`) the way `--render` accepts `PAGE…|FILE…`, or refuse it with a one-line message naming what it takes, whichever the page lookup allows without a new rule. Find why `--check` and `--lint` with several files report one file checked, and make each file count. Export `parseArgs` if the test needs it, and add cases to `scripts/grammar-rows.test.ts` for each of these. Output for an argument list that already worked is unchanged.

**Files:** `scripts/grammar-rows.ts`, `scripts/grammar-rows.test.ts`.

**Definition of Done:** `npm test -- scripts/grammar-rows.test.ts` passes with the new cases; `npm run -s grammar-rows -- --help` exits 0 and prints the usage line; `npm run -s grammar-rows -- --render --write evidentiality.md` renders that page as `--render evidentiality.md --write` does (`git diff --stat` then shows no change on a fresh tree); `npm run -s grammar-rows -- --check src/grammar/questions/core.ts src/grammar/intention/ability.ts` reports `2 files`; `npm run verify -- --changed` passes.
