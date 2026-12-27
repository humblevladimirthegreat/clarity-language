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
Written on 2026-12-27 by the trial of `forms-tree-trade-trial-6`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the eighth run found left. The oracle passed with no case changed. The build failed in 4 jobs: `grammar rows` and `test` of the trade alone, `claims` and `claims for the solver` of the first gap below. With that gap and the known witness fixed by hand, a second build failed in the 2 tests of the trade only. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`; the code is `src/forms/`.

**1. A word written round a gap.** A claim's frame may have its gap inside a word ([grammar tables](../../meta/grammar-tables.md#claims)): `d…l`, `x…l`, `z…nx`, `thudathel…`. The words beside it move and the ending after the gap, or the last letter before it, stays. `respellTail` (`src/forms/elided.ts`) reads only a word that starts with the gap (`…thal`). So `"zazozon vezuyol d…l zalazun vehohel."` becomes `"zazozol vezuyon d…l zalazul vehohen."`, where `d…n` is due, and the claim is tried on another word than its sentence speaks of. Each has a `review` line (*no word before the move or after it*).

- 37 frames: 28 in `src/grammar/dependents/stand-in-vowels.ts`, 8 in `src/grammar/pronouns/resume.ts`, 1 in `src/grammar/feelings/more.ts` (line 224). 22 claims fail: 19 in the job `claims`, 3 in `claims for the solver`. The other frames pass, on the wrong word.
- The failing text is of this kind: `4 of 4 tried break it: 4 by standInRole, as "xarl zalazul vehohen."`, `2 of 2 tried break it: 2 by standInEnding, as "zahelal vowuron hagebexazozorl."`, `4 of 4 tried break it: 4 by the solver says unknown, as "zazozol vezuyon darl zalazul vehohen."`
- They came with `claims-intermediate-first` (`7807f5027`, `3fd6c1666`, `910716070`), on the day of the seventh run.
- What the gap's words are is in the claim's own `fill`, which can say what the letters beside the gap spell. The letters alone may not: `l` after a gap is the concrete ending on `d…l` with a stand-in's vowel and `-r`, as on a compound.
- The same with a `{member}` gap, which gets no line and fails nothing: `d{member}rl` in `src/grammar/dependents/stand-in-vowels.ts` (lines 402, 406, 407) and `z{member}l` in `src/grammar/joins/lists.ts` (lines 95, 98).

**2. A word left with no `review` line.** No check fails on these. A scan of every line the retie changed found 16 literals in `src/` besides the 5 with `{member}`, and 16 lines of pages and sheets. All the cases of `forms-trade-retie-gaps-5` are now respelled or listed. Each kind below was run alone through `respellSourceForms` or `respellMarkdownForms` on the untraded tree, and gave no line.

- **A solver term in a row's `program`.** The sentence before it moves, the atom in the term does not: `` `dt("slot:adj",able(open,"guzemel"))` `` in `src/grammar/intention/ability.ts` (line 186), the same with `still(…)` in `src/grammar/residue/phase.ts` (107), `"el"` in `src/grammar/hooks/joined.ts` (498), and `varn(z(azozo), …)` in `src/grammar/dependents/stand-in-vowels.ts` (486, 500).
- **An English-spelled hook or restrictor with only English beside it.** Test titles: `src/interpret/solve.test.ts` (888: *huan marks its act …, and clashes with hal*), `src/realize/frames-occasion.test.ts` (26, 50). Row summaries: *al including* and *ol rather* in `src/grammar/hooks/discourse.ts` (416). On lines the retie left whole: the summaries *el instead* and *ul except* (483, 544), *hal only when / never* (`restrictors/core.ts`, 125), *yul prohibition* (`speech/turns.ts`, 560) and *-rl stand-in* (`dependents/stand-ins.ts`, 61), and the title of `src/parse/sentence-parser.test.ts` (32: *parses emphatic yul yul*).
- **A template's replacement:** `replace: "{pos}ol"` in `src/find/edits.test.ts` (130), beside `raw=ul`, which moves.
- **A wrong form.** The reject witness `~zazozon vowurol.` of `src/grammar/speech/tone.ts` (266) becomes `~zazozon vowuron.`: the word under the mark stays, and the page prints it so (`tone-marks.md`). In code spans: `zrawamoxolamal` and six more in `src/grammar/numeric-prefixes.ts` (262), `zwuzerl`, `arl` and three more in `src/grammar/pronouns/resume.ts` (620), `zragexual` and `zwazuduyexual` in `docs/meta/design-decisions.md` (220), though `unassigned-reserved.md` lists the last two.
- **A syllable hint.** `` `azozon` = *a-zo-zon* `` becomes `` `azozol` = *a-zo-zon* `` on the pages that teach the syllables: `phonology.md` (124, 128, 130), `phonotactics.md` (119, 130, with an IPA beside it), `hook-compounds.md` (132, 268), the sheet `sounds-spelling.md` (64, 65), and the rows of `src/grammar/sounds.ts` (153, 160, 277). A lexicon retie moves such a hint (`src/retie/derived.ts`); the closed-form retie does not call it.
- **Ageben that an English sentence quotes in “ ”.** *The phrase “zazozon vozuyel” is small* and *the name “onuren”* stay beside a respelled sentence: `spans-as-words.md` (131, 155), `say-people-places.md` (1385, 1387), the sheet `restrictors-spans.md` (175), `docs/meta/glosses.md` (427, 428). So does *told by azozon* in `docs/meta/structural-search.md` (75).

Not gaps: comments in source and in the solver's `.txt` fixtures, endings in bold with no backticks (**-rl**), and the files with a `retie: skip` line, all left on purpose. Endings that code writes by their letter (`` `z${name}n` `` in `src/solver-laws/cases.ts`, line 59) are the item of 2026-12-25 in `docs/backlog/follow-ups.md`.

The scan read a word as moved when the retie's own log moves it anywhere, and left out *on*, *an*, *then*, *than* and five more English words. On lines the retie left whole it looked for English-spelled words from a list of about 45 only, so there may be more.

## Definition of Done

- A frame with its gap inside a word is respelled with its claim, before the gap and after it, for `…` and for `{member}`, or is on a `review` line when its letters could be of two forms. Tests hold a stand-in's ending (`d…l`), a plural (`z…nx`), a letter before the gap (`thudathel…`) and `d{member}rl`.
- Each kind under 2 is respelled, or is on a `review` line that names the word. A test holds one case of each kind.
- The closed-form retie moves the syllable hint of a word it moves, as a lexicon retie does.
- English is still never respelled: the existing tests of `src/forms/` pass with no assertion dropped, and the story's report gives the count of the dry run's `review` lines before and after (3,085 at the eighth run).
- On a tree where `concrete` and `named` are traded and the retie has run, shown once in a scratch worktree, the jobs `claims` and `claims for the solver` pass, and each case named above is respelled or listed.
- `docs/meta/procedures/retie.md#closed-forms` states what moves now, and `npm run engine-diff -- --diff` reports no difference.
