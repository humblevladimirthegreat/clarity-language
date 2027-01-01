# Handoff: hygiene-one-reader-git-diff

**Status:** IN PROGRESS, 2027-01-01, phase 1.
**Landable cut:** none (C1 is not built yet).

## Work map

- D1: C1, open. `hygiene -- --check many-readers` names no `git diff --name-only`.
- D2: C1, open. `lint:command-readers` passes with the row, and `--list` shows the command in `scripts/lib/git-diff.ts` alone.
- D3: C1, open. The last commit's message lists each disagreement below with the right answer, and `scripts/lib/git-diff.test.ts` holds each.
- D4: C1, open. Output changes only in the cases listed under **Facts**.
- D5: C1, open. `npm test` passes (the full `verify`'s test job).
- D6: C1, open. `verify -- --changed`, met by the full `verify` at the phase's end.

- C1 (D1, D2, D3, D4, D5, D6): landable. The module with its scenes and test, then its nine callers, then the row. About 43k by `outline --cluster`; the forecast is one phase, which is the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D6): `scripts/lib/git-diff.ts`, `scripts/lib/git-diff.test.ts`, `scripts/lib/git-scenes/git-diff.ts`, `scripts/lib/git-answers/git-diff.json` (new); `scripts/lib/git-files.ts` (its splitter of NUL-ended paths, exported for the new module); `scripts/lib/command-readers.ts`; the callers `scripts/flashcards.ts`, `scripts/forms.ts`, `scripts/free-english-diff-guard.ts`, `scripts/lib/full-check-passes.ts`, `scripts/lib/grammar-git.ts`, `scripts/lib/verify-reuse.ts`, `scripts/test-doc-reads.ts`, `scripts/verify.ts`; `scripts/lib/git-scenes/grammar-git.ts`, `scripts/lib/git-scenes/verify-reuse.ts`, their recordings in `scripts/lib/git-answers/` and tests `scripts/lib/grammar-git.test.ts`, `scripts/lib/verify-reuse.test.ts`; `scripts/lib/test-doc-reads.json`.

## Open files

None.

## Facts

The old readers, each run on one repo before the first edit. Where two disagree, with the right answer:

1. **A name with an accent, or a quote mark.** `flashcards`, both of the diff guard and `test-doc-reads` give git's quoted form (`"caf\303\251.md"`); `forms` and `grammar-git` drop the file, since the quoted form does not end in `.md`; `full-check-passes`, `verify-reuse` and `verify` give `café.md`. Right: the name as it is.
2. **A renamed file.** `forms`, `full-check-passes` and `verify` give both paths; `flashcards`, the guard, `grammar-git`, `test-doc-reads` and `verify-reuse` the new one alone. Right: both, since the old path is gone. In `verify-reuse`, a code file moved into `docs/plans/` counted as a change to the plans alone, so a reuse stood.
3. **A name that starts with a space,** first in the list: `test-doc-reads` trims it to `lead.md`; the others keep it. Right: ` lead.md`.
4. **A name that ends with a space,** last in the list: `flashcards`, `grammar-git` and `test-doc-reads` drop the space; the others keep it. Right: `trail.md `.
5. **An empty answer.** `test-doc-reads` gives one empty path; the others none. Right: none.
6. **Git fails.** `flashcards` gives `undefined`; the others throw, each in words of its own. Right: the failure reaches the caller, returned (`readChanged`) or thrown with the command, the folder and git's message.

A name with a space inside, a deleted file and a path in conflict: all nine agree.

## Decisions settled

- A rename gives both its paths for every caller, with no option (autonomous, *Following the design*): each caller either asks whether a path changed, where a missing old path is a missed change, or skips a path that is not on disk.
- The diff guard reads each changed page, so a page's old path needs an answer there (autonomous, *Following the design*): a page that is gone counts as an error line, `page deleted or moved`, and the guard goes on. Before, a deleted page ended it with the stack trace of the failed read, exit 1 too, and a renamed page's old path was not named.
