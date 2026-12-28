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
Written on 2026-12-28 by the trial of `forms-tree-trade-trial-9`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the eleventh run found left. The oracle passed with no case changed, and both claims jobs passed with no hand edit. Two jobs failed: `grammar rows`, of the trade alone, and `test`, with 5 tests: 2 of the trade, and the 3 of gaps 1 and 2 below. Gaps 3 to 8 fail nothing: a scan of the retie's commit found them. With the literals of gaps 1 and 2 fixed by hand, their test files passed; no second whole build ran. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`. Line numbers are those of the untraded tree.

**1. A test's pattern that names an ending by its letters** (2 failing tests, no `review` line). `src/grammar/claims.test.ts` holds `/(?:ln|[lmn])(?=x?$)/` (192), `/x.*ln$/` (359) and `/ln$/` (362). On the traded tree the ending of one of a name is `nl`.

- *a gap that names an ending puts the fill's word on it…* (185, from `86560cfa4`): *62 of 585 tried break it: 62 by the solver says unknown, as `zowanl vowuron. zowar vehohen.`*
- *the words tried are those the sentence speaks of* (330, from `2155f7d69`): `calls("subject", "nameInstance").includes("zazozoxazozonl")` is false.
- The third pattern (362) would have passed for the wrong reason: nothing ends in `ln` any more.
- `lint form literals` fails on such a pattern in code (`/[lr]$/`). Work out why it passes these three, and whether it should name them; the retie may list them instead.

**2. An `on` in a row line that a test quotes** (1 failing test, no `review` line). `scripts/lib/guess-test/ask.test.ts` (44, from `b5fd4447f`): `"    form on / en = as-said | job asSaid | set overlay.saying"` keeps its `on`, while the test's own `"on"` moves to `"ol"`. The line's `review` names `en` alone. The `on` of line 47 is listed, and needs the same hand edit.

**3. A syllable hint whose word is not in the same text** (2 rows, 3 hints). `src/grammar/hooks/joined.ts` 866 (*o-wu-ro-lul*) and 868 (*guo-xu-vu-vul*, *guem-xo-hol*). `respellDerived` (`src/retie/derived.ts`) reads a hint by the words that its own text spells, and these two `says` spell none. The retie's log says that the page's agent summary moved (`hook-compounds.md` 33 and 132), and it did; then `grammar-rows -- --render --write` wrote the old hint back from the row. So the summary contradicts the page's own prose, which moved.

**4. The IPA of a stressed word in a line** (1 row, 1 page). ``"`azozon` /ˈä.zo̞.zo̞n/"`` in `src/grammar/sounds.ts` (174), and through it the summary at `phonology.md` 133; and `phonology.md` 139, `` `azozon` / ˈä.zo̞.zo̞n /, `odozel` / ˈo̞.do̞.ze̞l / ``. A learner sees the second. `IPA_WORD_RE` wants no space inside the slashes, and its match is looked up whole, with the mark ˈ on it; only a whole line of IPA allows for the mark.

**5. A bare ending with the plural `x`** (9 lines). `-nx` in the `why` of `src/grammar/dependents/stand-in-vowels.ts` (708, 715, 727, 797), `src/grammar/joins/verbs.ts` (617, 620, 632) and `src/grammar/speech/tone.ts` (341), and `-lx` in the `classNote` of `src/grammar/plurality.ts` (25). `endingMoves` (`src/forms/retie-source.ts`) holds the endings alone. A bare `-n` in a `why` is on a `review` line.

**6. The notes of the two word lists in `data/`** (73 rows). The retie respells the form columns and reads no other.

- `data/lexicon-overlays.csv`: 45 `mnemonic` cells, 30 of them with `a+n` and its like (*set join a+n as verb*) and 15 with an ending (*-l makes it the only door*), and 8 `definition` cells (*-l not expected to change back*).
- `data/lexicon-compounds.csv`: 20 `mnemonic` cells (*walk cited -l plus in is enter*).
- The flashcards and the lexicon search read the `mnemonic`, so a learner would see the old ending beside the new form.

**7. An ending written after a payload, or after a gloss label** (9 lines).

- `docs/meta/glosses.md` 515 and 521 (`z<Sam>n z<Lea>n zol g<big>l`), `src/grammar/spans/core.ts` 628 (`d<kimchi>l`), and `PoS<…>n` in `docs/meta/grammar-docs.md` 429 and `docs/meta/translation-exercises.md` 64.
- `docs/meta/glosses.md` 208, 210, 211 and 213: the wrong labels of the table (`z-ugobo(speaker)-n`, `z-speaker-n`).
- **Wrong today, with no trade:** nothing is written after a payload's closing `>` ([loans](../../grammar/beginner/spans.md#loans)), and the parser refuses `z<Sam>n z<Lea>n zol g<big>l`, while `z<Sam> z<Lea> zol g<big>` parses. So correct those four lines on the pages; `d<kimchi>l` is a wrong form on purpose.

**8. A test's template that writes an ending's letter** (10 lines). `` `z${stem}l vowurol.` `` and its like in `src/parse/lexicon-check.test.ts` (32, 34 to 37, 39, 43), `src/core-vocabulary.test.ts` (65, 114: `${CLOSED.swan}n` beside *Azozon*) and `scripts/lib/claims-solver.test.ts` (77). Each passes on the traded tree, though it then tries another ending than it means. `retie.md#closed-forms` says that such a word takes its ending from `onEnding`; nothing checks it in a test.

The scan counts 106 lines the retie changed that keep an old form with no `review` line, beside the tenth run's 8: 2 page summaries of 3, 3 of 4, 8 of 5, 73 of 6, 9 of 7, 10 of 8, and the line of 2. Six more lines it left whole: the 2 rows of 3, `plurality.ts`, and the 3 patterns of 1. Only the lines of 1 and 2 are known to be newer than the tenth run; those of 3 to 7 that were looked up stood in its tree too, and its scan did not count them.

Not gaps: comments, endings in bold with no backticks, a page with a `retie: skip` line, the records of past text (`src/grammar/agent-rulings.tsv`, `docs/backlog/agent-decisions.tsv`), generated files (`src/generated/english-helper-baseline-items.json`), Markdown outside the walked folders, ids and links (`#always-hual`), names of variables and of noise entries (`azozon-says-so`), and the letters *l* and *n* as sounds.

## Definition of Done

- On a tree where `concrete` and `named` are traded and the retie has run, shown once in a scratch worktree, `src/grammar/claims.test.ts` and `scripts/lib/guess-test/ask.test.ts` pass with no hand edit, or each literal of theirs that needs one is on a `review` line.
- A pattern in a test that names a moved ending by its letters is found: by `lint form literals`, or on a `review` line.
- A syllable hint in a row moves with its word though the text does not spell the word, or is on a `review` line, and the rendered agent summary agrees with the page.
- The IPA of a stressed word in a line moves with the word, with and without a space inside the slashes.
- A bare ending with the plural `x` is treated as the bare ending without it.
- The `mnemonic` and `definition` cells of the two lists in `data/` move with their forms, or are on a `review` line.
- An ending after a payload or a gloss label is on a `review` line, and the pages of 7 show the current spelling.
- The templates of 8 take their ending from `onEnding`, or a check names them.
- Tests hold one case of each. The existing tests of `src/forms/` and `src/retie/` pass with no assertion dropped, and `docs/meta/procedures/retie.md#closed-forms` states what moves now.
