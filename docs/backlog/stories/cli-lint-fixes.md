---
{
  "status": "finishing",
  "epic": "follow-ups.md",
  "priority": 3,
  "after": [],
  "related": [],
  "size": 5,
  "defer_until": null,
  "cloud": false,
  "kind": "tooling",
  "audit": "review"
}
---
Make the command-line tools, the doc lints, the English-helper eval and the type-check hold up the way agents use them.

It runs in 4 parts, in this order (1. cli-robustness; 2. lint-fixes; 3. english-helper-eval-fixes; 4. vue-typecheck). Each part keeps its items, its change and its own Definition of Done; the story is done when every part's is met.

## Part 1: cli-robustness

Make six command-line tools hold up the way agents use them: `deps --check-move` ignores a header comment that runs straight into code, `deps --importers` survives a file that vanishes mid-run, `outline` ends quietly when its pipe closes, `npm test` takes a directory, the published agent files lose the standalone `<a id>` lines, and `grammar-rows` takes flags in any order, several files, a cheat-sheet path and `--help`, with a usage line instead of a stack trace.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (retro of `resolve-verbless-split.md`): "`npm run -s deps -- --check-move` prints a new file's header comment and exits 1 when no blank line follows the comment, though `docs/meta/code-layout.md` line 35 and `scripts/deps.ts` lines 22 to 23 say it ignores the header: `headerLines` in `scripts/lib/deps.ts` (lines 425 to 439) returns an empty set at line 433 when the comment runs straight into code. `src/parse/verbless.ts` lines 1 to 3 show it (two `//` lines, then an import), and the P1 worker and conductor each had to judge the two printed lines by eye. Let a header end at the first line that is not a comment, with a test, or add the blank line to `verbless.ts` and say on the page that the header must end at one."
- 2026-12-07 (retro of `agent-summaries.md`): "`scripts/lib/llms-txt.ts` lines 57 to 58, the docstring of the page cleaner says heading ids are removed, but a standalone `<a id="…"></a>` line stays in the published agent files, since the tag strip on line 102 takes only capitalised tags; it now sits between a heading and its `> Rules:` line. Strip the line or correct the docstring (S4 reported it in phase 2; the conductor that would have filed it was killed)."
- 2026-12-07 (retro of `ending-grades-principle.md`): "`npm run -s outline -- docs/grammar/terminology.md | head -120` crashes with an unhandled `EPIPE` and a stack trace when `head` closes the pipe (P2, T3). `scripts/outline.ts` should end quietly on `EPIPE`."
- 2026-12-07 (retro of `parse-cli-rejection-id.md`): "`npm run -s deps -- --importers src/parse/cli.ts` crashed with `ENOENT` on `docs/grammar/.vitepress/config.ts.timestamp-<n>.mjs` (`importersOf`, `scripts/lib/deps.ts` line 668) while the baseline's build ran: the build's temp file was listed and then gone before the read. Skip a file that disappears between the listing and the read, or leave `*.timestamp-*.mjs` out of the listing."
- 2026-12-08 (retro of `find-mass-edit.md`): "`npm test -- src/find/` fails with `EISDIR`: `scripts/test.mjs` passes its file arguments straight to the test runner (`const files = named.length ? named : …`), so a directory is read as a file. The plan's W1 check named the directory and W1 had to rerun with files. Expand a directory argument to the test files under it, or have `npm run plan-check` flag `npm test -- <directory>` in a plan."
- 2026-12-07 (`realizer-reads-rows.md` P2): "`npm run grammar-rows -- --check FILE…` and `--lint FILE…` with several files report only one file checked; each file had to be run alone."
- 2026-12-07 (retro of `realizer-reads-rows.md`): "`npm run grammar-rows -- --help` throws `unknown argument --help` with a stack trace (`scripts/grammar-rows.ts` line 86); print the usage line and exit 0. Two P2 workers ran it first."
- 2026-12-08 (`scope-traits-reading-changes.md` P1): "`npm run grammar-rows -- --prose` crashes when given a cheat-sheet path (`cheat-sheets/word-reach.md`); it takes plain page names only. Accept the path or print a usage error."
- 2026-12-07 (retro of `scope-traits-reading-changes.md`): "`scripts/grammar-rows.ts` `parseArgs` (line 78) takes page names only right after `--render`, so `npm run grammar-rows -- --render --write evidentiality.md`, the order the plan's C1 and F1 units gave, throws *unknown argument evidentiality.md* with a stack trace (C1 calls 22 to 24). Take bare names after `--write` as the render's pages, or have the error name the order `--render PAGE… --write`."
- 2026-12-08 (`scope-traits-row-fields.md` P3): "`npm run grammar-rows -- --render --write PAGE…` fails when `--write` comes before the page names (`scripts/grammar-rows.ts`, `runRender`); accept the flag in any position, or say the order in its usage line."

