---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 6,
  "defer_until": null,
  "cloud": true
}
---
Fill the doc-comment gaps that make `npm run -s outline` a weak map of `src/parse` and of the data shapes, and make the tool show more of the comments it already has, so an agent can plan from the outline instead of reading code.

**Design authority:** `docs/meta/code-layout.md#splitting-a-file` step 1 (a file's header says what the file is for; an export's doc comment opens with one sentence on what it returns or does) and the code rows of `docs/meta/meta-docs.md` (a walk-through goes in the file's header comment, a signature or a type's fields in doc comments on the declaration).

**Out of scope:** `src/tts/` and `src/game/`, which sit unused until they are picked up, and `src/generated/`, the vendored files under `src/parse/allstar/` (those that open with a license block), `*/fixtures/` and test files. `scripts/` is not in this story.

Measured on 2026-12-10 with `outline --exports`: in `src/`, 85% of exported functions have a doc comment, but only 46% of exported types and 57% of exported consts do, and 52 files have no header comment, 21 of them in `src/parse` (`parse-core.ts`, `resolve.ts`, `classify.ts`, `tokenize.ts`, `types.ts` among them). `src/parse` has 353 undocumented exports. Outside the out-of-scope folders, 128 exported types or interfaces of 10 lines or more have no doc comment (26 in `src/parse`, 25 in `src/interpret`, 22 in `src/grammar`, 15 in `src/lint`).

### Part 1: the outline tool (`scripts/outline.ts`, tests in `scripts/outline.test.ts`)

1. **Doc comments in plain code mode.** `outline FILE.ts` (and a directory's files) prints, after each declaration's line, the first sentence of its doc comment, exported or not, class members included, the same sentence `--exports` prints. A declaration with no doc comment prints as it does now, with no `—` marker. A collapsed run of short entries stays collapsed.
2. **`--undocumented`, with `--exports`.** Lists only the gaps: each file with no header comment, and each export with no doc comment, under its file; a file with no gap prints nothing. Re-exports are never a gap. It exits 0 either way: it is a reading aid, not a check.
3. Update the usage text and the step 1 wording in `code-layout.md#splitting-a-file` to name both.

### Part 2: `src/parse`

Every file under `src/parse` outside the out-of-scope files gets a header comment, and every export a doc comment, until `outline --exports --undocumented src/parse` lists nothing outside the vendored files.

### Part 3: headers and data shapes in the rest of `src/`

- A header comment on each remaining header-less file under `src/` outside the out-of-scope folders (24 files on 2026-12-10, for example `src/csv.ts`, `src/word-converter.ts`, `src/interpret/read-clauses.ts`, `src/lint/ageben-docs.ts`).
- A doc comment on each exported type or interface of 10 lines or more, and on the fields of such a type whose meaning the field name does not make plain (`Ctx` in `src/parse/resolve.ts` is done in part 2; for example `ActionRecord` in `src/interpret/actions.ts`, and the large types in `src/grammar/types.ts`).

### How to write the comments (parts 2 and 3)

- Read the code before writing about it; never describe a function from its name. A comment that would only restate the name and signature is not worth adding, but every export in scope still gets one that says what it is for.
- The first sentence stands alone in the outline: what the function returns or does, or what the type holds. Add a second sentence only for a constraint the caller must know.
- Where the code carries out a grammar rule, cite the owning section the way the documented files do (`resume-sense.md#resume-sense`); open the section to check it says what the code does. If the code and the grammar disagree, write down the mismatch as a follow-up and do not change the code.
- Follow `docs/meta/doc-style.md` for wording and the present-the-current-language-only rule (`docs/meta/grammar-docs.md#present-the-current-language-only`) for names and spellings. Check any Ageben form a comment cites with one batched `parse.mjs` call per cluster.
- **Comments only:** parts 2 and 3 change no code. `git diff -U0` on their commits shows only added or changed comment lines, and `npm test` and `npm run build` pass unchanged.

## Definition of Done

- `npm run -s outline -- src/parse/resolve.ts` prints, after each declaration's line, the first sentence of its doc comment, exported or not, class members included; a declaration with no doc comment prints as before, and a collapsed run of short entries stays collapsed. Tests in `scripts/outline.test.ts` cover each.
- `outline --exports --undocumented` lists each file with no header comment and each export with no doc comment, never a re-export; it prints nothing for a file with no gap and exits 0. Tests in `scripts/outline.test.ts` cover each.
- `outline`'s usage text and step 1 of `code-layout.md#splitting-a-file` name both.
- `outline --exports --undocumented src/parse` lists nothing outside the vendored files.
- `outline --exports --undocumented src` lists no header-less file outside the out-of-scope folders.
- Every exported type or interface of 10 lines or more in `src/`, outside the out-of-scope folders, has a doc comment.
- The fields of those types whose meaning their name does not make plain have doc comments (for example `ActionRecord` in `src/interpret/actions.ts` and the large types in `src/grammar/types.ts`).
- Each mismatch a comment found between the code and its grammar section is written down as a follow-up, and no code was changed for it.
- The commits of parts 2 and 3 change comment lines only (`git diff -U0`), and `npm test` and `npm run build` pass.
