# One flag spec per script

**Status:** IDEA, 2026-12-10. Recommendations accepted by the user, 2026-12-10 (see Open questions, marked *Decided*).
**Related:** [code layout](../../meta/code-layout.md), [meta docs](../../meta/meta-docs.md), `scripts/lib/meta-docs-commands.ts` (the `flags` rule), `scripts/backlog.ts` (a header comment printed as help), `scripts/optimization-ledger.ts` (a `HELP` built in code)

## Problem

The repo has about 100 npm scripts and no shared way to read their arguments. About 51 handle `--help` by hand, in at least four styles (a `help` function, a `usage()` function, a `HELP` constant, the header comment printed as is), and 30 call `parseArgs` directly. Each script's flags are written down two or three times: in the code that reads them, in its help or header comment, and often again on a procedure page. Nothing checks that these copies agree, except the meta-docs `flags` rule, and that rule only checks that a `--flag` a page names occurs somewhere as text in the script's sources.

The copies drift, and agents pay for it: they read a help text that is wrong or missing, then the source. One refill alone took eight such items (quoted at the end):

- a script has no help: `machine-load`, `flashcards`;
- `--help` does something else: `unit-cap` prints the cap, and the bundled CLIs rebuild first;
- help and page disagree: `lint:cheat-sheet-print`, `english-helper-eval`;
- help leaves things out: `optimize`'s exit cases, `run-queue --status`.

Bad values show the same gap. `token-report --since` accepts a date it cannot read and filters nothing, `lint:prose` dies with a stack trace on a missing page, and `outline` resolves paths against the wrong folder. Each of these was fixed or written up as a one-off.

## Sketch

A small helper, `defineCli`, in `scripts/lib/`, wraps `node:util`'s `parseArgs`. One spec in code drives parsing, refusal and help:

```ts
const cli = defineCli({
  summary: "Machine load samples: the runner's load log, summarized.",
  flags: {
    since: { type: "string", value: "DATE", help: "only samples at or after DATE", check: isDate },
    history: { type: "boolean", help: "print every sample, not the summary" },
  },
  exits: { 1: "no samples in the window", 2: "a bad argument" },
});
const args = cli.parse(process.argv.slice(2)); // prints help and exits 0 on --help / -h; refuses with one line and exit 2
```

What the helper does for every script:

- `--help` / `-h` prints the summary, the flags with their help, and the exit codes. It exits 0 before the script does any work (no rebuild, no log read).
- It refuses an unknown flag or a value its `check` rejects with one line and exit 2.
- It resolves a path value or path argument against `INIT_CWD` when npm set it, so a relative path means what the user meant.

The header comment then says what the script is for and nothing about its flags, so no copy is left to drift.

Two checks would keep it honest:

- **A test** spawns every `package.json` script with `--help` and asserts exit 0, a few seconds at most, and no file written.
- **The meta-docs `flags` rule** checks a page's `--flag` against the script's spec, not against its source text.

Scripts move over in batches, by folder or by how often agents call them.

## Open questions

1. **Where the single source lives.** *Decided 2026-12-10: (a), a spec in code, as sketched.* The drift these items show is between what the code accepts and what the text says, and only (a) makes that one object. Options were (a) a spec in code and (b) the header doc comment in a fixed format, parsed into `parseArgs`' options; (b) was rejected as cheaper to adopt but unable to keep the parsed and listed flags from differing.
2. **The `.mjs` scripts** (`parse.mjs`, `find.mjs`, `token-report.mjs`) and the bundled CLIs. *Decided 2026-12-10: the helper is plain JavaScript that a `.mjs` file can import; moving those scripts to `.ts` is a separate change.* Open point left for the epic: what the bundles need, since there is no basis yet to say.
3. **Subcommands** (`backlog`, `optimization-ledger`, `grammar-rows`). *Decided 2026-12-10: one spec per subcommand, with the parent's `--help` listing them, as `backlog --help` does by hand today.*
4. **Pages that restate flags.** *Decided 2026-12-10: the lint only checks that the flags a page names exist, and does not require a page to point to `--help`. A page explains when to use a flag, which help does not.*

## Items it would close

These follow-up items were taken out of the follow-ups stories on 2026-12-10 to wait for this idea. When an epic is made from it, its first stories quote them.

- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run machine-load` has no `--help`, so `queues.md` keeps what `--since` and `--history` mean.
- 2026-12-09 (`meta-docs-procedures.md` P3): `npm run lint:cheat-sheet-print -- --help` says `npx playwright install chromium`, while `cheat-sheets.md` says `--with-deps`; bring them into line.
- 2026-12-09 (`meta-docs-procedures.md` P3): `english-helper-eval --help` says to run the oracle variants with the same `--n` and `--seed`, while `english-helper-eval.md` says to run them with `--only` on a stored plain run's items; bring them into line.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run -s unit-cap -- --help` prints the cap instead of a help text.
- 2026-12-09 (`meta-docs-notes.md` P1): `scripts/flashcards.ts` has no `--help`; its flags are only in its header comment.
- 2026-12-09 (`meta-docs-procedures.md` P1): `scripts/find.mjs`, `scripts/find-english.mjs` and `scripts/parse.mjs` reach their CLI through `scripts/lib/run-bundled.mjs`, which can rebuild the bundle before `--help` runs; let `--help` / `-h` print from a fresh bundle without the rebuild, or say in the help that the first run builds.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run optimize -- --help` leaves out four exit-1 cases: the main checkout off `main`, the tips file not on `main`, `git worktree add` refused, and a tips file outside the main checkout.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run run-queue -- --help` names only part of what `--status` prints.