**State at the refill (2026-12-08):** every item still holds. `headerLines` is at `scripts/lib/deps.ts` lines 426 to 440 and returns `new Set()` (line 434) when a comment line is followed by code with no blank line between; the page's sentence is now `docs/meta/code-layout.md` line 41 (*Check the move*). `cleanPageMarkdown`'s docstring (`scripts/lib/llms-txt.ts` lines 57 to 63) still says heading ids are removed, and the tag strip (line 102) matches only `<[A-Z]…>` tags. `scripts/outline.ts` writes with `console.log` and has no `EPIPE` handler. `importersOf` (`scripts/lib/deps.ts` line 663) calls `readFileSync` (line 668) on each file `projectSourceFiles` (line 593) listed, with no guard. `scripts/test.mjs` line 51 still takes `named` as files. `parseArgs` (`scripts/grammar-rows.ts` lines 78 to 98) collects names only right after `--check`, `--render`, `--prose` or `--lint`, and throws `unknown argument …` (now with the usage list) for anything else, `--help` and a name after `--write` included; `main` (line 411) lets the error escape as a stack trace.

**The change.**

1. `scripts/lib/deps.ts` `headerLines`: let the header end at the first line that is not a comment (return the comment lines collected so far instead of an empty set), so the code matches what `scripts/deps.ts` (lines 20 to 23) and `code-layout.md` already say, rather than adding a rule that a header must end at a blank line. Keep a block comment open across lines as now. Add cases to `scripts/lib/deps.test.ts`: a `//` header running straight into an import, and a `/** … */` header running into code; a file whose line 1 is code still has no header.
2. `scripts/lib/llms-txt.ts` `cleanPageMarkdown`: strip a line that is only an anchor tag (`<a id="…"></a>`, optional surrounding spaces) together with its line break, so the docstring's claim holds; leave inline `<a>` inside prose alone. This changes the published agent files, which is why the story is `review`. Add a case to `scripts/lib/llms-txt.test.ts`: a heading, an anchor line, then a summary, cleans to the heading followed by its `> Rules:` line.
3. `scripts/outline.ts`: on `process.stdout` `error` with `code === "EPIPE"`, exit 0 quietly (rethrow any other error). Add a test to `scripts/outline.test.ts` that spawns the script on a large page with its stdout closed early (e.g. read one chunk, then destroy the stream) and asserts no stack trace on stderr and exit 0.
4. `scripts/lib/deps.ts` `importersOf`: skip a file whose read throws `ENOENT` (it vanished between the listing and the read), and also leave `*.timestamp-*.mjs` out of `projectSourceFiles`, since those are the site build's temp files and never import a project module. Add a test that calls `importersOf` with a listed path that does not exist and gets the other files' importers.
5. `scripts/test.mjs`: expand a named argument that is a directory to the test files under it that match `TEST_PATTERNS` (sorted), rather than adding a `plan-check` rule, so `npm test -- src/find/` works as people already write it; a named directory with no test files is an error naming it. Keep a named file as now and keep the full run's behaviour (the heavy lock and the record only when nothing is named).
6. `scripts/grammar-rows.ts` `parseArgs`: take a bare argument after `--write` as one more name of the flag that last took names (so `--render --write PAGE…` works as `--render PAGE… --write`); take `--help` (and `-h`) to print the usage line and exit 0; in `main`, catch an argument error and print its message and the usage line to stderr with exit 2, no stack trace. Output for an argument list that already worked is unchanged.
7. Have `--prose` accept a page given as a path (`cheat-sheets/word-reach.md`, `docs/grammar/…/x.md`) the way `--render` accepts `PAGE…|FILE…`, or refuse it with a one-line message naming what it takes, whichever the page lookup allows without a new rule.
8. Find why `grammar-rows --check` and `--lint` with several files report one file checked, and make each file count.
9. Export `parseArgs` if the test needs it, and add cases to `scripts/grammar-rows.test.ts` for each of steps 6 to 8.

