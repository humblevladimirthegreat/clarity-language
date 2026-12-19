# forms-word-diff: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.

**Landable cut:** none (no cluster's commits are on the branch yet).

Story `forms-word-diff.md`, epic design `forms-from-rows.md#word-shapes` (*The proof is two checks*).

## Work map

- D1 (the helper: two word parsers over every string of the word alphabet up to a length and over a seeded walk sample drawn from each alternative, for the start rule and every probe rule, reporting each string whose analysis, acceptance or rejection message differs): C1, open.
- D2 (the self-test: the grammar compiled in memory with one choice reordered, a difference found for each of the 19 order-dependent choices and `(ClusterRoot / ContentRoot)` in `plainContent`): C1, open.
- D3 (the exhaustive length and sample size set from the measured run time within the test cost budget, or a row in `scripts/lib/test-cost-allow.tsv`): C1, open.
- D4 (`npm run verify -- --changed` passes): C1 and C2, open.

- C1 (D1, D2, D3, D4): landable.
- C2 (D4): landable.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1 (D1, D2, D3, D4), the harness and its self-test.** New `src/parse/grammar-walk.ts` (the seeded walk of a peggy grammar's parts, guided to each alternative of each choice), new `src/parse/word-diff.ts` (the comparison: compiles two grammar sources in memory, the alphabet, the exhaustive strings, the sample, library-mode compare, messages only where both reject differently), new `src/parse/word-diff.test.ts` (the self-test over the 20 reordered choices); `src/parse/shape-draw.ts:28-45` (export `seeded` and `rowSeed` for reuse); `scripts/lib/test-cost-allow.tsv` (a row for the self-test if it runs past 5 s); `scripts/lib/test-doc-reads.json` (record the new test).
2. **C2 (D4), the note.** `docs/meta/grammar-tables.md:181-189` (`#word-grammar`): one paragraph naming the harness, what it compares, and its lengths.

## Open files

none.

## Facts

- Measured at preflight (`peggy` 5.1.1): compiling the filled word grammar takes about 120 ms; library-mode parses of the 224,094 exhaustive strings (length 3 or less over 48 symbols, length 4 or less over the 18 letters) take 0.8 to 2.3 s a start rule for one parser, about 11 s for the start rule and the 9 probe rules together, so about 22 s for two parsers.
- The grammar's characters are the 18 letters (`th` one symbol), 10 digits and 20 glyphs `# % ' ( ) * + , - . < = > @ [ ] ^ _ | ~`: 48 symbols, not the story's 47 (its list names 20 glyphs).
- The grammar has 123 rules, 80 choices, 354 alternatives. The target rules with more than one choice: `WritingCodeField` and `SpeechCodeField` (3 each; the first is the order-dependent one by the story's naming), `citation` (3), `plainContent` (2; the second is `(ClusterRoot / ContentRoot)`).
- Approach check: preflight: kept, the work is one harness, not cases of one recipe.

## Decisions settled

1. **Alphabet from the grammar** (autonomous, following the story's design): the symbols are the letters of `form.letter` and every other character the grammar's literals and classes name, whitespace aside; 48 today.
2. **What a rejection is** (autonomous, following the story's design): the peggy message, the expected list as `inspectErrorFrom` shows it, and the failure offset; compared exactly in library mode first (offset and expected array), the messages built only where those differ.
