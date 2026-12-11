**Status:** IN PROGRESS, 2026-12-10, phase 1 (preflight; parked on decision 1 before any edit). *Decided by agent:* none yet.

Story: `registry-leaf-entries.md`. Base commit for every before/after comparison: `9cb62d85e` (the allowlist tables in `docs/meta/procedures/drill-generation.md`, the rows of `docs/grammar/.vitepress/lib/hash-redirect.ts`, `scripts/site-redirects.json`, and the `dist/` built from it).

## Work map

| Item | Done item (short) | Cluster | State |
|------|-------------------|---------|-------|
| D1 | lexicon: two adds at the end, or `core` on adjacent rows, merge and cherry-pick clean; tests | C1 | open |
| D2 | sidebar: two adds after the same item, a unit beside an item; tests | C4 | open |
| D3 | same row or item changed differently: conflict on that row only, exit 1; tests | C1 (lexicon), C4 (sidebar) | open |
| D4 | `unit-worktree merge` of two units each adding a sidebar row and a lexicon row merges clean | C4 | open |
| D5 | `mergeSafePatterns` returns the sidebar and lexicon paths; test | C1 (lexicon), C4 (adds the sidebar JSON line) | open |
| D6 | `npm ci` sets the drivers; `backlog doctor` stops on a missing one; test | C1 | open |
| D7 | `hash-redirect.ts` holds no rows; loader rows equal the 200 old rows as a set (recorded in Facts) | C3 | open |
| D8 | `dist/amplify-redirects.json` and stubs under `dist/grammar/` unchanged | C3 | open |
| D9 | `move-heading --write` and `peel-headings --write` write `movedFrom` and touch no other registry; tests | C4 | open |
| D10 | allowlist tables gone from `drill-generation.md`; `npm run allowlist` prints the same rows (recorded in Facts) | C2 | open |
| D11 | every allowlist reader goes through one loader; build still fails on a `generate` page with no checkpoint | C2 | open |
| D12 | no `checkpoint` or `movedFrom` text in a built page's JS chunk | C3 (`transformPageData`) | open |
| D13 | the docs under the story's **Docs** say what changed | C5 | open |
| D14 | `npm run verify` passes | every cluster; full run at each phase end | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. C2 to C4 rest on decision 1 (how page frontmatter is parsed and written); C1 does not.

