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
    "tooling",
    "engine"
  ]
}
---
Written on 2026-12-28 by the trial of `forms-tree-trade-trial-8`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the tenth run found left. The oracle passed with no case changed. The build failed in 4 jobs: `grammar rows` and `test` (2 tests) of the trade alone, and the two claims jobs, `claims` with 20 failing claims and `claims for the solver` with 2, all 22 of the gaps below. Every one of those claims reached `main` after the ninth run began, with `claims-intermediate-rest` (`d3d6c6389`) or `claims-advanced` (`3b2f9fc02`). With each named line fixed by hand, both claims jobs and `grammar-rows -- --check` passed; no second whole build ran. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`. Line numbers are those of the untraded tree.

**1. A hook compound written up to its hook** (10 failing claims, and 5 lines that nothing names). A claim's frame gives the fused word's front and lets the fill bring the hook: `vowurol…`, `owurol…`, `zowurol…`, `gowurol…`.

- **Left as written, with a `review` line:** `src/grammar/hooks/joined.ts` 736, 740 to 743, 757, and 763 and 765 (`vowuron…`), and `src/grammar/reviews.ts` 52 and 53. After the trade each should have the other letter. The first claim's failure: *20 of 20 tried break it: 12 by no rejection id, as `zazozol dezahon vowurolaen.`; 8 by a word the dictionary lacks, as `zazozol dezahon vowurolan.`*
- **Why:** the grammar reads `vowurolal` as `v`, the one stem `owurola` and `l`. `spellFront` (`src/forms/elided.ts`) keeps the letters of a stem that the gap cuts, so it gives `vowurol`, while the letters before the gap, read as a word, give `vowuron`. `respellRoundGap` finds two forms and gives up. The whole word does move (`vowurolal` → `vowuronan`), since `stemMoves` knows where its join sits.
- **Left with no line at all:** `vowurolx…` (`joined.ts` 738) and `zvowurol…`, `gvowurol…`, `vvowurol…`, `vzowurol…` (745 to 748). These frames are refused, so no claim fails on them: they show the wrong form of the old spelling. No filler makes a word with such a front, and `respellRoundGap` then returns it unchanged as *no form*, which is meant for English (`when…`). `vowurolx` is a word by itself.
- Beside it, not the cause: `gapHolds` (`src/forms/retie-source.ts`, 213) knows a fill of hooks by `kind` or `group` `"hook"` alone, so `{ group: "gridHook" }` and `{ group: "stackedHook" }` count as any word.

**2. A root that a word group leaves out by its letters** (10 failing claims). `rootShaped` in `src/grammar/word-groups.ts` (157) leaves out `ale` *star*, because `alel` is a feeling tail too: `guwathalel` is a feeling word. On the traded tree the tails are `an` and `en`, so the root that reads so is `ana` *book*: *3 of 263 tried break it: 3 by accepted, as `zanan guwathanam.`* The claims are `src/grammar/roles/core.ts` 613 to 621, and 631, whose own fill names `ale` (*1 by sakeEnding, as `zanan guwathalen.`*). With `ana` in both places all 10 pass. The language has no fault here: a rule about letters is held as a root. Work it out from the forms (a root whose word is a feeling tail), or list it for review when a tail moves.

**3. A bare ending in a word group's phrase** (1 failing claim). `NO_GROUP` in `src/grammar/word-groups.ts` holds the phrase ``no `-n` `` (233), a quote of the page's *A `/th/` join takes no `-n`.* The page and the claim move and the phrase stays, with a `review` line: *says "no `-l`.", which names no group*. ``no `-rl` `` (217) and `` `-ln` word `` (166) stay the same way, and fail nothing today. `respellBareEndings` does this for a row's `message` and `advice` and for a test.

**4. A name in a foreign span beside the same name in Ageben** (1 failing claim, no `review` line). The claim at `src/grammar/spans/words.ts` 235 says that `glegon d[onuren]` and `glegon d<onuren>` mention one name. The first moves and the second stays, so *the solver says unknown, as `zazozol glegol d[onurel] vegugum.`* The rule that a name in a foreign payload stays is right for a real foreign word. Here the payload is the Ageben word of the same claim. `src/grammar/spans/core.ts` has two more, which pass but no longer compare one spelling: the pair at 257 (`d[azozon]`, `d<azozon>`), which `forms-trade-retie-gaps-7` counted as no gap, and the claim at 667 (`d<ogozel>`, `dogozel`).

**5. A test's array of endings** (nothing fails, no `review` line). `["l", "m", "n", "r", "rl"]` in `src/parse/enforce-rows.test.ts` (691) goes through every ending a plural join can take. On the traded tree the stand-in's ending is `rn`, so the test no longer tries it. The line is older than the ninth run. The rule of `forms-trade-retie-gaps-7` lists such a list only inside one text (*l, n, rl*).

The scan of the lines the retie changed counts 8 beside the ninth run's 37: the 5 fronts of 1 and the 3 foreign spans of 4, all in grammar rows, none on a page. The name labels and the other lines of `forms-trade-retie-gaps-7` all moved or were listed.

Not gaps: comments, endings in bold with no backticks, a page with a `retie: skip` line, the records of past text (`src/grammar/agent-rulings.tsv`, `runner/src/lib/backlog-clusters-fixture.txt`), Markdown outside the walked folders, the quote of `phonology.md` in `src/grammar/sounds.ts` (160), whose syllables the page's own `review` lines name, and the pair `dramolx…` and `dramonx…` in `src/grammar/numeric-prefixes.ts` (1162, 1163), two claims alike but for the ending, which trade places.

## Definition of Done

- On a tree where `concrete` and `named` are traded and the retie has run, shown once in a scratch worktree, `npm run claims` and `npm run claims -- --solver` pass with no hand edit.
- A hook compound's front before a gap (`vowurol…`, `owurol…`) moves with its join, and a front that is a word by itself or holds a moved form that no filler completes (`vowurolx…`, `zvowurol…`) moves or is on a `review` line. English before a gap (`when…`) still gets neither. Tests hold one case of each.
- The root that `rootShaped` leaves out follows from the feeling tails as the tree spells them, or a `review` line names it when a tail moves; the claim at `roles/core.ts` 631 likewise.
- A bare ending in a phrase of `src/grammar/word-groups.ts` moves as the page's does.
- A foreign payload that repeats an Ageben word of its own claim or pair moves with it or is on a `review` line. Any other foreign payload stays, and a test holds both.
- A test's array of bare endings that holds one the map moves is on a `review` line.
- The existing tests of `src/forms/` pass with no assertion dropped, `docs/meta/procedures/retie.md#closed-forms` states what moves now, and `npm run engine-diff -- --diff` reports no difference.
