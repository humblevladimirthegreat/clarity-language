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
    "tooling"
  ]
}
---
Written on 2026-12-27 by the trial of `forms-tree-trade-trial-7`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the ninth run found left. The oracle passed with no case changed. The build failed in 2 jobs: `grammar rows` of the trade alone (the known witness), and `test` with 4 failing tests, 2 of the trade and 2 of the first gap below. With the witness and those 2 tests fixed by hand, `grammar-rows -- --check` and the 2 tests passed; no second whole build ran. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`; the code is `src/forms/` and `scripts/lib/retie-forms.ts`. Line numbers are those of the untraded tree.

**1. Two tests of the retie itself hold on one tree only.** Both were written after the eighth run began, and both fail the job `test`.

- `scripts/lib/retie-forms.test.ts`, *lists a line where an old word still stands…* (from `2cf76703b`): `english: []` where `'docs/a.md:6  hal  hal'` is expected. The file holds both spellings of a trade, as the tests of `src/forms/` do, but `FORMS_SOURCE_SKIP` does not name it, so the retie walks it. It respells the pair in `changes` (line 92) and leaves the bare `hal` of lines 93, 96 and 99, each with a `review` line. With those three respelled by hand the test passes.
- `src/forms/retie-source.test.ts`, *moves the form a row's summary starts with, an ending too* (from `cdb681e29`): `"an including"` where `"al including"` is expected. The test spells its text with `written`, so on the traded tree it asks for `an including` → `al including`. `an` is the English article, which the retie never moves alone, so the case cannot pass there. With `«el» instead` in place of `«al» including` it passes on the traded tree. The same rule means that a trade back from such a tree would leave the summary `an including` of a row as it stands; whether it gets a `review` line was not tried.

**2. A name's gloss label outside a morph line.** A label is the name as spelled, so `zazozor` glosses as `z-←Azozol` on the traded tree. `respellMorphNameLabels` (`scripts/lib/retie-forms.ts`) moves it only in a morph line that stands in the page exactly as `extractMorphPairs` reads it. No check fails on what it leaves.

- **In a table cell,** where the page writes `\|` for the `|` between words, the morph is not found. The retie then prints one count for the file, with no line and no word: *34 morph lines with a name label the page does not hold as read* for `docs/meta/syntax-test-corpus.md`, 3 for `docs/meta/glosses.md`, 1 for `src/find/fixtures/free-gloss.md`.
- **In any other code span** there is no line at all: `z-Azozon`, `` `z-←Azozon` ``, `` `*Azozon*` ``. They are in `docs/meta/glosses.md` (17 lines, those of the count above among them: 78, 221, 266, 267, 278, 287, 289, 293, 315, 340, 396, 400, 401, 402, 410, 427, 428), `docs/meta/grammar-docs.md` (421), `docs/meta/procedures/drill-generation.md` (97, 190) and `docs/meta/translation-exercises.md` (250).
- **In a source literal:** `src/parse/llm-prompt.ts` (43, 53, 73, 74), the prompt that tells a model how to read a gloss, becomes `` `z-←Azozon` = Azozol again ``. In a test, `scripts/lib/meta-docs-identifiers.test.ts` (146).

**3. Words left with no `review` line, or none that names them.** No check fails on these either.

- **A sidebar title:** `Whose: Azozon's` in `docs/grammar/.vitepress/lib/reading-order.json` (175), beside the page's `# Whose: *Azozol's*`. The walk reads JSON under `data/`, `src/` and the audit's folder only. A learner sees this one.
- **An emphasised word after bold on the same line:** *by hearsay from alazun* in `docs/meta/argument-map.md` (157). The rule for it is there (`src/forms/retie.ts`, *Lists each Ageben word that emphasised English names*), but its pattern pairs the `*` marks from the left: after `**An open ending…:**` it takes the text between two emphases for the emphasis. The line alone, without the bold, is matched.
- **A wrong form in a source literal:** the help text `'zudozol dabedol varuvel'` in `src/pegs/cli-args.ts` (21), where only the middle word moves; `"zalazun vowurolar."` in `src/parse/parse.test.ts` (648); `'zodozel g(gerulol) vowurol.'` in `scripts/hooks/context-threshold.test.ts` (45); and alone on a line the retie leaves whole, `zragelxezuyel` in `scripts/unassigned-rows.ts` (33), `yalazun.` in `scripts/lib/token-report-parse.test.ts` (53), `zububun` in `src/lint/ageben-docs.test.ts` (138). On a page such a word is a `review` line.
- **A form a test's title names in English,** as in `forms-trade-retie-gaps-6`, whose rule (`namesForm`, `src/forms/lone-words.ts`) misses a list verb and an in-sentence linker: *a closed val verb list* in `src/interpret/solve-rounds.test.ts` (734), *an in-sentence xun's denial* in `src/interpret/read-values.test.ts` (132), *list verb overlay van* in `src/lexicon-search.test.ts` (183).
- **A code span in a `.tsv` cell of English:** `al`, after *a number range takes the range hook, never*, in `src/english-helper/cases.tsv` (115).
- **A list of endings in a help text:** *the word ending: l, n, rl* in `src/find/cli-args.ts` (17).

The scan of the lines the retie changed (story `forms-tree-trade-trial-7`) counts 37: 34 with a name's label and the 3 half-respelled literals of 3. The rest are on lines the retie left whole. The labels are older than the eighth run (`docs/meta/syntax-test-corpus.md` has had them since October), whose scan did not look for them.

Not gaps: comments, endings in bold with no backticks, a name in a foreign payload (`d<azozon>` in `src/grammar/spans/core.ts`), pages with a `retie: skip` line, `src/grammar/agent-rulings.tsv` and `scripts/lib/backlog-clusters-fixture.txt` (records of past text), and Markdown outside the walked folders.

## Definition of Done

- On a tree where `concrete` and `named` are traded and the retie has run, shown once in a scratch worktree, `scripts/lib/retie-forms.test.ts` and `src/forms/retie-source.test.ts` pass with no hand edit, as they do on the untraded tree.
- A name's gloss label moves with the `named` ending in a table cell, in any code span and in a source literal, or is on a `review` line that gives its line and the label. Tests hold a cell with `\|`, a resumed label alone (`` `z-←Azozon` ``) and a literal of `src/parse/llm-prompt.ts`'s kind.
- Each case under 3 is respelled, or is on a `review` line that names the word. A test holds one case of each kind.
- `retie-docs -- --forms MAP --leftovers` lists an old name label that nothing moves and no `review` line names.
- English is still never respelled: the existing tests of `src/forms/` pass with no assertion dropped but the one of 1, and the story's report gives the count of the dry run's `review` lines before and after (3,635 at the ninth run).
- `docs/meta/procedures/retie.md#closed-forms` states what moves now, and `npm run engine-diff -- --diff` reports no difference.
