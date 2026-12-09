# Mind map

**Status:** shipped in `src/mind-map/`, drawn by the Map view on the [Inspect](../grammar/inspect.md) page and printed by `npm run mind-map`  
**Design authority:** the interpreter's readings. The reader's classes are owned by the [classification table](interpreter.md#classification-table), and badge wording by `frameLabel` in [`labels.ts`](../../src/interpret/labels.ts). This note owns the drawing rules: how each part of a reading becomes a node, a badge, a bracket or a marker. It decides no reading and holds no wording.

The **mind map** draws a passage as a collapsible tree: the topic at the root, one node per sentence, the roles of each claim below it, and details folded further down. Frames stay visible as badges, so a folded branch still shows whose claim it is and how sure. Words that point elsewhere (pronouns, answers, stand-ins) become cross-link markers, never a second parent, so the map is always a tree. The epic's design (`mind-map-view.md`, sections *design* and *non-goals*) is background only; this note is the authority.

## What the map never does

- **Classify.** It draws each part of a reading by where the reader put it (a frame, a detail, the claim's wording, a link). When a construction lands in the wrong place, the fix is the reader's, through the [classification table](interpreter.md#classification-table), never a local rule here.
- **Walk the parse tree.** It reads only the readings from `readParse` and the words they carry, plus each word's gloss and a topic root's emoji seed. Where a reading states nothing, the map shows nothing.
- **Follow a link while building.** The tree is built from the readings' nesting alone; links are laid on afterwards as markers. A link that points back to its own clause draws at worst a marker to a node above it, and cannot break the layout.
- **Merge nodes.** A word said twice is two nodes. A pronoun's node takes its antecedent's wording and a marker to it, but stays its own node.
- **Hold wording.** Badge text is `frameLabel`'s; node text is the Ageben word and its gloss, the morph line's label for that word in its sentence. The map's own strings are *passage*, *doesn't parse*, the bracket's *set*, *rank* and shared-role badges, and the view's controls.

## Drawing rules

### Layers

| Depth | Holds | Shown at the default depth |
|-------|-------|----------------------------|
| 0, root | The passage's topic (its word, gloss and emoji seed), or *passage* when there is no topic or there are several topic stretches | yes |
| 1 | One clause node per top-level reading, labelled by its verb or predicate. With several topic stretches, one topic node per stretch, its clauses below | yes |
| 2 | The claim's roles, each with its role letter (`z`, `d`, `b`; `g` for a predicate part that is not the label; `v` for each of a clause's joined verbs) | yes |
| 3 and below | Details, nested readings (dependents, hinge clauses, islands, quotes, asides), a term's own details, what a frame hosts | folded |

- **A single child merges into its parent.** A passage with one topic stretch makes that stretch's node the root, so its clauses are depth 1. Clause nodes never merge into each other, so a clause's badges stay at depth 1.
- **Text order.** Each node's children are sorted by where their words are written, so a folded branch still reads like its sentence. A clause join's members keep their order inside the sentence's slot.
- **Folding.** A node starts folded when it sits at depth 2 or deeper and has nodes under it (`foldedByDefault`); a folded node shows its count (`+4`). The viewer picks a depth from 1 to 3; at 1 and 3 each node at that depth or deeper with nodes under it folds.
- **Topic stretches.** The root's topic, or each stretch's topic node, comes from `topicStretches` (see [code](#code)). A stretch with no topic is drawn as *passage*.

### Frames, details and labels

Each part of a reading is drawn by the slot the reader put it in, which is its reader class:

| Reader class | Where the reading holds it | On the map |
|--------------|----------------------------|------------|
| frame | A reading's, term's, detail's or list's `frames`, and each frame's `inner` | A badge on the node it sits on, always visible, with `frameLabel(frame)` as its text; a frame in another's `inner` is a badge inside its outer frame's badge (`inner`). The frame's `content`, hosted term (role `b`), party and details are children of that node, and fold |
| detail | A claim's, term's, frame's or list's `details` | A child node with its own badges, folded below depth 2 |
| label | The claim's verb, or its predicate when there is no verb; a term's head | The node's own wording; the label term's frames and details go to that node |
| link | A reading's `links` with a `link` row | A cross-link marker, a shared item or a pair marker ([links](#links)) |

- **Lift the kind, fold the content.** A clause with an *although* dependent carries the `although` badge at depth 1; what the dependent says folds below it.
- **An `unknown` frame is a badge**, like every other frame, never folded. `frameLabel` names it, so a construction with no table row and a new frame family both get a badge with no change here.
- **An unsettled pair is shown, never resolved.** When a reading's `unordered` holds two frames, both badges stay, and the node records the pair (`unordered`, indexes into its top-level badges; a pair naming a nested frame is dropped). The card marks it *order not settled*; neither badge is put inside the other.
- **A carried frame is a badge on the clause that receives it.** A stance or holder carried to the next sentence reaches that sentence as a `carriedFrame` link holding the frame. The map draws the link's frame as a badge, by `frameLabel`, on the receiving clause, keyed on the link's kind, since the receiving sentence's claim is no longer the speaker's plain claim. Once the reader gives `carry:*` keys the class `link`, the same link also draws as a cross-link to the sentence that carried it.

### Brackets

A list term has no node of its own. Its members are siblings under the parent, with one bracket over them (`from` to `to`, indexes into the parent's children). The bracket shows the join word and its badges: the `frameLabel` of each of the list's frames, then *set* or *rank* from the join's series, then the shared role once a shared item lands on it. A clause join is a bracket over its clauses, so each clause still shows its own roles at depth 2; its frames' labels go on the bracket. Joined verbs are each a child with role `v`, under a bracket of their join word, while the clause keeps the whole verb phrase as its label; so each verb takes its own pair marker, and a shared argument sits on that bracket. A detail the list's members share (`om bahelan` after `zodozel zogozel zal`) is a shared item on the bracket, with the detail's role as a badge. A clause with no verb whose predicate moved to a bracket's shared items is labelled by those words.

### Links

The link layer (`linkLayer`) keeps a reading's link only when `classOf(link.key).cls` is `link`, then draws it by its kind:

| Kind | Drawn as |
|------|----------|
| `anaphor`, `tag` | A marker from the pronoun's node to each antecedent's node; the pronoun's node takes the antecedents' label and gloss, joined with commas. A pronoun with no antecedent keeps its own gloss and gets no marker |
| `answer` | A marker from the reply's clause to each blank word's node, or to the question's clause when the blank word has no node of its own |
| `standIn`, `standInBack`, `hookResume` | A marker from the stand-in word's node (or the deepest node whose words span it) to the clause it names. No marker is drawn when that clause is already a direct child of the start node |
| `linker`, `grounds`, `carriedFrame`, `supposition` | A marker from the sentence's clause to the clause the link names |
| `shared` | A shared item: the shared phrase moves off its parent onto the join's bracket, drawn once, and the `SharedRecord` role (`distribute`, `collective`, and so on) joins the bracket's badges |
| `verbShared` | A shared item on the bracket of the joined verbs, with no badge |
| `pairing` | Pair markers (①, ②, … then *(n)*) on the n-th members of each list, numbered from 1 over the whole passage. On joined verbs they sit on the verbs, not on the clause. Each list keeps its place and its text order |

- **Ends with no node.** A link that starts at a word with no node (a linker, a frame word, a stand-in) starts at the deepest node whose words span it. A target that is a list's join word points at the node that holds the list's bracket, worded as the whole list, and the link names that bracket (its index among the node's brackets). Any other end with no node drops the link, and so does a link from a node to itself.
- **A marker names its target** by id, label and path from the root. When the target sits in a folded branch, the marker reads *also in: …*, and activating it unfolds the path.
- **Kinds with no rule yet:** `listener`, `addressees`, `covarying`, `discourse`, `polar` and `topic` are links in the reader's table but draw nothing. A linking construction the map should show gets its row in the [classification table](interpreter.md#classification-table) first, then a rule here.

### Sentences that don't parse

A passage with a sentence that does not parse still maps. Without a parse, `mindMap` parses the whole text first; on failure it cuts the text after each end mark, parses each sentence alone, then the ones that pass together, so links between them survive. A sentence that fails alone is tried again after the kept ones. Each sentence that still fails is an `unparsed` leaf holding the raw text, glossed *doesn't parse*, in its place before the sentence after it. Without tables nothing can be read, and the root holds each sentence as such a leaf.

## Code
<a id="code"></a>

| File | Holds |
|------|-------|
| [`types.ts`](../../src/mind-map/types.ts) | `MapNode`, `Badge`, `Bracket`, `CrossLink`, `MapStretch`, `Source` and `BuiltMap`, the shapes every other part reads |
| [`build.ts`](../../src/mind-map/build.ts) | `buildMap(stretches, unparsed, tables?)`: the tree from the readings, by stretch, with `nodeOf` (each reading id, term and word to its node id) and `bracketOf` |
| [`links.ts`](../../src/mind-map/links.ts) | `linkLayer(readings)`: cross-links, shared items and pairs, from the readings' links only |
| [`place.ts`](../../src/mind-map/place.ts) | `placeLinks(built, layer)`: lays the link layer onto the tree through `nodeOf` and `bracketOf`, then recounts the folds |
| [`map.ts`](../../src/mind-map/map.ts) | `mindMap(text, parsed, { tables })`, the entry: reads the parse, splits it into topic stretches, builds, places. Browser-safe |
| [`cli.ts`](../../src/mind-map/cli.ts) | The `mind-map` CLI: `printMap`, `foldedIds`, `mapPassage`, `splitPassages`. Loads the lexicon, so no browser code may import it |
| [`audit.test.ts`](../../src/mind-map/audit.test.ts) | Passages whose printed outline at depth 2 is pinned |

- **The topic-stretch helper.** `topicStretches(readings)` in [`topic-stretches.ts`](../../src/interpret/topic-stretches.ts), exported from `src/interpret/browser.ts`, turns a passage's readings into the runs of sentences one topic governs, from the readings' linker and topic links and topic pronouns. It lives in `src/interpret/` so other views reuse it: `syntax-highlighting.md` plans to colour by it. Neither it nor `buildMap` imports Vue or anything of the Inspect page.
- **Browser entries.** Nothing reachable from `map.ts` may import a `node:` module or a `load*()` helper ([browser entries](code-layout.md#browser-entries)); the caller passes the tables. The site imports the module through the `@mind-map` alias.

### The components

The Vue components under `docs/grammar/.vitepress/` read only `MapNode` and hold no grammar logic.

| Part | Contract |
|------|----------|
| `MindMap.vue` | Prop `tree: MapNode`. Holds the view state: the folded ids, the depth (1 to 3, kept in `localStorage` under `mind-map-depth`, falling back to 2), the English toggle and the outlined ids. At 640px and wider it lays out the visible nodes with `layoutMap` and draws each in a `treeitem` over one SVG layer of parent links, brackets and cross-link lines; narrower, it renders `MindMapOutline.vue` with the same state |
| `MindMapNode.vue` | One node's card: props `node`, `english`, `folded`, `outlined`; emits `toggle()`, `point(target)` on hover and focus of a marker, and `reveal(path)` when a marker is activated. With `english`, the gloss shows and the Ageben word goes in the title. The optional prop `linkView`, which both views pass, words each marker: a marker whose target is folded reads *also in: A > B*, as the CLI prints it |
| `MindMapOutline.vue` | The phone view: an indented outline of the same tree, with the same folds, badges and markers, each row a `MindMapNode.vue` |
| `lib/mind-map-layout.ts` | `layoutMap(root, folded, sizes, options?)`: places the visible nodes with `d3-hierarchy`'s tidy tree, left to right, from measured sizes; returns the nodes, parent links, bracket boxes and cross-link lines. A cross-link to a folded node ends on its nearest visible ancestor, drawn faded. A cross-link that names a bracket (`CrossLink.bracket`, a link to a list) ends at the midpoint of that bracket's line while its owner is unfolded. Also `visibleNodes`, `bracketLabel`, and `alsoIn` and `linkView`, which word a marker whose target is folded |
| `composables/useMapKeys.ts` | The keys both views share: Up and Down by text order, Home and End, Right unfolds or enters, Left folds or goes to the parent, Enter and Space toggle. One tab stop per tree; a fold that hides the focused node moves focus to its nearest visible ancestor |

On Inspect, `GlossViewer.vue` shows a Gloss / Map switch once the tables load (Gloss by default, not stored). The Map view renders `MindMap.vue` inside `<ClientOnly>`, from `mindMap(text, result.parsed, { tables })`.

### The CLI

`npm run -s mind-map -- [--depth N | --all] [--file F] '<text>' …` prints each passage as a `---` line, the text, then its outline, one node per line:

```text
[①] kind [role] [emoji] label (gloss) [badge [inner]…]… {order not settled: a / b} -> <linkKind> <label> (also in: A > B) +N
```

A bracket prints as `bracket <join> [badges]: m1, m2` before its first member, with a `shared <node>` line per shared item. `--depth N` (1 to 3, default 2) prints what the view at that depth shows, `--all` prints every node, and `--file F` reads passages separated by `---` lines. Past 80 lines the outlines go to `tmp/logs/mind-map-last.txt`, with one summary line per passage on stdout.

For example, `npm run -s mind-map -- 'zodozel zogozel zal om bahelan vowurol.'` shows the joined subjects under one `zal` bracket, with `om bahelan` as its shared item.
