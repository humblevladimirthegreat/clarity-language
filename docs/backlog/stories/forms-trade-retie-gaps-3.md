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
Written on 2026-12-26 by the trial of `forms-tree-trade-trial-3`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the closed-form retie still leaves. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`; the code is `scripts/lib/retie-forms.ts`, `src/forms/retie-source.ts` and `src/forms/witness.ts`.

- **Claim stamps.** The job `grammar rows` fails on 322 lines after the trade, 161 claimed sentences and word groups *not compared as it stands* and 161 stamps *of what is no longer there*, though the retie moved each sentence and its claims together. A stamp in `data/claim-stamps.csv` holds a hash of the sentence's words and its claims (`comparedNow`, `src/grammar/claim-stamps.ts`). The retie names the section stamps among what is left to run (`FORMS_REGENERATE`), and neither its last lines nor `retie.md` names these. Once the trial had confirmed them in bulk with `npm run grammar-rows -- --confirm-claims`, unread, the job passed. The fourth run did not report them: the job had other findings then.
- **A wrong form that a test quotes outside its row's `reject`.** The witness moves by its row's shape and the text beside it that repeats it does not. `src/grammar/check.test.ts` has `zragelxezuyen` in the `reject` of line 393 and still `zragelxezuyel` in the message it expects on line 394 (a `review` line). `src/grammar/render-reserved.test.ts` has it moved in the fixture on line 22 and not in the call on line 105 that looks it up, with no `review` line.
- **An Ageben word that is also an English word, inside `« »` in an English literal.** `src/plan/rehearse.test.ts`, line 150: *At most 1 call, and 1 call for each of «dual godozel»* becomes *«dual godozen»*, with no `review` line for `dual`. The marks quote Ageben, so every word between them is Ageben.

## Definition of Done

- After a trade, the retie says that the claim stamps are left to confirm, with the command that names them, and `retie.md#closed-forms` states it beside the section stamps. Whether a stamp may instead move with a sentence that only the retie respelled is a choice about how strong the check is: a phase that wants it raises it as a decision.
- A wrong form in a test's literal is respelled as the row's witness that it repeats is, or listed on a `review` line. A test holds a message that quotes a witness, and a bare literal.
- A text between `« »` in an English literal is respelled as a sentence is. A test holds one with `dual`.
- `docs/meta/procedures/retie.md#closed-forms` states what moves now.
