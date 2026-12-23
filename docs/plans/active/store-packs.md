# Handoff: store-packs

**Status:** IN PROGRESS, 2026-12-23, phase 1 done.

**Landable cut:** C1: D1, D2, D3, D4 and D5 hold through it.

## Work map

- D1 (a browser-safe `src/knowledge/` loads a pack, spells each line from its gloss, gives one log): C1, holds
- D2 (types read from `statementKind`, `standingOf`, `commitment`; a test pins one entry of each): C1, holds
- D3 (a tool entry is a function of a manifest loaded with `loadManifest`): C1, holds
- D4 (the live store is what `inForce` returns; a withdrawn entry still resolves by id): C1, holds
- D5 (the sidecar's fields; any other is refused): C1, holds
- D6 (the root index, `widen` on and off): C2, open
- D7 (a command generates the wizard pack; every entry spells, parses and reads): C3, open
- D8 (structural search over a pack, unchanged; one query of the wizard pack): C3, open
- D9 (`docs/meta/knowledge-store.md` and its `AGENTS.md` row): C2 for the index section; the page, its row and every other section exist
- D10 (`verify --changed` passes): C3, and each cluster before its commit

Clusters, forecast at two phases in all:

- C1 (D1, D2, D3, D4, D5): landable. Done.
- C2 (D6, D9): landable. The index, its test and its section of the page.
- C3 (D7, D8, D10): landable. The wizard pack.

## Done items that hold

- D1: phase 1, `src/knowledge/pack.test.ts` and `src/browser-entries.test.ts`
- D2, D3, D4, D5: phase 1, `src/knowledge/pack.test.ts`

## Closed files

- `src/knowledge/spell.ts`
- `src/knowledge/entries.ts`
- `src/knowledge/entry-type.ts`
- `src/knowledge/pack.ts`
- `src/knowledge/read-pack.ts`
- `src/knowledge/pack.test.ts`
- `src/game/quests.ts`
- `src/browser-entries.test.ts`

## Clusters left

- C2 (D6, D9): new `src/knowledge/index-roots.ts` and its test, `docs/meta/knowledge-store.md` (an `## Index` section, id `index`, and the Status line), `AGENTS.md` (the page's row gains the index)
- C3 (D7, D8, D10): new `src/game/pack.ts` (pure generator) and `src/game/pack.test.ts`, `src/game/live.ts` (export its tables), new `scripts/wizard-pack.ts` with `--write` and its `package.json` script, new `data/packs/wizard/`, `docs/meta/wizard-game.md` (one bullet: a new handler or scene change reruns the command)

## Open files

- `docs/meta/knowledge-store.md`: the index section, after `## Packs`; nothing else
- `AGENTS.md`: the row of the store's page, add the index

## Facts

- **API.** `loadPack(files, tables): Pack` throws `PackError` (`problems`); `readPack(name, tables)`, `packFolder(name)` and `packFiles(folder)` in `read-pack.ts`; `Pack` is `{ declaration, entries, log, manifests }`; `Entry` has `id, file, line, gloss, english?, type, commitment, owner?, from?, batch?, text, turn, readings, tool?`; `entryById(pack, id)`, `liveEntries(pack)`, `STORE_SPEAKER` (`"store"`). `spellGloss(gloss, tables)` gives `{ text }` or `{ why }`; `fillNames(gloss, rootOf)`.
- **The log** is one-turn logs joined (`options.window` 0, no `parse`), since a log keeps readings only for turns in its window. `entry.turn` is the turn's `at` and its place in `log.entries`. A reading id starts with the entry's id.
- **Index, target side.** Take every reading of an entry with `readingTree(entry.readings)` and collect the roots of every `thing` term in its claim, frames (`party`, `hosted`, `details`, `inner`), details, list members and `sharedDetails` (a universal's kind is a detail: `values.root` and the word's own root), through `throughAntecedent`, and `recast.of`. Keep the heads from `compoundHeads(term, tables)` (`src/interpret/steps.ts`) apart, for `widen` only. One set per entry is enough.
- **Index, query side.** An entry is a candidate when it has every root the query's claim must match: its `thing` terms (not number words, not blanks) in the verb, roles, predicate, clauses and list members, through `throughAntecedent`. Leave out what may match without a root: turn persons, quotes, shares, asides, number and range details, plain adjective words.
- **Index, searching.** Search a log of the candidates only (`entries` and `readings` filtered, `at` kept). `search` marks a match former from the log it is given, so add the entries that withdraw a candidate (`inForceReport(log, () => true).withdrawn`, `byTurn`). `search` always widens; `ask` takes `switches`. Compare matches by turn: `SearchMatch.sentence` counts the log it was given.
- **Wizard pack, tools.** Each line of `src/interpret/fixtures/actions-wizard.txt` glosses with `morphGlossLine` and spells back as itself, less the final period (105 lines probed). Replace a name in the gloss (`z-Azozon`) with its `{concrete}` slot. `src/game/application.json` is the binding file as it stands. `readActions` gives the records; a comment line in the fixture is dropped.
- **Wizard pack, facts,** from `buildWorld(SANDBOX, lex, pronounRoot("speaker"))`. All of these spell and read as facts: `z-{lion} | g-guard`, `z-{lion} | [in | bl-school]`, `z-bell | [at | bl-table]`, `z-speaker | d-money | v-hold`, `z-book | g-red`, `z-{lion} | d-book | v-knowledge` (knows), `z-door | [g-between | [bl-school | bl-room | b-and]]` (joins), `z-door | g-openness` (open), `z-book | g-concealment` (hidden), `z-book | g-importance` (critical), `z-{lion} | v-tell-able` (talks), `d-box | v-open-able`, `z-dog | g-animal`, `z-{lion} | g-person`, `z-seedling | g-small`. A closed thing is `[z-box | [g-openness | g-not]]`. `createVoice(tables).leaf(front, root, ending)` gives a leaf's gloss from a root.
- **Wizard pack, traits:** `CAN_BE`, `WIDE_KINDS`, `SIZES`, `STATE_ADJECTIVES` and `ABSTRACT_STATES` in `src/game/live.ts` are not exported yet; `traits(world, id, lex)` in `src/game/world.ts` gives what `CAN_BE` reads.
- `inForce` places no reading with two act words, so a later norm does not withdraw an earlier one (`yol yal` then `yul yal`); a grant and a ban do. It is in `follow-ups.md`.

## Decisions settled

- **What the typing table leaves out** (review later, medium): ledger line `store-packs-1`.
- **A pack's files** (review later, medium): ledger line `store-packs-2`.
- **An entry reads alone** (autonomous): a neighbour never changes what an entry says, as its identity by meaning will need.
- **The wizard pack's facts** (autonomous): the player is the entry's *I*, as the sandbox's default player is; what a thing can have done to it, its kind and its size are facts too, since the pack's world is closed and the tools' needs ask for them.
