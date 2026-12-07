# Collapsible mind map of a passage

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `mind-map-view.md` (all of it): the topic-stretch helper, the mind-map builder, link layer and entry, the `mind-map` CLI, the Map view on Inspect, the audit, the meta note `docs/meta/mind-map.md` and the Inspect paragraph.
**Related:** [interpreter.md](../../meta/interpreter.md), [code-layout.md](../../meta/code-layout.md) ([browser entries](../../meta/code-layout.md#browser-entries)), [`types.ts`](../../../src/interpret/types.ts), [`read.ts`](../../../src/interpret/read.ts), [`labels.ts`](../../../src/interpret/labels.ts), [`match.ts`](../../../src/interpret/match.ts), [`linkers.ts`](../../../src/parse/linkers.ts), [`inspect.ts`](../../../src/parse/inspect.ts), [`GlossViewer.vue`](../../../docs/grammar/.vitepress/components/GlossViewer.vue), [`config.ts`](../../../docs/grammar/.vitepress/config.ts)
**Depends on:** `ageben-interpreter.md`, landed. `speed-reading-view.md` is still an idea, so topic emoji come straight from the lexicon's seeds. `syntax-highlighting.md` and `argument-map.md` (ideas) reuse the topic-stretch helper and the `MapNode` builder: both stay free of Vue and of the Inspect page.

## Implementation plan

Four phases of parallel units, each unit in its own worktree (`npm run unit-worktree -- add <ID>`). A dependency between units is always a phase cut. Design: the epic's design (`mind-map-view.md#design`). Each phase is forecast at 1 point of the 7-day window and 15 to 30 minutes, as `ageben-spec.md`'s four phases cost (+0 to +1 point, 10 to 18 minutes each).

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends. It deletes each finished phase's bullet from *Phases*, and records under *Settled in P<n>* what the next phase needs: the exports as built, the CLI's flags, A1's case file and its findings.

**Readings, not the parse tree.** The mind-map module reads only the interpreter's readings, plus the labels of the words they carry. It never walks the parse tree and holds no wording or grammar table (`mind-map-view.md#non-goals`). When a reading lacks what the map needs, or puts a construction in the wrong class, that is a reader finding with its reproduction line, not a local fix.

### Findings

These come from the planner's research (2026-12-07). Units start from these sites and do not survey for them again.

- **Readings.** `readParse(result: ParseResult, options: ReadOptions = {}): Reading[]` (`src/interpret/read.ts` 813) gives one top-level reading per sentence body, flat and in text order. `ReadOptions` (`src/interpret/read-context.ts` 26) is `{ tables?, text?, outerTerm? }`. Without `tables`, quotes go to `unread` and resume labels are missing, so always pass them. `Reading` (`src/interpret/types.ts` 13): `id` (`<text>:<utterance>.<body>`, plus `/m<i>`, `/d`, `/i<at>`, `/q<at>.<i>` for nested ones), `source: { utterance, body, clause }`, `frames`, `order`, `unordered: [Frame, Frame][]`, `claim` (line 73: `verb?`, `roles` keyed `z` / `d` / `b`, `predicate: Term[]`, `details: Detail[]`, `clauses?`, a list term of clause terms), `links: Link[]`, `unread`. `Frame` (line 83) and `Detail` (line 118) both carry `words`, `values`, `content?: Reading[]`, `hosted?`, `details?`; a frame also carries `party?` and `inner?`. `Term` (lines 140 to 235) has the kinds `thing` (`head`, `root`, `named`, `details`, `frames?`, `join?`), `pronoun` (line 166: `word`, `sort?: "generic" | "topic"`, `bind?`, `antecedent?`), `list` (`join?`, `members`, `shared: SharedRecord[]`, `frames?`), `clause` (`reading`), `quote` (`readings`), and others. Nesting: `readingTree(readings): Map<Reading, Parent | undefined>` (`src/interpret/match.ts` 479). The reader's classes: `classOf(key)` (`src/interpret/classes.ts` 176).
- **Links.** `LinkKind` (`types.ts` 237 to 262) has 19 kinds: `anaphor`, `linker`, `discourse`, `hookResume`, `standIn`, `standInBack`, `shared`, `verbShared`, `covarying`, `pairing`, `answer`, `polar`, `tag`, `topic`, `grounds`, `carriedFrame`, `supposition`, `listener`, `addressees`. `Link` (line 264) has `kind`, `key`, `anchor`, `words`, `values?`, `to?: ReadingId`, `bind?: AnaphorBind`, `shared?: SharedRecord`, `answer?: AnswerRecord`, `frame?`, `partners?: Term[]` and `list?: Term` (the *respectively* pairing), `tagged?`, `resumed?`. `SharedRecord` (`src/parse/types.ts` 569) is `{ join, role, shared }`; its `role` is `distribute`, `collective`, `scale`, `equative`, `kind` or `ordinary` (line 561). `AnaphorBind` is at line 509 and `AnswerRecord` at line 553.
- **Topic stretches.** No helper exists yet. A sentence's `/x/` word is a link of kind `linker`, key `unit:linker`, built by `linkerLink` (`read.ts` 583), with `to` set to the sentence before. Its values come from `linkValues` (`read-context.ts` 436). A published linker carries `gloss`. A topic word carries `root` and `ending`; a topic span carries `payload`. A `-r` word is `values.ending === "r"`: it carries `values.label` (`read.ts` 601), or the resumed linker's `gloss` (586 to 590). A clearing word (`xevewom`, `xavedam`, and a sentence-initial `xan` / `xun`) carries only its `gloss`. `topicEffect(word: LexWord): "introduce" | "return" | "clear" | "none"` (`src/parse/linkers.ts` 57) classifies the link's own word, with no table of the helper's own. A `topic` link (`body:topicMarker`, `topicLink` at `read.ts` 574) also sets a topic. `topicOf` in `src/spec/ir.ts` 21 reads both kinds; it is not exported, so copy its logic and do not import it. A topic pronoun is a `pronoun` term with `sort: "topic"` (set at `src/interpret/read-terms.ts` 25). When it is bound, the reading has an `anaphor` link keyed `anaphor:<kind>` that carries its `bind` (line 21).
- **Labels.** `frameLabel(frame: Frame): string` is at `src/interpret/labels.ts` 87. `senseLabel(word, tables, ctx?)` is at `src/parse/morph-gloss-labels.ts` 15. `morphGlossFor(word, tables, ctx?)` is at `src/parse/morph-gloss.ts` 47; it can throw `UnknownWordError`. A root's emoji seed is `tables.published.get(root)?.emoji` (`ClassifyTables.published`, `src/parse/classify.ts` 88).
- **Inspect.** `inspectText(text, tables): InspectResult` is at `src/parse/inspect.ts` 668. `InspectResult` (lines 88 to 94) holds `tokens`, `constructions`, `sentenceWarning?` and `parsed?: ParseResult`. **`parsed` is all or nothing:** it is absent when any sentence of the passage fails (the catch at line 745), so a passage with one bad sentence has no parse at all (see [open decisions](#open-decisions)). `GlossViewer.vue` (266 lines) imports from `@parse-browser` (lines 3 to 9) and computes `result` at lines 29 to 33. Its template (lines 135 to 172) is one stack, with no tabs: textarea, IPA line, the prompt button, `<GlossOverlay>` at 165, the morph gloss. Reader notes live in `GlossOverlay.vue`, which gets its tables from `useClassifyTables()` and passes `{ tables: tables.value ?? undefined }` (lines 123 to 136). `docs/grammar/inspect.md` is 38 lines: `<GlossViewer />` is on line 21, under `# Inspect` (line 10) and before `## English helper` (line 23). No `<ClientOnly>` is used on the page yet. Composables sit in `docs/grammar/.vitepress/composables/`.
- **Wiring.** Aliases: `docs/grammar/.vitepress/config.ts` lines 58 to 73 (`@interpret-browser` 70, `@parse-browser` 71) and `docs/grammar/.vitepress/tsconfig.json` `paths` lines 9 to 25 (lines 18, 19). Every `${srcDir}/…` alias in `config.ts` is a browser entry, which `src/browser-entries.test.ts` bundles and fails on any `node:` import, `repo-paths` or `load*()` helper. So no file reachable from `src/mind-map/map.ts` may import `loadDefaultTables` ([browser entries](../../meta/code-layout.md#browser-entries)). The CLI: `runBundled(name)` (`scripts/lib/run-bundled.mjs` 36) bundles `src/<name>/cli.ts`, with no list to register in; `scripts/reading.mjs` is the five-line model, and `package.json` line 49 is its script line. `src/interpret/cli.ts` loads tables with `loadDefaultTables()` (line 7). `---` case files split in `parseProbe` (`src/interpret/probe.ts` 60, the `---` test at 74). There is no the mind-map module and no `d3` package, and `node_modules` in a worktree is a link to the clone's own, so the P1 install lands there for every checkout and unit worktree. No test mounts a `.vue` file: `happy-dom` is a dev dependency (used directly through `Window`), and so is `playwright` (`scripts/lint-cheat-sheet-print.ts`). New tests run with no shard entry. Each new test is recorded after the merge with `npm run test-doc-reads -- --write FILE`. A file needs a `WHOLE_SITE` entry (`scripts/page-readers.ts` 163) only when its code, not a comment, names a grammar docs path; none here should.

### Contracts

Every unit builds against these names. A unit never changes another unit's file. A unit that finds a contract lacks something stops and reports it under **contract gaps**.

**`src/mind-map/types.ts`** (B1), shape fixed here:

```ts
import type { Link, LinkKind, Reading, ReadingId, Term } from "../interpret/types.js";

/** What the builder takes per topic stretch; `TopicStretch` in src/interpret/topic-stretches.ts has this shape. */
export type MapStretch = { topic: { link: Link; root?: string; label?: string } | null; readings: Reading[]; pronouns: Term[] };
export type Badge = { family: string; text: string }; // text is frameLabel(frame), never the map's own wording
export type Bracket = { from: number; to: number; join: string; badges: string[]; shared: MapNode[] }; // indexes into the parent's children, inclusive
export type CrossLink = { kind: LinkKind; to: string; label: string; path: string[] }; // path: node ids root → target
export type MapNode = {
  id: string;
  kind: "root" | "topic" | "clause" | "role" | "detail" | "unparsed";
  label: string; // the Ageben word or phrase; the raw text on an unparsed leaf
  gloss: string;
  role?: string; // role letter on the link from the parent
  emoji?: string; // topic nodes only
  badges: Badge[];
  unordered: [number, number][]; // index pairs into badges
  children: MapNode[];
  brackets: Bracket[];
  foldedByDefault: boolean; // at the default depth of 2
  depth: number; // root is 0
  count: number; // nodes under this one
  crossLinks: CrossLink[];
  pairMarker?: number; // 1 is ①
};
export type Source = ReadingId | object; // a reading id, a term or a LexWord
export type BuiltMap = { root: MapNode; nodeOf: Map<Source, string>; bracketOf: Map<object, Bracket> };
```

**`src/mind-map/links.ts`** (B2) keeps its own types: `LinkLayer = { links: { kind: LinkKind; from: Source; to: Source }[]; shared: { join: object; items: Source[]; badge: string }[]; pairs: { marker: number; members: Source[] }[] }`, with `Source` imported from `types.ts` (B1 writes it in the same phase, so B2 declares an identical local `Source` and P2's W1 switches the import).

**Functions:** `topicStretches(readings: Reading[]): TopicStretch[]` (T1); `buildMap(stretches: MapStretch[], unparsed: { at: number; text: string }[], tables?: ClassifyTables): BuiltMap` (B1; `at` is the utterance index the leaf sits before); `linkLayer(readings: Reading[]): LinkLayer` (B2); `placeLinks(built: BuiltMap, layer: LinkLayer): MapNode` (W1); `mindMap(text: string, parsed: ParseResult | undefined, options: { tables?: ClassifyTables }): MapNode` in `src/mind-map/map.ts` (W1).

**The CLI** (W2): `npm run -s mind-map -- '<text>' …` prints each passage's tree as an indented outline: role letters, badges (with *order not settled* between an unordered pair), brackets with their badges and shared items, `+N` on folded nodes, cross-link markers (*also in: …* when the target is folded), pair markers. `--depth N` (1 to 3, default 2) prints what a collapsed view at that depth shows; `--all` prints every node; `--file F` takes passages separated by `---` lines.

**Components** (C1, under `docs/grammar/.vitepress/components/`):

- `MindMap.vue`, props `tree: MapNode`. It holds the view state: the folded ids (from `foldedByDefault` and the depth); the depth, 1 to 3, under `localStorage` key `mind-map-depth` inside try/catch, falling back to 2; `english`, the label toggle; and the outlined ids. At 640px and wider it lays out the visible nodes through `docs/grammar/.vitepress/lib/mind-map-layout.ts` and draws each in a wrapper element (the `treeitem`) that holds a `<MindMapNode>`, over one SVG layer of parent links, brackets and cross-link lines. Narrower, it renders `<MindMapOutline>` with the same state. It answers `toggle`, `point` and `reveal` from either view.
- `MindMapNode.vue`, props `node`, `english`, `folded`, `outlined`. It emits `toggle()`, `point(target: { node: string } | { pair: number } | null)` and `reveal(path: string[])`. It draws one node's card and nothing outside it: no position, no tree role, no keys between nodes.
- `MindMapOutline.vue`, props `tree`, `folded: Set<string>`, `english`, `outlined: Set<string>`. It emits `toggle(id)`, `point` and `reveal`. Each of its rows holds a `<MindMapNode>`.

### Phases

- **P1 Readers of the readings.** Units: T1, B1, B2. Before the units, the conductor runs `npm run verify -- --baseline`. T1 writes `src/interpret/topic-stretches.ts`; B1 writes `src/mind-map/types.ts` and `build.ts`; B2 writes `src/mind-map/links.ts`. Each has its tests. No file is shared, and none calls another: B1 takes stretches as a `MapStretch[]` argument and its tests build them by hand. *After the merge*, the conductor runs `npm install --save-exact d3-hierarchy@3.1.3`, and adds `@types/d3-hierarchy` as a dev dependency, since the package ships no types. Both go in one commit, then `test-doc-reads -- --write` for the new tests. *Settled in P1*: the exports as built. Cut: the entry composes all three, and the components need `MapNode` and `d3-hierarchy`.
- **P2 Entry and drawing.** Units: W1, C1. W1 writes `src/mind-map/place.ts` and `map.ts`; C1 writes the layout library and the three components. No file is shared. C1 reads only `types.ts` and draws a hand-built sample tree, never W1's output. *After the merge*: `test-doc-reads -- --write`. *Settled in P2*: `mindMap`'s signature as built, how it handles an unparsed sentence, and the components' props and events as built. Cut: the CLI, the Inspect wiring and the full node card need W1's entry and C1's components.
- **P3 CLI, Inspect, node card, access.** Units: W2, G1, C2, C3. Tail: A1. W2 owns `cli.ts`, `scripts/mind-map.mjs` and `package.json`. G1 owns `GlossViewer.vue` and the two alias files. C2 owns `MindMapNode.vue`. C3 owns `MindMap.vue`, `MindMapOutline.vue` and `composables/useMapKeys.ts`. No file is shared: C2 and C3 meet only at the component contract, which C1 built. A1 is the tail because it needs the merged CLI. *After the merge*: `test-doc-reads -- --write`. *Settled in P3*: A1's case file, its builder and placement failures (for F1), its reader findings. Cut: F1 needs A1's findings, and M1 and the Inspect paragraph describe the map as built.
- **P4 Fixes, screen check, notes.** Units: F1, V1, M1. Tail: S1. F1 runs only when A1 reported builder or placement failures; the conductor does INSPECT after the merge. F1 edits `build.ts` and `place.ts` and their tests; V1 edits the components and the layout library; M1 writes `docs/meta/mind-map.md`. No file is shared, and none reads another's output. INSPECT and S1 run after the merge, then [the end](#the-end). This is the last phase.

### Units

**T1 Topic-stretch helper** (P1).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Add `src/interpret/topic-stretches.ts`, exporting `topicStretches(readings: Reading[]): TopicStretch[]` and the type `TopicStretch = { topic: { link: Link; root?: string; label?: string } | null; readings: Reading[]; pronouns: Term[] }`, per topic stretches (`mind-map-view.md#topic-stretches`), from the top-level readings in text order. Classify each top-level reading by its `unit:linker` link and its `topic` link (see [findings](#findings)). `topicEffect` on the link's word, `introduce`, opens a stretch on that link (`root`); `return` (`-r`) goes back to the earlier stretch whose topic has the same `label` or `root`, opening a new stretch with that topic; `clear` opens a stretch with `topic: null`; every other sentence stays in the stretch before it. The first stretch has `topic: null` until a topic is introduced. `pronouns` holds each `pronoun` term with `sort: "topic"` found in the stretch's readings, including nested ones (walk `content`, `claim` and term `details` of the readings, never the parse tree). Copy `topicOf`'s logic from `src/spec/ir.ts` 21; do not import it. Browser-safe: no `node:` import, no table loading. Export it and its type from `src/interpret/browser.ts` as well, for `syntax-highlighting.md`.
(2) Tests in `src/interpret/topic-stretches.test.ts`, on passages read with `readText` (`read.ts` 1116) and `loadDefaultTables()`: no topic; one topic over three sentences; introduce, then clear; introduce A, introduce B, return to A with `-r`; a topic pronoun bound to the topic. Find the passages' forms with `node scripts/find.mjs` on the topic page's examples, and check them in one `node scripts/parse.mjs` batch; never write a form from memory.
**May edit:** `src/interpret/topic-stretches.ts`, `src/interpret/topic-stretches.test.ts`, `src/interpret/browser.ts`.

**B1 Tree builder** (P1).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Write `src/mind-map/types.ts` exactly as in [contracts](#contracts), and `src/mind-map/build.ts`, exporting `buildMap`, per layers (`mind-map-view.md#layers`), lift and fold (`mind-map-view.md#lift-and-fold`) and labels and pictures (`mind-map-view.md#labels-and-pictures`). The tree has a root; with several stretches it has one topic node per stretch, or *passage* where a stretch has no topic. It has one clause node per top-level reading, labelled by its verb or predicate, then role nodes labelled by role letter, then details and nested readings (a frame's or detail's `content`, a term's `details`, compound parts) below. A level with one child merges into its parent. Children keep text order, and an unparsed leaf (`kind: "unparsed"`, gloss *doesn't parse*) goes in at its `at`. Set `depth`, `count`, and `foldedByDefault` (true below depth 2) on every node. Every frame becomes a `Badge` whose text is `frameLabel(frame)`, including an `unknown` frame, on the node of the reading or term it sits on; a reading's `unordered` pairs fill `unordered`. A label is merged into the node's wording. Labels: the Ageben word as written, with its gloss from `senseLabel` (or `morphGlossFor` for a built word, catching `UnknownWordError` to an empty gloss). Without `tables`, the gloss is empty. Topic nodes get `tables.published.get(root)?.emoji`. A list term draws its members as siblings under a `Bracket`: the join word, then badges from the list's frames' `frameLabel` and its series from `values`. Record each bracket in `bracketOf`; leave shared items where the text puts them, since W1 moves them. Fill `nodeOf` for every reading id, term and head word drawn. Use `readingTree` for nesting; classify nothing yourself.
(2) Tests in `src/mind-map/build.test.ts`, with stretches built by hand from `readText` readings (one stretch per test unless the test is about stretches), one per rule above: merge of a single child, text order, a frame badge on a folded clause (an *although* dependent: its badge at depth 1, its content folded), an `unknown` frame badge, an unordered pair, a join bracket with an open-list badge, a topic node with its emoji, an unparsed leaf, `count`. Check every passage's form in one `node scripts/parse.mjs` batch first.
**May edit:** `src/mind-map/types.ts`, `src/mind-map/build.ts`, `src/mind-map/build.test.ts`.

**B2 Link layer** (P1).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Add `src/mind-map/links.ts`, exporting `linkLayer` and `LinkLayer` (see [contracts](#contracts)), per tree, not graph (`mind-map-view.md#tree-not-graph`), over every reading and its nested readings. A cross-link comes from a pronoun's `bind` (`anaphor`, and `tag`), an `answer` (each filled blank to the blank it answers), or `to` on `standIn`, `standInBack`, `linker`, `hookResume`, `grounds`, `carriedFrame` and `supposition`. A shared item comes from `shared` (the `SharedRecord`, its `role` as the badge) and `verbShared`. A *respectively* pair comes from `pairing` (`list` and `partners`), numbered from 1 in text order. Decide each by its `classOf(link.key)` row and its `kind`; a kind the class table puts in no `link` row is a reader finding, not a guess. Each `from` and `to` is the reading id, term or word the link names, never a node. Keep a link that points back to its own reading.
(2) Tests in `src/mind-map/links.test.ts`, one per kind above that the corpus has (find the examples with `node scripts/find.mjs`, then check them in one `parse.mjs` batch): a cross-sentence pronoun, SHARED with distribute and with collective, a verb join with a shared argument, *respectively*, a fill-ask and its reply, a stand-in vowel, and a self-pointing link.
**May edit:** `src/mind-map/links.ts`, `src/mind-map/links.test.ts`.

**W1 Placement and entry** (P2).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Add `src/mind-map/place.ts`, exporting `placeLinks`, per tree, not graph (`mind-map-view.md#tree-not-graph`) and pronouns and cross-links (`mind-map-view.md#pronouns-and-cross-links`), through `nodeOf` and `bracketOf`. Each cross-link goes on its `from` node with the target's id, label and root path, and a pronoun node takes its antecedent's label. Each shared item moves from where the builder put it onto its join's bracket, with its badge, so it is drawn once. Pair markers go on both lists' members. Recount `count` afterwards. A link whose ends have no node is dropped, never guessed; nothing follows a link while placing. Switch `links.ts`'s local `Source` to the import from `types.ts`. Tests in `src/mind-map/place.test.ts`, one per placement, including a link to a node above its own and a dropped link.
(2) Add `src/mind-map/map.ts`, exporting `mindMap` and re-exporting the types. With `parsed`, it runs `readParse(parsed, { tables, text })`, `topicStretches`, `buildMap`, `linkLayer` and `placeLinks`. Without `parsed`, it settles the unparsed passage per [open decisions](#open-decisions) 1. Browser-safe: it takes `tables` and never loads them. Tests in `src/mind-map/map.test.ts`: a three-sentence passage with a topic and a cross-sentence pronoun, and a passage with one sentence that does not parse.
**May edit:** `src/mind-map/place.ts`, `src/mind-map/place.test.ts`, `src/mind-map/map.ts`, `src/mind-map/map.test.ts`, `src/mind-map/links.ts`.

**C1 Layout and components** (P2).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Add `docs/grammar/.vitepress/lib/mind-map-layout.ts`, per layout and drawing (`mind-map-view.md#layout-and-drawing`). From a `MapNode` tree, the folded set and the measured size of each visible node, it returns each visible node's position, using `tree()` from `d3-hierarchy` on the visible nodes only. It runs left to right, spaces neighbours with a `separation` from their measured heights, and makes each column as wide as its widest node. It also returns parent-link paths, each bracket's extent from its members' laid-out box, and cross-link line ends. It is pure, with no DOM. Tests in `docs/grammar/.vitepress/lib/mind-map-layout.test.ts`, on a hand-built tree: no overlaps, text order kept top to bottom, a folded branch takes no space, and a bracket spans its members.
(2) Write the three components per the component contract in [contracts](#contracts). `MindMap.vue` is complete: it measures nodes after first render and lays out again on each fold; it folds with `+N`; it holds the depth control and the label toggle; it outlines the ids `point` sets and unfolds a `reveal` path; it uses the site's colour tokens in both themes; and below 640px it renders the outline. `MindMapNode.vue` is plain: label, gloss below (swapped when `english`), role letter, badges as text, `+N` when folded. `MindMapOutline.vue` is plain: an indented list of the same tree, with folding. They hold no grammar logic and read only `MapNode`. Check the components with `npm run verify -- --changed`, and the layout with a scratch run on a hand-built sample tree.
**May edit:** `docs/grammar/.vitepress/lib/mind-map-layout.ts`, `docs/grammar/.vitepress/lib/mind-map-layout.test.ts`, `docs/grammar/.vitepress/components/MindMap.vue`, `docs/grammar/.vitepress/components/MindMapNode.vue`, `docs/grammar/.vitepress/components/MindMapOutline.vue`.

**W2 The CLI** (P3).
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Add `src/mind-map/cli.ts` per the CLI in [contracts](#contracts): it loads tables with `loadDefaultTables()`, parses each passage (one that fails goes to `mindMap` without `parsed`, as `inspectText` does), and prints. Long output goes to a file under `tmp/logs/` through `tmpPath()`, with a summary on stdout. Add `scripts/mind-map.mjs` (`runBundled("mind-map")`, modelled on `scripts/reading.mjs`) and the `"mind-map": "node scripts/mind-map.mjs"` line beside `reading` in `package.json`. Tests in `src/mind-map/cli.test.ts` for the outline printer on one passage at `--depth 1` and `--all`, calling the printer function, not the process.
**May edit:** `src/mind-map/cli.ts`, `src/mind-map/cli.test.ts`, `scripts/mind-map.mjs`, `package.json`.

**G1 Map view on Inspect** (P3).
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Add the `@mind-map` alias for `${srcDir}/mind-map/map.ts` beside `@interpret-browser` in `docs/grammar/.vitepress/config.ts` (line 70) and in `docs/grammar/.vitepress/tsconfig.json` `paths` (line 18); `src/browser-entries.test.ts` then checks it as a browser entry, so run `npm test -- src/browser-entries.test.ts`. In `GlossViewer.vue`, add a Map view: a two-button switch (Gloss / Map) above `<GlossOverlay>` (line 165), as a pair of toggle buttons with `aria-pressed`. The Map view renders `<ClientOnly><MindMap :tree="tree" /></ClientOnly>`, where `tree` is computed from `mindMap(text, result.parsed, { tables })`, with tables from `useClassifyTables()` as `GlossOverlay.vue` gets them (lines 123 to 136). It is shown once tables are loaded and the text is not empty. The view choice is not stored. The page still parses once.
**May edit:** `docs/grammar/.vitepress/components/GlossViewer.vue`, `docs/grammar/.vitepress/config.ts`, `docs/grammar/.vitepress/tsconfig.json`.

**C2 Node card** (P3).
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Build out `MindMapNode.vue` per labels and pictures (`mind-map-view.md#labels-and-pictures`) and pronouns and cross-links (`mind-map-view.md#pronouns-and-cross-links`). It shows the Ageben word with its gloss below; in `english` mode it shows the gloss, with the Ageben word as a `title` and in the accessible description. It adds the emoji on topic nodes, and badges as text with an *order not settled* marker between each `unordered` pair. Cross-link markers emit `point` on hover and focus; *also in:* markers (when the target is folded) emit `reveal(path)`. Pair markers (①, ②, …) emit `point({ pair })`. It draws the grey *doesn't parse* leaf, and an outline when `outlined`. Every marker is text, not only colour, and a focusable button with an accessible name. Colours come from the site's tokens. Props and events stay as the contract says.
**May edit:** `docs/grammar/.vitepress/components/MindMapNode.vue`.

**C3 Access and phones** (P3).
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Per layout and drawing (`mind-map-view.md#layout-and-drawing`). Both views are a `role="tree"` whose wrappers (in `MindMap.vue`) and rows (in `MindMapOutline.vue`) are `treeitem`s with `aria-expanded`, `aria-level` and a roving tab index, so the map is one tab stop. Arrow keys move between visible nodes (Up and Down by text order, Right unfolds or enters, Left folds or goes to the parent), and Enter or Space folds and unfolds. Put the key handling in `docs/grammar/.vitepress/composables/useMapKeys.ts`, shared by both views. Focus stays on the node that was folded or revealed.
(2) Build out `MindMapOutline.vue` for under 640px: the same folding, badges, markers and outlines as the tree, with indentation by `depth` and no layout.
**May edit:** `docs/grammar/.vitepress/components/MindMap.vue`, `docs/grammar/.vitepress/components/MindMapOutline.vue`, `docs/grammar/.vitepress/composables/useMapKeys.ts`.

**A1 Audit** (P3 tail, after the merge, in the conductor's checkout).
Agent `worker` (fresh, made none of the changes), `model: opus`, effort `high`. Procedure `read-ageben.md` (*Find*, *Parsing*).
(1) Pick 20 passages of two to five sentences from the grammar's examples with `node scripts/find.mjs`, by construction. They must include SHARED, *respectively*, a fill-ask with its reply, a cross-sentence pronoun, a topic with a return, a dependent such as *although*, a stance with a holder, a negation, an open list and an unordered frame pair. Write them to `tmp/scratch/mind-map-audit.txt`, separated by `---`, then run `npm run -s mind-map -- --file tmp/scratch/mind-map-audit.txt --depth 1`, the same with `--depth 2`, and `npm run -s reading -- --file …` once each. Check per goals (`mind-map-view.md#goals`) that no collapsed view misstates its passage: every frame of a visible node shows as a badge, nothing hidden changes truth, force or ownership, and cross-links, shared items and pair markers sit where the epic says. Use `node scripts/parse.mjs --llm-prompt` only where the readings leave a meaning in doubt.
(2) Sort each failure. A wrong class or a missing field is a **reader finding**, with its passage and reproduction line; a wrong drawing or placement is a **builder failure** for F1, with the passage, the collapsed view and what it should show. Fix nothing in the mind-map module or `src/interpret/`. Add the passages that pass as fixtures in `src/mind-map/audit.test.ts`, each asserting its `--depth 2` outline.
**May edit:** `src/mind-map/audit.test.ts`.

**F1 Builder fixes** (P4, only when A1 reported builder or placement failures).
Agent `worker` (fresh), `model: opus`, effort `high`. No procedure.
(1) Fix each builder or placement failure A1 listed (copied into the brief from *Settled in P3*, with each passage and its collapsed view), in `build.ts` or `place.ts`. Add each passage as a test that fails before the fix, and keep `audit.test.ts` passing. A failure that turns out to be a reader finding is reported, not fixed.
**May edit:** `src/mind-map/build.ts`, `src/mind-map/build.test.ts`, `src/mind-map/place.ts`, `src/mind-map/place.test.ts`, `src/mind-map/audit.test.ts`.

**V1 Screen check** (P4).
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Start the site's dev server in the background on a free port (`npx --no-install vitepress dev docs/grammar --port <p>`). Write a Playwright script under `tmp/scratch/` (`playwright` is a dev dependency; `npx playwright install chromium` once if it is missing) that opens `/inspect`, pastes three of A1's passages from `tmp/scratch/mind-map-audit.txt` (one with a join, one with cross-links, one with an unparsed sentence) and opens the Map view. It screenshots at 1280px and 390px wide, in light and dark (the VitePress appearance toggle), then folds and unfolds one node by keyboard. Read the screenshots. Fix each fault in the drawing (overlap, cut-off label, unreadable colour, a marker that is colour only, an outline that does not indent) in the component or the layout library, and screenshot again. Stop the server. Report each fault, and the screenshot paths under `tmp/scratch/`.
**May edit:** `docs/grammar/.vitepress/components/MindMap.vue`, `docs/grammar/.vitepress/components/MindMapNode.vue`, `docs/grammar/.vitepress/components/MindMapOutline.vue`, `docs/grammar/.vitepress/lib/mind-map-layout.ts`, `docs/grammar/.vitepress/composables/useMapKeys.ts`.

**M1 Meta note** (P4).
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Write `docs/meta/mind-map.md`: the drawing rules (layers, a single child merging, text order, frames as badges and the rest by reader class, brackets, shared items, pair markers, cross-links, the unparsed leaf), and what the map never does (classify, follow a link while building, merge nodes, walk the parse tree). It names the module's files and what each holds, the topic-stretch helper and its reuse, the component contract and the `mind-map` CLI, all from *Settled in P1* to *Settled in P3* and the code as merged. It points to `docs/meta/interpreter.md` for the classes and to `frameLabel` for the badge wording, and copies neither. Cite the epic's design by its anchors only as background: the note is the authority once the epic is deleted. Report the `AGENTS.md` editor-notes row as exact text, to go after the `ageben-spec.md` row.
**May edit:** `docs/meta/mind-map.md`.

**INSPECT Inspect paragraph** (*conductor*, P4, after the merge).
One paragraph on `docs/grammar/inspect.md`, after `<GlossViewer />` (line 21) and before `## English helper`. It says what the Map view shows: two layers by default and the depth control, badges for what changes a claim, brackets for joins, cross-link and pair markers, and the label toggle, written from M1's note. Check it against the [checklist](../../meta/doc-style.md#checklist), then run `npm run build`.
**May edit:** `docs/grammar/inspect.md`.

**S1 Style tail** (P4 tail).
Agent `style-editor` (fresh, made none of the changes), `model: fable`, effort `high`. Procedure: none beyond its agent file.
(1) Style review of the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before this plan's first.
**May edit:** `docs/grammar/inspect.md`.

### Rule digest

> **The genre.** This is tooling: no form, reading, parser, reader or lexicon change, and no grammar page edited except the one Inspect paragraph. The map is built only from the interpreter's readings ([findings](#findings)). A **frame** is a badge on the node it modifies, always visible, with `frameLabel` as its text. A **detail** is a child that folds below layer 2. A **label** is part of the node's wording. A **link** is a cross-link marker. Lift the kind, fold the content. An `unknown` frame is a badge, never folded. Where a reading states nothing, the map shows nothing.
>
> - Do not classify, and do not walk the parse tree. When a reading puts a construction in the wrong class, or lacks what your item needs, report it under **reader findings** with its passage and reproduction line (`npm run -s reading -- '<text>'` → what it shows); the fix is the interpreter's.
> - Build against [contracts](#contracts), never against what another unit of your phase is writing. Never change a file another unit owns; a missing field goes under **contract gaps**.
> - Start from the sites in [findings](#findings); do not survey `src/interpret/` for them again. The Vue components hold no grammar logic and read only `MapNode`. Nothing reachable from `src/mind-map/map.ts` imports `loadDefaultTables` or a `node:` module.
> - Never trust a form from memory. Find example passages with `node scripts/find.mjs`, and check every form you put in a test in one batched `node scripts/parse.mjs` call; `--llm-prompt` only for a meaning in doubt. Batch probes, one call per set.
> - Code: TypeScript, Node 24. Tests sit beside the source (`*.test.ts`), with `describe`-scoped hooks only, run with `npm test -- FILE`. `tsx` does not type-check, so rely on the `tsc` step of `verify --changed`. A `.ts` probe that imports from `src/` is a file under `tmp/scratch/` with relative imports, run with `npx --no-install tsx`. Source files: about 800 lines soft, a 1500-line ceiling. Long output goes under `tmp/logs/` through `tmpPath()`.
> - Scripted edits come from a script file under `tmp/scratch/`, never a heredoc. Never run prettier. Read slices: `npm run -s outline -- <file>` first.
> - Verify with `npm run verify -- --changed`, plus `npm test -- FILE` for each test you touched. Never run a full verify, `npm run build` or a bare `npm test`. Read only the new error lines of `tmp/logs/verify-last.log`.
> - Never link to a file under `docs/backlog/` or `docs/plans/`; name it in backticks. Never edit `AGENTS.md` or `.claude/`: report the change as exact old and new text. Do not commit.
> - Stop and report instead of working around when a premise no longer holds, when later units would need a different design, or when skipping would leave a broken state.
> - Report in at most 15 lines: **done**; **files touched**; **exports** as built (names and signatures); **reader findings** (each with its reproduction line); **contract gaps**; anything edited beyond the brief; the **verify** line; **left**; **inefficient**.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read. Stop at the first item boundary once it passes 100k, or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/interpret/` (but for T1's three files), `src/parse/`, `src/realize/`, `src/grammar/`, `data/`, `docs/grammar/` (but for the files on your **May edit** line), `package.json` and `package-lock.json` (but for W2), `scripts/lib/test-doc-reads.json`, `scripts/lib/test-times.tsv`, `AGENTS.md`, `.claude/`, `docs/backlog/`, `docs/meta/` (but for M1), and every file another unit of your phase may edit.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus `npm test -- FILE` for each test file it adds or changes, and the runs its items name.
- **Phase**, after the merge and the conductor's commits: one full `npm run verify` against the phase's baseline, whose `test` job is the phase's one run of the suite. No unit touches `src/realize/`, `src/interpret/read*.ts`, `src/interpret/translate*.ts`, `src/grammar/` or doc examples, so neither `round-trip -- --check` nor `engine-diff` runs.
- **Final**, in P4: the full `npm run verify` passes against an empty baseline. It runs the build and the tests, so neither runs again after it.
- **None of:** the recall check (paused, and no `say-*.md` is touched), checkpoint work.

### The end
<a id="the-end"></a>

In P4, after F1, V1 and M1 merge:

1. INSPECT, then `npm run build` for it, then S1.
2. Apply M1's `AGENTS.md` row, in one commit with `npm run test-doc-reads -- --write` for the phase's new tests.
3. Run the full verify against an empty baseline, then `npm run test-times -- --write`, alone in a commit when it changes the file.
4. Land the plan ([consolidate](../../meta/procedures/conducting.md#consolidate)). The epic's Status line gains *plan `mind-map-view.md` landed* with the date, and with any *Decided by agent* entries not yet reviewed. Nothing of the epic is left unplanned and its rules now live in `docs/meta/mind-map.md`, so the epic is deleted, as its Status line says. The plan and its run-state folder are deleted. Reader findings still open go to `docs/backlog/follow-ups.md`, one line each with its reproduction line.

### Commits

- One commit per unit after its scoped check, made in its worktree: `mind-map-view <ID>: <what>`. A unit that changes nothing makes none.
- P1 after the merge: `mind-map-view: d3-hierarchy 3.1.3` (package and lockfile), then `test-doc-reads -- --write` alone.
- Each phase: `test-doc-reads -- --write` alone (in P4, with the `AGENTS.md` row), then the consolidated plan, `mind-map-view phase P<n>: consolidate`.
- In P4: INSPECT as `mind-map-view INSPECT: Map view paragraph`, S1 when it edits, `test-times -- --write` alone when it changes the file, and the landing, `mind-map-view: end`.
- Each message ends with the co-author line. Only the conductor commits. Expected: P1 about 6, P2 about 4, P3 about 7, P4 about 7.

## Open decisions

These are of the conductor's classes, each logged per [open decisions](../../meta/procedures/conducting.md#open-decisions).

1. **A passage with a sentence that does not parse** (W1). `InspectResult.parsed` is absent when any sentence fails, yet the epic maps the rest with a *doesn't parse* leaf (`mind-map-view.md#layers`). Options: (a) without `parsed`, `mindMap` splits the text where the parser splits sentences, parses each alone to find the failures, then parses the rest together, so cross-sentence links survive, and passes the failures to `buildMap` as unparsed leaves; (b) map each sentence parsed alone, losing cross-sentence links; (c) show no map until the passage parses. **Recommendation:** (a) **(medium)**: it keeps goal 3 and the rest of the passage. The second parse runs only when the first failed, so a passage that parses still parses once. W1 finds the parser's sentence splitter and reports it. Autonomous (code shape).
2. **Where the view switch sits** (G1). Options: (a) a Gloss / Map switch above the overlay, with the gloss view as the default; (b) the map below the gloss, always shown. **Recommendation:** (a) **(medium)**: the map is large, and the epic calls it a view. Autonomous (UI shape within the epic's design).
