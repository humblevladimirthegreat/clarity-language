---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "algorithm",
  "audit": "review"
}
---
Make the ALL(*) lookahead's config dedup cheaper: key each config by an interned integer id of its ATN stack instead of a string that joins the whole stack, and keep the dedup in a `Map`. The DFA built is the same, so every parse, prediction and ambiguity report is unchanged; only its warm-up is cheaper. This changes the vendored parser in `src/parse/allstar/`, so it is reviewed.

**Design authority:** none (code and tooling only; output unchanged)

## Evidence

- The lookahead's warm-up dominates parsing in every process that parses a corpus: one parser per process (`src/parse/sentence-parser.ts`, about line 14), a DFA cache per decision (`src/parse/allstar/all-star-lookahead.ts`, about line 404). CPU profiles, `adaptivePredict` inclusive: `scripts/lint-agent-summaries.ts` 3.15 s of 4.92 s in `parseWithTables`; `scripts/grammar-rows.ts --rulings --check --render --prose` 2.21-2.26 s of 4.1 s; `roundTrip(tables)` (the round-trip ratchet test's work) 2.89 s of 12.7 s.
- Self time in `lint-agent-summaries`: `ATNConfigSet.add` 1.34 s (`src/parse/allstar/dfa.ts`, about line 48), `closure` 0.49 s, `getATNConfigKey` 0.35 s (about line 74), `get key` 0.17 s (about line 66). A counting probe saw 1,806,965 `add` calls, 1,007 DFA states holding 1,437,203 configs (about 1,430 a state), and 1,430 `key` builds. Each `add` builds a key joining the config's whole stack (`config.stack.map(...).join("_")`), and stacks are deep.
- A preloaded patch (a `Map` and an interned stack id from a trie of state numbers) cut `adaptivePredict` in `grammar-rows` from 2.26 / 2.21 s to 1.88 / 1.90 s and in `lint-agent-summaries` from 3.66 s to 2.85 s, with both scripts' output byte-identical (`cmp`). Expected saving: 15-25% of lookahead time, 0.35-0.8 s CPU per process that parses a corpus (grammar rows, agent summaries, the Ageben docs lint, round trip, build, engine diff, each parser test shard). Scout file: `docs/plans/run-state/optimization-refill-2026-12-14/S2.md` (read it from git history).

## The change

- In `src/parse/allstar/dfa.ts`, `ATNConfigSet` keeps its dedup map as a `Map<string, number>` (insertion order matches the `Record`'s for these keys, which all start with `a`); `finalize` resets it, and `key` iterates `map.keys()` in the same order.
- `getATNConfigKey(config, alt)` builds `a${alt}s${state}:${stackId}`, where `stackId` is a per-process integer for the stack's sequence of state numbers, interned through a trie (`Map<number, number>` per node, id 0 for the empty stack). Carry it with the stack: a `stackId` field on `ATNConfig` set where `all-star-lookahead.ts` makes a stack (the pop in `closure`, about line 751; the push in `getEpsilonTarget`, about line 793; the `[]` of `computeStartState`, about line 738), or a WeakMap. `getConflictingAltSets` (about line 836, `getATNConfigKey(c, false)`) uses the same id.
- The trie is injective on state-number sequences, as the `_`-joined string is, so two configs share a key exactly when they did before: the same dedup, DFA states (`addDFAState`), edges, predictions and ambiguity reports.
- Update the header comments: `dfa.ts` says "vendored unchanged"; name the local change, marked "Ageben:" as `all-star-lookahead.ts` does.
- Out of scope: shrinking the config sets themselves (graph-structured stacks), which would change the algorithm.

## Files

- `src/parse/allstar/dfa.ts`, `src/parse/allstar/all-star-lookahead.ts`
- a test beside `src/parse/allstar/fast-first.test.ts`: the keys of two equal stacks built along different paths are equal, and of two different stacks differ.

## Definition of Done

- Before the change: `npm run engine-diff -- --save --reuse`, and the output of `npx --no-install tsx scripts/lint-agent-summaries.ts` and of `npx --no-install tsx scripts/grammar-rows.ts --rulings --check --render --prose` saved under `tmp/scratch/`.
- `npm run engine-diff -- --diff` reports no difference.
- Both saved outputs are byte-identical after the change (`cmp`).
- `npm run grammar-check` passes.
- `npm run round-trip -- --check` reports no change.
- `npm test` passes.
- `node --cpu-prof --import tsx scripts/grammar-rows.ts --rulings --check --render --prose`, twice before and twice after: `adaptivePredict` inclusive time is lower; record the four figures in the final report.
