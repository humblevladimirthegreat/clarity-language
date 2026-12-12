# Fail loudly: no fallbacks that hide unexpected states

**Status:** READY, 2026-12-11. Written at the user's request after a fallback audit of `src/`, `scripts/` and the site code (eleven researcher reports, 2026-12-11). User decisions, 2026-12-11: unexpected states fail loudly; the policy [code-layout.md](../../meta/code-layout.md#fail-loudly) (*Fail loudly*) is adopted (commit `bcb9907d8`), with intended fallbacks marked `// fallback: <reason>`; guard hooks fail closed; one compiler-API lint enforces it, its old hits in a per-file count baseline that may only go down. Rule 4 measured by `fail-loudly-lint`, 2026-12-11: 37 hits once narrowed to literal tables and closed keys of named-key tables (optional entries, index-signature tables, regex matches and `+`/`-` accumulators left out), on a full review 28 true, 6 false, 3 borderline; adopted as `literal-default`. Decided by agent (`fail-loudly-data-site`): `ReglossResult` gained a `rejected` list, which `regloss-docs` prints (13 pairs today, all the `SELF` slot); a metaphor-assign model reply's `recommend_review` must be a boolean. Decided by agent (`fail-loudly-runner-reports`): a token-report message with no usable token fields counts as unpriced and the header shows `N unpriced`; the runner UI's `getJson` returns a failure (`Fetched<T>`) on an HTTP error, and the status banner names the status code; a run-queue settings file that does not parse stays a logged refusal (marked), not a throw, so a half-typed edit cannot kill a running runner; a story file that does not parse throws in `run-story-deps` and `refillFile`, and a run line the schema refuses throws in `readRunLines`; `StoreRecordError` is re-exported from `backlog-store-for.ts` for modules the importers rule keeps from the store. Decided by agent (`fail-loudly-checks`): a parser-set member with no `memberEnglish` row (most of them, such as the `JOIN_SERIES` vowels) is shown in a rendered block as its spelling with no English, marked as optional data; `grammar-rows --render` fails on a block under no heading or on a page that is neither a grammar page nor a meta page, while a block with no cite or on a meta page stays counted; `readPage` returning undefined stays the check's "no such page", which `citeProblem` reports per cite; the matcher's catches in `check-word-shape.ts` go, since only shapes that pass `wordShapeOk` reach it; `lintFixIt` reports a corrected sentence that does not read; `prose-style.ts`'s two page lookups are marked as optional data. Decided by agent (`fail-loudly-find-realize`): find's `parseExample` returns null only on a parse rejection, known by class or, for a `--diff` REV bundle's copies, by class name (`isFindRejection`); a reader crash on a sentence that parsed throws; the round trip's `readTurn` throws `TurnRejected` for a rejected turn, and `corpus()` keeps a reading that does not project as a reported `skipped:project` (marked); the realizer tells a `GlossSpellError` by its name (`isSpellMiss`), since its import allowlist keeps it from `gloss-assemble.ts`; a practice answer written `<code>…&lt;…&gt;…</code>` (a loan fence) reads as the Ageben line, so `checkpointAnswers` throws on an item with no Ageben line and both the eval and recall use it.

