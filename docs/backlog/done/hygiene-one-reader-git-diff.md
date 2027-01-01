---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "learner"
  ],
  "kind": "one-reader",
  "audit": "review"
}
---
Give `git diff --name-only` one reader: a module of its own that every other file calls, with a row in `COMMAND_OWNERS`, so that no two scripts read a changed path differently.

**Why `xhigh`:** `scripts/verify.ts` and `scripts/lib/verify-reuse.ts` choose by this list what a check may skip, and a reader that drops a path fails no check.

**Findings:**

- ``many-readers: scripts/flashcards.ts:55: `git diff --name-only` is taken apart in 8 files (scripts/forms.ts:239, scripts/free-english-diff-guard.ts:51, scripts/free-english-diff-guard.ts:54, scripts/lib/full-check-passes.ts:33, scripts/lib/grammar-git.ts:31, scripts/lib/verify-reuse.ts:113, scripts/test-doc-reads.ts:52, scripts/verify.ts:387): give it one reader``

**What a first reading found.** No reader was run. The code differs in four ways, for step 1 to confirm on recorded output:

- **A name with an accent.** `scripts/flashcards.ts:55`, `scripts/forms.ts:239`, `scripts/free-english-diff-guard.ts:51` and `:54`, `scripts/lib/grammar-git.ts:31` and `scripts/test-doc-reads.ts:52` ask without `-z` and split at newlines, so they would take git's quoted form for the name. `scripts/lib/full-check-passes.ts:33`, `scripts/lib/verify-reuse.ts:113` and `scripts/verify.ts:387` ask with `-z`.
- **A renamed file.** `forms.ts`, `full-check-passes.ts` and `verify.ts` ask with `--no-renames`, which gives both paths. The others leave git's rename detection on, which gives the new path alone. Settle for each caller which it needs. `changedBetween` in `verify-reuse.ts` matters most, since a reuse judges by its list whether a passing run still stands.
- **An empty answer.** `test-doc-reads.ts:52` trims the output and splits it with no filter, so an empty diff gives one empty path.
- **Git fails.** `changedFiles` in `flashcards.ts` returns `undefined`, which its caller reads as *git can't tell*; the others throw. Keep both: a failure must reach the caller.

**The change.**

1. Before the first edit, run each reader on one recorded output of a repo that holds a name with a space, one with an accent, one that starts with a space, a renamed file, and an empty answer. List each case where two readers disagree, with the answer that is right, in the handoff and in the last commit's message.
2. Add `scripts/lib/git-diff.ts` in the shape of `scripts/lib/git-files.ts`: it takes a `GitRun` and always asks with `-z`. It needs the paths that differ between a commit and the working tree, and between two commits, each under optional pathspecs; whether a rename gives both paths is fixed by step 1 or is a named option. Each function throws on a git failure, or has a form that returns it.
3. Call it from the nine places that `npm run lint:command-readers -- --list` prints with `git diff --name-only`. `scripts/forms.ts:239` runs git by `execFileSync`, so it takes a `GitRun` from `scripts/lib/git-run.ts` for this call. The calls of `git diff --numstat` (`scripts/design-search.ts:364`) and `git diff -U0` (`scripts/free-english-diff-guard.ts:85`) are other commands and stay.
4. Add the row `git diff --name-only` to `COMMAND_OWNERS` in `scripts/lib/command-readers.ts`.
5. The arguments git is asked with change, so add scenes for the new module and record again the modules whose calls changed (`npm run record-git -- MODULE`; `grammar-git`, `full-check` and `verify-reuse` have scene files). A recording may differ only in the arguments of these calls and in how git writes the answer to them.

**Files:** `scripts/lib/git-diff.ts` and its test (new), `scripts/lib/command-readers.ts`, `scripts/flashcards.ts`, `scripts/forms.ts`, `scripts/free-english-diff-guard.ts`, `scripts/lib/full-check-passes.ts`, `scripts/lib/grammar-git.ts`, `scripts/lib/verify-reuse.ts`, `scripts/test-doc-reads.ts`, `scripts/verify.ts`; their git scenes and recordings

## Definition of Done

- `npm run -s hygiene -- --check many-readers` names no `git diff --name-only` command.
- `npm run lint:command-readers` passes with the row `git diff --name-only`, and its `--list` shows the command in `scripts/lib/git-diff.ts` alone.
- The last commit's message lists each case where the old readers disagreed, with the answer that is right, and a test of the new module holds each one.
- Output changes only in the cases listed.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
