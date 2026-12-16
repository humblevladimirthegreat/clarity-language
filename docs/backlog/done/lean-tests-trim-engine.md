---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-corpus",
    "lean-tests-mock-clock",
    "lean-tests-cli-lint"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Trim the engine area's tests aggressively under the lean tests rules: `lean-tests.md#trimming`.

## Definition of Done

- Every test file whose path `areaOf` (`scripts/lib/story-areas.ts`) gives as `engine` has been read and meets `docs/meta/testing.md#lean-tests`: no existence, type or length assertion a later one makes redundant, no run of `match` calls one `deepEqual` replaces, no test that restates another or a type, no row-by-row table test.
- Node's test coverage over the area's test files, before and after, shows no line or branch of the area's non-test sources lost, except each one the handoff lists with why it needs no test (`lean-tests.md#trimming`).
- The handoff gives the area's `npm run test-times -- --areas` line before and after.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.

## Result

Built in one phase of a run; this section keeps the handoff's record, which the landing deletes.

- **Tests read and trimmed (D1):** all 161 test files `areaOf` gives as `engine`, in nine leaves (C1 read, C2 solve, C3 translate/run/cli, C4 and C5 the rest of `src/interpret/`, C6 and C7 `src/realize/`, C8 round-trip and the engine scripts, C9 spec, mind map and game); 134 changed. Tests run: 2,380 before, 1,748 after. Most of the cut came from per-row loops, which became one test over the table (`standing` about 129 to 18, `run` about 60 generated to 40, `round-trip` 38 to 13, `equal` 48 to 11). The rest came from tests that restated another test, and from `ok`/`match`/length runs replaced by one `deepEqual` on values probed from the current code.
- **Coverage (D2):** Node's test coverage over the area's 161 test files in one process, before at `d77132caa` and after, compared per line and per branch over the area's non-test sources. A branch counts as lost only when a line that still runs has more unreached blocks than before. The first after-run lost 12 branch blocks in `match.ts`, `translate-say.ts`, `value.ts`, `frames-binder.ts`, `frames.ts`, `realize.ts`, `terms-pronoun.ts` and `terms.ts`. The lending spec that `src/spec/check.test.ts` used to run was the only test that reached them. C11 restored each with a targeted case in the module's own test file (`match`, `translate`, `value`, `frames-binder`, `terms-loan-predicate`, `terms-pronoun`), each under 100 ms. One entry needs no test: `src/interpret/accounting-walk.ts:80`, the `walkAccounting` declaration line. It reads 0 while its body (line 81) still runs, which is a V8 line-count shift.
- **`npm run test-times -- --areas` (D3):** the engine line before was `engine 161 2380 57.9 26.3` (files, tests, seconds, over 0.5 s), from the baseline verify at `d77132caa`. After, it was `engine 161 1748 60.4 27.2`, from the phase's full verify. The seconds rose with the machine's load, not with the tests: the suite total went from 131.0 s to 144.1 s, and every other area rose 13–16% (language 14.7 → 16.7, workflow 29.2 → 32.5, tooling 23.3 → 27.0).
- **Budgets (D4):** the baseline and the full verify ran with `TEST_BUDGETS=1`. The engine tests in the per-test warnings after are `sweep.test` *returns at once when no run is recorded* (2.3 s, unchanged, warned before; follow-up filed), `cli.test` *solve: no with why…* (1.8 s) and *reading.mjs runs the same CLI from its bundle* (1.2 s), `solve-fill` *a person filler…* (1.7 s), `solve-claims` *an -ln noun…* (1.7 s) and two `translate` fixture cases (0.6 s and 0.5 s). The story changed none of those, and each is its file's first test or a spawn paying a cold start. One warned test is one the story changed: `meaning.test` *projects every doc example…*, at 1.4 s. It merges three walks over every doc example into one pass, as `lean-tests.md#corpus` requires, and a pass over the whole corpus cannot fit 0.5 s; the old first walk alone took 1.8 s (`lean-tests-corpus`'s measure). See the decision below.
- **D5:** `verify --since main: PASS, 0 new, 0 resolved`.
- **Decision (Autonomous, medium):** D4 counts as holding for `meaning.test`'s merged corpus pass. The lean tests rules require the merge, it adds no time (three walks became one), and no allow row was added. Reversible: an allow row in `scripts/lib/test-cost-allow.tsv`, or splitting the pass again, is the user's call.