**Files:** `scripts/lib/deps.ts`, `scripts/lib/deps.test.ts`, `scripts/lib/llms-txt.ts`, `scripts/lib/llms-txt.test.ts`, `scripts/outline.ts`, `scripts/outline.test.ts`, `scripts/test.mjs`, `scripts/grammar-rows.ts`, `scripts/grammar-rows.test.ts`.

**Definition of Done:** `npm test -- scripts/lib/deps.test.ts scripts/lib/llms-txt.test.ts scripts/outline.test.ts scripts/grammar-rows.test.ts` passes with the new cases; `npm run -s deps -- --check-move 040008fc9^:src/parse/resolve.ts src/parse/resolve.ts src/parse/verbless.ts` no longer prints `verbless.ts`'s two header lines; `npm run -s outline -- docs/grammar/terminology.md | head -5` prints five lines and no stack trace; `npm test -- src/find/` runs the test files under `src/find/` and passes; `npm run -s grammar-rows -- --help` exits 0 and prints the usage line; `npm run -s grammar-rows -- --render --write evidentiality.md` renders that page as `--render evidentiality.md --write` does (`git diff --stat` then shows no change on a fresh tree); `npm run -s grammar-rows -- --check src/grammar/questions/core.ts src/grammar/intention/ability.ts` reports `2 files`; `npm run verify -- --changed` passes.

## Part 2: lint-fixes

Make three doc lints check what they are meant to: `lint:anchors` reads the backlog's links and flags a link to a missing page, `lint:prose` refuses pages outside `docs/grammar/`, and `lint:forward-links` says which page rule a same-page forward link breaks.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-05 (`backlog-tracker.md` P2, the rest of an item the `meta-doc-stale-links` story took): "no lint flags a dead link under `docs/backlog/`: `scripts/lint-anchors.ts` skips every path `isNoLinkPath` (`scripts/lib/plan-paths.ts`) names, so the epics' link to the removed `meta/procedures/proposals.md` went unnoticed."
- 2026-12-07 (`agent-summaries.md` P3): "`lint:prose` flags `editor-path` on `docs/meta/grammar-docs.md` (lines 19, 20, 608, 613, 718) and `docs/meta/doc-style.md` (73, 112), a rule meant for grammar pages; it should not run on meta pages, or the lines need a fix."
- 2026-12-08 (`vowel-series-principle.md` P1): "`lint:forward-links` flags a link to a section further down the same stage page as a forward link (J1's `#everything-ua` on joins). A same-page link should pass, or the lint's rule should say why not."

