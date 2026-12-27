---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "test-cost",
  "audit": "review"
}
---
Make the slow solver tests of five files cheaper, keeping every bug each catches, or give a file an allow row that says what a cheaper test could not cover.

**Findings:**

- `test-cost: src/solver-laws/laws.test.ts:1: 7.7 s, 10.7 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: 7.9 s, over the 5 s file budget (recorded 7 s)`
- `test-cost: src/solver-laws/laws.test.ts:1: test "solver laws: a short part of each law, over the sentences of the truth rules and the rows' pairs" 7.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/truth-check/truth-rules.test.ts:1: test "the solver answers a plain question right after a sentence of each truth rule, or a mark covers its answer" 3.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/knowledge/core-pack.test.ts:1: test "says that whoever carries a thing holds that thing, and whoever finds one knows that one" 2.0 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/knowledge/stored-hashes.test.ts:1: test "holds the hash of every entry and sample, under the code's version" 1.4 s, over the 0.5 s test budget (its file recorded 3 s)`
- `test-cost: src/knowledge/core-pack.test.ts:1: test "says that whoever is given a thing holds that thing" 0.8 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: test "holds back a read of a file in a banned folder, however the file and the folder are written" 1.5 s, over the 0.5 s test budget (its file recorded 7 s)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: test "holds back a read through a link to the folder, to a file in it, or to one banned file" 1.3 s, over the 0.5 s test budget (its file recorded 7 s)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: test "holds a list back under a ban on reading the folder, and under a ban on the query's own verb" 0.9 s, over the 0.5 s test budget (its file recorded 7 s)`
- `test-cost: src/generic-ui/filesystem.test.ts:1: test "lists what a folder holds, and says whether it holds one thing" 0.7 s, over the 0.5 s test budget (its file recorded 7 s)`

The full run behind these times shared the machine with another story. Timed alone on the same commit (`npm run test-times -- --alone FILE`), `laws.test.ts` takes 10.1 s, `stored-hashes.test.ts` 6.1 s, `filesystem.test.ts` 6.1 s, `truth-rules.test.ts` 4.7 s and `core-pack.test.ts` 4.5 s, against a budget of 5 s a file and half a second a test.

**The change.** Read [lean tests](../../meta/testing.md#lean-tests) and [full check cases](../../meta/testing.md#full-check-cases) first. Time the parts of a test before tuning it: when the parts that can go do not bring it within its budget, write its allow row (`scripts/lib/test-cost-allow.tsv`) instead.

1. `src/solver-laws/laws.test.ts`, the last test. Its time is in two halves of about 2.8 s each, timed apart on this commit: building the cases (620 ms to read the 132 statements, 780 for 546 pairs, 870 for the 1374 cases of the rows, though it asks 12 of each law), and asking 72 of them. The full check's `solver-laws` asks every case. So lower `SHORT` (now 12) to the fewest that keep each law tried on a sentence and on a row's pair, and build only from the statements and rows those cases need. The file then needs an allow row or not by its time.
2. `src/truth-check/truth-rules.test.ts`, the first test asks one question for each of the 181 truth rules, and the full check asks every question of every rule. Keep the rules that alone reach a part of the solver, through `casesToRun` (`scripts/lib/every-case.ts`), if the check's entry can run the rest. If each rule's sentence is worth asking on every run, say so in an allow row.
3. `src/generic-ui/filesystem.test.ts`: each `ui(…)` starts a session, and each command in it is read and checked against the policy by the solver. *Holds back a read of a file in a banned folder* tries 3 spellings of the folder with 4 of the path and 3 allowed reads, 15 commands, and *through a link* tries 3 paths under 3 policies. Each spelling is a branch of one path function: try every spelling once on that function, and keep one end-to-end command for each outcome.
4. `src/knowledge/stored-hashes.test.ts`, the first test hashes every entry of four packs to hold `data/packs/hashes.json` to the code. That is the file's one check, so expect an allow row for it, and look for the rest of the file's 6 s in the tests that rehash a small pack under whole lexicon tables.
5. `src/knowledge/core-pack.test.ts`, the two tests of *says that whoever …* make 7 solver calls over the whole core pack. One episode that holds every fact, asked once for each answer, needs one join of the packs instead of three. Move the pack's first join to a top-level `before` when it is most of the time ([test hooks](../../meta/testing.md#test-hooks)).

**Files:** the five test files, `scripts/lib/test-times.tsv`, and where a step says so `scripts/lib/test-cost-allow.tsv` and the module a cheaper test calls

## Definition of Done

- After a full `npm test`, `npm run -s hygiene -- --check test-cost` lists none of the story's five test files.
- `npm test` passes.
- The report says, for each test changed, which bug it caught before and what catches it now.
- `npm run verify -- --changed` passes, run once, last.
