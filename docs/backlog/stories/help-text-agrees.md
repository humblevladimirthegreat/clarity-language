---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make three scripts' `--help` say what their procedure pages say: `machine-load` gets a `--help`, and `lint:cheat-sheet-print` and `english-helper-eval` stop contradicting `cheat-sheets.md` and `english-helper-eval.md`.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run machine-load` has no `--help`, so `queues.md` keeps what `--since` and `--history` mean.
- 2026-12-09 (`meta-docs-procedures.md` P3): `npm run lint:cheat-sheet-print -- --help` says `npx playwright install chromium`, while `cheat-sheets.md` says `--with-deps`; bring them into line.
- 2026-12-09 (`meta-docs-procedures.md` P3): `english-helper-eval --help` says to run the oracle variants with the same `--n` and `--seed`, while `english-helper-eval.md` says to run them with `--only` on a stored plain run's items; bring them into line.

**State at the refill (2026-12-10):** all three hold. `npm run machine-load -- --help` prints `unknown argument: --help` and the usage line, and exits 2.

**The change.**

1. `scripts/machine-load.ts` `parseArgs` (line 28): take `--help` and `-h`; `main` then prints the file's header comment (lines 1 to 15, as plain text without the `*` margins; reuse the helper another script prints its header with, if `grep -rln "header comment" scripts/lib` finds one) and exits 0 before it reads any log. Add `--help` to `USAGE` (line 25).
2. Add `scripts/machine-load.test.ts`: spawn `npx --no-install tsx scripts/machine-load.ts --help` and assert exit 0 and that the output names `--since` and `--history`; spawn it with `--bogus` and assert exit 2.
3. `scripts/lint-cheat-sheet-print.ts` line 82 (the help text) and line 356 (the missing-Playwright error): `npx playwright install --with-deps chromium`, as `docs/meta/procedures/cheat-sheets.md` (*Print breaks*, *Setup*) says, since the lint also needs Chromium's system libraries.
4. `scripts/english-helper-eval.ts` line 45 (header comment, which `--help` prints): *Run each with the same `--n` and `--seed` as a plain run* becomes *Run each with `--only` on the items of a stored plain run, so the plain run is not paid for twice*, as `docs/meta/procedures/english-helper-eval.md` (*Oracle ablations*) says; keep *then `--compare`*.

**Files:** `scripts/machine-load.ts`, `scripts/machine-load.test.ts` (new), `scripts/lint-cheat-sheet-print.ts`, `scripts/english-helper-eval.ts`.

## Definition of Done

- `npm test -- scripts/machine-load.test.ts` passes
- `npm run -s machine-load -- --help` exits 0 and names `--since` and `--history`
- `npm run -s lint:cheat-sheet-print -- --help | grep -c "with-deps"` prints 1
- `npm run -s english-helper-eval -- --help | grep -c "same \`--n\`"` prints 0
- `npm run verify -- --changed` passes
