---
{
  "epic": "grammar-rulings.md",
  "after": [
    "rulings-stand-ins"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 3,
  "defer_until": null
}
---
The sakes and restrictors settled on their rows: each item of `grammar-rulings.md#sakes-restrictors` by the rule it names, worked as `grammar-rulings.md#how` says. After `rulings-stand-ins`, whose hosted stand-in changes item 8's witness lands on.

**Why `xhigh`:** items 7 and 11 assign readings to reserved spellings or close them, which changes `unassigned-reserved.md` and what the parser accepts.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 1 (rule 1): a sake word with `-rn` is rejected by `sakeEnding`, and `-rl` / `-rm` follow the page's list of endings.
- Item 2 (Page): `sakes.md#word-shape` states that a sake takes no stacked stance vowel, and `sakeStackedVowel` cites it.
- Item 3 (Text): `sakeSlot` is anchored where its rule is stated.
- Item 4 (Page): the `barKind` entry lists the unmet, prescription and motive stances.
- Item 5 (rule 6): `theyomalazun` before `thagom` reads as Alazun's plan.
- Item 6 (Text): `har`, `her` and `hur` each trace their own restrictor job.
- Item 7 (rule 3): each bare `/w/` restrictor beyond the listed eight is `allowed` with its reading or `closed` and rejected.
- Item 8 (rule 4): a sentence after a restrictor is a reject witness of the hosted stand-in row, and `more-occasions.md#occasions-vs-a-dependent-when` a further cite.
- Item 9 (Text): `hel hael huel` and `hul` / `hum` trace the jobs `more-occasions.md#more-occasions` teaches, anchored there.
- Item 10 (Page): the example after *Open `hem` also allows or never* matches the parser's reading.
- Item 11 (rule 3): each bare `hel` … `haom` word is `allowed` with its reading or `closed` and rejected.
- Item 12 (rule 4, Page): `restrictors.md#unspecified-member-r` states that a two-vowel restrictor takes no `-r`, as a further cite of `reserved.stackedJoinResume`.
- `npm run grammar-rows -- --check` passes for `src/grammar/sakes/` and `src/grammar/restrictors/`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
