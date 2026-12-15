---
{
  "epic": "follow-ups.md",
  "after": [
    "lean-tests-trim-tooling"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow",
    "tooling",
    "language"
  ],
  "kind": "tooling",
  "audit": "review",
  "effort": "medium"
}
---
Fixes the backlog store and its CLI, `move-decl` and `deps`, the doc-link and git tools, `lexicon-review`, `checkpoint-pack` and the meta-docs lint.

Parts, in order: 1. Backlog store and CLI; 2. `move-decl`; 3. move-decl: a default import of an `export =` module; 4. deps-and-move-decl; 5. doc-link-and-git-tools; 6. lexicon-review-tool; 7. checkpoint-pack-csv; 8. Meta-docs lint: identifiers and code cites.

## Part 1: Backlog store and CLI

**Items:**

- 2026-12-10 (user, merging the refill's stories): `npm run backlog` has no command to delete a story that has not started together with its record, short of `turn-down`, which also writes a `## Turned down` line that tells later refills never to propose the work again. Merging `script-help-and-comments` into `script-small-fixes` by `git rm` left its record (priority 7, set in the UI) behind, and the doctor noted `story-file`; it was removed by sending the store's `removed` command from a one-off `tsx` probe. Add a command (say `backlog -- remove <id> "<reason>"`, or `turn-down --merged-into <id>`) that removes a not-started story and its record with no turned-down line, carrying its priority to the story it was merged into when that one has none.
- 2026-12-11 (`backlog-store-types.md` P1): `npm run backlog -- migrate --write` on a clone with no store yet makes a version-5 store but leaves epics in `docs/backlog/epics/ready/` and `refining/`, where no lookup now reads them, since no checkout step runs on that path. Run `moveEpics` (`scripts/lib/backlog-epic-move.ts`) first, as its own commit, as `upgradeExisting` runs the checkout steps; the one-commit assertions in `scripts/lib/backlog-migrate.test.ts` and `scripts/backlog.test.ts` follow.
- 2026-12-11 (`backlog-store-types.md` P1): `scripts/lib/backlog-legacy.ts` lines 17-18 put a local `EPIC_DIRS` const between import statements; and `scripts/lib/backlog-files.test.ts` lines 160-161 still pass `EPICS_DIR` to `epic()`, which now defaults to it.
- 2026-12-11 (`test-cost-tool-tests`): `scripts/lib/backlog-store-procs.test.ts` *refuse exactly one of two stories taking the same takenUp* failed once in a full `npm test` under load (child 2: `database is locked` at `scripts/lib/backlog-store.ts:264`, reading `PRAGMA user_version`) and passed alone. Opening the store does not wait out a lock another process holds: give that read the store's busy timeout, or retry it.
- 2026-12-12 (`next-when-each-ends`): `underWayNow` (`scripts/lib/backlog-queue.ts`) puts a stopped story in `inSlot`, so `fillSlots` (`next --slots`) and `whenEachEnds` (`next`) count it as holding a slot, and with `parallel` slots full a free-slot pick never shows. The runner ends a stopped story's slot (`stopped` in `scripts/run-queue.ts` throws `SlotEnd`), and a later launch's `pickStory` passes the story over and starts another. Decide whether a stopped story holds a slot in these views. If it does not, count it only for the slot checks, as one in the cloud is counted, and drop the `stopped` case's line, or keep that line with no slot behind it.
- 2026-12-12 (`fail-loudly-runner-reports` P1): `upgradeStore` in `scripts/lib/backlog-store.ts` (about line 604) throws a plain `Error` when no upgrade step exists, so the catch in `openUpgradedCopy` (`scripts/lib/backlog-store-clone.ts`) is marked; a dedicated error class would let it narrow.
- 2026-12-13 (`lean-tests-recorded-git`, session build): `scripts/lib/backlog-refill.ts` line 40 loads the backlog with `new Date()` while the refill's id uses `opts.today`; pass `opts.today` so a refill reads one clock.
- 2026-12-13 (`lean-tests-recorded-git`, session build): `scripts/backlog.ts` line 1268, `answerDecisions` takes `now: () => new Date()` with no seam, so the `cli-backlog` scene's `decide` stops the clock with `mock.timers`; let the CLI's deps carry `now`.

**State at the refill:** all eight hold. `npm run backlog -- --help` lists no remove command; the store has a `removed` command (`scripts/lib/backlog-commands.ts` lines 151, 495), and `turn-down` is `turnDown` (`scripts/backlog.ts` line 1050; args at 91, spec at 283, parse at 532). `migrateWrite` (`scripts/lib/backlog-migrate.ts`, about line 335) runs no checkout step on the no-store path (lines 339-350); `moveEpics` is at `scripts/lib/backlog-epic-move.ts` line 72. `backlog-legacy.ts` line 18 still sits between imports; `backlog-files.test.ts` lines 162-163 still pass `EPICS_DIR`. `openStore` (`scripts/lib/backlog-store.ts` line 684) reads `userVersion` (line 688) before `tuneFile` sets the busy timeout (line 690), and `storeVersion` (line 744) and `upgradeStore` (line 764) read it with none. `underWayNow` (`scripts/lib/backlog-queue.ts` line 167) puts a stopped story in `inSlot` (line 183). `upgradeStore` throws a plain `Error` at line 774, and `openUpgradedCopy`'s caller catches everything at `scripts/lib/backlog-store-clone.ts` lines 174-179. `writeRefill` (`scripts/lib/backlog-refill.ts` line 40) loads with `new Date()`. `answerDecisions` (`scripts/backlog.ts` line 1268) takes `now: () => new Date()`, and the `cli-backlog` scene stops the clock with `mock.timers` (`scripts/lib/git-scenes/cli-backlog.ts` line 156).

**The change.**

1. `remove` (item 19): add `npm run backlog -- remove <id> "<reason>" [--merged-into <id>]` to `scripts/backlog.ts` (args union near line 91, spec near 283, parse near 532, a handler beside `turnDown`). It refuses a story past `todo`, in the cloud or claimed, and one a live runner holds; it `git rm`s the story file, sends the store's `removed` command, and, with `--merged-into`, sets that story's priority to the removed one's when it has none; one commit, `<id>: removed (<reason>)`. It writes no `## Turned down` line. Chosen over `turn-down --merged-into`, since turning down means "never again". Add the command to `docs/meta/procedures/backlog.md#commands-and-checks`'s list of who owns what.
2. `migrate --write` on a clone with no store (item 27): in `migrateWrite`, before `survey`, call `moveEpics` and commit its move on its own, as `upgradeExisting` (line 299) runs the checkout steps first; update the one-commit assertions in `scripts/lib/backlog-migrate.test.ts` and `scripts/backlog.test.ts` to two commits, and record the scenes again.
3. Item 28: move `EPIC_DIRS` (`backlog-legacy.ts` line 18) below the last import; drop the `EPICS_DIR` argument at `backlog-files.test.ts` lines 162-163.
4. Busy timeout (item 58): set `PRAGMA busy_timeout` right after `openExisting` in `openStore`, `storeVersion` and `upgradeStore`, before any read (split it out of `tuneFile`, which keeps the WAL line); a test that a version read waits out a held write lock, in `scripts/lib/backlog-store.test.ts`.
5. Stopped stories (item 67): a stopped story holds no slot, as the runner already treats it (`stopped` in `scripts/run-queue.ts` throws `SlotEnd`, and `pickStory` passes it over). In `underWayNow`, keep a story with a stop out of `inSlot` (line 183: drop `|| stop`) and return it in a new `stopped` list that `allUnderWay` (line 190) includes; `whenEachEnds` keeps its `stopped` line with no slot behind it, and `fillSlots` no longer counts it. Tests in `scripts/lib/backlog-queue.test.ts`.
6. Item 76: add `StoreUpgradeStepError extends Error` beside `StoreVersionError` (line 325), throw it at line 774, and narrow the catch at `backlog-store-clone.ts` line 177 to it, rethrowing the rest.
7. Item 122: `writeRefill` loads with `opts.today` as its date when given (`loadBacklog(root, opts.today ? new Date(opts.today) : new Date())`, matching how `refillId` reads it).
8. Item 125: add `now?: () => Date` to the deps `run` (`scripts/backlog.ts` line 1376) takes, pass it to `answerDecisions`, and have the `cli-backlog` scene pass a fixed clock for `decide`; keep `mock.timers` only while `done` still reads the clock itself.

**Files:** `scripts/backlog.ts`, `scripts/lib/backlog-migrate.ts`, `scripts/lib/backlog-legacy.ts`, `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-store-clone.ts`, `scripts/lib/backlog-queue.ts`, `scripts/lib/backlog-refill.ts`, `docs/meta/procedures/backlog.md`; tests `scripts/backlog.test.ts`, `scripts/lib/backlog-migrate.test.ts`, `scripts/lib/backlog-files.test.ts`, `scripts/lib/backlog-store.test.ts`, `scripts/lib/backlog-queue.test.ts`, `scripts/lib/backlog-refill.test.ts`; scenes and answers `scripts/lib/git-scenes/{cli-backlog,backlog-migrate}.ts` and `scripts/lib/git-answers/`.

## Part 2: `move-decl`

**Items:**

- 2026-12-14 (`lean-tests-shard-load`, session build): `npm run move-decl` refuses moving `resumeRewrite` from `src/retie/tokens.ts` to `src/retie/rebuild.ts` with "did not leave the moved declarations at the end", likely because of rebuild.ts's `export type … from` line.
- 2026-12-14 (`lean-tests-shard-load`, session build): `npm run move-decl` reported a false "load-time read across a cycle" when moving `SPEECH_MARK` from `src/lint/number-speech-docs.ts` to `src/lint/practice-items.ts`: it seems to count FROM's import of TO that the move itself removes.
- 2026-12-14 (`lean-tests-shard-load`, session build): `npm run move-decl` repoints importers with a `.ts` suffix (`from "./x.ts"`) where the files under `src/` import `.js`, writes `"` quotes in files that use `'`, and does not repoint an `export { … } from` re-export (`src/parse/browser.ts`'s `tryParseWithTables`); match the importer's style and follow re-exports.

**State at the refill:** all three moves were since made by hand (`resumeRewrite` is no longer in `src/retie/tokens.ts`; `SPEECH_MARK` is in `src/lint/practice-items.ts` L12; `src/parse/browser.ts` L8 re-exports from `./parse-core.js`), so each needs a fixture to reproduce. In `scripts/move-decl.ts` (last changed `70bf7697b`): the refactor's preferences (L35) set `quotePreference: "double"`; `specifierEnding` (L165-174) returns `.ts` for a file with no relative import ending in `.js` (a tie at 0 included), and `fixSpecifiers` (L180-195) applies it to each file the refactor wrote (L713-714); the importer scan the language service misses (L645-656) reads imports only, never an `export { … } from`; the cycle check (L657-668) masks FROM's imports of TO (`maskImportsOf`) only when TO exists, and reads FROM's text before the move; the end check (L693-699) refuses when any statement of TO not declaring a moved name follows the first moved one.

**The change.** In `scripts/move-decl.test.ts`, which builds temp repos (L19), first add one failing fixture per item, then fix each:
1. **End check (`resumeRewrite`).** TO holds an `export type { X } from "./y.js"` line after its imports, and a function moves in. Find where the refactor put the moved statement and the re-export; when the refactor inserts the moved block before such a line, relax the check at L693-699 to skip re-export statements (`ts.isExportDeclaration` with a `moduleSpecifier`) after the first moved one, or move the block after them; pick the one the fixture shows.
2. **Cycle (`SPEECH_MARK`).** Reproduce with a const FROM reads at load time that moves to TO, where TO imports FROM and FROM imports TO, so the import the move removes is the one that made the cycle. Mask in the cycle check (L657-668) the import of the moved names that the move removes, on both sides, so the check reads the files as they will be.
3. **Style.** Set `quotePreference: "auto"` (L35), which takes each file's own quotes. In `specifierEnding`, a file with no relative import takes its folder's ending: `.js` under `src/`, `.ts` under `scripts/` (as the repo writes them).
4. **Re-exports.** After the refactor, for each project file with an `export { … } from` FROM that names a moved declaration, repoint it to TO, split when it names both moved and staying ones, in the file's ending and quotes; extend the missed-importer scan (L645-656) to re-exports.
5. Each fixture passes; `code-layout.md#splitting-a-file` needs no change unless a refusal message it quotes changes.

**Files:** `scripts/move-decl.ts`, `scripts/move-decl.test.ts`.

## Part 3: move-decl: a default import of an `export =` module

**Items:**

- 2026-12-11 (`runner-and-cloud-fixes.md`): `npm run move-decl` refuses two moves it should make. Moving `copyTip` from `scripts/lib/run-story-watch.ts` into `scripts/lib/run-story-land.ts` writes an import of `WatchDeps` into the file that declares it (*Import declaration conflicts with local declaration*). Moving `until` from `scripts/run-queue-parallel.test.ts` into `scripts/lib/run-queue-world.ts` writes the default `assert` import as `import type`. Each move was made by the line-range fallback instead.

**State at the refill:** the first half is fixed: `dropSelfImports` (`scripts/move-decl.ts` line 150, commit `44202ad67`, after the item) drops TO's imports of itself, tested by *adds no import to TO of a name TO declares* (`scripts/move-decl.test.ts` line 166). The second half still holds: `npm run -s move-decl -- --dry-run scripts/run-queue-parallel.test.ts mergedAlone scripts/lib/zz-probe.ts` refuses with *new type error: 'assert' cannot be used as a value because it was imported using 'import type'*. `node:assert/strict` declares `assert` with `export =`, and TypeScript's Move to file writes its default import into TO as `import type` when the moved code uses it as a value.

**The change.**

1. Carry such an import verbatim through the path that already carries imports the refactor mishandles: in `unparentedImports` (`scripts/move-decl.ts` line 262), also count a default import (`s.importClause?.name`) whose module is declared with `export =` (the aliased symbol's declaration is the target of an `ExportAssignment` with `isExportEquals`, or the module symbol's `exports` holds `export=`). It is then hidden from the refactor, added to TO by `addHiddenImports` (line 294) unless TO binds the name already, and dropped from FROM by `dropUnusedHidden` (line 306) when FROM no longer uses it. Rename the function to fit (`hiddenImports`) and extend its doc comment with the second case. One mechanism, not a post-pass that rewrites `import type` back: a rewrite would have to tell a correct type-only import from a wrong one.
2. In `scripts/move-decl.test.ts`, beside the test at line 128, add *copies a default import of an `export =` module to TO as a value import*: a fixture package `node_modules/eq/index.d.ts` holding `declare function eq(v: unknown): asserts v; export = eq;`, a FROM whose function calls `eq(…)`, moved to a new and to an existing TO; TO's import is `import eq from "eq";` (not `import type`), and FROM keeps it only while still used.
3. Check the real case once by hand: `npm run -s move-decl -- --dry-run scripts/run-queue-parallel.test.ts mergedAlone scripts/lib/zz-probe.ts` prints the files it would write, with `import assert from "node:assert/strict";` in the new file.

**Files:** `scripts/move-decl.ts`, `scripts/move-decl.test.ts`.

## Part 4: deps-and-move-decl

**Items:**

- 2026-12-11 (`lint-mover-procedure-fixes.md` C3): `directImporterIndex` in `scripts/lib/deps.ts` (about line 710), which `verify.ts` and `page-readers.ts` use, still misses a `.ts` import of an `.mjs` file by its `.mjs` path when a `.d.mts` sits beside it; `--importers` now resolves it.
- 2026-12-11 (`lint-mover-procedure-fixes.md` C3): `npm run move-decl -- --method` into an existing TO with no relative imports writes TO's new import with a `.ts` ending where FROM uses `.js`; take the ending from FROM when TO has none.

**State at the refill:**
- Item 44: `directImporterIndex` (`scripts/lib/deps.ts:718-733`) resolves with `ts.resolveModuleName` (line 724), which keeps a `.d.mts`. `resolveImport` (lines 677-682), which `importersOf` uses, maps the specifier to the `.mjs`.
- Item 45: `specifierEnding` (`scripts/move-decl.ts:165-174`) returns `.ts` for a file with no relative imports (`0 > 0` is false), and line 714 uses it for a TO that exists.

**The change.**
1. `directImporterIndex`: resolve with `resolveImport(imp.spec, abs, options)` at line 724. Test it in `scripts/lib/deps.test.ts`: a `.ts` file importing `x.mjs` with `x.d.mts` beside it indexes `x.mjs`.
2. `specifierEnding`: return `undefined` when the file has no relative specifier. At line 714, an existing TO takes `specifierEnding(…) ?? fromEnding`. Test it in `scripts/move-decl.test.ts`: `--method` into an existing TO with no relative imports, from a FROM that uses `.js`, writes `.js`.

**Files:** `scripts/lib/deps.ts`, `scripts/lib/deps.test.ts`, `scripts/move-decl.ts`, `scripts/move-decl.test.ts`.

## Part 5: doc-link-and-git-tools

**Items:**

- 2026-12-11 (`registry-leaf-entries.md`): `retarget-id` and `scripts/lib/link-rewrite.ts` scan page text without `blankEditorData`, so a `movedFrom` route such as `from: /a.html#x` could match a `.html#` reference they rewrite; skip the editor keys there as the lints do.
- 2026-12-11 (`cli-spec-doc-tools.md`): `checkRev` in `scripts/lib/grammar-git.ts` (line 20) throws on a bad revision, so `npm run changed-sections -- BADREV` and `wording-only --since BADREV` end in a stack trace with exit 1, not one refusal line; have the scripts refuse it through `cli.refuse`.

**State at the refill:**
- Item 32: `rewriteRepo` (`scripts/lib/link-rewrite.ts:78-94`) passes each whole file to `applyMaps` (lines 59-76). `scripts/retarget-id.ts` passes whole page text to `findReferences` (line 121) and `retargetText` (line 140), both in `scripts/lib/retarget-id.ts` (lines 47 and 69). `blankEditorData` (`src/lint/page-front-matter.ts:31`; its `EDITOR_KEYS`, line 25, are `checkpoint` and `movedFrom`) blanks those keys while keeping every offset. `lint-anchors` (line 235) and the other lints read pages through it.
- Item 40: `checkRev` (`scripts/lib/grammar-git.ts:13-16`) throws an `Error`. `scripts/changed-sections.ts:39` and `scripts/wording-only.ts:30` call it, and each has its `cli` (line 13).

**The change.**
1. For a Markdown file, have `applyMaps` and the two `retarget-id` functions find their matches in `blankEditorData(text)` and apply each edit to the original text. The offsets agree, so nothing inside `checkpoint:` or `movedFrom:` changes. Test it in `scripts/lib/link-rewrite.test.ts` and `scripts/lib/retarget-id.test.ts`: a page whose `movedFrom` holds `from: /a.html#x` keeps it, while a body link to `a.html#x` is rewritten.
2. Replace `checkRev` with `revRefusal(rev, run): string | null`, which returns `not a revision: <rev>`. In both scripts: `const why = revRefusal(rev); if (why) cli.refuse(why);`. Test it on a recorded scene of a bad revision (a new `scripts/lib/git-scenes/grammar-git.ts`, `npm run record-git -- grammar-git`) in a new `scripts/lib/grammar-git.test.ts`.

**Files:** `scripts/lib/link-rewrite.ts`, `scripts/lib/link-rewrite.test.ts`, `scripts/lib/retarget-id.ts`, `scripts/lib/retarget-id.test.ts`, `scripts/lib/grammar-git.ts`, `scripts/lib/grammar-git.test.ts`, `scripts/lib/git-scenes/grammar-git.ts`, `scripts/lib/git-answers/grammar-git.json`, `scripts/changed-sections.ts`, `scripts/wording-only.ts`.

## Part 6: lexicon-review-tool

**Items:**

- 2026-12-11 (`cli-spec-language-tools.md` L2): `lexicon-review`'s `config()` throws *Set LM_STUDIO_MODEL* (exit 1) even for `status` and `report`, which call no model; read the model setting only in the commands that call one.
- 2026-12-12 (`fail-loudly-data-site`): `compoundSubjects` in `scripts/lib/lexicon-review-subjects.ts` gives 84 compound members (closed-inventory roots such as `ha`, `ye`, `al`) an empty member sense (marked `// fallback:`), since they have no published row; whether to take their English from the overlay rows is open.
- 2026-12-12 (`fail-loudly-data-site`): `readTriage` in `scripts/lib/lexicon-review-report.ts` reads `triage.csv` with no header check, so a missing `human_decision` or `notes` column carries over as empty; check the header against its column list.

**State at the refill:**
- Item 48: `config` (`scripts/lexicon-review.ts:174-180`) throws when no model is set. `status` (line 225), `cmdReport` (365) and `cmdTriage` (374) call it only for `tagOf(args, cfg)` (line 191), the tag their results are cached under. So they call no model, but they need a tag to pick results by.
- Item 70: `compoundSubjects` (`scripts/lib/lexicon-review-subjects.ts:140-160`) gives an empty member sense at lines 155-158. The 84 empty members are 30 distinct roots. 12 of them have a row in `data/closed-words.csv` (its `english` column, such as `al` → `*additionally*`). None is in `data/lexicon-overlays.csv`, whose `sense_form` holds overlay forms, not these roots. 18 are in neither: `ha`, `he`, `ho`, `oel`, `oem`, `ual`, `uam`, `uel`, `uem`, `uol`, `uom`, `wa`, `wu`, `ya`, `ye`, `yu`, `za`, `ze`.
- Item 72: `readTriage` (`scripts/lib/lexicon-review-report.ts:162-165`) calls `parseCsv` with no header check, against `TRIAGE_HEADERS` (line 101). `parseCsv`'s `requireCols` cannot serve, since it also requires a cell in each row, and `human_decision` and `notes` are often empty.

**The change.**
1. Item 48. Pick: with no model set, `status`, `report` and `triage` take the tag from the stored records, since they read cached results only and the cache is keyed by tag. Each record in a `ReviewStore` (`scripts/lib/lexicon-review-store.ts:20`) holds its `tag`. One tag across the stores is used. None, or several, refuse through `cli.refuse`, naming the tags and `--model`. `ping`, `run`, `calibrate` and `pairs` keep the model requirement, refused through `cli.refuse` rather than a throw.
2. Item 70. Pick: a member with no published row takes its English from `data/closed-words.csv` (`english`, with its `*` markup stripped). Reason: that table holds the closed inventory's English, and the overlay rows hold none of these roots. The 18 in neither keep an empty sense, with the `// fallback:` comment naming why.
   - This changes the compound subjects' prompts, so `cacheKeyFor` (`lexicon-review-store.ts:11`) gives new keys, and cached compound results on the machine that ran them are re-asked on the next `run`. Say so in the handoff.
3. Item 72: `readTriage` compares the parsed header with `TRIAGE_HEADERS` and throws naming each missing column.
4. Test all three in `scripts/lib/lexicon-review.test.ts`.

**Files:** `scripts/lexicon-review.ts`, `scripts/lib/lexicon-review-subjects.ts`, `scripts/lib/lexicon-review-report.ts`, `scripts/lib/lexicon-review-store.ts`, `scripts/lib/lexicon-review.test.ts`.

## Part 7: checkpoint-pack-csv

**Items:**

- 2026-12-11 (`fail-loudly-helpers`): `scripts/checkpoint-pack.mjs` has its own `parseCsv` (line 39) for `data/lexicon-published.csv`, apart from the strict one in `src/csv.ts`, so a short row there still loads with empty cells. Have it read through `src/csv.ts` (run it with `tsx`, or move it to `.ts`).

**State at the refill:**
- `scripts/checkpoint-pack.mjs` reads `data/lexicon-published.csv` with its own `parseCsv` (lines 39-56, used at line 61). That parser fills a short row's cells with `""`. The script already imports a `.ts` file under plain node (`../src/tmp-paths.ts`, line 16), and `src/csv.ts` imports nothing, so plain node can load it too.

**The change.**
1. Delete the local `parseCsv` and import `parseCsv` from `../src/csv.ts`. Line 61 becomes `parseCsv(text, "data/lexicon-published.csv").rows`. The strict parser's own tests (`src/csv.test.ts`) show the short-row throw.
2. Run the pack once before and once after on the same unit, and compare `tmp/scratch/checkpoint-pack/free-roots.tsv`: it must be byte-identical.

**Files:** `scripts/checkpoint-pack.mjs`.

## Part 8: Meta-docs lint: identifiers and code cites

**Items:**

- 2026-12-09 (`meta-docs-lint-references.md` P1): the `identifiers` rule of `lint:meta-docs` leaves a dotted chain of three or more segments unchecked (48 distinct spans on the meta pages, 28 of them grammar-row ids the string-id match would resolve), and `code-cites` leaves a relative *../meta/x.md#id* in a code string unchecked (`scripts/lib/backlog.ts` line 477).

**State at the refill:** holds. `DOTTED_RE` (`scripts/lib/meta-docs-identifiers.ts` lines 82-83) matches exactly two segments, so a chain of three or more is skipped. `code-cites` resolves a cite under `docs/meta/` or by bare name (`META`, `scripts/lib/meta-docs-code-cites.ts` line 41): a `../meta/procedures/backlog.md#…` cite such as `scripts/lib/backlog.ts` line 250 is not checked.

**The change.**

1. `meta-docs-identifiers.ts`: match a chain of three or more segments too. Resolve it first as a string id (`DOTTED_ID_RE`, line 84, the grammar-row ids); else check its first segment as a declared name or library and its last as a declared member, as a pair is checked (line 130). Run `npm run lint:meta-docs` and fix or report each real finding it turns up; a finding that needs a page rewrite goes in the handoff.
2. `meta-docs-code-cites.ts`: let `META` accept a relative prefix that resolves under `docs/meta/` from the citing file's folder (`../meta/`, `../../docs/meta/`), resolving it with `path.posix` against the source's own folder.
3. Tests in `scripts/lib/meta-docs-identifiers.test.ts` and `scripts/lib/meta-docs-code-cites.test.ts`: a three-segment row id resolves, an unknown three-segment chain is a finding, and a `../meta/x.md#missing` cite in a code string is a finding.

**Files:** `scripts/lib/meta-docs-identifiers.ts`, `scripts/lib/meta-docs-code-cites.ts`, their tests, and any meta page the new findings name.

## Definition of Done

- Part 1: `npm test -- scripts/backlog.test.ts scripts/lib/backlog-migrate.test.ts scripts/lib/backlog-files.test.ts scripts/lib/backlog-store.test.ts scripts/lib/backlog-store-clone.test.ts scripts/lib/backlog-queue.test.ts scripts/lib/backlog-refill.test.ts`
- Part 1: `npm run record-git -- --all --check`
- Part 2: `npm test -- scripts/move-decl.test.ts`
- Part 3: `npm test -- scripts/move-decl.test.ts`
- Part 3: `npm run -s move-decl -- --dry-run scripts/run-queue-parallel.test.ts mergedAlone scripts/lib/zz-probe.ts`
- Part 4: `npm test -- scripts/lib/deps.test.ts scripts/move-decl.test.ts`
- Part 4: `npm run verify -- --since main`
- Part 5: `npm test -- scripts/lib/link-rewrite.test.ts scripts/lib/retarget-id.test.ts scripts/lib/grammar-git.test.ts`
- Part 5: `npm run -s changed-sections -- BADREV; echo "exit $?"` prints one refusal line and no stack trace
- Part 5: `npm run -s wording-only -- --since BADREV; echo "exit $?"` prints one refusal line and no stack trace
- Part 6: `npm test -- scripts/lib/lexicon-review.test.ts`
- Part 6: `env -u LM_STUDIO_MODEL -u LEXICON_REVIEW_MODEL npm run -s lexicon-review -- status` prints the table, or one refusal line naming the stored tags, and no stack trace
- Part 7: `node scripts/checkpoint-pack.mjs --unit I6 --band Intermediate in-clause-hooks.md`, before and after, with `cmp` on the two `free-roots.tsv`
- Part 7: `npm test -- src/csv.test.ts`
- Part 8: `npm test -- scripts/lib/meta-docs-identifiers.test.ts scripts/lib/meta-docs-code-cites.test.ts`
- Part 8: `npm run lint:meta-docs`
- `npm run verify -- --changed`