**State at the refill (2026-12-08):** the `proposals.md` link itself is gone (`meta-doc-stale-links`), but the gap stays. `scripts/lint-anchors.ts` `markdownFiles` (line 166) skips every folder `isNoLinkPath` names (line 170), so no file under `docs/backlog/` is read as a source; and the check loop (lines 152 to 162) skips a link whose target page does not exist (`idsOf` returns `undefined`), so a link to a missing page passes everywhere, not only in the backlog. A rough count today finds about 26 such links under `docs/backlog/ideas/`, 8 under `docs/backlog/rejected/` and 4 under `docs/meta/`. `npm run lint:prose -- docs/meta/grammar-docs.md docs/meta/doc-style.md` prints 7 `editor-path` and 55 `link-filename` hits: the script (`scripts/lint-prose-style.ts`, line 38) takes any path, while every rule is written for grammar pages (line 1). `scripts/lint-forward-links.ts` compares a same-page link by offset on purpose: [teach now](../../meta/grammar-docs.md#teach-now-dont-preview-later) lists "this page's later H3s before they are taught" under *Cut*, but the failure line (line 124) says only `forward link to PAGE#id`.

**The change.**

1. `scripts/lint-anchors.ts`: read Markdown under `docs/backlog/` as link sources (all of it but `done/`, which is a frozen record), while `isNoLinkPath` keeps its other job: no page may link into those folders. Flag a relative `.md` link whose target file does not exist, as a new finding (`dead page link`) beside the dead-anchor one, for every scanned file; grammar links still resolve through `resolveLinkPage`, and a grammar link the site resolves is not dead. Fix each dead link the new check finds in the same story: retarget it when the page moved (`git log --follow` names the new path), or turn it into the page's name in backticks when the page is gone. Update the header comment. Add cases to `scripts/lint-anchors.test.ts` for a dead page link in `docs/backlog/` and in `docs/meta/`.
2. `scripts/lint-prose-style.ts`: refuse a path outside `docs/grammar/` with a one-line message (`lint:prose checks grammar pages only: <path>`) and exit 2, rather than run the grammar rules on it; the rules are the grammar pages' wording rules, and meta pages follow [doc style](../../meta/doc-style.md) by review, so a meta page needs no lint here. Say it in the usage comment (line 4).
3. `scripts/lint-forward-links.ts`: keep same-page links checked (the page rule wants them flagged), and when the target is the same page, print `link to a later section of this page (PAGE#id)` and end the failure block with a `Fix:` line citing `docs/meta/grammar-docs.md#teach-now-dont-preview-later`: teach the section first, move the link to the target's own section, or drop it. Name the same-page case in the header comment.

**Files:** `scripts/lint-anchors.ts`, `scripts/lint-anchors.test.ts`, `scripts/lint-prose-style.ts`, `scripts/lint-forward-links.ts` (with a case in `scripts/lint-forward-links.test.ts` if it can reach the message), and the Markdown files under `docs/backlog/` (not `done/`) and `docs/meta/` whose dead links step 1 finds.

**Definition of Done:** `npm run -s lint:anchors` passes after the dead links are fixed, and the new test cases fail without step 1; `npm run -s lint:prose -- docs/meta/doc-style.md` exits 2 with the one-line message, and `npm run -s lint:prose` with no paths prints what it did before; `npm run -s lint:forward-links` passes on today's pages; `npm test -- scripts/backlog.test.ts` `npm test -- scripts/lint-anchors.test.ts scripts/lint-forward-links.test.ts` passes; `npm run verify -- --changed` passes.

## Part 3: english-helper-eval-fixes

Make the English-helper eval score a draft the reading step refuses as a no-parse, and bring the procedure page's stored `--only` sample up to today's line numbers.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`agent-summaries.md` P3): "`scripts/english-helper-eval.ts` `evaluate()` stores a draft the checker throws on (the bare `zazozon` on `roles.md:448`) as an unscored error row; it should count as a no-parse."
- 2026-12-07 (`agent-summaries.md` P3): "`docs/meta/procedures/english-helper.md` line 122, the 2026-12-01 `--only` list still has the old line numbers; every item has moved."

**State at the refill (2026-12-08):** the parse check is not what throws: `verifyDraft` (`src/english-helper/verify.ts` line 177) catches its own errors, and `zazozon` parses (`node scripts/parse.mjs --check-lexicon 'zazozon'` glosses it). The stored row's error is the reading's *a body with no verb and no subject + predicate is a short reply, and a short reply needs a sentence before it to answer …* (from `src/grammar/fill-ask.ts`), thrown by the back-translation step: `promptForPassage([reply.ageben], …)` at `scripts/english-helper-eval.ts` line 418, inside `evaluate()` (line 338), whose one `catch` (line 429) stores any error as `row.error`, and error rows are left out of the score. On the page, line 122's list (`clause-sequence.md:62` … `restrictors.md:242`) has the lines of commit `a89957596` (the closed-forms phase 3, which wrote it); line 124 gives today's lines for the first 20 items only. Line 122 also cites the run's commit as `8377d21`, which this repository does not know; `a89957596` (*order rule*) is the one the sentence describes.

**The change.**

