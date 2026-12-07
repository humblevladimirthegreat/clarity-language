# Collapsible mind map of a passage

**Status:** READY, 2026-12-02 (replanned: two phases, each one parallel wave, after an orchestrator setup that writes the shared types and entry point so builder and component units run at once).

**Epic:** `mind-map-view.md` (all of it).

**Depends on:** `ageben-interpreter.md`, landed. **Order:** the proposal's (B1 builds the topic-stretch helper in `src/interpret/topic-stretches.ts`, which `syntax-highlighting.md` then reuses; the topic emoji of `speed-reading-view.md` are reused if it has landed when B1 runs).

## Implementation plan

The work runs through subagents in two phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Builder and components run side by side because the orchestrator writes the shared types, the entry point and the package setup first ([setup](#setup)); every unit then builds against [contracts](#contracts), never against another unit's output from the same phase. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

### Phases

- **Phase 1, builder, layout and meta note.** Orchestrator [setup](#setup), committed before `unit-worktree add`; then the wave B1, B2, C1, M1; then the merge and registry steps; then the tail A1 (audit). Ownership: B1 holds `build.ts`, `map.ts`, `cli.ts` and `build.test.ts` under `src/mind-map/`, and `topic-stretches.ts` with its test under `src/interpret/`; B2 holds `links.ts` and `links.test.ts`; C1 holds the three `MindMap*.vue` components and `GlossViewer.vue`; M1 holds `docs/meta/mind-map.md`. Setup holds every file two of them would share (`types.ts`, `package.json`, the lockfile, `scripts/mind-map.mjs`, the alias in `config.ts` and the VitePress `tsconfig.json`), so no file is shared. None needs another's output: B1 and B2 read only the readings and `types.ts`; C1 reads only `types.ts` and calls `mindMap` from the setup's stub `map.ts`, which B1 fills in; M1 writes from the proposal's Design section and the paths and CLI fixed here. A1 is the tail because it needs the merged builder. The phase ends here because A1's findings decide whether F1 runs, and may raise interpreter findings for the user. Budget: about 9 setup turns, 16 for the wave, 6 for merge, tail and gate, a little over the usual 20, accepted because the setup is what lets the three code units run at once.
- **Phase 2, links, fixes, node card, access.** The wave B3, F1 (only when A1 reported builder failures), C2, C3; then the merge and registry steps; then the orchestrator's Inspect paragraph (INSPECT) and screen check; then the tail S1 (style gate); then the final gate, and the orchestrator lands the plan (below S1). Ownership: B3 holds `map.ts`, `cli.ts` and `map.test.ts`; F1 holds `build.ts` and `build.test.ts`; C2 holds `MindMapNode.vue`; C3 holds `MindMap.vue`, `MindMapOutline.vue` and `composables/useMapKeys.ts`. None needs another's output: B3 places the link layer through `BuiltMap`, whose shape F1's fixes keep; C2 and C3 meet only at the [component contract](#component-contract), which C1 implemented in phase 1.

Only B1 adds a file that names a grammar path (`topic-stretches.ts`, which cites the topic page), so `scripts/page-readers.ts` is on B1's list alone. No unit edits `say-*.md`, `english.md` or `src/english-helper/` (no recall gate), or `src/realize/` (no round-trip check).

### Contracts

The orchestrator writes this file in setup, checking each imported name against `src/interpret/types.ts`. It may fix a name there (a renamed export); it never changes the shape. A unit that finds the contract lacks something it needs stops and reports it under **contract gaps**.

```ts
// src/mind-map/types.ts
import type { LinkKind, ReadingId } from "../interpret/types.js";

export type Badge = {
  /** The frame family, or "unknown" for a frame with no table row. */
  family: string;
  /** The badge text: the frame's `frameLabel` (src/interpret/labels.ts), never a wording of the map's own. */
  text: string;
};

/** A join drawn over a run of its parent's children. */
export type Bracket = {
  /** Indexes into the parent's `children`, inclusive. */
  from: number;
  to: number;
  /** The join word as written. */
  join: string;
  /** `frameLabel` of each of the list term's frames (`open list`), the join's `series` from its `values`; distribute or collective once a shared item sits on it. */
  badges: string[];
  /** Items shared by the members (SHARED, an argument of joined verbs), drawn once on the bracket. */
  shared: MapNode[];
};

export type CrossLink = {
  kind: LinkKind;
  /** The target node's id. */
  to: string;
  /** The target's label, which a pronoun node shows. */
  label: string;
  /** Node ids from the root down to the target; an *also in:* marker unfolds them. */
  path: string[];
};

export type MapNode = {
  id: string;
  kind: "root" | "topic" | "clause" | "role" | "detail" | "unparsed";
  /** The Ageben word or phrase; the raw text on an unparsed leaf. */
  label: string;
  /** Its English gloss. */
  gloss: string;
  /** The role letter on the link from the parent. */
  role?: string;
  /** Topic nodes only: the root's emoji seed. */
  emoji?: string;
  /** One per frame on the node's reading or term, in its path order, each worded by `frameLabel`. */
  badges: Badge[];
  /** Index pairs into `badges` whose order is not settled (a reading's `unordered`). */
  unordered: [number, number][];
  children: MapNode[];
  brackets: Bracket[];
  foldedByDefault: boolean;
  /** How many nodes sit under this one. */
  count: number;
  crossLinks: CrossLink[];
  /** The *respectively* marker number (1 is ①). */
  pairMarker?: number;
};

/** Anything the reader or parser hands over that a node was drawn from: a reading id, a term, a term's head word. */
export type Source = ReadingId | object;

/** What the builder returns, so the link layer can be placed on the tree. */
export type BuiltMap = {
  root: MapNode;
  /** Each reading id, term and head word drawn as a node, to that node's id. */
  nodeOf: Map<Source, string>;
  /** Each join term drawn as a bracket, to that bracket. */
  bracketOf: Map<object, Bracket>;
};

/** The link layer, in the reader's own identities; it knows nothing of nodes. */
export type LinkLayer = {
  /** Cross-links, in text order of `from`. */
  links: { kind: LinkKind; from: Source; to: Source }[];
  /** Shared items: the join they sit on, the items, and `distribute` or `collective`. */
  /** `badge` is the `SharedRecord`'s own `role`, as the reader states it. */
  shared: { join: object; items: Source[]; badge: string }[];
  /** *Respectively* pairs: the members that carry one marker. */
  pairs: { marker: number; members: Source[] }[];
};
```

The entry point, `src/mind-map/map.ts`, exports `mindMap(parsed: ParseResult): MapNode` and re-exports the types. The setup's stub returns a bare root (`kind: "root"`, label *passage*); B1 makes it build the tree; B3 makes it place the link layer.

The CLI: `npm run -s mind-map -- '<text>'` prints the tree as an indented outline with role letters, badges, brackets, `+N` counts and markers; `--depth N` prints what a collapsed view at that depth shows; `--file F` takes cases separated by `---` lines.

#### Component contract

All three files are under `docs/grammar/.vitepress/components/`. C1 writes all three in phase 1, with plain versions of the node card and the outline; C2 and C3 build them out in phase 2.

- **`MindMap.vue`**, props `tree: MapNode`. Holds the view state: the folded node ids (from `foldedByDefault` and the depth), the depth (1 to 3, `localStorage` key `mind-map-depth` inside try/catch, falling back to 2), `english` (the label toggle, a control beside the depth control), and the outlined node ids. At 640px and wider it lays the visible nodes out with `d3.tree()` and draws each in a wrapper element (the future `treeitem`) that holds a `<MindMapNode>`, with parent links, brackets and cross-link lines in one SVG layer underneath. Narrower, it renders `<MindMapOutline>` with the same state. It answers the events below from either view: `toggle` folds or unfolds, `point` sets the outlined ids (a node, or every node with that pair marker), `reveal` unfolds each id on the path.
- **`MindMapNode.vue`**, props `node: MapNode`, `english: boolean`, `folded: boolean`, `outlined: boolean`; emits `toggle()`, `point(target: { node: string } | { pair: number } | null)` (hover or focus on a cross-link or pair marker; `null` clears), and `reveal(path: string[])` (an *also in:* marker activated). It draws one node's card and nothing outside it: no position, no tree role, no keyboard handling between nodes.
- **`MindMapOutline.vue`**, props `tree: MapNode`, `folded: Set<string>`, `english: boolean`, `outlined: Set<string>`; emits `toggle(id: string)`, `point`, `reveal`. Its rows are the tree items, each holding a `<MindMapNode>`.

### Setup

**SETUP Contracts and packages** (*orchestrator*, phase 1, before the wave).
Write `src/mind-map/types.ts` from [contracts](#contracts) and the stub `src/mind-map/map.ts`. Run `npm install --save-exact d3-hierarchy@3.1.3`, and add `@types/d3-hierarchy` as a dev dependency if the package ships no types. Add the npm `mind-map` script and `scripts/mind-map.mjs` (`runBundled("mind-map")`, as `scripts/reading.mjs` does; reads that one file). Add the `@mind-map` alias for `src/mind-map/map.ts` beside `@interpret-browser` in `docs/grammar/.vitepress/config.ts` (lines 60–75) and in `docs/grammar/.vitepress/tsconfig.json` `paths`. Check with `npm run verify -- --since HEAD --fast`, commit, then save the phase baseline and add the worktrees.
**May edit:** `src/mind-map/types.ts`, `src/mind-map/map.ts`, `package.json`, `package-lock.json`, `scripts/mind-map.mjs`, `docs/grammar/.vitepress/config.ts`, `docs/grammar/.vitepress/tsconfig.json`.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, plus the orchestrator's: the setup's files, `AGENTS.md`, `docs/meta/interpreter.md`, `scripts/lib/test-doc-reads.json`, and `docs/grammar/inspect.md`.

**B1 Tree builder** (phase 1).
Agent `proposal-worker`, `model: opus`, effort `high`.
Add `src/mind-map/build.ts`: `buildMap(readings: Reading[]): BuiltMap` per layers (`mind-map-view.md#layers`) and lift and fold (`mind-map-view.md#lift-and-fold`). The root (the topic, or *passage*); one layer-1 node per top-level reading (grouped under topic stretches when there are several); role nodes labelled by role letter at layer 2; deeper nodes folded; a level with one child merges into its parent; children in text order; `count` on every node; the *doesn't parse* leaf for an unparsed sentence. Frames become badges, each with its `frameLabel` (`src/interpret/labels.ts`) as its text, so the map keeps no wording table; an `unknown` frame is a badge; a reading's `unordered` pairs fill `unordered`. Details become folded children; labels merge into the node's wording; topic nodes get their root's emoji seed. A join term draws its members as siblings with a `Bracket` over them (join word; badges per the `Bracket` contract, each frame's `frameLabel`), recorded in `bracketOf`; a shared item stays where the text puts it, since B3 moves it. Fill `nodeOf` for every reading id, term and head word drawn. Reuse `readingTree` from `src/interpret/match.ts` for nesting. Add the topic-stretch helper as a module of its own, `src/interpret/topic-stretches.ts`, per topic stretches (`mind-map-view.md#topic-stretches`): it takes a passage's readings and returns its stretches from each sentence's `linker` link (`unit:linker`: introduce, return on `-r`, clear) and its topic-pronoun terms (`sort: "topic"`), never from the parse tree or the resolve records, browser-safe, with tests in `src/interpret/topic-stretches.test.ts`; `syntax-highlighting.md` reuses it. Make `mindMap` in `map.ts` call `readParse` and `buildMap`. Add `src/mind-map/cli.ts` per the CLI in [contracts](#contracts) (see `src/interpret/cli.ts` for how a CLI gets the classify tables). Tests in `src/mind-map/build.test.ts` for each rule above. Fields read: `Reading.frames`, `unordered`, `claim`, `links` (`linker`, `anaphor`), terms' `sort`, and the `content` of frames and details, all in `src/interpret/types.ts` (checked 2026-12-02; links and `sort` 2026-12-07).
**May edit:** `src/mind-map/build.ts`, `map.ts`, `cli.ts`, `build.test.ts`, `src/interpret/topic-stretches.ts`, `topic-stretches.test.ts`, `scripts/page-readers.ts`.

**B2 Link layer** (phase 1).
Agent `proposal-worker`, `model: opus`, effort `high`.
Add `src/mind-map/links.ts`: `linkLayer(readings: Reading[]): LinkLayer` per tree, not graph (`mind-map-view.md#tree-not-graph`). For each of a reading's `links`, decide by its `link` class in the reader's table (`classOf` in `src/interpret/classes.ts`) and its `kind` whether it is a cross-link, a shared item, or a pair: cross-links from `bind` (`AnaphorBind`), `answer` (each filled blank to the blank it answers), and the stand-in, linker, carried and grounds kinds through `to`; shared items from `shared` (`SharedRecord`, with `distribute` or `collective`) and `verbShared`; *respectively* pairs from `pairing` (`list` and `partners`), numbered in text order. Each `from` and `to` is the reading id, term or head word the link names, never a node. A link that points back to its own reading is kept as it is. A linking construction with no class row, or a record that names nothing the map could draw, is a reader finding, not a local fix. Tests in `src/mind-map/links.test.ts` for each kind, including the self-pointing link. Fields read: `Reading.links` and `Link.kind`, `to`, `bind`, `answer`, `shared`, `list`, `partners` (checked 2026-12-02).
**May edit:** `src/mind-map/links.ts`, `links.test.ts`.

**C1 Map layout on Inspect** (phase 1).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Write the three components per the [component contract](#component-contract) and layout and drawing (`mind-map-view.md#layout-and-drawing`). `MindMap.vue` in full: nodes measured after first render; `d3.tree()` on the visible nodes only, recomputed on each fold, with a `separation` from measured heights, each column as wide as its widest label, left to right; parent links, brackets (from the laid-out extent of their members) and cross-link lines in one SVG layer underneath; folding with `+N` counts; the depth control and the label toggle; outlining the ids `point` sets and unfolding a `reveal` path; the site's colour tokens in both themes. `MindMapNode.vue` plain: label, gloss below (swapped when `english`), role letter, badges as text, `+N` when folded. `MindMapOutline.vue` plain: an indented list of the same tree with folding. Add a **Map** view to `GlossViewer.vue` that passes `mindMap(result.parsed)` (from `@mind-map`) to `<MindMap>` inside `<ClientOnly>`, shown only when `parsed` is present. Check with a hand-built sample tree in the scratchpad; the stub `mindMap` returns a bare root until B1 merges. The components hold no grammar logic: they read only `MapNode`.
**May edit:** `docs/grammar/.vitepress/components/MindMap.vue`, `MindMapNode.vue`, `MindMapOutline.vue`, `GlossViewer.vue`.

**M1 Meta note** (phase 1).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Write `docs/meta/mind-map.md`: the drawing rules (layers, merge-single-child, text order, frames as badges and the rest by reader class, brackets, shared items, pair markers, cross-links, the unparsed leaf), what the map never does (classify, follow cross-links when building, merge nodes), the module's files and what each holds (per data flow (`mind-map-view.md#data-flow`) and [contracts](#contracts)), the component contract, and the `mind-map` CLI. It points to `docs/meta/interpreter.md` for the classes, and names `frameLabel` in `src/interpret/labels.ts` for the badge wording and `src/interpret/topic-stretches.ts` for topic stretches, rather than copying either. Briefed with the proposal's design (`mind-map-view.md#design`) and this plan's [contracts](#contracts), copied into the brief. Report the `AGENTS.md` editor-notes row as exact text.
**May edit:** `docs/meta/mind-map.md`.

**A1 Audit** (phase 1 tail, after the merge, in the main checkout).
Agent `proposal-worker` (fresh, made none of the changes), `model: opus`, effort `high`.
Pick 20 multi-sentence passages from grammar examples with `node scripts/find.mjs` by construction, including SHARED, *respectively*, a fill-ask with its reply, cross-sentence pronouns, a dependent such as *although*, and a stance with a holder. Write them all to one case file, run `npm run -s mind-map -- --file <it> --depth 1` and `--depth 2` and `npm run -s reading -- --file <it>` once each, and check that no collapsed view misstates its sentence: every frame of a visible node shows as a badge, and nothing hidden changes truth, force, or ownership. Cross-links, shared items and pair markers are not placed until B3; check only that the tree and its badges are right. Use `node scripts/parse.mjs --llm-prompt` only for a passage whose meaning the readings leave in doubt. Sort each failure: a wrong class or a missing field is a reader finding for the interpreter's table; a wrong drawing is the builder's. Report every failure with its passage and the collapsed view that misstates it, and the case file's path. Fix nothing in the builder; add the passing passages as fixtures in `src/mind-map/audit.test.ts`.
**May edit:** `src/mind-map/audit.test.ts`.

A reader finding that misstates a sentence stops the run per [stop and alert](../../meta/procedures/conducting.md#stop-and-alert), since the fix is in the interpreter. Builder failures go to F1.

**B3 Links on the tree** (phase 2).
Agent `proposal-worker`, `model: opus`, effort `high`.
In `map.ts`, place `linkLayer`'s output on `buildMap`'s tree through `nodeOf` and `bracketOf`, per tree, not graph (`mind-map-view.md#tree-not-graph`) and pronouns and cross-links (`mind-map-view.md#pronouns-and-cross-links`): each cross-link on its `from` node, with the target's id, label and root path; a pronoun node labelled with its antecedent's label; each shared item moved from where the builder put it onto its join's bracket, with its badge, so it is drawn once; pair markers on both lists' members. A link whose ends have no node is dropped and counted in a test, never guessed. A link to a node above its own stays a marker; nothing follows it. The CLI prints cross-link markers (with *also in:* when the target is folded at the given depth), shared items on brackets, and pair markers. Tests in `src/mind-map/map.test.ts` on passages from A1's case file (its path is in the brief) for each link kind, including the self-pointing link.
**May edit:** `src/mind-map/map.ts`, `cli.ts`, `map.test.ts`.

**F1 Builder fixes** (phase 2, only when A1 reported builder failures).
Agent `proposal-worker` (fresh), `model: opus`, effort `high`.
Fix the drawing failures A1 listed, briefed with the failing passages and their collapsed views. Keep `BuiltMap`'s shape: B3 works against it at the same time. Add each passage as a test that fails before the fix.
**May edit:** `src/mind-map/build.ts`, `build.test.ts`.

**C2 Node card** (phase 2).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Build out `MindMapNode.vue` per labels and pictures (`mind-map-view.md#labels-and-pictures`) and pronouns and cross-links (`mind-map-view.md#pronouns-and-cross-links`): the Ageben word with its gloss below, and in `english` mode the gloss with the Ageben word on hover; the emoji on topic nodes; badges as text, with the *order not settled* marker between each `unordered` pair; cross-link markers that emit `point` on hover and focus, and *also in:* markers that emit `reveal`; pair markers (①, ②, …) that emit `point({ pair })`; the grey *doesn't parse* leaf; an outline when `outlined`. Markers are text, not only colour, and each is a focusable control with an accessible name.
**May edit:** `docs/grammar/.vitepress/components/MindMapNode.vue`.

**C3 Access and phones** (phase 2).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Per layout and drawing (`mind-map-view.md#layout-and-drawing`): both views are a `role="tree"` whose wrappers (in `MindMap.vue`) and rows (in `MindMapOutline.vue`) are `treeitem`s with `aria-expanded` and `aria-level`, one tab stop, arrow keys between visible nodes and Enter or Space to fold, shared through `docs/grammar/.vitepress/composables/useMapKeys.ts`. Build out `MindMapOutline.vue` under 640px: the same folding, badges, markers and outlines as the tree, with no layout. Focus stays on the node that was folded or revealed.
**May edit:** `docs/grammar/.vitepress/components/MindMap.vue`, `MindMapOutline.vue`, `docs/grammar/.vitepress/composables/useMapKeys.ts`.

**INSPECT Inspect paragraph and screen check** (*orchestrator*, phase 2, after the merge).
One paragraph on `inspect.md`, in the section that holds `<GlossViewer />` (read lines 1–30), saying what the Map view shows: the default two layers and the depth control, badges for what changes a claim, brackets for joins, cross-link and pair markers, and the label toggle, written from what B3, C2 and C3 reported. Check it against the [checklist](../../meta/doc-style.md#checklist). Then look at the Map view once (`npm run dev`, the Inspect page, three of A1's passages, wide and narrow, both themes); a visual fault goes to its unit per [step 14](../../meta/procedures/conducting.md#running-with-subagents).
**May edit:** `docs/grammar/inspect.md`.

**S1 Style gate** (phase 2 tail).
Agent `style-editor` (fresh, made none of the changes), `model: fable`, effort `high`.
Style review of the `npm run changed-sections -- <rev>` list, `<rev>` being the setup commit's parent.
**May edit:** `docs/grammar/inspect.md`.

After S1 the orchestrator rebases, runs the final gate, and lands the plan: it adds *plan `mind-map-view.md` landed <date>* to the proposal's Status line, deletes this plan and its run state, and deletes the proposal, since nothing of it is left unplanned.

### After each merge

In this order, per [commits](../../meta/procedures/conducting.md#commits): `npm run test-doc-reads -- --write` for each new or edited test file, committed alone; the `AGENTS.md` row M1 reported (phase 1), with the Owns line for `src/mind-map/` if a unit reported one; INSPECT (phase 2); the tail; the rebase; the full `verify`. No cheat-sheet, realizer-table or round-trip step applies.

### Rule digest (pasted into every brief)

> - This is tooling: never change a form, a reading, or what the parser accepts.
> - The map is built from the interpreter's readings (`src/interpret/`; classes in `docs/meta/interpreter.md`), never from its own walk of the parse tree. A **frame** is a badge on the node it modifies, always visible, its text the frame's `frameLabel` (`src/interpret/labels.ts`), never a wording of the map's own; a **detail** is a child below layer 2; a **label** is part of the node's wording; a **link** is a cross-link marker. Lift the kind, fold the content. An `unknown` frame is a badge, never folded.
> - Do not classify here. If a reading puts a construction in the wrong class, or lacks what the map needs, stop and report it under **reader findings**; the fix is a row in the interpreter's table. See readings with `npm run -s reading -- '<text>'`; use `node scripts/parse.mjs --llm-prompt` only when the readings leave a sentence's meaning in doubt.
> - Layers: root, then main clauses, then roles; deeper folds. A single child merges into its parent. Joins are brackets, not layers. Children keep text order.
> - The map is always a tree built from the reading nesting. Every other link (pronouns, answers, stand-ins) is a cross-link marker; shared items sit once on their bracket; *respectively* pairs get matching markers. Nodes never merge and never get a second parent. Where a reading states nothing, the map shows nothing.
> - Build against the contracts in your brief (`src/mind-map/types.ts`, the component contract), never against what another unit of your wave is writing. Never change `types.ts`; a missing field goes under **contract gaps**.
> - Never patch the parser or the reader from here. The Vue components hold no grammar logic; they read only `MapNode`.
> - Probe in one batch: put every passage in one `---`-separated file and run `npm run -s mind-map -- --file` (and `npm run -s reading -- --file`) once; re-run only what surprised you.
> - Read slices: list headings or declarations (`npm run -s outline -- <file>`) first, then the ranges you need.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns.
> - Scripted edits go in a file under `tmp/scratch/`, never inline.
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for the tests you changed; never the full `verify`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **reader findings** (each with its sentence), **contract gaps**, **paths later units build on** (new exports, the case file, the CLI flags), **AGENTS.md lines** (exact text), **verify** line, **skips** with reasons, **left**, **inefficient**.

### Gates

- At the start of each phase, after the setup commit in phase 1, `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- Each unit: its scoped check (`npm run verify -- --changed` in its worktree) passes before its commit.
- After each phase's merge, registry steps, tail and rebase: one full `npm run verify` against the phase's baseline. Phase 2's is the final gate: it passes with no errors left in the baseline, so `npm run build` and `npm test` do not run again after it.
- No recall gate and no round-trip check (see [phases](#phases)).

### Commits

Each unit is committed in its own worktree after its scoped check, then merged with `unit-worktree merge`; a unit that changes nothing (A1 with no fixtures, F1 when not run, S1 with no edits) makes none. Phase 1: setup, B1, B2, C1, M1, the test-doc-reads record, the `AGENTS.md` row, A1 if it adds fixtures, the consolidation: eight or nine commits. Phase 2: B3, F1 if run, C2, C3, the test-doc-reads record, INSPECT, S1 if it edits, the landing: six to eight commits. Messages start `mind-map-view SETUP:`, `mind-map-view B1:` and so on (`mind-map-view phase 1:` for the consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Open decisions

None. A question about how the map draws a construction is logged here; a grammar question about how one is read belongs to the interpreter's table in `docs/meta/interpreter.md`.
