# Collapsible mind map of a passage

**Status:** READY. Decided 2026-11-11: labels show the Ageben word with its gloss below, with a toggle; layout by `d3-hierarchy@3.1.3`, left-to-right, indented outline under 640px; Inspect page only; emoji on topic nodes only; two layers by default with a 1–3 depth control; *respectively* shown by matching pair markers. Decided 2026-11-13: the map is built from the shared interpreter's readings, not from its own walk of the parse tree, and the lift / fold / label classification moves to `ageben-interpreter.md` (units R1a, R1b). No open decisions. When every part of it has landed, the rules live in a new meta note, `docs/meta/mind-map.md`, and this proposal is deleted. Plan `mind-map-view.md` landed 2026-12-07; the rules now live in [mind-map.md](../../../meta/mind-map.md). *Decided by agent* (`mind-map-view.md`): 2026-12-07, a stance or holder carried to the next sentence (a `carriedFrame` link) is drawn as a badge, by `frameLabel`, on the receiving clause, keyed on the link's kind (plan open decision 2, option b), medium, not flagged, `0b27cb872`. Delete this proposal once that entry is reviewed.

**Priority:** 1.5

**Related:** [Inspect](/inspect) and its viewer [`GlossViewer.vue`](../../../grammar/.vitepress/components/GlossViewer.vue); the interpreter's reader (`src/interpret/`, its types in [`types.ts`](../../../../src/interpret/types.ts) and its table in `docs/meta/interpreter.md`); parse tree types [`src/parse/types.ts`](../../../../src/parse/types.ts) and [`resolve.ts`](../../../../src/parse/resolve.ts), which the readings point back into; `InspectResult.parsed` in [`src/parse/inspect.ts`](../../../../src/parse/inspect.ts); grammar pages [topic](/topic), [pronouns](/pronouns), [joins](/joins), [list structure](/list-structure), [verb and stance joins](/verb-and-stance-joins), [dependents](/dependents), [causation](/causation), [knowing](/knowing), [residue and former](/residue-and-former), [questions](/questions), [feelings](/feelings).

