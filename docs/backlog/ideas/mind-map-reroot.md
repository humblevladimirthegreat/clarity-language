# Mind map: re-root on an entity

**Status:** IDEA, 2026-12-11. Zooming into a branch shipped (the view part); [mind-map.md](../../meta/mind-map.md) owns it.

**Related:** [mind-map.md](../../meta/mind-map.md), `src/mind-map/build.ts`, `src/mind-map/links.ts`, `docs/grammar/.vitepress/components/MindMap.vue`

## Problem

The map can show only one branch, but it cannot regroup the passage around a word. A reader who wants everything said about one person or thing, across sentences, has to follow → markers by hand.

## Sketch

Pick a role node, such as a person in role A, and redraw the map with that entity as the root. Each claim it takes part in hangs below it, labelled by the role it plays there, and the rest of each claim folds under that. Claims it is not in drop out.

Example: in a passage where Sam is the A of one claim, the O of another, and is resumed by a pronoun in a third, the re-rooted map shows Sam with three children: *A of: …*, *O of: …*, *A of (via pronoun): …*.

## Open questions

- **Merging.** The map never merges nodes, and it never follows a link while building. A re-rooted view has to treat a word, its repeats and the pronouns pointing to it as one entity. Is that a separate build mode with its own rules, or a relaxation of the rule for this view only? **Recommendation:** a separate build mode, so the default map keeps its guarantees (medium).
- **Inverse role wording.** An edge that reverses needs a label such as *A of*. The map holds no wording. Where does that wording come from: `frameLabel`, a new labels table, or the role names in `terminology.md`? No basis to choose yet.
- **Badges.** Clause badges (whose claim, how sure) sit at depth 1 today. Under a re-rooted entity, clauses sit at depth 2. Should badges stay on the clause node, or be lifted onto the role edge so a folded branch still shows them? **Recommendation:** lift them onto the edge, so the guarantee that a folded branch shows whose claim it is still holds (low).
- **Which nodes can be roots.** Only role nodes with a resolvable referent, or also topics and details? **Recommendation:** role nodes and topics (low).
