# Mind map

The code is `src/mind-map/`; the Map view on the [Inspect](../grammar/inspect.md) page draws the map, and `npm run mind-map` prints it.

The interpreter's readings are the authority: the reader's classes are owned by the [classification table](interpreter.md#classification-table) and badge wording by `frameLabel` in [`labels.ts`](../../src/interpret/labels.ts). This page owns only the drawing rules, how each part of a reading becomes a node, a badge, a bracket or a marker; it decides no reading and holds no wording.

The **mind map** draws a passage as a collapsible tree: the topic at the root, one node per sentence, the roles of each claim below it, and details folded further down. Frames stay visible as badges, so a folded branch still shows whose claim it is and how sure. Words that point elsewhere (pronouns, answers, stand-ins) become cross-link markers, never a second parent, so the map is always a tree (`src/mind-map/place.test.ts`).

## What the map never does

- **Classify.** It draws each part of a reading where the reader put it, so a construction in the wrong place is fixed through the classification table, never by a local rule here.
- **Walk the parse tree.** It reads only the readings from `readParse`, the words they carry, each word's gloss and a topic root's emoji seed.
- **Follow a link while building.** The tree comes from the readings' nesting alone and links are laid on afterwards as markers, so no link can break the layout (`src/mind-map/links.test.ts`).
- **Merge nodes.** A word said twice is two nodes, and a pronoun's node stays its own node with a marker to its antecedent (`src/mind-map/place.test.ts`).
- **Hold wording.** Badge text is `frameLabel`'s and node text is the Ageben word with its gloss (`src/mind-map/build.test.ts`).

## Drawing rules

- A single child merges into its parent, but a clause node never merges, so a clause's badges stay at depth 1 (`src/mind-map/build.test.ts`).
- Each node's children follow the order their words are written, so a folded branch still reads like its sentence (`src/mind-map/build.test.ts`, `docs/grammar/.vitepress/lib/mind-map-layout.test.ts`).
- A frame's kind is lifted and its content folded: an *although* dependent is a badge on its clause at depth 1, and what it says folds below (`src/mind-map/build.test.ts`).
- An `unknown` frame is a badge like any other, so a new frame family needs no change here (`src/mind-map/build.test.ts`).
- An unsettled pair is shown, never resolved: when a reading's `unordered` holds two frames, both badges stay and neither goes inside the other (`src/mind-map/build.test.ts`).
- A carried frame is a badge on the clause that receives it, since that sentence's claim is no longer the speaker's plain claim (`src/mind-map/build.test.ts`).
- A list has no node of its own: its members are siblings under the parent, with one bracket over them (`src/mind-map/build.test.ts`).
- Only a link whose key has the class `link` is drawn as a link (`src/mind-map/links.ts`).
- A passage with a sentence that does not parse still maps, with that sentence as an `unparsed` leaf in its place (`src/mind-map/map.test.ts`).

A linking construction the map should show gets its row in the classification table first, then a drawing rule here.

Zooming is a view, never a rebuild: the page lays out one node's subtree, counts layers from it, and gives a link leaving it the *also in* path a fold gives (`docs/grammar/.vitepress/lib/mind-map-layout.test.ts`).

The Vue components under `docs/grammar/.vitepress/` read only `MapNode` and hold no grammar logic. A node's card is the gloss view's inspect card, shown by the page holding the parse; `MapNode.words` names its tokens. Nothing reachable from `src/mind-map/map.ts` may import a `node:` module or a `load*()` helper, so the caller passes the tables ([browser entries](code-layout.md#browser-entries)).
