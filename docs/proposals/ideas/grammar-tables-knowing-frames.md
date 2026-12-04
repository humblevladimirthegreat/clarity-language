# Grammar tables: the knowing frames

**Status:** IDEA, 2026-12-04. The first batch of `grammar-tables-later-batches.md`, which names the knowing frames as the next family. The pilot's design and its decisions 1 to 7 stand (`executable-grammar-tables.md`). Carried from the user decision of 2026-12-04 on `grammar-tables-later-batches.md`: the plan is an [audited run](../../meta/procedures/proposals.md#audited-runs).

**Decisions:** *audited*

**Related:** [knowing.md](../../grammar/beginner/knowing.md), [evidentiality.md](../../grammar/intermediate/evidentiality.md), [holder.md](../../grammar/intermediate/holder.md), [dated-channel.md](../../grammar/intermediate/dated-channel.md), [universality.md](../../grammar/advanced/universality.md), [usually-vs-must.md](../../grammar/advanced/usually-vs-must.md); [grammar-tables.md](../../meta/grammar-tables.md) ([families with rows](../../meta/grammar-tables.md#families), [changing a family with rows](../../meta/grammar-tables.md#changing)), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md); `src/grammar/holder.ts`, `src/grammar/say.ts`, `src/grammar/may.ts`, `src/grammar/types.ts`, `src/parse/constructions.ts`, `data/word-slots.csv`; `grammar-tables-later-batches.md`.

## Problem

The hooks and the joins live in rows the engines read. Of the knowing frames, only three pieces do: the holder seams (`holder.ts`, which judges holder.md), the say words (`say.ts`) and MAY's pair exceptions (`may.ts`), the last two with no judged page. The rest of the family is still parser constants, `constructions.ts` entries, hand rows of the classification table and solver code. So a change to a channel, to a mood on one adjective or to a dated channel is a code change with no cite and no witness, and nothing checks an *always* or a *never* on five of the family's six pages.

Measured 2026-12-04 with `npm run grammar-rows -- --page PAGE`:

| Page | H3s | Ids anchored on it | Named by no row |
|---|---|---|---|
| knowing.md | 5 | 13 | 13 |
| evidentiality.md | 9 | 27 | 25 |
| holder.md | 4 | 45 | 10 |
| dated-channel.md | 3 | 3 | 3 |
| universality.md | 2 | 34 | 34 |
| usually-vs-must.md | 3 | 4 | 0 |
| **Total** | **26** | **126** | **85** |

## Sketch

One family, `knowing`, over those six pages, through the five steps every batch takes (`grammar-tables-later-batches.md`, *Sketch*): write the rows with witnesses and cites and move the family's unassigned entries into reservation rows; switch the parser, the scope stage, the reader and the solver to read them, with `engine-diff` 0 and `sweep` unchanged; judge each absolute on the six pages once; log every difference between page and engine and change no behavior; render the blocks on the pages.

What this family holds that the hooks and joins did not:

- **Overlays more than closed sets.** The channels, MAY and the unpicked content are overlays on a `/th/` or `/w/` word (`overlay:evidential:th`, `overlay:may:th`, `overlay:unpicked:w`), so most rows are word rows and frame-family rows, and few are placements. universality.md alone has 29 construction ids, one per mood on an adjective.
- **Pair rows.** 39 of holder.md's 45 ids are pairs, and 29 have rows already. The 10 still open each pair the notional with another frame (the mirative, a sake, *contrary to*, a say word, an intention, ability, phase, residue, an occasion, a binder), and the notional is taught on [notional.md](../../grammar/intermediate/notional.md), a sitting of residue-and-former.md.
- **Solver rows that are code.** `pilot-ruling-leftovers.md` built solver rows 53 to 59 for the holder and the frames under it (a second channel, an attitude, PLAN, WANT and DECISION, a motive, *although*, the *or* rows in a view). Each was code in `src/interpret/`, not a table change. This batch records what those rows do and cites them; it adds no solver row.

Expected size, from the first families (hooks 70 rows over 9 pages, joins 129 over 11; 28 differences over 18 H3s): 60 to 90 rows, and 35 to 40 differences between page and engine over the 26 H3s. A difference is planned as a row plus a predicate or a field, since only one of the pilot's parser rulings turned out to be a row change alone.

Lessons the plan takes from the last two runs (`tips-from_pilot-ruling-leftovers.md`): one solver or reader row per unit, and the realizer on the list of any unit that changes what the reader gives.

## Open questions

1. **Where the family ends.** holder.md's pairs name the notional, the mirative and *contrary to*, and the say words are taught on [contrary-to.md](../../grammar/intermediate/contrary-to.md), all sittings of residue-and-former.md. Options: (a) the six pages of knowing.md only; (b) those plus residue-and-former.md and its four sittings, as a second family in the same batch; (c) one family over both. **Recommendation: (medium)** (b): two families matched one plan of eight phases in `grammar-tables-first-families.md`, and all 10 of holder.md's open pairs get their other side, the notional, in the same batch. Not (c): a family is the rows that share an inventory or a frame family, and residue and phase share neither with the channels.
2. **Whether `holder.ts`, `say.ts` and `may.ts` move into a `knowing/` folder.** Options: (a) a folder `src/grammar/knowing/` with files by rule group (channels, holder, MAY, moods, dated channel), the three files moved in with `git mv`; (b) leave the three files as families of their own and add the rest beside them. **Recommendation: (high)** (a): it is the file division the pilot chose (its decision 6), and `say.ts` and `may.ts` then get a judged page.
3. **Where this batch's differences are ruled.** `grammar-tables-later-batches.md` recommends a proposal of their own, as `pilot-ruling-leftovers.md` was. In an audited run the orchestrator settles most of them. Options: (a) a second proposal after this one, written from the logged differences; (b) a last phase of this plan. **Recommendation: (medium)** (a): the batch keeps its one check, that no output changed, and the audit reads one list of rulings.
4. **The pairs the solver leaves.** holder.md has rows that say `noRow` over the mirative, *contrary to* and ability. Options: (a) keep each as a `noRow` pair row with its cite, and log the missing solver row as a difference; (b) build the solver rows here. **Recommendation: (high)** (a): a new solver row changes an output, which this batch never does.

## Not yet

The rulings on what this batch logs; any new solver row; the realizer's rows (`grammar-tables-realizer.md`); the word grammar read from rows (`word-grammar-from-rows.md`).
