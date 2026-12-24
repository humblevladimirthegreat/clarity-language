# Mind map

The code is `src/mind-map/`; the Map view on the [Inspect](../grammar/inspect.md) page and each turn on the [Argument Map](../grammar/argument-map.md) page draw the map, and `npm run mind-map` prints it.

The interpreter's readings are the authority: the reader's classes are owned by the [classification table](interpreter.md#classification-table) and the wording by the interpreter ([what the map never does](#what-the-map-never-does)). This page owns only the drawing rules, how each part of a reading becomes a node, a badge, a bracket or a marker; it decides no reading and holds no wording.

The **mind map** draws a passage as a collapsible tree whose frame badges stay visible on a folded branch, so it still shows whose claim it is and how sure. Words that point elsewhere (pronouns, answers, stand-ins) become cross-link markers, never a second parent, so the map is always a tree (`src/mind-map/place.test.ts`).

## What the map never does

- **Classify.** It draws each part of a reading where the reader put it, so a construction in the wrong place is fixed through the classification table, never by a local rule here.
- **Descend the tree.** The map draws from `readParse`'s readings alone, with the words each one carries, every word's gloss and a topic root's emoji seed.
- **Follow a link while building.** The tree comes from the readings' nesting alone and links are laid on afterwards as markers, so no link can break the layout (`src/mind-map/links.test.ts`).
- **Merge nodes.** A word said twice is two nodes, and a pronoun's node stays its own node with a marker to its antecedent (`src/mind-map/place.test.ts`).
- **Hold wording.** Badge text is `frameLabel`'s, a badge's hover is its family's term from `FAMILY_TERMS` in `src/interpret/inspect-notes.ts`, a role letter's hover is the [role-letter table](../grammar/beginner/clause.md#role-letters)'s Use cell, and node text is the Ageben word with its gloss (`src/mind-map/build.test.ts`, `role-letters.test.ts`).

## Drawing rules

- A single child merges into its parent, but a clause node never merges, so a clause's badges stay at depth 1 (`src/mind-map/build.test.ts`).
- A frame's kind is lifted and its content folded: an *although* dependent is a badge on its clause at depth 1, and what it says folds below (`src/mind-map/build.test.ts`). A clause that a hinge holds is marked `hinged`, and a page may open those clauses by a fold rule of its own, as the argument map does; `foldedByDefault` stays the same for every page.
- An `unknown` frame is a badge like any other, so a new frame family needs no change here (`src/mind-map/build.test.ts`).
- An unsettled pair is shown, never resolved: when a reading's `unordered` holds two frames, both badges stay and neither goes inside the other (`src/mind-map/build.test.ts`).
- A carried frame is a badge on the clause that receives it, since that sentence's claim is no longer the speaker's plain claim (`src/mind-map/build.test.ts`).
- A clause's label is its verb, or its quality when it has no verb. A clause with neither is labelled with its own words (`zazozon hodaxol.`), and a sentence with no clause with the words of its frames (`yer.`) or its links (`xazozon.`), so no box is empty; the nodes below still draw each of those words (`src/mind-map/build.test.ts`).
- A list has no node of its own: its members are siblings under the parent, with one bracket over them (`src/mind-map/build.test.ts`).
- A passage with a sentence that does not parse still maps, with that sentence as an `unparsed` leaf in its place (`src/mind-map/map.test.ts`).

- A clause and each badge carry the words that name them as a part of the passage, for a reader who replies to one ([replying to a part](argument-map.md#targets)). A badge with no word of its own has its clause's, and so does everything in a quote, whose words have no place in the passage (`src/mind-map/build.test.ts`).
- A turn that does not parse without the turns before it (*yes*) is drawn from the log's readings of it (`turnMap`, `src/mind-map/map.test.ts`).

A linking construction the map should show gets its row in the classification table first, then a drawing rule here.

The builder reaches what each reading, term, detail and frame holds through the list walk in `src/interpret/list-walk.ts`, with its text positions and words; the [structure highlighting](structure-highlighting.md) walks the same module, and reads this map's `linkLayer`, so a new field that holds terms is taught to one place.

The Vue components under `docs/grammar/.vitepress/` read only `MapNode` and hold no grammar logic. Nothing reachable from `src/mind-map/map.ts` may import a `node:` module or a `load*()` helper, so the caller passes the tables ([browser entries](code-layout.md#browser-entries)).
