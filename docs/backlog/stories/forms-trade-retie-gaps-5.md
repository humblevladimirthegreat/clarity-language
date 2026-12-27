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
Written on 2026-12-27 by the trial of `forms-tree-trade-trial-5`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the seventh run found left. The oracle passed with no case changed, and the build failed in `grammar rows` (of the trade alone) and `test`, where 2 tests failed of the gap below and 2 of the trade. With the two lifted by hand, the build failed of the trade itself only. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`; the code is `src/forms/retie-source.ts`.

**One cause: an Ageben word left without a word about it.** When the old grammar does not read a literal whole (it holds a label, a sign or English), `respellLoneWords` reads each word alone. It passes over a word that is English too (`dual`, `hal`, `al`), and over one shorter than its `least` letters (4 outside a test). The words beside it move, it stays, and no `review` line names it, so the literal ends up in a spelling of neither tree. Each case below was run through `respellSourceForms` or `respellTextForms` alone, on the untraded tree, a few of them shortened: the word stays, and the call returns no line. Without its label or its `=`, the sentence of `write-plan` and that of `off-script` move whole.

Two cases fail a test:

- **A label before a sentence.** `src/plan/write-plan.test.ts`, line 79: `"give: zezuyon dual vewal hwuvul."` becomes `"give: zezuyol dual vewan hwuvun."`, where `duan` is due. *asks the gate about each step, goes round a ban, and names one that is in every way* fails. From `9d05d49b3` (`planner-search`).
- **Ageben words between signs and job names.** `src/interpret/read-reply.test.ts`, line 444: `"tholezem > hal, tholezem > joinSeries:not, joinSeries:not > hal"` stays as it is, where `han` is due. *says the sentence before denied, on its verb or its one predicate, under the reply's words* fails. From `a02a55e34` (`rulings-claims-hope-should`).

Seven more fail nothing, so no earlier run named them. A scan of the lines the retie changed found them, so a line it left whole is not covered, and there may be more:

- `src/game/off-script.test.ts`, line 38: `"=yol velobal dual dual gebogal."` keeps both `dual`. The test wants a line that fails to parse, and the mixed one fails too, for another reason.
- `src/generic-ui/host.test.ts`, line 123: `al` stays in `zwal al blwel`, in a text with `@ go.gives` in it.
- `src/grammar/hooks/core.ts`, the messages at lines 157, 185 and 225: the hooks written bare, `(oel uel ual uol aol)`, `(al uel el ul oel am em oem)` and `(al blohahal)`, keep their old spelling, though the backticked words of the same messages move. A person who makes the mistake reads these. In a row, the text outside backticks is read for no word at all (`isTest ? 3 : Infinity`).
- `src/grammar/speech/more-turns.ts`, line 93: `yol yel vabuvul dubogal zawan.` in a `noTeaching` reason keeps `yol yel`, of three letters each.
- `src/english-helper/cases.tsv`, line 76: `` `el blar` `` keeps `el` in a cell that is English around it.

The two failing literals reached `main` after the sixth run began; the other seven are older. `ageben-marked-in-test-literals.md` holds the general change for tests. It would not reach the rows' messages or the `.tsv` file.

## Definition of Done

- A literal or a cell in which an Ageben word stands beside one the retie would have to move, and which it does not respell whole, leaves no such word unsaid: a word that is English too, or a short one, is respelled, or is on a `review` line that names it. Tests in `src/forms/retie-source.test.ts` hold a label before a sentence, words between signs, a sentence after `=`, and a `.tsv` cell with a backticked hook.
- The hooks written bare in a row's `message` or `advice` are respelled, or the three messages of `src/grammar/hooks/core.ts` put them in backticks and move with them. A test holds one.
- English in a literal is still never respelled: the existing tests of `src/forms/retie-source.test.ts` pass with no assertion dropped, and the story's report gives the count of the dry run's `review` lines before and after (2,861 at the seventh run).
- On a tree where `concrete` and `named` are traded and the retie has run, shown once in a scratch worktree, the 2 tests named above pass, and each of the other cases is respelled or listed.
- `docs/meta/procedures/retie.md#closed-forms` states what moves now, and `npm run engine-diff -- --diff` reports no difference.
