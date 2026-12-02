# Collapsible mind map of a passage

**Status:** READY. Decided 2026-11-11: labels show the Ageben word with its gloss below, with a toggle; layout by `d3-hierarchy@3.1.3`, left-to-right, indented outline under 640px; Inspect page only; emoji on topic nodes only; two layers by default with a 1–3 depth control; *respectively* shown by matching pair markers. Decided 2026-11-13: the map is built from the shared interpreter's readings, not from its own walk of the parse tree, and the lift / fold / label classification moves to `ageben-interpreter.md` (units R1a, R1b). Replanned 2026-12-02: two phases, each one parallel wave, after an orchestrator setup that writes the shared types and entry point so builder and component units run at once. Not design authority; when carried out, the rules move to a new meta note and this file is deleted.

**Related:** [Inspect](/inspect) and its viewer [`GlossViewer.vue`](../../grammar/.vitepress/components/GlossViewer.vue); the interpreter's reader (`src/interpret/`, its types in [`types.ts`](../../../src/interpret/types.ts) and its table in `docs/meta/interpreter.md`); parse tree types [`src/parse/types.ts`](../../../src/parse/types.ts) and [`resolve.ts`](../../../src/parse/resolve.ts), which the readings point back into; `InspectResult.parsed` in [`src/parse/inspect.ts`](../../../src/parse/inspect.ts); grammar pages [topic](/topic), [pronouns](/pronouns), [joins](/joins), [list structure](/list-structure), [verb and stance joins](/verb-and-stance-joins), [dependents](/dependents), [causation](/causation), [knowing](/knowing), [residue and former](/residue-and-former), [questions](/questions), [feelings](/feelings).

**Depends on:** `ageben-interpreter.md` (the reader; its classification table is in `docs/meta/interpreter.md`), landed. **Order:** Inspect already shows reader notes (`src/interpret/inspect-notes.ts`): the map reads `InspectResult.parsed`, the parse `inspectText` already made, so the page parses once. Shares topic-stretch detection with `syntax-highlighting.md`; whichever lands second reuses the first one's helper. Topic emoji follow `speed-reading-view.md` if it has landed.

**Design authority:** *none*. Tooling only: no form or reading changes, and the parser's accept/reject behavior does not change.

## Problem

A paragraph of Ageben is hard to take in at once: a reader sees a flat run of words and has to rebuild who did what, under which condition, and who believes it. Ageben already marks that structure in its grammar. Its syntax is unambiguous, so each sentence has one parse; role letters name each argument's role; join fences say exactly what a list covers; subordinators and hinges name how clauses relate; and resolved pronouns link one sentence to the next. None of this is visible on the page.

A mind map shows it, but a full map of even five sentences is too big to read. A map that shows only the top layers, with the rest folded, is easy to read, as long as folding never changes what the visible part says.

## Goals

1. On the [Inspect](/inspect) page, a **Map** view of the pasted passage: a tree from one root, showing the root and two layers below it, with every deeper branch folded and expandable.
2. **No folded meaning.** A collapsed node never reads as a different claim from the text. Anything that changes truth, force, or ownership (a condition, a stance, whose belief or feeling it is, negation, an open list) is shown on the node it modifies, even when its own content is folded.
3. The tree comes only from the interpreter's readings, which copy the parser and resolver. Where a reading states nothing, the map shows nothing, never a guess.
4. It works at phone width, by keyboard, with a screen reader, and in both themes.

## Non-goals