**Depends on:** `ageben-interpreter.md` (the reader; its classification table is in `docs/meta/interpreter.md`), landed. **Order:** Inspect already shows reader notes (`src/interpret/inspect-notes.ts`): the map reads `InspectResult.parsed`, the parse `inspectText` already made, so the page parses once. Topic stretches come from a helper of their own under `src/interpret/` ([topic stretches](#topic-stretches)), which `syntax-highlighting.md` reuses. Topic emoji follow `speed-reading-view.md` if it has landed.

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
- Any change to what the parser accepts or how it reads a form, and any walk of the parse tree for meaning inside `src/mind-map/`. If the builder needs something a reading does not carry, that is a [stop-and-alert](../../../meta/procedures/conducting.md#stop-and-alert) finding for the interpreter's table, not a local fix.

## Design

### Layers

| Layer | Holds | Shown by default |
|-------|-------|------------------|
| Root | The passage's topic, or *passage* when there is none or there are several [topic stretches](#topic-stretches) | yes |
| 1 | One node per top-level reading (a main clause), labelled by its claim's verb or predicate. With several topic stretches, one node per stretch, its clauses below | yes |
| 2 | The claim's roles, each link labelled by role letter | yes |
| 3+ | Details, the nested readings in a frame's or detail's `content` (dependents, hinge clauses, islands, quotes, asides), a term's own details (adjectives, relations), compound parts | folded |

- **A level with one child merges into its parent.** A passage with one topic stretch makes the topic the root, so its clauses are layer 1.
- **Joins don't use up a layer.** A join is drawn as a bracket over its members, labelled with the join word and its badges (the `frameLabel` of each of the list term's frames, such as `open list`; set or rank from the join's series; distribute or collective from `SharedRecord`), not as a node of its own. A clause join therefore still shows each clause's arguments at layer 2.
- **Text order.** Children appear in the order they are written, so a folded branch still reads like its sentence.
- **Folded count.** A folded node shows how many nodes are under it (`+4`).
- **Depth control.** Two layers below the root by default. A control sets one to three; the choice is kept per viewer in `localStorage` (wrapped in try/catch, falling back to two).
- **Unparsed sentences** become one grey leaf holding the raw text, marked *doesn't parse*. The rest of the passage still maps.

#### Topic stretches

A topic stretch is the run of sentences one topic governs ([topic](/topic#topic)). The map reads it from the readings' own fields and walks no tree for it: each sentence's `linker` link (`unit:linker`) on the `/x/` word that opens it says whether that sentence introduces a topic (the word's `root`), returns to one (on `-r`, the `label` of the word it resumes), or clears it (`xevewom`, `xavedam`, by their `gloss`); a topic pronoun is a `pronoun` term with `sort: "topic"`, whose antecedent is the `bind` on its `anaphor` link. Every other sentence keeps the topic before it. One helper in `src/interpret/topic-stretches.ts` turns a passage's readings into its stretches, so the map and `syntax-highlighting.md` share it; the map draws a topic node per stretch, and *passage* where there is none.

### Lift and fold

The interpreter's reader has already sorted every construction into a class, in the table that `docs/meta/interpreter.md` owns. The map draws each class one way and classifies nothing itself:

| Reader class | Meaning | On the map |
|--------------|---------|------------|
| **frame** (*lift*) | Changes what the node claims: truth, force, or whose claim it is | A badge on the node it modifies, always visible. The badge text is the frame's `frameLabel` (`src/interpret/labels.ts`), from its family and values (`if`, `although`, `reported`, `not`, `open list`); the frame's `content` may still fold as a child |
| **detail** (*fold*) | Narrows but does not change the claim (place, time, manner, degree, an extra argument, an aside) | A child node, folded below layer 2 |
| **label** | Part of the node's own wording (the verb, a noun head, the ending that makes it a name) | Merged into the node's label |
| **link** | Points at another reading | A cross-link marker ([tree, not graph](#tree-not-graph)) |

Rule of thumb: **lift the kind, fold the content.** A main clause with an *although* dependent carries an `although` badge at layer 1; what the dependent clause says folds below it.

**An unsettled pair is shown, never resolved.** When a reading's `unordered` holds two frames (they do not commute, and no grammar rule orders them), the map draws both badges with an *order not settled* marker between them. It never stacks one inside the other.

**An `unknown` frame is drawn as a badge, never folded.** The reader makes one for any construction with no table row. Showing too much clutters the map; hiding a stance misstates it.

The badge text is not the map's own: `frameLabel` gives every frame its short English name, a family's name when its values give none, so an `unknown` frame and a new family get a badge with no change here. The map holds no wording table.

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

`inspectText` already parses and resolves the passage in the browser and returns the parse as `InspectResult.parsed`. A new pure module `src/mind-map/` turns it into a `MapNode` tree: `mindMap(parsed)` in `src/mind-map/map.ts` runs the reader (`readParse` in `src/interpret/read.ts`), builds the tree from the readings (`build.ts`), works out the link layer from the readings' `links` (`links.ts`), and places the link layer on the tree. It holds the layer rules, and no grammar table or badge wording: badge text is `frameLabel`, and topic stretches come from `src/interpret/topic-stretches.ts`. The Vue components only lay out and draw the tree; they have no grammar logic.

## Open decisions

None.

## Historical note: layout libraries considered

Checked on npm 2026-11-11, before `d3-hierarchy` was chosen. Kept so the choice need not be redone.

- **`markmap-view`** (MIT, depends on all of `d3`): a complete collapsible mind map, with an initial expand level. Nodes are HTML strings inside SVG `foreignObject`, so they can't be Vue components; folding is mouse-only; there is no way to bracket a range of siblings; and highlighting cross-links would mean editing its internal DOM.
- **`mind-elixir`** 6.0.0 (MIT, no dependencies, about 42 KB gzipped, 31 KB lite): a mind-map *editor* core with DOM nodes. It has much of what this map needs: per-node `expanded` and expand-to-depth, node `tags` (rendered as text) for badges, `icons` for emoji, labelled `arrows` between any nodes for cross-links, `summaries` (a bracket over a range of siblings) for joins, a one-sided right layout, a separate Outliner view for phones, CSS-variable themes and a dark theme, and per-node `metadata`. Against it: no ARIA at all, with only the outer container focusable; editing, menus, toolbar, drag and editing keys all have to be switched off; it picks dark mode from the system setting instead of the site toggle; nodes are its own DOM, not Vue; and 6.0.0 came out on 2026-11-04 after a long prerelease series. Not confirmed: how an arrow draws when one end is in a folded branch. The fastest route to a working map, but it fails the keyboard and screen-reader goal.
- **General graph layout** (`@dagrejs/dagre`, `elkjs`) and **node editors** (`@vue-flow/core`): built for graphs, not tidy trees. `elkjs` is about 8 MB unpacked under EPL/GPL; Vue Flow is a node editor that still needs a layout library.
- **`d3-flextree`** (tidy tree with nodes of different sizes): last released 2022, depends on `d3-hierarchy` 1.x, WTFPL licence. Not needed, since `d3-hierarchy` handles varied sizes through `separation` with measured nodes.
- **Hand-written placement**: rejected; placing nodes without overlaps is where hand-written code goes wrong.