1. `scripts/english-helper-eval.ts` `evaluate()`: run the back-translation prompt build (line 418) in its own `try`; when it throws, the draft has no reading, so set `row.parses = false`, `row.outcome = "no-parse"`, keep the message in a new optional `Row` field (`readError`), and return the row, as the parse-failure branch (line 406) does. Errors from the model calls and the verdict check stay error rows. Where the report lists no-parse drafts, show `readError` beside the draft. So that a test can reach it without model calls, move the decision into a small exported function (for instance `readsOrNoParse(draft, tables, ctx)` in `src/english-helper/verify.ts`, returning the prompt or the message) and add a case to `src/english-helper/verify.test.ts` with `zazozon` (refused) and `zazozon geyel.` (read).
2. `docs/meta/procedures/english-helper.md` lines 122 and 124: for each of the 40 items, read its line at `a89957596` (`git show a89957596:docs/grammar/<band>/<page>`), find the same English on today's page, and write one list of all 40 at today's lines in line 122, saying the lines are as of the commit that edits them; cut line 124's partial list and keep its sentence that the 2026-12-07 batches used the first 20. Replace `8377d21` with `a89957596`. Check the list with `npm run english-helper-eval -- --dry --only <the list>`, which fails on a line with no item (`--only: no item at …`).

**Files:** `scripts/english-helper-eval.ts`, `src/english-helper/verify.ts`, `src/english-helper/verify.test.ts`, `docs/meta/procedures/english-helper.md`.

**Definition of Done:** `npm test -- src/english-helper/verify.test.ts` passes with the new case; `npm run english-helper-eval -- --dry --only <the 40 items>` lists 40 items with no `no item at` error and costs nothing; `npm run verify -- --changed` passes. Not cloud: step 2 reads commit `a89957596`, which a shallow clone lacks.

## Part 4: vue-typecheck

Type-check the site's Vue components: add `vue-tsc` as a dev dependency and run it in place of `tsc` on the `.vitepress` project, in `npm run typecheck` and the build.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`shared-interpretation.md` P1): "no check type-checks `docs/grammar/.vitepress/components/*.vue` (`tsc -p docs/grammar/.vitepress` covers only `.ts`), so A1's `WizardSandbox.vue` edits were checked only by the site build; add `vue-tsc` to `npm run typecheck` or say on the page that Vue files go unchecked."
- 2026-12-07 (`mind-map-view.md` P2): "no job type-checks `.vue` files: the `.vitepress` tsconfig includes only `**/*.ts` and there is no `vue-tsc`, so a component's type errors surface only at build time or not at all."

**State at the refill (2026-12-08):** both stand. `docs/grammar/.vitepress/tsconfig.json` has `"include": ["**/*.ts"]`; `node_modules/.bin/vue-tsc` does not exist; `package.json` line 10 runs `tsc --noEmit -p docs/grammar/.vitepress`, and `scripts/build.mjs` line 129 runs the job `tsc vitepress`. There are 25 components under `docs/grammar/.vitepress/components/`; `scripts/runner-ui` has none.

**The change.** The item's choice goes to `vue-tsc`, since a page note would leave 25 components unchecked; the new dependency is why this story is `review`.

1. `npm install --save-dev vue-tsc` (the version that matches the installed `vue` and `typescript`); commit `package.json` and `package-lock.json`.
2. `docs/grammar/.vitepress/tsconfig.json`: include `**/*.vue` beside `**/*.ts`, and add what `vue-tsc` needs to resolve the components' imports (the aliases are already in `paths`).
3. `package.json` `typecheck` and `scripts/build.mjs` line 129: run `vue-tsc --noEmit -p docs/grammar/.vitepress` in place of `tsc`, keeping the job's label `tsc vitepress`, so a phase baseline keyed by it still compares. If `scripts/lib/changed-scope.ts` runs that job by then (the `scoped-test-selection` story adds it), change its command there too.
4. Fix each type error `vue-tsc` reports in the components, changing no behaviour; when a fix would change behaviour, add a `// @ts-expect-error` with the reason and list it in the report instead.
5. Where `docs/meta/` says what the type check covers (grep `tsc -p docs/grammar/.vitepress` and `typecheck` under `docs/meta/`), say that it covers the Vue components too.

**Files:** `package.json`, `package-lock.json`, `docs/grammar/.vitepress/tsconfig.json`, `scripts/build.mjs`, possibly `scripts/lib/changed-scope.ts`, the components with type errors, the `docs/meta/` page that names the type check.

**Definition of Done:** `npm run typecheck` passes and, with a deliberate type error put in one component (then removed), fails on it; `npm run build` passes; `npm run verify -- --changed` passes.
