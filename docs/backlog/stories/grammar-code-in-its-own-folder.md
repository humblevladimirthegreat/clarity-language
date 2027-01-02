---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Moves the code of the grammar tables to a folder of its own, so that where a file sits says what it may hold.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `grammar-code-in-its-own-folder.md`, *The code of the grammar tables in a folder of its own*:

  > **Problem.**
  >
  > `src/grammar/` holds rows, which are literals only, and the code that reads, checks and renders them, side by side. The grammar-literal lint holds every file directly in the folder to literals unless its `EXEMPT` list names it, so each new code file there needs an entry, a mention in the lint's header comment, and often a name in its test. An editor who forgets it learns so only from the lint.
  >
  > More than 20 commits have changed the list, most of them to add a file. Some of them:
  >
  > - `72de6abd4`, `stamp.ts`;
  > - `9cb8a992f`, `check-slots.ts`;
  > - `b9947c7ad`, `check-shape-rows.ts`;
  > - `9a857aa30`, the claim files;
  > - `4a9334659`, `cites.ts`;
  > - `hygiene-split-grammar-types`, `solver-types.ts` and `claim-types.ts`.
  >
  > `git log -G'^const EXEMPT = new Set' -- src/lint/grammar-literals.ts` lists them all.

  > **Sketch.**
  >
  > Where a file sits says what it may hold. The exempt files move to one folder, `src/grammar/engine/`, which the lint leaves out by its path, and every other file under `src/grammar/` holds literals. `EXEMPT`, its header comment and the list in the header of `types.ts` go, and a new code file needs no entry.

**Fixes so far:** more than 20 commits changed `EXEMPT`; the idea names six. **Cases still open:** each code file that a later story adds to the folder.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or case by case.**
   - (a) A folder for the code. One or two phases, once, with no change to any reading.
   - (b) Go on as before: a line in the list, the header comment and the test for each new file, learned from a failed lint.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). The list has grown by a file more than 20 times, and nothing else tells an editor what the folder may hold.
2. **Which side moves.**
   - (a) The code, to `src/grammar/engine/`.
   - (b) The row files that sit directly in `src/grammar/`, each to a family folder.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a). The rows' paths stand in each `GrammarFile`'s `file` field and in what is generated from it, and the code's mostly in imports, which a move rewrites.
3. **Whether the type files and `index.ts` move too.**
   - (a) Yes: no name is left for the lint to list.
   - (b) No: the imports of most row files stay as they are, and the list keeps those names.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a).
4. **What keeps rows out of the new folder.** The lint passes over it, so a row file put there would be held to nothing.
   - (a) The lint fails on a file in the folder that exports a `GrammarFile`.
   - (b) Nothing.

   **Class:** autonomous, Code shape. **Confidence:** high.
   **Pick:** (a). The check is then as strong as today's.

**The change.** The files go through `git mv` or the repo's own move tool, and the script that rewrites the imports runs in a commit of its own. It changes an import line in most row files, which other open stories edit too; a rebase settles such a line.

**Files:** `src/lint/grammar-literals.ts` with its test, the code files directly in `src/grammar/` (`src/grammar/types.ts`, `src/grammar/index.ts`, `src/grammar/stamp.ts`, `src/grammar/cites.ts`, `src/grammar/check-slots.ts`, `src/grammar/check-shape-rows.ts`, `src/grammar/solver-types.ts`, `src/grammar/claim-types.ts` and the rest of `EXEMPT`), `docs/meta/grammar-tables.md`, `docs/meta/code-layout.md`, and each import of a moved file

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- `EXEMPT` is gone, with its header comment and the list in the header of `types.ts`, and the lint goes by the folder.
- A test shows that the lint fails on a file in the new folder that exports a `GrammarFile`, and on code in a row file.
- No path to a moved file's old place is left in `src/`, `scripts/`, `docs/meta/` or `.runner/project.json`.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change.
- `npm run round-trip -- --check`, `npm run build` and `npm test` pass.
- `npm run verify -- --changed` passes.

**Audit:** moved to review: its `areas` name only `language` and leave out `tooling`, which owns `src/lint/`: the story changes the rule that the grammar-literal lint goes by, and a script rewrites the imports of the moved files, 189 lines of them under `scripts/` and 31 in `engine`'s `src/interpret/`, both major changes by `backlog.md#areas`. Its figures reproduce (25 commits changed `EXEMPT`), and its kind rules and its effort hold.