- Summarizing or ranking ideas by importance. The map follows the grammar's structure, not salience.
- Editing Ageben through the map.
- Maps on grammar pages, in examples, or in the Claritish journal. Grammar examples are mostly one sentence, where a map adds little; revisit once the A1 audit shows how longer passages come out.
- A graph view centred on one entity, with every sentence that mentions it around it. Cross-link markers cover this for now ([tree, not graph](#tree-not-graph)).
- Export to mind-map apps (OPML, Markdown outline). Easy to add later from the same tree.
- Any change to what the parser accepts or how it reads a form, and any walk of the parse tree for meaning inside `src/mind-map/`. If the builder needs something a reading does not carry, that is a [stop-and-alert](../../meta/procedures/proposals.md#stop-and-alert) finding for the interpreter's table, not a local fix.

## Design

### Layers

| Layer | Holds | Shown by default |
|-------|-------|------------------|
| Root | The passage's topic, or *passage* when there is none or there are several topic stretches | yes |
| 1 | One node per top-level reading (a main clause), labelled by its claim's verb or predicate. With several topic stretches, one node per stretch, its clauses below | yes |
| 2 | The claim's roles, each link labelled by role letter | yes |
| 3+ | Details, the nested readings in a frame's or detail's `content` (dependents, hinge clauses, islands, quotes, asides), a term's own details (adjectives, relations), compound parts | folded |

- **A level with one child merges into its parent.** A passage with one topic stretch makes the topic the root, so its clauses are layer 1.
- **Joins don't use up a layer.** A join is drawn as a bracket over its members, labelled with the join word and its badges (closed or open, set or rank, distribute or collective from `SharedRecord`), not as a node of its own. A clause join therefore still shows each clause's arguments at layer 2.
- **Text order.** Children appear in the order they are written, so a folded branch still reads like its sentence.
- **Folded count.** A folded node shows how many nodes are under it (`+4`).
- **Depth control.** Two layers below the root by default. A control sets one to three; the choice is kept per viewer in `localStorage` (wrapped in try/catch, falling back to two).
- **Unparsed sentences** become one grey leaf holding the raw text, marked *doesn't parse*. The rest of the passage still maps.

### Lift and fold

The interpreter's reader has already sorted every construction into a class, in the table that `docs/meta/interpreter.md` owns. The map draws each class one way and classifies nothing itself:

| Reader class | Meaning | On the map |
|--------------|---------|------------|
| **frame** (*lift*) | Changes what the node claims: truth, force, or whose claim it is | A badge on the node it modifies, always visible. The badge names the frame's family and values (`if`, `although`, `reported`, `holder's belief`, `not`, `open list`); the frame's `content` may still fold as a child |
| **detail** (*fold*) | Narrows but does not change the claim (place, time, manner, degree, an extra argument, an aside) | A child node, folded below layer 2 |
| **label** | Part of the node's own wording (the verb, a noun head, the ending that makes it a name) | Merged into the node's label |
| **link** | Points at another reading | A cross-link marker ([tree, not graph](#tree-not-graph)) |

Rule of thumb: **lift the kind, fold the content.** A main clause with an *although* dependent carries an `although` badge at layer 1; what the dependent clause says folds below it.

**An unsettled pair is shown, never resolved.** When a reading's `unordered` holds two frames (they do not commute, and no grammar rule orders them), the map draws both badges with an *order not settled* marker between them. It never stacks one inside the other.

**An `unknown` frame is drawn as a badge, never folded.** The reader makes one for any construction with no table row. Showing too much clutters the map; hiding a stance misstates it.

The map needs one thing the reader's table does not hold: the badge text for each frame family and value. That wording lives in `src/mind-map/badges.ts` and is described in `docs/meta/mind-map.md`.

### Tree, not graph

Each sentence's readings form a tree: a reading nests others only where the parse tree nests them (the reader's rule), through a frame's or detail's `content` and through clause terms. The map uses that nesting as its backbone, so it can always be drawn as a tree. The meaning of a passage is a graph, though: some words point elsewhere, and some items belong to several others. Each such link is drawn as below, never as a second parent.

| Source | Shape | On the map |
|--------|-------|------------|
| Pronouns, tags, topic pronoun, role pointers (`AnaphorBind`) | A word points to a node elsewhere, often in another sentence | Cross-link marker ([pronouns and cross-links](#pronouns-and-cross-links)) |
| An item shared by a list's members (`SharedRecord`) | One node, several parents | Drawn once on the join's bracket, with its distribute or collective badge |
| An argument shared by joined verbs ([verb and stance joins](/verb-and-stance-joins)) | One argument, several verbs | Drawn once on the bracket over the joined verbs, like SHARED |
| *Respectively* ([list structure](/list-structure)) | Members of two lists paired one to one | Matching pair markers (①, ②, …) on the members of both lists. Each list keeps its place in the tree and its text order; hover or focus on a marker outlines its partner |
| A reply that fills an earlier question (`AnswerRecord`) | A link from one sentence to another | Cross-link marker from each filled blank to the blank it answers |
| Stand-in vowels, linkers, and what carries past a period ([dependents](/dependents)) | A clause pointing back at an earlier clause or role | Cross-link marker |

Cross-links are not followed when the tree is built, so a link that points back to its own clause (a cycle) cannot break the layout. At worst it draws a marker pointing to a node above it. The resolver already flags some of these (`ownSlot`).

Each row is a `link` class in the reader's table in `docs/meta/interpreter.md`. A linking construction missing here is added to that table, and the map draws it by its link type.

### Pronouns and cross-links

Each pronoun term with an antecedent (the reader keeps the resolver's `AnaphorBind` on it) is labelled with its antecedent's label and a link marker. Hover or focus outlines the antecedent's node. When the antecedent sits in a folded branch, the marker reads *also in: …*, and activating it unfolds the path to that node. A pronoun with no antecedent keeps its own gloss and gets no marker. Nodes are repeated, never merged, so the map stays a tree. Answer links and stand-in links behave the same way.

### Labels and pictures

- Each node shows the Ageben word, with its gloss (`senseLabel` / `morphGlossFor`) below. A toggle swaps to the English gloss, with the Ageben word on hover. The page serves learners, and seeing the word beside its structure is the learning; the toggle helps a reader who only wants the gist.
- Topic nodes carry their root's emoji seed; no other node does. Few pictures stay distinct, as `speed-reading-view.md` argues, and abstract roots' seeds can mislead when they sit on every node.

### Layout and drawing

`d3-hierarchy@3.1.3` places the nodes; Vue draws them. Placement is where hand-written code goes wrong, so a library does it, and everything else stays in plain Vue.

- **Placement:** `d3.tree()` (the tidy-tree algorithm) on the visible nodes only, recomputed on each fold or unfold. Node sizes are measured from the DOM after first render; a `separation` function spaces neighbours by their measured heights, and each column is as wide as its widest label. Left-to-right, which keeps text order.
- **Drawing:** nodes are HTML elements, absolutely placed; parent links, join brackets (from the laid-out extent of their members) and cross-link lines share one SVG layer underneath.
- **Access:** the map is a `role="tree"` with `treeitem` nodes, `aria-expanded`, and `aria-level`. Arrow keys move between nodes; Enter or Space folds and unfolds. Badges are text, not just colour.
- **Themes:** the site's existing colour tokens, following VitePress's light/dark toggle.
- **Phones:** under 640px, an indented outline of the same tree, with the same folding, badges and markers. It needs no layout.
- **Server-side build:** the component loads in the browser only (`<ClientOnly>`), as other inspector widgets do.

Checked 2026-11-11: `d3-hierarchy` 3.1.3 is a repackaging of 3.1.2. Its bundled code matches 3.1.2's apart from the header and module wrapper; it ships a prebuilt ESM bundle instead of `src/`; and it was published from GitHub Actions with SLSA provenance. ISC licence, no dependencies.

### Data flow

`inspectText` already parses and resolves the passage in the browser and returns the parse as `InspectResult.parsed`. A new pure module `src/mind-map/` turns it into a `MapNode` tree: `mindMap(parsed)` in `src/mind-map/map.ts` runs the reader (`readParse` in `src/interpret/read.ts`), builds the tree from the readings (`build.ts`), works out the link layer from the readings' `links` (`links.ts`), and places the link layer on the tree. It holds the badge wording and the layer rules, and no grammar table. The Vue components only lay out and draw the tree; they have no grammar logic. The shapes are in [contracts](#contracts).

## Implementation plan

The work runs through subagents in two phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). Builder and components run side by side because the orchestrator writes the shared types, the entry point and the package setup first ([setup](#setup)); every unit then builds against [contracts](#contracts), never against another unit's output from the same phase. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

### Phases

- **Phase 1, builder, layout and meta note.** Orchestrator [setup](#setup), committed before `unit-worktree add`; then the wave B1, B2, C1, M1; then the merge and registry steps; then the tail A1 (audit). Ownership: B1 holds `build.ts`, `badges.ts`, `map.ts`, `cli.ts` and `build.test.ts` under `src/mind-map/`; B2 holds `links.ts` and `links.test.ts`; C1 holds the three `MindMap*.vue` components and `GlossViewer.vue`; M1 holds `docs/meta/mind-map.md`. Setup holds every file two of them would share (`types.ts`, `package.json`, the lockfile, `scripts/mind-map.mjs`, the alias in `config.ts` and the VitePress `tsconfig.json`), so no file is shared. None needs another's output: B1 and B2 read only the readings and `types.ts`; C1 reads only `types.ts` and calls `mindMap` from the setup's stub `map.ts`, which B1 fills in; M1 writes from the Design section and the paths and CLI fixed here. A1 is the tail because it needs the merged builder. The phase ends here because A1's findings decide whether F1 runs, and may raise interpreter findings for the user. At consolidation, the Layers, Lift and fold, Tree not graph, and Pronouns and cross-links sections shrink to a pointer to `docs/meta/mind-map.md`; Labels and pictures, Layout and drawing, Data flow and Contracts stay for phase 2. Budget: about 9 setup turns, 16 for the wave, 6 for merge, tail and gate, a little over the usual 20, accepted because the setup is what lets the three code units run at once.
- **Phase 2, links, fixes, node card, access.** The wave B3, F1 (only when A1 reported builder failures), C2, C3; then the merge and registry steps; then the orchestrator's Inspect paragraph (INSPECT) and screen check; then the tail S1 (style gate); then the final gate, and the orchestrator deletes this proposal. Ownership: B3 holds `map.ts`, `cli.ts` and `map.test.ts`; F1 holds `build.ts`, `badges.ts` and `build.test.ts`; C2 holds `MindMapNode.vue`; C3 holds `MindMap.vue`, `MindMapOutline.vue` and `composables/useMapKeys.ts`. None needs another's output: B3 places the link layer through `BuiltMap`, whose shape F1's fixes keep; C2 and C3 meet only at the [component contract](#component-contract), which C1 implemented in phase 1.

No unit adds a file that names a grammar path, so `scripts/page-readers.ts` is on no list. No unit edits `say-*.md`, `english.md` or `src/english-helper/` (no recall gate), or `src/realize/` (no round-trip check).

### Contracts

The orchestrator writes this file in setup, checking each imported name against `src/interpret/types.ts`. It may fix a name there (a renamed export); it never changes the shape. A unit that finds the contract lacks something it needs stops and reports it under **contract gaps**.

```ts
// src/mind-map/types.ts
import type { LinkKind, ReadingId } from "../interpret/types.js";

export type Badge = {
  /** The frame family, or "unknown" for a frame with no table row. */
  family: string;
  /** The badge text, from badges.ts. */
  text: string;
};

/** A join drawn over a run of its parent's children. */
export type Bracket = {
  /** Indexes into the parent's `children`, inclusive. */
  from: number;
  to: number;
  /** The join word as written. */
  join: string;
  /** closed or open, set or rank; distribute or collective once a shared item sits on it. */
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
Add `src/mind-map/build.ts`: `buildMap(readings: Reading[]): BuiltMap` per [layers](#layers) and [lift and fold](#lift-and-fold). The root (the topic, or *passage*); one layer-1 node per top-level reading (grouped under topic stretches when there are several); role nodes labelled by role letter at layer 2; deeper nodes folded; a level with one child merges into its parent; children in text order; `count` on every node; the *doesn't parse* leaf for an unparsed sentence. Frames become badges, with the wording per frame family and value in `src/mind-map/badges.ts`; an `unknown` frame is a badge; a reading's `unordered` pairs fill `unordered`. Details become folded children; labels merge into the node's wording; topic nodes get their root's emoji seed. A join term draws its members as siblings with a `Bracket` over them (join word; closed or open, set or rank), recorded in `bracketOf`; a shared item stays where the text puts it, since B3 moves it. Fill `nodeOf` for every reading id, term and head word drawn. Reuse `readingTree` from `src/interpret/match.ts` for nesting, and `syntax-highlighting.md`'s topic-stretch helper if that proposal has landed. Make `mindMap` in `map.ts` call `readParse` and `buildMap`. Add `src/mind-map/cli.ts` per the CLI in [contracts](#contracts) (see `src/interpret/cli.ts` for how a CLI gets the classify tables). Tests in `src/mind-map/build.test.ts` for each rule above. Fields read: `Reading.frames`, `unordered`, `claim`, and the `content` of frames and details, all in `src/interpret/types.ts` (checked 2026-12-02).
**May edit:** `src/mind-map/build.ts`, `badges.ts`, `map.ts`, `cli.ts`, `build.test.ts`.

**B2 Link layer** (phase 1).
Agent `proposal-worker`, `model: opus`, effort `high`.
Add `src/mind-map/links.ts`: `linkLayer(readings: Reading[]): LinkLayer` per [tree, not graph](#tree-not-graph). For each of a reading's `links`, decide by its `link` class in the reader's table (`classOf` in `src/interpret/classes.ts`) and its `kind` whether it is a cross-link, a shared item, or a pair: cross-links from `bind` (`AnaphorBind`), `answer` (each filled blank to the blank it answers), and the stand-in, linker, carried and grounds kinds through `to`; shared items from `shared` (`SharedRecord`, with `distribute` or `collective`) and `verbShared`; *respectively* pairs from `pairing` (`list` and `partners`), numbered in text order. Each `from` and `to` is the reading id, term or head word the link names, never a node. A link that points back to its own reading is kept as it is. A linking construction with no class row, or a record that names nothing the map could draw, is a reader finding, not a local fix. Tests in `src/mind-map/links.test.ts` for each kind, including the self-pointing link. Fields read: `Reading.links` and `Link.kind`, `to`, `bind`, `answer`, `shared`, `list`, `partners` (checked 2026-12-02).
**May edit:** `src/mind-map/links.ts`, `links.test.ts`.

**C1 Map layout on Inspect** (phase 1).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Write the three components per the [component contract](#component-contract) and [layout and drawing](#layout-and-drawing). `MindMap.vue` in full: nodes measured after first render; `d3.tree()` on the visible nodes only, recomputed on each fold, with a `separation` from measured heights, each column as wide as its widest label, left to right; parent links, brackets (from the laid-out extent of their members) and cross-link lines in one SVG layer underneath; folding with `+N` counts; the depth control and the label toggle; outlining the ids `point` sets and unfolding a `reveal` path; the site's colour tokens in both themes. `MindMapNode.vue` plain: label, gloss below (swapped when `english`), role letter, badges as text, `+N` when folded. `MindMapOutline.vue` plain: an indented list of the same tree with folding. Add a **Map** view to `GlossViewer.vue` that passes `mindMap(result.parsed)` (from `@mind-map`) to `<MindMap>` inside `<ClientOnly>`, shown only when `parsed` is present. Check with a hand-built sample tree in the scratchpad; the stub `mindMap` returns a bare root until B1 merges. The components hold no grammar logic: they read only `MapNode`.
**May edit:** `docs/grammar/.vitepress/components/MindMap.vue`, `MindMapNode.vue`, `MindMapOutline.vue`, `GlossViewer.vue`.

**M1 Meta note** (phase 1).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Write `docs/meta/mind-map.md`: the drawing rules (layers, merge-single-child, text order, frames as badges and the rest by reader class, brackets, shared items, pair markers, cross-links, the unparsed leaf), what the map never does (classify, follow cross-links when building, merge nodes), the module's files and what each holds (per [data flow](#data-flow) and [contracts](#contracts)), the component contract, and the `mind-map` CLI. It points to `docs/meta/interpreter.md` for the classes and names `src/mind-map/badges.ts` for the badge wording rather than copying it. Briefed with this proposal's Design section and Contracts, copied into the brief. Report the `AGENTS.md` editor-notes row as exact text.
**May edit:** `docs/meta/mind-map.md`.

**A1 Audit** (phase 1 tail, after the merge, in the main checkout).
Agent `proposal-worker` (fresh, made none of the changes), `model: opus`, effort `high`.
Pick 20 multi-sentence passages from grammar examples with `node scripts/find.mjs` by construction, including SHARED, *respectively*, a fill-ask with its reply, cross-sentence pronouns, a dependent such as *although*, and a stance with a holder. Write them all to one case file, run `npm run -s mind-map -- --file <it> --depth 1` and `--depth 2` and `npm run -s reading -- --file <it>` once each, and check that no collapsed view misstates its sentence: every frame of a visible node shows as a badge, and nothing hidden changes truth, force, or ownership. Cross-links, shared items and pair markers are not placed until B3; check only that the tree and its badges are right. Use `node scripts/parse.mjs --llm-prompt` only for a passage whose meaning the readings leave in doubt. Sort each failure: a wrong class or a missing field is a reader finding for the interpreter's table; a wrong drawing is the builder's. Report every failure with its passage and the collapsed view that misstates it, and the case file's path. Fix nothing in the builder; add the passing passages as fixtures in `src/mind-map/audit.test.ts`.
**May edit:** `src/mind-map/audit.test.ts`.

A reader finding that misstates a sentence stops the run per [stop and alert](../../meta/procedures/proposals.md#stop-and-alert), since the fix is in the interpreter. Builder failures go to F1.

**B3 Links on the tree** (phase 2).
Agent `proposal-worker`, `model: opus`, effort `high`.
In `map.ts`, place `linkLayer`'s output on `buildMap`'s tree through `nodeOf` and `bracketOf`, per [tree, not graph](#tree-not-graph) and [pronouns and cross-links](#pronouns-and-cross-links): each cross-link on its `from` node, with the target's id, label and root path; a pronoun node labelled with its antecedent's label; each shared item moved from where the builder put it onto its join's bracket, with its badge, so it is drawn once; pair markers on both lists' members. A link whose ends have no node is dropped and counted in a test, never guessed. A link to a node above its own stays a marker; nothing follows it. The CLI prints cross-link markers (with *also in:* when the target is folded at the given depth), shared items on brackets, and pair markers. Tests in `src/mind-map/map.test.ts` on passages from A1's case file (its path is in the brief) for each link kind, including the self-pointing link.
**May edit:** `src/mind-map/map.ts`, `cli.ts`, `map.test.ts`.

**F1 Builder fixes** (phase 2, only when A1 reported builder failures).
Agent `proposal-worker` (fresh), `model: opus`, effort `high`.
Fix the drawing failures A1 listed, briefed with the failing passages and their collapsed views. Keep `BuiltMap`'s shape: B3 works against it at the same time. Add each passage as a test that fails before the fix.
**May edit:** `src/mind-map/build.ts`, `badges.ts`, `build.test.ts`.

**C2 Node card** (phase 2).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Build out `MindMapNode.vue` per [labels and pictures](#labels-and-pictures) and [pronouns and cross-links](#pronouns-and-cross-links): the Ageben word with its gloss below, and in `english` mode the gloss with the Ageben word on hover; the emoji on topic nodes; badges as text, with the *order not settled* marker between each `unordered` pair; cross-link markers that emit `point` on hover and focus, and *also in:* markers that emit `reveal`; pair markers (①, ②, …) that emit `point({ pair })`; the grey *doesn't parse* leaf; an outline when `outlined`. Markers are text, not only colour, and each is a focusable control with an accessible name.
**May edit:** `docs/grammar/.vitepress/components/MindMapNode.vue`.

**C3 Access and phones** (phase 2).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Per [layout and drawing](#layout-and-drawing): both views are a `role="tree"` whose wrappers (in `MindMap.vue`) and rows (in `MindMapOutline.vue`) are `treeitem`s with `aria-expanded` and `aria-level`, one tab stop, arrow keys between visible nodes and Enter or Space to fold, shared through `docs/grammar/.vitepress/composables/useMapKeys.ts`. Build out `MindMapOutline.vue` under 640px: the same folding, badges, markers and outlines as the tree, with no layout. Focus stays on the node that was folded or revealed.
**May edit:** `docs/grammar/.vitepress/components/MindMap.vue`, `MindMapOutline.vue`, `docs/grammar/.vitepress/composables/useMapKeys.ts`.

**INSPECT Inspect paragraph and screen check** (*orchestrator*, phase 2, after the merge).
One paragraph on `inspect.md`, in the section that holds `<GlossViewer />` (read lines 1–30), saying what the Map view shows: the default two layers and the depth control, badges for what changes a claim, brackets for joins, cross-link and pair markers, and the label toggle, written from what B3, C2 and C3 reported. Check it against the [checklist](../../meta/doc-style.md#checklist). Then look at the Map view once (`npm run dev`, the Inspect page, three of A1's passages, wide and narrow, both themes); a visual fault goes to its unit per [step 14](../../meta/procedures/proposals.md#running-with-subagents).
**May edit:** `docs/grammar/inspect.md`.

**S1 Style gate** (phase 2 tail).
Agent `style-editor` (fresh, made none of the changes), `model: fable`, effort `high`.
Style review of the `npm run changed-sections -- <rev>` list, `<rev>` being the setup commit's parent.
**May edit:** `docs/grammar/inspect.md`.

After S1 the orchestrator rebases, runs the final gate, and deletes this proposal.

### After each merge

In this order, per [commits](../../meta/procedures/proposals.md#commits): `npm run test-doc-reads -- --write` for each new or edited test file, committed alone; the `AGENTS.md` row M1 reported (phase 1), with the Owns line for `src/mind-map/` if a unit reported one; INSPECT (phase 2); the tail; the rebase; the full `verify`. No cheat-sheet, realizer-table or round-trip step applies.

### Rule digest (pasted into every brief)

> - This is tooling: never change a form, a reading, or what the parser accepts.
> - The map is built from the interpreter's readings (`src/interpret/`; classes in `docs/meta/interpreter.md`), never from its own walk of the parse tree. A **frame** is a badge on the node it modifies, always visible; a **detail** is a child below layer 2; a **label** is part of the node's wording; a **link** is a cross-link marker. Lift the kind, fold the content. An `unknown` frame is a badge, never folded.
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

Each unit is committed in its own worktree after its scoped check, then merged with `unit-worktree merge`; a unit that changes nothing (A1 with no fixtures, F1 when not run, S1 with no edits) makes none. Phase 1: setup, B1, B2, C1, M1, the test-doc-reads record, the `AGENTS.md` row, A1 if it adds fixtures, the consolidation: eight or nine commits. Phase 2: B3, F1 if run, C2, C3, the test-doc-reads record, INSPECT, S1 if it edits, the deletion: six to eight commits. Messages start `mind-map-view SETUP:`, `mind-map-view B1:` and so on (`mind-map-view phase 1:` for the consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Open decisions

None. Grammar questions about how a construction is read belong to the interpreter's table in `docs/meta/interpreter.md`; a question about how the map draws one is logged here per the [proposal procedure](../../meta/procedures/proposals.md#open-decisions).

## Historical note: layout libraries considered

Checked on npm 2026-11-11, before `d3-hierarchy` was chosen. Kept so the choice need not be redone.

- **`markmap-view`** (MIT, depends on all of `d3`): a complete collapsible mind map, with an initial expand level. Nodes are HTML strings inside SVG `foreignObject`, so they can't be Vue components; folding is mouse-only; there is no way to bracket a range of siblings; and highlighting cross-links would mean editing its internal DOM.
- **`mind-elixir`** 6.0.0 (MIT, no dependencies, about 42 KB gzipped, 31 KB lite): a mind-map *editor* core with DOM nodes. It has much of what this map needs: per-node `expanded` and expand-to-depth, node `tags` (rendered as text) for badges, `icons` for emoji, labelled `arrows` between any nodes for cross-links, `summaries` (a bracket over a range of siblings) for joins, a one-sided right layout, a separate Outliner view for phones, CSS-variable themes and a dark theme, and per-node `metadata`. Against it: no ARIA at all, with only the outer container focusable; editing, menus, toolbar, drag and editing keys all have to be switched off; it picks dark mode from the system setting instead of the site toggle; nodes are its own DOM, not Vue; and 6.0.0 came out on 2026-11-04 after a long prerelease series. Not confirmed: how an arrow draws when one end is in a folded branch. The fastest route to a working map, but it fails the keyboard and screen-reader goal.
- **General graph layout** (`@dagrejs/dagre`, `elkjs`) and **node editors** (`@vue-flow/core`): built for graphs, not tidy trees. `elkjs` is about 8 MB unpacked under EPL/GPL; Vue Flow is a node editor that still needs a layout library.
- **`d3-flextree`** (tidy tree with nodes of different sizes): last released 2022, depends on `d3-hierarchy` 1.x, WTFPL licence. Not needed, since `d3-hierarchy` handles varied sizes through `separation` with measured nodes.
- **Hand-written placement**: rejected; placing nodes without overlaps is where hand-written code goes wrong.
