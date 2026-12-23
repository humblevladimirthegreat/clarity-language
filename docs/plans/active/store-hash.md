# Handoff: store-hash

**Status:** IN PROGRESS, 2026-12-23, phase 1 done.
**Landable cut:** C3: D1, D2, D3, D4 and D5 hold through it.

## Work map

- D1 (decisions 3 and 4 built as answered): C2, C3. Holds.
- D2 (the hash is of the canonical form by `concrete` senses, three tests): C1. Holds.
- D3 (`canonicalReadings`, `sameReadings` and `equal.test.ts` unchanged): C1. Holds.
- D4 (the gate looks the hash up first, an `unsettled` pair still gets the full comparison): C3. Holds.
- D5 (an `@ id` is a label: a name moves, the old entry resolves by its hash): C3. Holds.
- D6 (slice, solver rules and counts are caches keyed by their inputs' hashes): C4. Open.
- D7 (a candidate carries its counts): C4. Open.
- D8 (a changed tool lists each entry that uses it): C4. Open.
- D9 (`docs/meta/knowledge-store.md` owns it): C5. The hash and names are written; the derived results are open.
- D10 (`npm run verify -- --changed` passes): C5, with each cluster. Held through C3.

Clusters:

- C1 (D2, D3): landable. Done.
- C2 (D1): landable. Done.
- C3 (D1, D4, D5): landable. Done.
- C4 (D6, D7, D8): landable. Runs, counts, caches and a tool's users.
- C5 (D9, D10): landable. The meta page read as a whole, the follow-up removed, the story landed.

## Done items that hold

- D1: `src/knowledge/stored-hashes.test.ts`, and `src/knowledge/admission.test.ts` (*names and hashes*)
- D2: `src/knowledge/hash.test.ts`
- D3: `src/interpret/equal.test.ts`, untouched; `equal.ts` only gained `canonicalViews`, which `canonicalReadings` calls
- D4: `src/knowledge/admission.test.ts` (*are looked up before anything is compared*, *reports an unsettled pair*)
- D5: `src/knowledge/admission.test.ts` (*move only when the caller says so*, *move a tool*)

## Closed files

- `src/interpret/equal.ts`
- `src/knowledge/hash.ts`
- `src/knowledge/hash.test.ts`
- `src/knowledge/stored-hashes.ts`
- `src/knowledge/stored-hashes.test.ts`
- `src/knowledge/names.ts`
- `src/knowledge/pack.ts`
- `src/knowledge/pack.test.ts`
- `src/knowledge/store.ts`
- `src/knowledge/layer.ts`
- `src/knowledge/index-roots.ts`
- `scripts/unit-worktree.ts`

## Clusters left

- C4 (D6, D7, D8): `src/knowledge/runs.ts` and `src/knowledge/derived.ts` (new, with tests), `src/knowledge/slice.ts`, `src/knowledge/candidates.ts` with its test, `src/knowledge/rule-map.ts` (read), a run in `src/knowledge/fixtures/`, and `src/knowledge/admission.ts`, `scripts/pack-hashes.ts` for a changed tool's list; `src/browser-entries.test.ts` for the new modules; `docs/meta/knowledge-store.md`
- C5 (D9, D10): `docs/meta/knowledge-store.md`, `AGENTS.md` (the row of `knowledge-store.md`), `docs/backlog/follow-ups.md` (the `store-admission`, phase 1 item on the sidecar's `from`, which C3 settled), the epic and the story

## Open files

- `src/knowledge/admission.ts`: a moved tool's `GateReport` has `moves`, but not yet the entries that use the tool (D8)
- `src/knowledge/candidates.ts`: `Candidate` has no counts yet (D7)
- `scripts/pack-hashes.ts`: it prints the entries that say something else (`edited`), but not what uses a tool among them (D8)
- `docs/meta/knowledge-store.md`: sections `#hash`, `#hash-version` and `#names` are written; a section on the derived results, the counts in `#candidates` and the **Status** line are not

## Facts

- `hashOf(readings, tables): Promise<Hash>` (`hash.ts`), `<version>.<hex>`, kept by the readings list, which `withEntries` keeps when it copies an entry. `digest(text): Promise<string>` is the bare SHA-256. Both are async, since Web Crypto is.
- `names.ts`: `nameOf(entry)` (a tool's name for its lines), `toolHash(lines, tables)`, `hashesOf(entries, tables)` (a tool's hash for each of its lines; needs all of a tool's lines), `byHash(store, hash, tables)`, `withoutNames`, `withSource`.
- `currentHash(hash, { version, moved })` (`stored-hashes.ts`) follows a hash recorded under an earlier version. A run's log records hashes, so its reader needs it.
- `Store.past` holds what each moved name labelled before, a tool's lines together. `Entry.joined` holds the other sources of a claim. `RootIndex.live` holds the turns of the entries that stand.
- A slice depends on every live entry's hash, in order, since a later entry withdraws an earlier one. Its program names readings by `@ id` (`on("door.closed:0.0")`), so a key for the program needs the ids too. A kept slice should hold ids or hashes and be filled from the store in hand, since an entry's `joined` may differ.
- The solver's rules for a goal are `prepare(slice.log, goal, options).program` (`src/interpret/solve-questions.ts`), which is sync.
- What a method uses: in the rule map a method's unit needs its steps, so `map.fedBy.get(methodUnit)` holds the tool's unit when a step fits the tool's act. The map links too much rather than too little. An entry's `from` can name a tool's line too. The list for a changed tool must be made from the map before the change.
- Probed: `z-speaker | d-OPAQUE["1.ab12"] | v-have-in-use` spells, parses, and is a fact with commitment `yes`. `z-speaker | th-WANT-these-days | d-{lion} | v-see` spells; `loadPack` refuses a want, since it is no fact, rule or policy, so a run's log needs its own reader (`parseEntries`, `spellGloss`, `buildLog`).
- No pack has a sidecar yet. An `id` in `from` that no stored entry has counts as not standing.
- Approach check: none was called for.

## Decisions settled

- Digest (autonomous, code shape): SHA-256 through Web Crypto, which Node and browsers both have, so the store needs no library and no hash code of its own.
- Stored hashes (autonomous; carries out the user's decision 3): one file for all packs, `data/packs/hashes.json`. An old hash is followed only when the entry's gloss line is as it was or a renamed sense is all that differs, so an edit made together with a new version never carries an old approval over.
- Moving a name (autonomous, code shape): the caller lists the names a batch may move, and a move waits for the confirmer, since it takes a stored entry out.
- Confirmation goes with the claim (autonomous; follows the user's decision 4): a confirmation or a ban over one id holds for the same claim under another batch's id. After a batch is dropped it holds only for batches that were beside it.
- `from` (autonomous; `docs/backlog/follow-ups.md`, `store-admission` phase 1): a source holds while everything in its `from` stands, not only some of it, since a derivation needs all its premises.
- Alternatives under one name (autonomous): a name labels one entry. Several methods under one name wait for the story that builds methods (`knowledge-store.md#later`).
- A run's log (autonomous, a new format nothing reads yet; not built): its goal is a sentence with WANT, a use is *I use it* over the hash (a tool's own hash for a tool), and the goal is reached when the log states it.
