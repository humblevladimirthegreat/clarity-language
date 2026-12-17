---
{
  "epic": "engine-gap-classes.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "engine"
  ]
}
---
Makes the tooling and clean-up fixes that pairs of follow-up items share, as `engine-gap-classes.md#small-merges` lists them.

Parts, in order: 1, The flaky verify test; 2, Dependency and move leftovers; 3, Closed-words rows; 4, Dead code.

## Part 1: The flaky verify test

**Items** (`docs/backlog/follow-ups.md`):

- `scripts/verify.test.ts`: *runs jobs side by side but logs them in job order, and runs the padding alone first* failed once inside a full `verify` (a strict-equal assertion, 676 ms) and passed alone with no edit, so it depends on timing under load; a full verify then fails on a file the branch never touched (found in `rulings-compounds-pronouns`, phase 3).
- 2026-12-17 (`rulings-hooks-and-joins`, phase 2): `scripts/verify.test.ts` (*runs jobs side by side but logs them in job order, and runs the padding alone first*) compares a job line with no time, and under a full build's load the line came out as `✓ pad spoiler blanks (-2.1s)`, so the test failed once in the phase's full `verify` and passed alone; the fake's clock or the time suffix needs pinning.

## Part 2: Dependency and move leftovers

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-16 (`verify-records-and-move-decl-fixes`, phase 1, leaf C2): `scripts/page-readers.ts:116` calls `importersOf` without the site's path aliases, so a `.vue` or `.ts` file under `docs/grammar/.vitepress/` that imports a target through a `paths` alias (`'@vowel-pitch'`) is not counted as its reader; pass `readSiteAliases(REPO_ROOT)` (`scripts/lib/deps.ts`) as the fourth argument and run `npm run page-readers -- --write` in its own commit.
- 2026-12-16 (`verify-records-and-move-decl-fixes`, phase 1, leaf C3): `npm run move-decl` drops TO's `export { name } from FROM` for a moved name but leaves an aliased one (`export { moved as m } from FROM`), so such a move is refused with a type error; rewrite it to `export { moved as m };` in `planMove` (`scripts/move-decl.ts`), with a test.

## Part 3: Closed-words rows

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`prose-in-step-table-checks`, phase 2): the address-set table at `docs/grammar/beginner/plurality.md` (`#person-role-x`, the table after line 231) lists `uwenx`, `awanx`, `ayanx`, which `data/closed-words.csv` has no rows for, so the table is left without a `<!-- table-source: closed.pronoun column=Ageben -->` marker; add the rows (form, reading, anchor `plurality.md#person-role-x`), then mark the table and lower `src/lint/table-sources-record.json` with `npm run lint:table-sources -- --record`.
- 2026-12-17 (`prose-in-step-table-checks`, phase 2): the point-back hooks `aer`, `aor`, `uer` (`docs/grammar/intermediate/in-clause-hooks.md#hook-resume`) are only in `parser.POINT_BACK_HOOKS`, with no row of `data/closed-words.csv`, so the closed-words cheat sheet cannot list them; add their rows.

## Part 4: Dead code

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-16 (`follow-ups-refill-2026-12-16`, session build, leaf W5): `docs/plans/active/units.md` is a leftover handoff of the `units.md` epic's phase 1, which landed 2026-11-11 (its **Status:** still says *IN PROGRESS*), and no `units` story is in the store (`npm run -s backlog -- show units`: *no story*); `git rm` it, after checking no file names it.
- 2026-12-17 (`rulings-close-tables-refactor`, phase 3): no grammar row states `Partner.grounds` since `retiredDespiteHinge` dropped its `grounds: false` (no stand-in follows an offset after `hezem`); the field (`src/grammar/types.ts`), its reading in `partnerFound` (`src/parse/enforce-rows.ts`) and its test (`src/parse/enforce-rows.test.ts`, *a partner's grounds clause*) can go unless a row comes to need it.
- 2026-12-17 (`rulings-close-tables-refactor`, phase 5): `PLACEHOLDERS` (`src/grammar/types.ts`) lists `Say`, and a grep of the rule texts under `src/grammar/` and of the fill keys under `src/interpret/` found no template that writes it (the phase pair writes `S`, the hinge pairs spell the say term out); check whether any template uses it, and drop it or name the say term by it in one spelling.
- 2026-12-16 (`rulings-knowing-frames`, phase 6): `contraryToStance` is written twice, in `src/interpret/host.ts` and in `src/interpret/standing.ts` (exported there since phase 6, for `solve-questions.ts`); `host.ts` could import the one. A question with a say word, hope or a holder after `uom` (`yel zazozon vowurol uom hwuvul.`) is *beyond* in the solver, though the `contrary` family row says the pair stays the asker's in any question.

The question half of the `contraryToStance` item is `gap-classes-question-goals`'s.

## Definition of Done

- Part 1: the test *runs jobs side by side but logs them in job order, and runs the padding alone first* (`scripts/verify.test.ts`) pins its fake clock or compares job lines without their time suffix, so its result does not depend on load.
- Part 2: `scripts/page-readers.ts` passes `readSiteAliases(REPO_ROOT)` (`scripts/lib/deps.ts`) to `importersOf`, and `npm run page-readers -- --write` runs in its own commit.
- Part 2: `planMove` (`scripts/move-decl.ts`) rewrites an aliased re-export of a moved name (`export { moved as m } from FROM`) to `export { moved as m };`, with a test.
- Part 3: `data/closed-words.csv` has rows for `uwenx`, `awanx` and `ayanx` (anchor `plurality.md#person-role-x`) and for `aer`, `aor` and `uer` (anchor `in-clause-hooks.md#hook-resume`), each reading taken from its page.
- Part 3: the address-set table of `plurality.md#person-role-x` carries its `<!-- table-source: closed.pronoun column=Ageben -->` marker, and `npm run lint:table-sources -- --record` lowers `src/lint/table-sources-record.json`.
- Part 3: `npm run cheat-sheet-blocks -- --write` regenerates the closed-words sheet in its own commit.
- Part 4: `docs/plans/active/units.md` is removed with `git rm`, once `npm run page-refs` and a grep show nothing names it.
- Part 4: `Partner.grounds` (`src/grammar/types.ts`), its reading in `partnerFound` (`src/parse/enforce-rows.ts`) and its test are gone, unless a row states the field.
- Part 4: `PLACEHOLDERS` (`src/grammar/types.ts`) no longer lists `Say`, or the handoff names the template that writes it and the say term is spelled one way.
- Part 4: `contraryToStance` is defined once, in `src/interpret/standing.ts`, and `src/interpret/host.ts` imports it.
- `npm run build` passes.
- `npm run verify -- --changed` passes.
