---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-28 by the trial of `forms-tree-trade-trial-10`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the twelfth run found left. The oracle changed 1 case (gap 1). Two jobs failed: `grammar rows`, of the trade alone, and `test`, with 4 tests: 2 of the trade, and those of gaps 2 and 3. Both claims jobs passed. With the literals of gaps 2 and 3 fixed by hand, their two test files passed; no second whole build ran. Gaps 4 to 7 fail nothing: a scan found them. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`. Line numbers are those of the untraded tree.

**1. A name's label of a dictionary compound keeps its old join** (1 oracle case, in the sweep, step 3).

```
sweep: zalazun thoheleboran vudurul. → zalazul thoheneboral vudurun.
  expected accept z-Alazul | th-Oheleboral | v-departure
  got      accept z-Alazul | th-Oheneboral | v-departure
```

- The traded tree is right: the join of `ohelebora` is its left root's **-l**, so it moves with `concrete`. The oracle's expected side is wrong: `forward` (`src/forms/drill.ts`) moves a label by `respellNameLabels` (`src/forms/name-labels.ts`), which changes the last letter alone.
- `respellMorphNameLabels` in `scripts/lib/retie-forms.ts` (158 and 165) calls the same function, so a page's morph line with such a name would keep its old join too. No page has one today.
- The sweep makes the sentence from a witness of `holderHost` (`src/grammar/knowing/holder.ts`), written by `6cc733b93` (`parser-follow-ups-2026-12-28`), after the eleventh run began.

**2. Act words spelled in a pattern of the truth check** (1 failing test, on `review` lines). `DENIES_CLAUSE` in `src/truth-check/pairs.ts` (364) holds `/ (?:xul|vuorn) /` and `/ (?:xul|xun|vuorn) /`, from `96ff01b2f` (`truth-check-count-lists-and-same-role`).

- The retie moves `vuorn` to `vuorl` and leaves `xul` and `xun`, listed as spelled like English. So *neither* is no longer found, and `src/truth-check/pairs.test.ts` (*a denial of who acts, or in a later sentence or clause, …*) gets `unknown` twice where it expects `no`.
- This is code, not a test: nothing makes it take its words from their jobs. `lint form literals` reads no `src/truth-check/` for members (`ENGINE_DIRS`), and reads patterns for ending letters only. `HINGE` and `BECAUSE` (203, 204) spell `blarl` and `thahum` the same way; the retie moved those.

**3. An `on` that a test writes in English text** (1 failing test, on `review` lines). `scripts/lib/guess-test/ask.test.ts`, from `b5fd4447f`: `form on / en = as-said` (44) and ``then `on`, later`` (47) keep their `on` while the test's own `"on"` moves to `"ol"`. It is gap 2 of `forms-trade-retie-gaps-9.md`, which had the retie list both lines and left the test to be fixed by hand, so every trial fails on it. Write the test so that its form comes from its job (`written`, `src/forms/test-spelling.ts`).

**4. A syllable named alone in a row** (1 line, no `review` line). The quote in `src/grammar/sounds.ts` (160) says that `azozon` stops *at the `n` of \*zon\**, and `odozel` *at the `l` of \*zel\**. The words move and the syllables stay. The page's own line (`phonology.md` 130) has a `review` line for each; the row has none. `respellHints` (`src/forms/retie.ts`) drops the `reviews` of `respellDerived`, which may be the cause.

**5. A bare ending as a link's text** (1 line, no `review` line). `docs/grammar/cheat-sheets/people-pointing.md` (152): `` `dwudel` *another one* ([-l](/pronouns#a-new-one)) `` keeps its `[-l]` beside `dwuden`, so a learner sees the wrong ending.

**6. A bare ending in English, and one after a payload, in a test** (2 lines, no `review` line). The title at `src/parse/parse.test.ts` 622 (*a join -l as no blank*), and `"z<Sam>n"` in `src/lint/ageben-docs.test.ts` (66), though the same form in `src/parse/classify.test.ts` (115) is listed.

**7. Two examples that are wrong today, with no trade** (2 lines).

- `scripts/lint-md-balance.mjs` 468 (and the comment at 24) tells an author to write `<code>d&lt;sushi&gt;l</code>`. Nothing is written after a payload's closing `>` ([loans](../../grammar/beginner/spans.md#loans)), and the parser refuses `d<sushi>l`.
- The number box of the site (`docs/grammar/.vitepress/components/DigitPegs.vue` 66) shows learners `zudozol dabedol…`, and neither word is in the lexicon. The retie reads only a `.vue` file's script, not its template, so no retie moves them.

The scan counts 3 lines the retie changed that keep an old form with no `review` line (gaps 4, 5 and the title of 6), beside the eleventh run's 106, and 3 left whole (the other line of 6, and 7), beside its 6.

Not gaps: comments (the `#` lines of `src/interpret/fixtures/solve-*.txt` and of a `.spec.ab` file included), endings in bold or italics with no backticks, a page with a `retie: skip` line or a test with one (`src/tts/`), a row's note shown on a page when the row's own line is listed, the records of past text, generated files, Markdown outside the walked folders, tests under `runner/`, ids and links, names of variables and of noise entries, and the letters *l* and *n* as sounds.

## Definition of Done

- `npm run engine-diff -- --forms FILE`, with the candidate `{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`, passes with no case changed, and a name's label of a dictionary compound moves its join in the retie's morph lines too.
- The patterns of `src/truth-check/pairs.ts` take their words from their jobs, and a check fails on a closed word spelled in a pattern of `src/truth-check/`.
- On a tree where `concrete` and `named` are traded and the retie has run, shown once in a scratch worktree, `src/truth-check/pairs.test.ts` and `scripts/lib/guess-test/ask.test.ts` pass with no hand edit.
- The lines of gaps 4 to 6 move, or are on a `review` line.
- The two examples of gap 7 show forms the parser accepts.
- Tests hold one case of each of gaps 1, 2, 4, 5 and 6. The existing tests of `src/forms/`, `src/retie/` and `src/truth-check/` pass with no assertion dropped, and `docs/meta/procedures/retie.md#closed-forms` states what moves now.
