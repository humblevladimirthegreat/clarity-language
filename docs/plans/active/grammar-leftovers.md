# grammar-leftovers: handoff

**Status:** IN PROGRESS, 2026-12-12, phase 1 (parked on Part 1's finding before any edit). *Decided by agent:* none.

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | Part 1: `npm run -s lint:ageben` | C1 | open, parked (decision 1) |
| D2 | Part 2: `grep -rnF '10^K' docs/grammar src/grammar` prints nothing | C2 | open |
| D3 | Part 2: `npm test -- src/grammar/registry.test.ts` | C2 | open |
| D4 | Part 2: `grep -c 'y_0e' docs/meta/unassigned-reserved.md` prints `0` | C2 | open |
| D5 | Part 3: `el blarl` / `al blarl` rows on `joins-hooks.md` | C3 | open |
| D6 | Part 3: Attach column on `consonants.md#role-letters`, flashcard letter test | C3 | open |
| D7 | Part 3: `lint:cheat-sheet-print` for `word-shape-clause`, `joins-hooks`, `consonants` | C3 | open |
| D8 | Part 3: `npm run build` | all | open |
| D9 | `npm run verify -- --changed` | all | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 (Part 1, carry coverage):** with option 1a, `src/parse/construction-trace.ts` (`addResolveConstructions`, line ~342) and its test, then drill items in `docs/grammar/intermediate/evidentiality.md` (770-897 Practice), `docs/grammar/intermediate/notional.md` (161-260 Practice), `docs/grammar/intermediate/holder.md` (426-569 Practice). Settles D1.
2. **C2 (Part 2, numbers wording):** `docs/grammar/intermediate/digitless-exponents.md` (`#exponents` 196-297, its summary), `docs/grammar/cheat-sheets/numbers.md` (`#big-small` ~173, 408-409), `src/grammar/numbers/exponents.ts` (~132), `docs/grammar/advanced/special-values.md` (404, 440, 451-452, 533), `docs/grammar/advanced/numeric-derivation.md` (554, 590, 607, 624), `docs/grammar/intermediate/number-markers.md` (263-469 wording pass) and the `src/grammar/numbers/` row files quoting a changed sentence, `docs/meta/unassigned-reserved.md` (line 77). Settles D2, D3, D4.
3. **C3 (Part 3, cheat sheet rows):** `docs/grammar/cheat-sheets/joins-hooks.md` (221-234 Handy phrases), `docs/grammar/cheat-sheets/consonants.md` (25-43 Role letters), `docs/grammar/cheat-sheets/word-shape-clause.md` (only if its breaks move); print checks. Settles D5, D6, D7.

Then D8 and D9 over the whole branch.

## Open files

None.

## Facts

- **Part 1 finding.** Whole-corpus `npm run -s lint:ageben` still lists `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` and `resolve.supposition` as used on no page, with the learning-order and drill-coverage lines after them. Yet each anchor already has the multi-sentence example step 2 of the story asks for: `evidentiality.md#carry-forward` `zalazun thebam vudurul. zalazun veruvol. zalazun vozuyel.` (line 633, and more after it); `holder.md#naming-a-holder` `zalazun theyomazozon vudurul. zalazun vezuvel.` (line ~136); `notional.md#notional-as-if-framing` `zazozon theyum vowurol. zazozon vehohel. zazozon vozuyel.` (line 72) and the supposition question `zazozon theyum vowurol. yel theyum vozuyel zazozon.` (line 80).
- The parser reads them as carried: `parseWithTables(text, tables, { constructions: true })` gives `resolve.carried[].frames[].kind` `channel` for the first and `notional` for the NOTIONAL one, and `resolve.suppositions` `[notional]` on the supposition question, but `constructions` holds no `resolve.*` id for any of them.
- Why: the lint takes construction ids from `parseWithTables(...).constructions` (`parseSpan`, `src/lint/ageben-docs.ts` ~353). `src/parse/parse-core.ts` line 77 calls `addResolveConstructions(result.resolve, constructions)` (`src/parse/construction-trace.ts` ~342), which adds ids only for `info.anaphors` (`resolve.<kind>.bound|unbound`, `resolve.tag.each`), never for `info.carried` or `info.suppositions`.
- Types: `CarryKind = "channel" | "holder" | "notional"`; `BodyCarry { utteranceIndex, bodyIndex, frames: CarriedFrame[] }`; `CarriedFrame { kind, word, utteranceIndex, bodyIndex, … }` (`src/parse/types.ts` ~736). `ResolveInfo.suppositions` lists the NOTIONAL frames still in force at the end of the text (`carriedFrames`, `src/parse/carry.ts` ~155); the reader makes the `supposition` link itself (`suppositionLink`, `src/interpret/log.ts`).
- Chromium's system libraries are installed in this container now (`npx playwright install --with-deps chromium` ran); the print lint should start.
- `left-bound-adjectives.md#left-bound-adjectives` states the attachment: plain `/ɡ/` binds left, `gl-` binds right, to the next noun.

## Decisions settled

1. **`y_0e` replacement in `unassigned-reserved.md`** (autonomous, pages and tools in line): pick a zero × exponent spelling outside `special-values.md#zero-exponent`'s table, checked with one `parse.mjs` call. Open until C2.
2. **`gl-` note on `consonants.md#role-letters`** (autonomous, stated by an owner): `left-bound-adjectives.md` states `gl-` binds right, so the note goes in, worded as that page words it.
3. **Installing Chromium's system libraries** (autonomous): the story and `cheat-sheets.md#print-breaks` spell it out; Playwright is already a dependency. Done in phase 1.

## Decisions for the user

1. **How Part 1 gets the four carry constructions counted.** The story's premise (the pages lack an example the detector reads) does not hold: the examples exist and the parser reads them as carried; the construction trace never records carried frames, so the story parks as its step 2 says.
   - a. Extend `addResolveConstructions` (`src/parse/construction-trace.ts`) to add `resolve.carry.<kind>` for each frame in `info.carried`, and `resolve.supposition` for a question body whose own NOTIONAL frame meets a supposition in force before it (computed from `carriedFrames`, like the reader's `suppositionLink`); then add the story's drill items on the three Practice sections. Following the grammar: the pages already teach it.
   - b. Leave the trace alone and have `scripts/lint-ageben-docs.ts` run the reader on multi-sentence spans to collect the link keys.
   - c. Drop the four rows' coverage requirement (a weaker check).
   **Recommendation:** a, high confidence: the parser already computes the frames, the trace is the one place construction ids come from, and it keeps the lint and the reader on one source.