**Related:** [code-layout.md](../../meta/code-layout.md#fail-loudly) (*Fail loudly*, *Unread results*), [meta-docs.md](../../meta/meta-docs.md#what-the-build-checks), `scripts/lint-unused-results.ts` (the model for the new lint: `readProject`, the type checker, run by the build), `scripts/build.mjs`, `scripts/lib/assert-never.ts`, `src/csv.ts`, `src/parse/word.ts` (`WordParseError`), `src/parse/sentence-shapes.ts` (`SentenceParseError`), `src/parse/enforce.ts` (`ConstructionError`), `src/parse/morph-gloss-tables.ts` (`UnknownWordError`), `src/lint/word-bank-docs.ts` (the narrow catch to copy), `scripts/hooks/`.

**Design authority:** *none*. No form or reading changes. Where a fix shows that a closed table lacks a row (a gloss label, a classification row), the owner adds the row only where the owning grammar section already teaches what it holds; a row that would need a new reading parks the story for the user.

## Problem

Code across the repo meets states it was not written for and carries on: a bare `catch {}` around a parse turns a crash into "does not parse", a closed-table lookup defaults to `""` or a placeholder, a CSV row with the wrong field count loads with its values in the wrong columns, a directory walk skips what it cannot read, and a guard hook that crashes lets the call through. Each turns a bug into wrong output far from its cause (a published gloss, a generated table, a flashcard deck), or into a check that passes when it should fail. The audit found about 110 such sites, 17 of them high impact, and three habits behind most of them: catch-all catches around parse calls (about 65 sites), closed-table lookups with a literal default (about 35), and required reads that pad or skip.

## Goals

- Shared helpers make the loud way the easy way: a narrow parse catch, lookups that throw, strict CSV and file reads, a fail-closed hook wrapper.
- A lint stops new fallbacks from landing, with an intended one marked and its reason written down.
- Every finding below is fixed, or found intended and marked; the lint's baseline reaches zero and is deleted.

## Non-goals

- Fallbacks in UI code over user-typed input, optional CLI flags with documented defaults, cache misses that recompute, best-effort cleanup, retries that end in a throw, and test files.
- A parser that rejects ungrammatical Ageben: a rejection is the loud result.
- A general lint on every `?? ""`, `existsSync` or `console.warn`: measured at 900+, 182 and 13 hits, mostly fine; the policy and the helpers cover them.

## Design

### Helpers
<a id="helpers"></a>

Each helper extends what exists rather than adding a parallel one. Names are the owner's to settle; the behavior is not.

- **`assertNever`** moves from `scripts/lib/assert-never.ts` into `src/` (scripts import it from there), and an **`invariant(cond, message)`** joins it.
- **`tryParse` / `tryParseWord`** (in `src/parse/`): run the parse and return `undefined` on a `WordParseError`, `SentenceParseError` (`ConstructionError` included) or `UnknownWordError`; rethrow anything else.
- **`rowOf(key)`** beside `classOf` in `src/interpret/`, and **`membersOf(set)`** beside `GRAMMAR_SETS` in `src/grammar/`: throw `no classification row for <key>` / `no grammar set <set>` on a miss. `classOf` stays for keys built from words, whose callers record `noRow`.
- **`parseCsv`** (`src/csv.ts`) throws on a row whose field count differs from the header's, naming the file, the line and both counts; a **`requireCols`** option names the columns that must be non-empty. Data rows the strict check exposes are fixed in the data.
- **`readRequired(path)` / `listDirRequired(path)`**: read a file or list a folder, throwing with the path on any error; for code whose input must exist.
- **A JSONL reader** for transcripts and run logs: tolerates only a cut-off last line and throws, naming file and line, on any other bad line.
- **`failClosed(main)`** for `scripts/hooks/`: runs a hook's body; on a throw it prints the error to stderr and blocks the call with a reason that names the hook and the error.

### The lint
<a id="the-lint"></a>

`scripts/lint-fallbacks.ts`, built as `scripts/lint-unused-results.ts` is (the compiler API and the type checker) and run by `scripts/build.mjs` as `lint fallbacks` (`npm run lint:fallbacks`). Its rules:

1. A `catch` clause that neither rethrows nor narrows (an `instanceof` or `code` test that rethrows the rest). Measured 369 hits, 63 of them empty.
2. In `scripts/hooks/`, a `process.exit(0)` inside a `catch`. Measured 11.
3. A `switch` over a union type whose `default` returns or assigns a value instead of calling `assertNever`. Measured 36 or fewer.
4. Measured before it is adopted: a literal default (`?? ""`, `?? []`, `?? 0`, `|| ""`, a placeholder string) on an element access or `Map.get` whose key type is a closed union or comes from a constant table. Estimated 20-40; it lands only if a sample of its hits shows few false positives, and the owner records the measurement in the story's handoff.

A line marked `// fallback: <reason>` (on it or the line above) is not a finding; a marker with no reason is. Old hits sit in a checked-in baseline, `scripts/lint-fallbacks-baseline.json`, as a count per file and rule; the lint fails when a file's count rises, and when it falls without the baseline being lowered, so the baseline only goes down. Line-keyed baselines (`verify --baseline`) would show old hits as new after any edit above them. When the lint lands, its line is added to [code-layout.md](../../meta/code-layout.md#fail-loudly).

### Cleanup
<a id="cleanup"></a>

Each cleanup story fixes its findings below and empties the lint's baseline for its files: every remaining hit is fixed, or read and found intended and marked. Each fix to a high or medium finding comes with a test that feeds the unexpected state (a missing row, a parse stub that throws a `TypeError`, a short CSV row, a missing folder) and expects the throw or the failure. Line numbers are as of 2026-12-11; find each site by its symbol.

## Findings

### Data, flashcards, game and site loaders
<a id="findings-data-site"></a>

- **High** `src/lexicon-search.ts:394` overlay loader `continue`s a row with an empty `sense_form` or `pos`, though it throws on an empty `kind`, `gloss` or `anchor` in the same row. Throw.
- **High** `src/flashcards.ts:325` a reading-order page that cannot be read is dropped in a bare `catch`, with its checkpoints; published decks shrink. Read with `readRequired`.
- **High** `src/game/build.ts:32-66` a missing page reads as `undefined` and is skipped; an anchor or core root that does not resolve is skipped (`if (at !== undefined)`), so its construction never unlocks. Throw on both.
- **Medium-high** `src/regloss.ts:58` drops gloss pairs that fail to parse without reporting them; catch narrowly and list them.
- **Medium** `src/flashcards-examples.ts:51` catches every error around a span parse; narrow it.
- **Medium** `docs/grammar/.vitepress/lib/claritish-flashcards.data.ts:41` release tag defaults to `''`; throw.
- **Medium** `src/tts/plan.ts:117, 159` a word that does not parse becomes `{kind:"error"}` or foreign text with nothing said; narrow the catch and report it.
- **Low-medium** `src/game/engine.ts:154, 164, 175, 189, 257, 277` catch-all around parse and gloss; `src/game/host.ts:88, 195` `default:` over the closed `term.kind` returns a refusal; use `assertNever`.
- **Low** `docs/grammar/.vitepress/lib/flashcards.data.ts:119, 123` title and anchor id defaults; `src/core-vocabulary.ts:427` `lookAlikeMoves` starts at 0 when it cannot place a root.
- **Medium** `scripts/lib/metaphor-assign-data.ts:105` and `metaphor-assign-prompts.ts` required CSV columns and model-reply fields default to `""`.
- **Medium** `scripts/lib/lexicon-review-report.ts:64, 85`, `lexicon-review-subjects.ts:141`, `lexicon-review-store.ts:71` `""` placeholders and `"?"` for a missing `pairKind` in review output.
- **Pattern** `scripts/convert-word.ts`: about 25 `(row["col"] ?? "").trim()` reads of required lexicon columns; use `requireCols`.
- **Low-medium** `scripts/merge-drivers/lexicon-csv.ts:48, 58` pads short rows; throw so git falls back to a conflict.

### The parser's gloss layer
<a id="findings-parse"></a>

- **High** `src/parse/morph-gloss.ts:293` unless `strict`, any throw while parsing the sentence leaves `parsed` undefined, and the gloss silently loses every label the parse gives (hook jobs, standalone joins, scale, same-role words). About 20 callers (regloss, `spec/ir`, flashcards, the game, realize). Catch only the rejection classes; a caller that wants a word-level gloss of a rejected sentence asks for it.
- **High** `src/parse/morph-gloss-labels.ts` (17 sites) and 5 more: a closed-table miss writes placeholder English (`"reach"`, `"hook"`, `"stance"`, `"host"`, `"list-verb"`); one throwing label helper.
- **High** `src/parse/morph-gloss-labels.ts:71` `hookLabel` falls back to the raw Ageben hook form; its default also covers the dropped parse above.
- **Medium** `morph-gloss-labels.ts:536` a holder host with no overlay row glosses as its bare root (classify builds a holder only when the row exists); `morph-gloss-labels.ts:722` `rootSense` returns the root for a lexicon row with no English.
- **Medium** 11 bare `catch {}` blocks, including `word.ts:98` `tryStartRule`; doc lines silently drop out of the gloss index and the gloss-miss report. Use `tryParse`.
- **Medium** 5 `switch` defaults over closed unions that return a value, including `gloss-structure.ts:197` `unitNodes` (`default: return []`).
- **Low** `src/parse/cli.ts:65` a parse that throws leaves `ids = []` and the draft-order check still prints; `enforce-rows.ts:682` `ROWS.get(id)?.shape ?? "placement"`.

### Grammar checks, lints and generators
<a id="findings-checks"></a>

- **High** `src/grammar/check.ts:684` `parseError` counts any throw as a rejection, so a parser crash on a `noWord` row, or a row with no rejection id, passes as "correctly rejected"; it also turns a thrown nullish into a generic error (`:691`).
- **High** `src/grammar/check.ts:619` `acceptedWith` catches everything and returns false, so a crash makes a reject witness count as rejected; `src/lint/grammar-absolutes.ts` re-exports it.
- **Medium-high** `check.ts:673` `missesLexicon` and `:663` `wordFailure` map every throw to "in the lexicon" or to a word-grammar failure; `check-word-shape.ts:146` `lays` returns false on any throw.
- **Medium** `src/grammar/render.ts:296` member English and form default to `""` and the member's spelling in a generated table.
- **Low** `check.ts:110` a missing decisions page becomes `""`; `GRAMMAR_SETS[x]?.members ?? []` at `check.ts:144, 209` and `expand.ts:16`; use `membersOf`.
- **High** `scripts/grammar-rows.ts:408` `--render` passes when a row block is on no grammar page (`off`) or under no heading (`unplaced`), with only a note on the OK line; fail as `lostBadges` does. `:169` `readPage` returns undefined for a page in neither folder.
- **Medium** `scripts/engine-diff.ts:142` `letterOf` returns undefined when `parseWord` throws on a closed word, dropping it from the substitution records.
- **Medium** `src/lint/grammar-literals.ts:53` returns `[]` when it cannot read its folder; `src/lint/word-order.ts:289` and other lint helpers catch all around parse calls; `src/lint/practice-item-rules.ts:112` `lintFixIt` ignores `sameReadings().error`, so a crash passes as "reads differently".
- **Low** `scripts/cheat-sheet-blocks.ts:68, 82, 136` page title falls back to the file name, a stage cell is `""` with no band, an English cell is blank when definition and gloss are both empty; one throw-on-empty cell helper.

### Interpreter, solver, spec and mind map
<a id="findings-interpret"></a>

- **High** `src/interpret/solve.ts:243` `fillerText` `default: return t.kind` spells speaker, listener, we, clause and unresolved-pronoun fillers as the literal words, so different clause answers share one key; the reply speller then throws and `reply.ts` drops the reply.
- **High** `src/interpret/read.ts:365` a hook job with no classification row becomes kind `"hook"` with an empty anchor and no `noRow`; its siblings in `read-terms.ts:241, 389` record it.
- **High** `src/interpret/read-context.ts:376` `detailOf` gives `anchor: ""` for a missing row, about 20 callers, many with constant keys (`"unit:h"`, `"slot:hosted"`); same shape at `read-context.ts:436`, `read.ts:524, 755`, `read-terms.ts:358`, `tones.ts:22`. Use `rowOf`.
- **High** `src/interpret/solve-say.ts:82` when `prepare` fails as `beyond` or NOTIONAL `unknown`, `sayStands` returns verdict `none` with no `refused`, the same as "no say word fits"; `src/spec/check-solve.ts:102` then passes silently.
- **Medium-high** `solve-say.ts:54` `entryOf` returns undefined for a malformed `sayAt` atom and a `.filter` drops it; `reply.ts:63, 189, 252, 276` catch-all to `undefined`; `equal.ts:38, 49` any throw becomes verdict `different` (`grammar/check.ts` `checkPair` reads `.error`, `lintFixIt` does not).
- **Medium** `solve-say.ts:63` `verdictOf` gives `unsettled` for any answer mix not designed for; `solve-questions.ts:217` skips a held atom with no `terms` entry; `match.ts:592` `standingOf` defaults to `"listed"`, with `series ?? ""` at `:616`; `read-terms.ts:84` quote and aside sub-parse catch-all, silent under `quiet`; `src/spec/ir.ts:80` a failed `project()` gives `meaning: []`; `src/mind-map/map.ts:83` and `cli.ts:104` catch-all to unparsed.
- **Low** `src/mind-map/links.ts:72` drops link kinds outside its two lists; `log.ts:155, 165, 179` `sentences?.count ?? 0`; `read.ts:268` a holder x-word with no overlay row skips its host frame.

### Find, realize, round trip and the English helper
<a id="findings-find-realize"></a>

- **High** `src/find/examples.ts:66` `readingsOf` returns `[]` when a reader throws on a sentence that parsed; reading and construction queries miss it.
- **High** `src/find/examples.ts:113` `parseExample` wraps the parse and the work after it (`classify`, `flattenWords`, the resolve walk) in one catch, so a bug reads as "does not parse" in find, `find --map` and round-trip variants.
- **Medium-high** `src/find/edits.ts:134` `if (!item) continue` on a hit index past `example.words` drops that edit from a doc rewrite; same shape at `src/find/rewrite.ts:349`.
- **Medium** `src/realize/details.ts:173` a same-role gloss with an unexpected ending loses its `.closed` / `.open` suffix; `src/realize/numbers.ts:51` a marker missing from `SPEECH_MARKER` passes through raw; `src/retie/derived.ts:76` a pair whose `toPhonemeWord` throws for a reason other than "not native" drops its IPA rewrite; `src/english-helper/verify.ts:197` a helper bug is reported as the draft's error.
- **Low-medium** `src/realize` `asideDetail` reads `pos ?? ""`; `src/round-trip/round-trip.ts:104` `Number(head) || 0` files a difference under reading 0's key; `round-trip/variants` `variantOf` returns undefined on any error.
- **Low** `src/find/english.ts` skips glosses of teach blocks that do not parse; `src/english-helper/llm-prompt.ts:91` `Number(...)` with no NaN check; `src/retie/drift.ts:64` writes `"(does not parse)"` into the drift report.
- **Medium** `scripts/english-helper-eval.ts:156` checkpoint items with no Ageben answer line are dropped, so the miss rate covers fewer items; `:258` reference answers the parser rejects drop out of coverage (low-medium); `:212` and `:462` an oracle prompt that lost its oracle and an unreadable back-translation are recorded as data, not errors (low).
- **Medium** `scripts/english-helper-recall.ts:640` doc answers that do not parse are skipped; `:376` a lookup miss reads as "no joined prose" (low).

### Doc tools and link checks
<a id="findings-doc-tools"></a>

- **High** `scripts/lib/peel-band.ts:106` `firstTaughtId` returns `""` for a page with no taught h3 and no h1, and the peel rewrites moved links with no anchor.
- **Medium-high** `scripts/lib/deps.ts:597` `projectSourceFiles` skips an unreadable source root, so `move-decl` from the wrong folder finds no importers and rewrites nothing; `:743` treats any `readdir` failure as "is a file" (low).
- **Medium-high** `scripts/lib/meta-docs-identifiers.ts:288` `sourceFiles` returns on a missing folder, so the identifier check runs on fewer files and can pass.
- **Medium** `scripts/lib/link-rewrite.ts:38` skips missing scan folders and files, leaving their links stale.
- **Medium** `scripts/lint-anchors.ts:134, 178, 201` a site-absolute link to a page that does not exist is checked by neither pass; `:180` a target that exists but yields no ids is skipped. `scripts/lint-forward-links.ts:120` skips links to a page outside the stage list; `scripts/lint-ageben-docs.ts:314` `pageMarkdown.get(page) ?? ""`. Check whether VitePress's own dead-link check already fails these before changing them.
- **Medium** `scripts/retie-docs.ts:516` deletes the solver goldens, then only warns, exit 0, if `translate.test.ts` (run with `stdio: "ignore"`) fails to rebuild them; `:144` runs a weaker collision check when the English word list is missing.

### Hooks
<a id="findings-hooks"></a>

- **Medium-high** 9 hook files, 11 sites: one `catch` around the whole hook ends in `process.exit(0)` with nothing logged, so a bug turns the guard off: `deny-run-queue.mjs:396`, `deny-release.mjs:93`, `deny-generic-agent.mjs:45`, `deny-prettier.mjs:87`, `deny-stdin-read.mjs:215`, `guard-long-read.mjs:57`, `guard-wait-loop.mjs` and the rest the lint's rule 2 lists. Wrap each in `failClosed`.
- **Medium** `scripts/hooks/deny-run-queue.mjs:225` any error reading `store.db` returns null, and `claimAllows` (`:212`) lets a session claim a story another owns. Keep `null` for an absent store or record; on a read or parse error deny, with the error in the reason.

### Runner, backlog and reports
<a id="findings-runner-reports"></a>

- **Medium** transcript lines that fail to parse are dropped mid-file: `scripts/lib/token-report-parse.ts:466`, `token-report-story.ts:282`, `token-report-session-cost.ts:67`, and `hookFires` (low); use the JSONL reader.
- **Medium** an assistant message with no `usage`, or one whose field names changed, is priced at $0 (`token-report-story.ts:289`, `token-report-parse.ts:551`); mark it unpriced.
- **Medium** `token-report-story.ts:84` `repoProjectDirs` returns `[]` for an unreadable projects folder, so the "No transcripts at …" error never fires; `scripts/token-report.mjs:312` `sessionDirs` swallows every error from it (low), and `:357` a named session with no transcript warns and exits 0 (low).
- **Medium** `token-report-clusters.ts:183` a git failure reads as "no commits"; `token-report-retro.ts:156` a done story with broken front matter drops out of the skipped-retro list; `scripts/lib/full-runs-line.ts:170` run lines the schema refuses are skipped, so their cost never counts.
- **Low** sub-agent meta file missing gives an empty desc and depth 1; a main transcript with no timestamp is skipped from the window.
- **Medium** `scripts/lib/run-story-deps.ts:89` a story file that fails to parse reads as neither cloud-safe nor a refill; `scripts/lib/backlog-files.ts:363` `readFrontId` swallows read and parse errors (low-medium); `scripts/lib/verify-snapshot.ts:114` corrupt record JSON reads as absent (low-medium); `scripts/lib/backlog-doctor.ts:366` `read` returns null on any error (low).
- **Medium** `scripts/runner-ui/server.ts:83` with `status-panel.ts:131`: an HTTP error from `/api/status` hides the "server does not answer" banner and keeps the old status (all four polls share `getJson`); `scripts/runner-ui/here-view.ts:41` a claimed story whose file cannot be read shows a green "building" badge.
- **Low** `scripts/run-queue.ts:893` placeholder run id in the usage report; `scripts/run-story.ts:297` `skipRetro` is false when the settings file cannot be read; `scripts/phase5-metaphor-assign.ts:381` the smoke test prints "passed" whatever the reply.

## Open decisions

None for the user. The owner of the lint story settles, by measurement, whether rule 4 lands; owners settle helper names and file places.
