---
{
  "epic": null,
  "after": [],
  "related": [
    "round-trip-same-text-shortcut",
    "example-pair-parse-once"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ]
}
---
**Design authority:** none (code and tooling only; output unchanged)

**Problem.** The round trip parses and spells the same text again and again. The doc corpus and the variant corpus go through the same steps, and each text is parsed about five times; only the first parse is held in the process's parse cache (`corpusParse`, `src/parse/corpus-parse.ts`). The variant run is the slowest build job (`round-trip variants`, 105.4 s in its last log, `tmp/logs/round-trip-variants-last.log`). Its key reads all 171 grammar pages, so any page edit reruns it in full. `npm run round-trip -- --check` takes 17.4 s, and `round-trip-ratchet.test.ts` reads the whole corpus in `npm test`.

**Goals.** Each text a trip reads is parsed and spelled once for each set of options that changes the result, in both corpora, with no change to any output and with memory bounded.

**Evidence.** Measured on the shared 12-core machine, 2026-12-17, at load 18 to 23, so the times are high but the proportions hold:

- The phases of the variant run: reading the doc corpus 20 s, building the variant corpus 26 s, the variant trips 58 s. The doc trips alone took 30 s.
- A CPU profile of `corpus()` and then `tripEntry` over the 2472 doc examples: `parseWithTables` 25.8 s inclusive of about 45 s. Within that, `buildExampleIndex` took 13.6 s (`corpusParse` 11.9 s), `readTurn` 5.0 s, `sameText` and `readText` 3.1 s, and `spellGloss` 13.4 s (`glossToAgeben` 5.7 s, the rest mostly `checkLine`'s parse).
- 2154 of the 2472 doc trips realize to their source text byte for byte.

**Where one text is parsed again.** For a doc example whose realized text is its source:

| Step | Call | Held? |
|---|---|---|
| the example index | `corpusParse(text)` (`src/parse/llm-examples.ts` line 73) | yes |
| `readTurn` → `buildLog` → `appendTurn` | `parseWithTables(transcript([turn]))` (`src/interpret/log.ts` line 159) | no |
| `buildLog` → `reread` | `parseWithTables(…, { speakers })` (`log.ts` line 182) | no |
| `spellGloss` → `spell` → `checkLine`, once per sentence | `{ constructions, checkAmbiguity, afterSentence }` (`src/interpret/reply.ts` line 45) | no |
| `sameText` → `readText` | default options (`src/interpret/read.ts` line 1311; `src/round-trip/round-trip.ts` line 112) | no |

A variant (`variantOf`, `src/round-trip/variants.ts`) goes through `readTurn` (two parses) and `morphGlossLine` (a third, though `morphGlossLine` takes a parse through `options.parsed`), then the same trip steps. A variant changes one word, so its other sentences are the same glosses its original spelled; `spell` spells them and runs `checkLine` on them again for each of the example's up to six variants.

**What the options change, as read in the code** (each to confirm in phase 1 by the dump below, not to take on trust):

- `constructions` only adds the `constructions` field (`src/parse/parse-core.ts` lines 50-91).
- `afterSentence` only lifts the `linkerNoSentence` rejection on the first sentence (`src/parse/enforce-structure.ts` line 919), so a text the default parse accepts gets the same result with it.
- `checkAmbiguity` adds `ambiguity` from `collectAmbiguity(text)`, a pass of its own after the parse (`parse-core.ts` lines 92-93).
- `speakers` adds `resolve.speakers` and keys the carried frames per speaker (`src/parse/carry.ts` line 165). With one speaker, the reader reads the same as with none (`read.ts` line 1147; `src/round-trip/corpus.ts`, the comment on `readTurn`).
- `spell` depends only on the gloss, `phrase`, `before` and the tables (`SpellOptions`, `reply.ts` line 61).

**The change.** The owner chooses the means: memos, handing a parse or readings on to the next step, or both. Two rules decide it:

1. **Same output.** Every trip, verdict, gloss, spelling, ratchet line and error text stays the same, in both corpora.
2. **Bounded memory.** `corpusParse` holds every doc text's parse for the life of the process. A memo that holds parse trees or readings must not also grow with the variant corpus (over 7000 kept variants, and more candidates than that). Scope such a memo to one text's trip, or bound it. A memo whose values are strings or verdicts (`spell`'s result by gloss, `phrase` and `before`; `checkLine`'s `ok`) may live for the process. Key every memo by the tables (a `WeakMap`, as `corpusParse` does) and by every input that changes its result. A cached parse is never changed by a reader, which `corpusParse`'s comment already requires.

`buildLog` and `checkLine` are shared with the interpreter and the game. A memo there must not change what they return to those callers, and must not hold their texts past the call unless it is bounded.

**Not in scope:** a cache on disk that keeps trips between runs, and running trips in worker threads.

**Files:** `src/round-trip/round-trip.ts`, `src/round-trip/corpus.ts`, `src/round-trip/variants.ts`, `src/interpret/reply.ts`, `src/interpret/equal.ts`, perhaps `src/interpret/log.ts`, `src/parse/corpus-parse.ts`, `src/realize/realize.ts`, with their tests.

## Definition of Done

- Before the change: `npm run engine-diff -- --save --reuse`; a scratch script `tmp/scratch/rt-dump.ts` that prints `JSON.stringify({ doc: roundTrip(tables), variants: variantTrips(tables), same: sameAsOriginal(tables).map((v) => v.source) }, null, 1)` for `tables = loadDefaultTables()`, then prints `process.resourceUsage().maxRSS` to stderr; run with `npx --no-install tsx tmp/scratch/rt-dump.ts > tmp/scratch/rt-before.json`, with its wall time and peak memory recorded in the handoff.
- Each repeated parse or spell in the table above, and in `variantOf`, is either served from what an earlier step made or the handoff says why it stays.
- Every memo the change adds follows the bounded-memory rule of the body, and has a test: a hit returns what a fresh call returns, two calls that differ in an input that changes the result share no entry, and a rejection is thrown again as the fresh call throws it.
- After it: the same dump to `tmp/scratch/rt-after.json`, and `cmp tmp/scratch/rt-before.json tmp/scratch/rt-after.json` prints nothing; the wall time and peak memory recorded beside the earlier ones.
- `npm run engine-diff -- --diff` (no difference).
- `npm run round-trip -- --check` (no change).
- `npm run round-trip -- --variants --check` (no change).
- `npm test`.
