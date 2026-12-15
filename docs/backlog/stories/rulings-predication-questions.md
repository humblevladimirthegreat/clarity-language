---
{
  "epic": "grammar-rulings.md",
  "after": [
    "rulings-clause"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 5,
  "defer_until": null
}
---
Predication, the questions and the fill-ask roles settled on their rows: each item of `grammar-rulings.md#predication-questions` by the rule it names, worked as `grammar-rulings.md#how` says, with decisions 5 and 8 of `grammar-rulings.md#decisions` built as settled. After `rulings-clause`, which changes the `gPackage` key pattern item 4 sits beside.

**Why `xhigh`:** items 5, 7, 9 and 13 change what the parser accepts in questions and replies, and rule 1's intuitive branch on item 9 is a judgment the owner makes and logs.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 1 (rule 3): `reserved.identityPlural` is `allowed` with the reading of `gorelx`, or `closed` and the parser rejects it.
- Item 2 (rule 3): `reserved.identityEnding` is a reservation of a reading, with `noSpelling`.
- Item 3 (rule 4): `zalazun gorel zazozon.` and `zalazun gorel dazozon.` are reject witnesses of the rows that raise them, and `reserved.identityLabelLetter` no longer stands in with `noWord`.
- Item 4 (Text): `sentence.gPackage.B` and its key are anchored on one section.
- Item 5 (rule 3): `yel xazozon.` is rejected, a reject witness of `reserved.topicOnlyQuestion` under D-31.
- Item 7 (rule 1): `yel zar vowurol. zar.` is rejected, or the page allows it and it is an accept witness.
- Item 9 (rule 1): `yel zazozon dar vayebel.` is rejected, or `questions.md#fill-all` allows it and it is an accept witness, logged as *Decided by agent*.
- Item 12 (rule 6): a lone `vul` reply traces `reading.shortReply`.
- Item 13 (rule 1): a reply does not reach past a quote, with a witness that shows it.
- Item 14 (Text): D-80's advice shows `wal guzemel.` after a sentence.
- Item 15 (rule 2): Fix it 1 of `questions.md#beginner-fix-it` teaches its meaning error, and its marker matches what the parser does.
- Item 16 (Text): `reading.bareQuestion`'s summary names `yel.` / `yem.`.
- Decision 5 (`grammar-rulings.md#decisions`) is built: `yal`, `yol` and `yul` check-backs read as their act applied to the answer, and `polar-inventory.md#check-backs` teaches them.
- Decision 8 (`grammar-rulings.md#decisions`) is built: a one-noun citation answers any blank whose role it can fill, with `reading.blankAnswer`.
- `npm run grammar-rows -- --check` passes for `src/grammar/predication/`, `src/grammar/questions/` and `src/grammar/fill-ask.ts`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled; item 6 is confirmed unchanged.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
