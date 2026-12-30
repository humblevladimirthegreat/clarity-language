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
Written on 2026-12-29 from a trade of another set, made to see whether the trials of one pair were still finding anything: `openBack` (`ao` → `ae`) and `openFront` (`ae` → `ao`) of `form.vowelSeries`, in a scratch tree at `5e88d9350`. The fourteen runs of `forms-tree-trade-trial` and its successors all traded `concrete` and `named` of the word endings, so none could show what is below. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`.

**What carried.** The map moved 13 members in 4 sets (`form.vowelSeries`, `parser.HOOK_EXTRA_NOUN`, `parser.JOIN_SERIES`, `parser.SPAN_VOWELS`). The oracle changed no case (209,832 the same; 5,944 in its sweep, 682 skipped). Every step of the retie's `--write` ran to the section stamps (56) and the claim stamps with no hand edit, and both claims jobs passed. The stamps were confirmed in bulk, unread, in the scratch tree, now removed.

**What did not.** Three jobs of the build failed: `lint cheat sheets`, `lint ageben` and `test`, with 13 tests in 9 files. Line numbers are those of the untraded tree. A cause marked *not traced* was read off the failure alone: check it first.

**1. A generated table picks its series by letters.** A reader would learn the wrong words. `arityRows` (`scripts/cheat-sheet-blocks.ts`) compares a marker's `series=` with the spelling of each member, and the retie does not move a marker. So `<!-- generated: join-arity series=ao -->` in `docs/grammar/intermediate/rank-joins.md` (200), the table of *A, then B*, was written again as the table of *and/or* (`zaol` = *X is enough*). Both lint failures are on that page: 8 lines of `learning-order`, and `zaom` missing from the joins and hooks sheet. The four other markers with `series=` (`series=o|oe|ao|uo` and `series=a|e|ua|ue|ae|u`, each with `items=0` and `items=1`) pick by letters too, so there the two series trade tables: two in the same page (241, 288), which `learning-order` catches, and two in `set-joins.md` (154, 209), where no check fails.

**2. A closed word's `cue` names a series vowel bare.** In `data/closed-words.csv` the cues of *in fact* and *for example* (`goFurther`, `goFurtherOpen`, `instance`, `instanceOpen`) keep `` `ao` ≈ add, ranked upward `` and `` `ae` ≈ add one sample ``, while their forms and the page move. `respellNote` (`src/forms/retie-data.ts`) moves the bare endings of a note only. The flashcards show the cue. `src/closed-words.test.ts` (60) fails.

**3. A test names a series by its letters** (10 tests).

- `src/find/query.test.ts` (177, 256): `series=ao` and `locus=ae` in a query, beside words that move.
- `src/find/rewrite.test.ts` (99, its rows from 72): `series=ae:ao`, `locus=ae:ao`.
- `src/realize/details-place.test.ts` (39, 45, 51) and `src/realize/details-range.test.ts` (two tests, on `hookJob:span`): `series: "ao"` and `series: "ae"` in a detail made by hand.
- `src/flashcards.test.ts` (247): the pieces of `yaol`, a letter each.
- `src/forms/word.test.ts` (100): the `WORDS` table, whose hook *using* reads as *on*. `src/forms/` is not retied (not traced).

**4. A job of the English helper is named by its letters** (1 test, not traced). `src/english-helper/cases.tsv` (81) expects `reach:thae:angry`, and `analyze.test.ts` (34) finds *no thae job* on the traded tree.

**5. A stored hash changes with the spelling** (1 test, not traced). `src/knowledge/stored-hashes.test.ts` (26): *1 hashes changed and what they say did not: the canonical form or a sense changed*. An entry is written in morph gloss, which spells no series, so find which hash reads one. It may be of the trade itself.

**What fails nothing.** The leftovers list has 129 lines (26 that the retie changed, 103 left whole), and 37 more spelled as English. 22 of them name the heading id `route-ao`, and 45 are in one past record under `docs/plans/`. Read the rest once. A line that a learner or a user sees is in this story, and any other is not a reason for another story.

**No trial follows this story.** The pass of the full check that `ageben-marked-in-tests` adds trades this pair and the endings, and takes the place of the trial stories (the user's word, 2026-12-29).

## Definition of Done

- A `series=` of a `generated:` marker names its series by their jobs, an unknown job throws, and the tables of the untraded tree are the same as today.
- The retie moves a bare series vowel in a `cue`, or lists it on a `review` line, with a test.
- Each test of gaps 3 and 4 names the series by its job, or moves with the retie.
- Gap 5 has its cause named, and is fixed or listed under *What the trade itself breaks* in `docs/meta/procedures/retie.md#closed-forms`.
- On a scratch tree with `openBack` and `openFront` traded and the retie run, `npm run build` fails on nothing but what the trade itself breaks, each named in the phase report, and `rank-joins.md` keeps its table of *A, then B*.
- `npm run engine-diff -- --forms FILE` with `{ "trade": { "form.vowelSeries": { "openBack": "ae", "openFront": "ao" } } }` changes no case.
- The scratch worktree is removed, no next trial is written, and `npm run verify -- --changed` passes after the last edit.
