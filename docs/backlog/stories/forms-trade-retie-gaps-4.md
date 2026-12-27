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
Written on 2026-12-26 by the trial of `forms-tree-trade-trial-4`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the sixth run found left. The oracle passed with no case changed, and the build failed in `grammar rows` (of the trade alone) and `test`, where 7 tests in 5 files failed of the four gaps below. With each lifted by hand, the build and the whole suite failed of the trade itself only. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`; the code is `src/forms/retie-source.ts` and `scripts/lib/retie-forms.ts`.

- **A word that is English too, in a template with a payload gap.** `src/generic-ui/filesystem.test.ts`, line 105: `` `yol dual gavonal gwedovonal bl<${folder}> vanalayebel.` `` becomes `` `yon dual gavonan gwedovonan bl<${folder}> vananayeben.` ``: every word moves but `dual`, with no `review` line. The same sentence as a plain string (`SCENE`, two lines above) moves whole. 3 tests fail: *is found with one list that a rule allows …*, *is refused on silence …* and *is held to a ban over files …*. `scripts/plan-files.test.ts`, line 117, has it too (`` never(`dual gwedovonal bl<${join(folder, "notes")}>`) ``), and *stops the read of an approved plan, in each spelling of the path* fails. From the code, not traced: each part of a template is read alone, the part that ends in `bl<` is no text the old grammar reads whole (`readingOf`), and `respellLoneWords` then leaves an English-spelled word.
- **A literal whose words all stand between `« »`.** `scripts/plan.test.ts`, line 152: the last part of the template `` `  it waits until ${when}: «blazurom grabal»` `` stays, with a `review` line for `«blazurom` and none for `grabal»`. *with only a long wait left it ends and says when to go on …* fails. From the code, not traced: `readingOf` takes the part as Ageben, so it goes to `respellWords` with its marks on, where only a text of another kind has a text between `« »` respelled as a sentence.
- **A hook of two letters alone in engine code.** `src/truth-check/pairs.ts`, `replaces`: `/ el /.test(says)` finds *instead* by its letters. The retie leaves it with no `review` line (`SHORT_HOOK_RE` says that one alone is *only listed*), though it moves `/ blarl /` and `` `{${gap}} vul` `` in the same file. *\*instead\* replaces every item of an and-list …* (`src/truth-check/pairs.test.ts`) fails. The code should name the hook by its job, as [naming a form by its job](../../meta/form-tables.md#by-id) has it. No lint finds it: `lint form literals` checks members of three letters or more, and a regular expression only when it lists endings.
- **A test that holds both spellings and is walked.** `scripts/lib/design-search/oracle.test.ts`, *judges a trade of word endings the same on each kind of word …*: its pairs hold each sentence before and after the trade, and the retie respells both sides, so a compound, a hook compound and a hooked join come out in a spelling of neither tree (`vananayebel`). The stems it expects to split two ways split on the untraded tree only. `FORMS_SOURCE_SKIP` leaves out `src/forms/` and `scripts/lib/retie-forms.ts` for this reason, but not this test.

**Each of the four was written after the fifth run began** (`d8ca5345c`, 2026-12-26 12:58), so that run could not find it: `ce3642f61` and `9f10c348f` (`plan-files`), `6b07fb595` (`plan-resume`), `74b8b4f09` (`rulings-lists-before-instead`) and `883743f08` (`forms-trade-oracle-compounds`, a gap story of this series). The next run will find what lands after this one in the same way. `ageben-marked-in-test-literals.md` holds the general change.

## Definition of Done

- A template's text around a payload gap is respelled as the same text in a plain string is, an English-spelled word of it too, or that word is on a `review` line. A test in `src/forms/retie-source.test.ts` holds one with `dual` before `bl<${…}>`.
- A literal, or a template's part, whose only words stand between `« »` is respelled as a sentence. A test holds one.
- `replaces` in `src/truth-check/pairs.ts` finds *instead* by its job, and a hook of two letters alone in a literal or a pattern of engine code is on a `review` line. A test holds one.
- The oracle test passes on the untraded tree and on one where `concrete` and `named` are traded and the retie has run, with no assertion dropped.
- The 7 tests named above pass on that traded tree, shown once in a scratch worktree.
- `docs/meta/procedures/retie.md#closed-forms` states what moves now, and `npm run engine-diff -- --diff` reports no difference.
