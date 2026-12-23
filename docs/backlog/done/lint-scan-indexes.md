---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "lookup",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `lookup`, audit `auto`), from the 2026-12-23 refill (scout S2's `cheat-sheets-token-index` and `script-specs-closure-memo`, both left out for rank on 2026-12-20): two lints of the build scan the same text or file again on every call; each gets an index built once in the process, from the text or file itself. Neither lint's output changes.

## The change

**1. The cheat sheet lint's words.** `occursIn(form, text)` (`scripts/lint-cheat-sheets.ts:69`) builds a new Unicode regex on each call and runs it over a whole linked section or page.

- Add a module-level `Map<string, Set<string>>` from a text to the set of its maximal runs of letters and digits, `text.match(/[\p{L}\p{N}]+/gu) ?? []`, filled the first time a text is asked about.
- In `occursIn`, when `form.trim()` matches `/^[\p{L}\p{N}]+$/u`, return whether the text's set has the trimmed form. Any other form (several words, a mark, a hyphen, punctuation) keeps today's regex.
- Say in the doc comment why the two agree: the regex bars a letter or digit on either side of the form, so it matches exactly when a maximal run equals the form.

**2. The command specs' imports.** `repoSpecs` (`scripts/lib/script-specs.ts:213`) hashes the import closure of each command target (line 244), and `sourceClosure` (line 128) calls `relativeImports` (line 45) on every file of each closure: a regex walk, with up to six `read` probes per import. Most targets reach the same engine files.

- In `repoSpecs`, beside `fileHashes` (line 220), keep a `Map<string, string[]>` of each file's `relativeImports`, filled the first time a closure reaches the file.
- Give `sourceClosure` an optional third parameter, a function from a file and its source to its imports, which defaults to `relativeImports` with the same `read`. `repoSpecs` passes the one that keeps them; a direct call works as it does now.
- The closure stays a sorted set and the hash's input stays the same, so no key of `tmp/cache/script-specs.json` moves.
- In `scripts/lib/script-specs.test.ts`, add a case: two targets whose closures share a file get the same closures with the kept imports as without.

**Files:** `scripts/lint-cheat-sheets.ts`, `scripts/lib/script-specs.ts`, `scripts/lib/script-specs.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23/S2.md`, `## cheat-sheets-token-index` and `## script-specs-closure-memo`.

- **Words.** A wrapper that ran both tests on every call of the lint counted 4,215 calls on 355 distinct texts, 2,977 of them for a form of letters and digits only. The regex took 2,820 ms, the set 318 ms, and the answers differed on 0 calls. In a CPU profile `occursIn` is 1.7 s of a run of 3.8 s of user CPU, so the saving is about 1.5 s, some 40 % of the job.
- **Imports.** The 56 targets' closures walk 15,082 files, 907 of them distinct. Every closure again, with reads cached, took 553 ms of user CPU, and 87 ms with each file's imports kept: about 0.45 s, 5 % of `lint meta docs`, which never answers from the job cache (`always: "it reads git"`, `scripts/lib/build-jobs.ts:128`), so every verify pays it.

## Definition of Done

- The stdout, stderr and exit code of `npx --no-install tsx scripts/lint-cheat-sheets.ts` are byte-identical before and after, and a scratch copy of the script whose `occursIn` calls both tests reports 0 calls where they differ, out of the number it names.
- The stdout, stderr and exit code of `npx --no-install tsx scripts/lint-meta-docs.ts`, run once before to warm its cache, are byte-identical before and after.
- A scratch script that runs the old and the new closure code over every target on one tree finds the same key for each.
- `npm test -- scripts/lib/script-specs.test.ts scripts/lib/meta-docs-commands.test.ts scripts/lint-meta-docs.test.ts` passes, with the new case.
- `npm run verify -- --changed` passes.