1. **C1, lexicon merge driver and driver plumbing** (D1, D3 lexicon half, D5 lexicon half, D6). New `scripts/merge-drivers/lexicon-csv.ts` and its test; `.gitattributes` (three lexicon lines); `package.json` (`prepare` script that sets `merge.<name>.driver` in the clone's config); `scripts/lib/run-queue-slots.ts:65-90` (`mergeSafePatterns` also counts `merge=<driver>` for the drivers this story adds) and `scripts/lib/run-queue-slots.test.ts:140-155`; `scripts/lib/backlog-doctor.ts` (a `stop` line per driver named in `.gitattributes` but missing from `git config`, near `doctor` at :298) and its test `scripts/lib/backlog-doctor.test.ts` or `scripts/lib/backlog.test.ts`. CSV reading and writing goes through `src/csv.ts` (`parseCsv`, `serializeCsv`, `escapeCsvField`), checking that a clean merge writes the file byte for byte as git would (line endings, trailing newline, quoting).
2. **C2, page frontmatter module and the allowlist** (D10, D11). A frontmatter reader and writer for grammar pages (beside `parseFrontMatter` in `src/lint/learning-order.ts:15-31`, or a new module it uses), per decision 1; an allowlist loader that reads `checkpoint` from every page; a one-off migration script under `tmp/scratch/` that writes `checkpoint` onto each page with a row (42 Beginner-table rows, about 80 later-table rows, one row per file) and deletes the two tables (`drill-generation.md:236-381`, keep the `## Allowlist` head and its status key); `npm run allowlist` (new script, `--band`, `--status`). Readers to move onto the loader: `src/lint/checkpoint-inventory.ts` (`allowlistRows` :66, `AllowlistRow` :52, the check at :160-240; `recipeRows` keeps reading `drill-generation.md#recipe-track-settings`), `src/lint/drill-coverage.ts:38-45`, `scripts/verify.ts:94,171`, `scripts/lib/verify.ts:226`, `scripts/checkpoint-pack.mjs:68-100`, `scripts/lint-ageben-docs.ts:335-350`, `scripts/lib/changed-scope.ts:13-37` (a page's `checkpoint` edit now sits in the page, so the corpus-only trigger changes), `src/lint/hints.ts:19,25`, and their tests (`src/lint/checkpoint-inventory.test.ts`, `src/lint/drill-coverage.test.ts`, `scripts/lib/changed-scope.test.ts`). The meta-doc checks that cite the allowlist (`scripts/lib/meta-docs-paths.ts`, `scripts/lib/meta-docs-identifiers.ts`, `scripts/lib/meta-docs-content.ts`) only need a look: grep showed their `allowlist` hits are other allowlists. Fence the migration's write in its own commit.
3. **C3, `movedFrom` and the site build** (D7, D8, D12). Migration script writes `movedFrom` onto each landing page from the 200 `hashRedirects` rows (`docs/grammar/.vitepress/lib/hash-redirect.ts:18-219`; the type, `routePathToPage`, `pageToRoutePath` and `applyHashRedirect` at :1-16 and :221-252 stay) and from the 48 `pageMoves` rows of `scripts/site-redirects.json` whose target is a grammar page; rows targeting no grammar page stay in the JSON. A VitePress data loader over all pages' `movedFrom` feeds `docs/grammar/.vitepress/theme/Layout.vue` in place of the static import; `docs/grammar/.vitepress/lib/hash-redirect.test.ts`; `scripts/lib/site-redirects.ts` (`loadSiteRedirects` :23) and its test; `scripts/publish-docs-extras.mjs` (stubs and `dist/amplify-redirects.json` from `movedFrom`); `scripts/rename-language.ts` (reads `site-redirects.json`); `scripts/lint-anchors.ts` and its test (read hash rows); `docs/grammar/.vitepress/config.ts` gains `transformPageData` dropping `checkpoint` and `movedFrom`. Before the migration, save `dist/amplify-redirects.json` and the stub list from a build at the base commit; compare after.
4. **C4, sidebar JSON, sidebar driver and the tools that write registries** (D2, D3 sidebar half, D4, D5 sidebar half, D9). Move the data of `docs/grammar/.vitepress/lib/reading-order.ts` (`orientation` :9-13, `beginnerUnits` :15-102, `intermediateUnits` :107-260, `advancedUnits` :265-311, `claritishLessons` :434-453, `recipePages` :455-463) into `docs/grammar/.vitepress/lib/reading-order.json`, keeping every export name and type in the `.ts`; new `scripts/merge-drivers/sidebar.ts` and its test; `.gitattributes` and `package.json` (`prepare`) gain the sidebar driver; `run-queue-slots.test.ts` gains the sidebar path. Then every tool that wrote a registry, each file in one pass: `scripts/lib/peel-band.ts` (`addSittingToUnit` :242-291 and `UNIT_EXPORT` :225 edit the JSON; `addAllowlistRow` :441-479 writes `checkpoint` frontmatter; `appendObjectToExportedArray` :167 may go), `scripts/peel-band.ts`, `scripts/lib/peel-headings.ts`, `scripts/peel-headings.ts`, `scripts/move-heading.ts`, `scripts/lib/hash-rows.ts` (`applyHashMoves` :10 keeps its rules over `movedFrom`; `writeHashRedirects` :67 goes), `scripts/retarget-id.ts`, `scripts/lint-ageben-docs.ts` (hash-row hits), with tests `scripts/lib/peel-band.test.ts`, `scripts/lib/peel-headings.test.ts`, `scripts/lib/move-heading.test.ts`. The two-unit merge test (D4) goes beside the `unit-worktree` tests (`scripts/unit-worktree.ts`; find its test with `ls scripts/*unit-worktree*`).
5. **C5, docs and the final check** (D13, D14). `docs/meta/procedures/conducting.md#running-with-subagents` (the shared list drops the sidebar, redirects, the allowlist and the lexicon; a leaf edits them as usual), `docs/meta/procedures/queues.md#merge-safe-paths`, `docs/meta/site-redirects.md`, `docs/meta/procedures/drill-generation.md` (`#allowlist` describes the frontmatter and the printer; the `edit-allowlist` task edits frontmatter; skip the lines C2 already rewrote), `docs/meta/grammar-docs.md` wherever page frontmatter keys are listed, the read-by blocks (`npm run page-readers -- --write`, fenced), and `.claude/` or `AGENTS.md` only if a line there names these registries as shared.

## Open files

None.

## Facts

- Lexicon merge keys (checked at preflight, all unique): `data/lexicon-published.csv` by `root` (1422 rows), `data/lexicon-compounds.csv` by `stem` (1009 rows), `data/lexicon-overlays.csv` by `sense_form` plus `pos` (251 rows; `sense_form` alone repeats 99 times). A respelled key merges as one row dropped and one added.
- `.gitattributes` today holds only `merge=union` lines; `mergeSafePatterns` (`scripts/lib/run-queue-slots.ts:80`) skips any line without `merge=union`.
- Grammar page frontmatter today is one line, `band: <band>`, read by the flat `key: value` parser `parseFrontMatter` (`src/lint/learning-order.ts:18`). No YAML library is installed (`node_modules` has no `yaml`, `js-yaml` or `gray-matter`; VitePress bundles its own).
- `hashRedirects` holds 200 rows at the base commit; `site-redirects.json` `pageMoves` holds 48 rows, each with `from`, `to` (public paths) and a `note`.
- The allowlist at the base commit: one row per file, no file twice; the Beginner table has no Band column (cells: Path, File, Status, Setting, Introduces, Sibling OK / notes), the later table has one (Path, File, Band, Status, Setting, Introduces, Notes).
- `docs/grammar/.vitepress/config.ts` has no `transformPageData` yet.
- Verify baseline at the base commit: 183 error keys.

## Decisions settled

None yet. Agent-class choices the next owner settles and records here: (a) the sidebar JSON holds `orientation`, the three bands' units, `claritishLessons` and `recipePages`, and `cheatSheetSidebar` stays in the `.ts` since cheat sheets stay shared (code shape, autonomous); (b) the `movedFrom` and `checkpoint` key shapes, within decision 1's answer (story: owner picks; autonomous); (c) the drivers run as `npx --no-install tsx scripts/merge-drivers/<name>.ts %O %A %B` (code shape, autonomous).

## Decisions for the user

1. **How the grammar pages' new frontmatter keys are read and written.** `checkpoint` (with a block-string notes cell) and `movedFrom` (a list of entries) are nested YAML. VitePress parses page frontmatter with its own bundled parser, but the lint, `verify`, `publish-docs-extras.mjs`, the allowlist printer and the peel tools run outside VitePress, and the repo has no YAML library; today's reader is a flat `key: value` parser. Choosing between a library and custom code is a blocking *Maintainability* decision.
   - **A.** Add the `yaml` package (no dependencies of its own) as a devDependency; one module reads every page's frontmatter with it, and the peel tools edit it through its document API, which keeps the other keys and comments as written.
   - **B.** Custom code: extend `parseFrontMatter` into a reader and writer for a fixed subset (block maps, lists of maps, plain and quoted scalars, `|` block strings), with tests that the subset is valid YAML as VitePress reads it.
   - **C.** No YAML structure: each key's value is one line of JSON (`checkpoint: {"status": "exists", …}`), which is valid YAML, read with `JSON.parse`. No block string for long notes, so a long allowlist note is one long line.
   - **Recommendation:** (medium) A. A library reads the pages exactly as VitePress does, so a page that builds is a page the lint reads the same way; a hand-written subset parser is the kind of code that drifts from the real parser without a failing test, and C gives long notes up as unreadable one-line JSON, which the story asks to avoid.
