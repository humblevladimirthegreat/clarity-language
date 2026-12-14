---
{
  "epic": "hygiene.md",
  "after": [
    "lean-tests-trim-engine",
    "lean-tests-trim-language",
    "lean-tests-trim-tooling"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine",
    "language",
    "tooling"
  ],
  "kind": "test-cost",
  "audit": "review"
}
---
Bring the ten slowest test files' over-budget tests under the 0.5 s per-test budget, or give each that must stay slow an allow row that says what it covers that a cheaper test could not.

**Findings:**

- `test-cost: src/lexicon-published-lint.test.ts:1: test "gives every published root + ending its own morph gloss label" 3.7 s, over the 0.5 s test budget (its file recorded 4 s)`
- `test-cost: src/spec/check.test.ts:1: test "runs every check on the lending spec, findings sorted by level then line" 2.5 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/verify.test.ts:1: test "blocks while a baseline holds the lock, and prints the baseline's line once it ends" 2.3 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/lib/meta-docs-identifiers.test.ts:1: test "reads the tree's sources" 2.2 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/lib/sweep.test.ts:1: test "returns at once when no run is recorded" 2.1 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: src/interpret/solve-details.test.ts:1: test "two descriptions of a book are two acts: no clash" 1.7 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/realize/meaning.test.ts:1: test "projects every doc example, with no parse-tree word in the view" 1.7 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: src/interpret/solve-claims.test.ts:1: test "an -ln noun is one the name applies to, not the named one (proper-names.md#name-instance--ln)" 1.5 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/interpret/cli.test.ts:1: test "solve: no with why, unknown without defaults, yes under them, and could-be" 1.4 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: src/interpret/cli.test.ts:1: test "scripts/reading.mjs runs the same CLI from its bundle" 1.1 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: scripts/lint-unused-results.test.ts:1: test "prints `file:line: message` and a count, and exits 1 on a finding" 1.0 s, over the 0.5 s test budget (its file recorded 2 s)`

**The change.**

1. Read `docs/meta/testing.md#lean-tests` and `#budgets`, then run a full `npm test` so the test times are this commit's.
2. For each test named under **Findings**, in its file, find where the time goes (a whole-corpus walk, a real subprocess, a bundle, a git scene) and make it cheaper by the lean tests rules: share one setup across the file's tests, read a slice instead of every page, or a fake for a process, keeping every bug the test catches. The tests: `src/lexicon-published-lint.test.ts` (*gives every published root + ending its own morph gloss label*), `src/spec/check.test.ts` (*runs every check on the lending spec…*), `scripts/verify.test.ts` (*blocks while a baseline holds the lock…*), `scripts/lib/meta-docs-identifiers.test.ts` (*reads the tree's sources*), `scripts/lib/sweep.test.ts` (*returns at once when no run is recorded*), `src/interpret/solve-details.test.ts` (*two descriptions of a book are two acts*), `src/realize/meaning.test.ts` (*projects every doc example…*), `src/interpret/solve-claims.test.ts` (*an -ln noun is one the name applies to…*), `src/interpret/cli.test.ts` (*solve: no with why…* and *scripts/reading.mjs runs the same CLI from its bundle*), `scripts/lint-unused-results.test.ts` (*prints `file:line: message` and a count…*).
3. Where a test cannot be made cheaper without losing what it catches, add an allow row for it where `testing.md#budgets` says, with its reason.
4. Run `npm test -- FILE` for each file changed and `npm run test-doc-reads -- --write FILE…` for the changed test files; then a full `npm test` so `hygiene` reads the new times.

**Files:** `src/lexicon-published-lint.test.ts`, `src/spec/check.test.ts`, `scripts/verify.test.ts`, `scripts/lib/meta-docs-identifiers.test.ts`, `scripts/lib/sweep.test.ts`, `src/interpret/solve-details.test.ts`, `src/realize/meaning.test.ts`, `src/interpret/solve-claims.test.ts`, `src/interpret/cli.test.ts`, `scripts/lint-unused-results.test.ts`

## Definition of Done

- `npm run -s hygiene -- --check test-cost` lists none of the story's files.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
