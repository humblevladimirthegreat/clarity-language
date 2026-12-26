---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-25 by the trial of `forms-tree-trade-trial-2`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the closed-form retie still leaves wrong. It makes all of the failures of the build jobs `lint agent summaries`, `claims` and `lint ageben`, and all of `grammar rows` but the one `forms-trade-inner-endings` holds. The trial fixed one of each kind by hand on the traded tree, and those three jobs then passed. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`; the code is `src/forms/retie.ts`, `src/forms/retie-source.ts`, `src/forms/moved-text.ts` and `scripts/lib/retie-forms.ts`.

- **A row's quote of a page that shares its file name.** `walkForms` (`scripts/lib/retie-forms.ts`, `quoteReaders`, line 245) keys the respelled pages by `basename`, so a later page of the same name takes the earlier one's place: `cheat-sheets/roles.md` for `beginner/roles.md`, and `docs/backlog/ideas/grammar-simplification/joins.md` for `beginner/joins.md`. A quote of the lost page moves by its words alone and keeps its bare endings: *joinSeries.and [cite] joins.md#and-lists-a: the section no longer holds "Closed `-l`, as above, means these are the only items."* That is 10 of the job's cite findings, 3 of its truth rules and 3 claims (`src/grammar/joins/lists.ts`, `joins/clauses.ts`, `roles/core.ts`). `can-and-cant.md`, `feelings.md`, `numbers.md`, `thanks-and-sorry.md`, `tone-marks.md` and `word-reach.md` share a name too.
- **A quote that holds a link to a moved heading.** The page's link moves with the heading id and the quote's does not: *restrictor.always [cite] restrictors.md#listed-occasions-open*, whose quote keeps `[always](#always-hual)` where the page has `#always-huan` (`src/grammar/restrictors/core.ts:180`).
- **A claim's `said`.** A claim's `quote` moves with its page, and the `said` inside its `fill`, which repeats a part of that quote, keeps its bare endings, as `review` lines only. The job `claims` fails on 3: *limits the group standIn to {"said":"a stand-in on `-rl`" …}, and the sentence does not say "a stand-in on `-rl`"* (`src/grammar/residue/phase.ts`, `endings.ts`, `dependents/stand-in-vowels.ts`).
- **Reject witnesses.** A row's `reject` shows a wrong form, which no word grammar reads as what it is, so it is left as written or moves at its last letter alone, and stops showing the fault. `grammar rows` has 12 such findings: `hwuvan` (`reserved.sayN`) now parses, `zoxuan` (`reserved.hookedJoin.nEnding`) too, and `theyonazozon` became `theyonazozol` (`word.xFamily.holder`), which is right on the traded tree. The others are `vanalul`, `analul`, `vabamuel`, `vabaluel`, `zonxual`, `zoxarl`, `zolxual`, `zwazuduyexual` and `zolamalrawal`. Some have a `review` line; `vanalul` and `theyonazozon` have none, since the old grammar reads each as a word on an unknown root. A row with a `wordShape` names the part and the member of each letter of its own wrong form, so its witness can be respelled by that shape.
- **A witness with a capital.** `Zazozon vowurol.` beside `zazozon vowurol.` (`word.family.content`, `src/grammar/endings.ts:88`) moves its verb and not its name: *read differently*.
- **Elided words.** `…thal`, `…thel`, `…thol` and `…thul` (a sake's last letters, in `sakes.md`, `ought-for-a-sake.md`, `thanks-and-sorry.md`, `for-a-sake.md` and `cheat-sheets/why-allowed.md`) are `review` lines, left as written. They then read as a forward reach, so `lint ageben` reports 4 learning-order issues. The `…ul` of `join-limits.md:218`, `polar-inventory.md` and `set-joins.md` are left the same way, with no check that fails.
- **A formula of a hook compound.** The fence line `owurol + ul → owurolul` (`hook-compounds.md:52`) is a `review` line, *does not read as Ageben*: `lint ageben` reports `owurolul` as an unknown root.
- **Two tags that name the wrong one of two members spelled alike.** They are faults of the pages, not of the retie, and the trial counted them apart. `place-name-roots.md` tags the `n` that ends a root such as `azabana` as the ending `named`, in its prose and its table, where its own summary has `form.letter.alveolarNasal`: `lint agent summaries` fails once the two move apart. (The same sentence tags the `na` of `azabana` as `form.digit.nine`.) `numbers.md:86` tags the consonants of the digits 7 to 0 as the four endings, so the retied page lists them out of order.

## Definition of Done

- A row's quote moves with the page its anchor names, whatever other file shares that page's name, and a link inside a quote moves as the page's link does. A test holds a quote of each kind.
- A claim's `said` moves with the quote it repeats. A test holds it.
- After a trade, a row's reject witness shows the same fault as before it, or its row is named on a `review` line: none is respelled wrongly without one. A witness whose fault its row's `wordShape` states is respelled by that shape. A test holds a say word, a hooked join and a holder.
- A capitalized word, an elided word (`…thal`) and a hook compound's formula are respelled by their parts. A test holds each.
- The two pages' fragments carry the tag of the letter or syllable they name.
- `docs/meta/procedures/retie.md#closed-forms` states what moves now.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
