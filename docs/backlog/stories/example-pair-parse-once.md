---
{
  "status": "finishing",
  "epic": "optimization.md",
  "priority": 10,
  "after": [],
  "related": [
    "round-trip-same-text-shortcut"
  ],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "refactor",
  "audit": "auto"
}
---
Parse each doc example once in `examplePair`, not twice, by handing the parse to `morphGlossLine`. The example index is byte-identical, so no output changes; each build of the index gets about 13% faster.

**The change.** `examplePair` (`src/parse/llm-examples.ts` lines 63-87) calls `morphGlossLine(ageben, tables, { strict: true })` (line 72), which parses the text inside `analyzeLine` (`src/parse/morph-gloss.ts` line 285), and then parses it again with `parseWithTables(ageben, tables, { constructions: true })` (line 73). `morphGlossLine` takes a parse through `options.parsed`, as `scripts/lib/engine-diff-shard.ts` line 39 already does.

1. Inside the existing `try`, write `const parsed = parseWithTables(ageben, tables, { constructions: true });`, then `gloss = morphGlossLine(ageben, tables, { strict: true, parsed });` and `constructions = parsed.constructions ?? [];`.
2. A throw from either call still returns `null`, as today.

Note: `morphGlossLine` on its own parses the normalized text (`normalizeAgeben`, with a final `.`, `?` or `!` stripped), while this passes the parse of the full text, as engine-diff already does. The byte-identical index is what shows the two agree on the corpus.

**Evidence.** Measured on the shared 12-core machine, 2026-12-08, at load 1.6 to 3.7: a copy of `llm-examples.ts` with this change built the 2389-pair index in 4.45-4.65 s, against 5.11-5.32 s for the original (run alternately), about 0.7 s off each build, and its JSON was byte-identical. `buildExampleIndex` feeds the round-trip corpus (`src/round-trip/corpus.ts` line 60), `src/round-trip/variants.ts`, `scripts/engine-diff.ts`, `scripts/reader-fields.ts` and the prompt cache (`loadPromptContext`). In a profile of `roundTrip(tables)`, each doc example is parsed about seven times, two of them in `examplePair`.

**Files:** `src/parse/llm-examples.ts`.

**Definition of Done:**

- Before the change: `npm run engine-diff -- --save --reuse`; write a scratch script `tmp/scratch/ex-dump.ts` that prints `JSON.stringify(buildExampleIndex(join(process.cwd(), "docs/grammar"), loadDefaultTables()), null, 1)`, and run `npx --no-install tsx tmp/scratch/ex-dump.ts > tmp/scratch/ex-before.json`.
- After it: the same to `tmp/scratch/ex-after.json`, and `cmp tmp/scratch/ex-before.json tmp/scratch/ex-after.json` prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test`.
