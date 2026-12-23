# Handoff: store-hash

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).
**Landable cut:** none (nothing is built yet).

## Work map

- D1 (decisions 3 and 4 built as answered): C2 (3: version, map, pinned hashes), C3 (4: one claim, joined provenance). Open.
- D2 (the hash is of the canonical form by `concrete` senses, three tests): C1. Open.
- D3 (`canonicalReadings`, `sameReadings` and `equal.test.ts` unchanged): C1. Open.
- D4 (the gate looks the hash up first, an `unsettled` pair still gets the full comparison): C3. Open.
- D5 (an `@ id` is a label: a name moves, the old entry resolves by its hash): C3. Open.
- D6 (slice, solver rules and counts are caches keyed by their inputs' hashes): C4. Open.
- D7 (a candidate carries its counts): C4. Open.
- D8 (a changed tool lists each entry that uses it): C4. Open.
- D9 (`docs/meta/knowledge-store.md` owns it): C5, a section with each cluster. Open.
- D10 (`npm run verify -- --changed` passes): each cluster. Open.

Clusters:

- C1 (D2, D3): landable. The hash and its tests.
- C2 (D1): landable. The stored hashes, their version and the map from old to new.
- C3 (D1, D4, D5): landable. Names on hashes, provenance and the gate.
- C4 (D6, D7, D8): landable. Runs, counts, caches and a tool's users.
- C5 (D9, D10): landable. The meta page read through as a whole, the follow-up removed, the story landed.

Forecast: 2 phases, as the story's `size` says.

## Done items that hold

none

## Closed files

none

## Clusters left

- C1 (D2, D3): `src/interpret/equal.ts` (export the part after `project`), `src/knowledge/hash.ts`, `src/knowledge/hash.test.ts`, `src/browser-entries.test.ts`, `docs/meta/knowledge-store.md`
- C2 (D1): `src/knowledge/stored-hashes.ts` with its test, `scripts/pack-hashes.ts`, `data/packs/hashes.json`, `package.json`, `docs/meta/procedures/lexicon.md` (the retitle step), `docs/meta/knowledge-store.md`
- C3 (D1, D4, D5): `src/knowledge/pack.ts`, `src/knowledge/store.ts`, `src/knowledge/layer.ts`, `src/knowledge/admission.ts`, `src/knowledge/admission.test.ts`, `src/knowledge/index-roots.ts`, `docs/meta/knowledge-store.md`
- C4 (D6, D7, D8): `src/knowledge/runs.ts`, `src/knowledge/derived.ts`, `src/knowledge/slice.ts`, `src/knowledge/candidates.ts`, `src/knowledge/rule-map.ts`, their tests and a fixture run, `docs/meta/knowledge-store.md`
- C5 (D9, D10): `docs/meta/knowledge-store.md`, `AGENTS.md`, `docs/backlog/follow-ups.md`, the epic and the story

## Open files

none

## Facts

- The meaning view already names a thing's `stem` by sense. A root's spelling is left in three fields only (probe over 7,711 texts): a name's `name`, `values.root` and `values.anchor`; each is one root or roots joined by `x`.
- A quoted Ageben word (`d-CITE["odoze"]`) is written by its spelling in the gloss too, so a respelling does not change it, and the hash leaves it as it is.
- No two rows share a `concrete` sense, across both lexicon files.
- `unordered` is empty for every text today, so no pair is `unsettled`. Two texts can have equal `sentences` and still be `unsettled`, so the hash covers the text order of each unordered pair too.
- A tool's line is read by its label (`give.needs`), so a tool's own hash covers each line's label part with its hash.

## Decisions settled

- Digest (autonomous, code shape): SHA-256 through Web Crypto, which Node and browsers both have, so the store needs no library and no hash code of its own. It is async, so the hash is made where it is needed and kept by its readings, not in `loadPack`.
- Moving a name (autonomous, code shape): the caller lists the names a batch may move, so an import that happens to reuse an id moves nothing. A move waits for the confirmer, since it takes a stored entry out. The old entry leaves the log and stays findable by its hash.
- Confirmation goes with the hash (autonomous; follows the user's decision 4): a confirmation or a ban over one name holds for the same claim under another batch's name.
- `from` (autonomous; `docs/backlog/follow-ups.md`, `store-admission` phase 1): one source supports an entry while everything in its `from` stands, and an entry with no source left waits.
- A run's log (autonomous, a new format nothing reads yet): its goal is a sentence with WANT, a use is *I use it* over the entry's hash, and the goal is reached when the log states it.
