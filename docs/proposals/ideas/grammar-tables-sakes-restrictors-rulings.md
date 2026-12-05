# Rulings for sakes and restrictors

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-sakes-restrictors.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-spans-causation-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-sakes-restrictors/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-sakes-restrictors`; the **Differences** of `S1.md` to `S3.md`, `R1.md` to `R5.md`, `E1.md`, `E2.md`), `grammar-tables-later-batches.md` (*Left by the sakes and restrictors batch*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/sakes/`, `src/grammar/restrictors/`, [unassigned-reserved.md](../../meta/unassigned-reserved.md).

## Problem

The batch moved the sakes and restrictors families onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The differences below wait for a ruling before a row, a page or an engine changes.

Repro lines run `node scripts/parse.mjs` (a form and its gloss or error, with `--constructions` for the ids it traces).

## Sketch

By page and H3.

### sakes.md

1. **Word shape** (`#word-shape`), *The ending is `-l`, `-m`, or `-r` … and never `-n`*. `-rl`, `-rm` and `-rn` on a sake word are accepted and trace no `sake.ending.*` id; `sakeEnding` rejects **-n** only. `node scripts/parse.mjs --constructions 'zazozon vezuyol thuwatharl.'` → `z-Azozon | v-tell | th-competence-th-met`.
2. **Word shape**. A stacked stance vowel is rejected, and no sentence of the page says so; `sakeStackedVowel` is `open` (`no-reading`, in the ledger). `node scripts/parse.mjs --check-lexicon 'zazozon guwathaol.'` → `ERROR sakeStackedVowel`.
3. **Sake inventory** (`#sake-inventory`). No sentence of the H3 that anchors `sakeSlot` (*a sake form goes on `/ɡ/`, `/th/` or `/w/` only*) states that rule; the row cites `#word-shape` and `#personal-possession`. `node scripts/parse.mjs --check-lexicon 'zuwatham vowurol.'` → `ERROR sakeSlot`.

### bars.md

4. **Comparing against a stance** (`#bars`). The `barKind` hand entry lists the stances that set no value, but not the unmet, prescription and motive sake stances, which the engine also rejects as bars. `node scripts/parse.mjs --check-lexicon 'zazozon thobathum zol bral vavurol.'` → `ERROR barKind` (also `thobathem`, `thobathom`).
5. **Comparing against a stance**, line 44. The page reads `theyomalazun` before `thagom` as Alazun's plan; the gloss gives `th-CLUES-Alazun` beside `th-plan-itinerary`. Gloss only. `node scripts/parse.mjs --check-lexicon 'zazozon theyomalazun thagom zol bral vavurol.'` → `[z-Azozon | th-CLUES-Alazun | th-plan-itinerary | z-rank/more | b-later] | v-arrival`.

### restrictors.md

6. **Sometimes / anytime / some other time** (`#sometimes-anytime-some-other-time`). `RESTRICTOR_GROUP` keys on the series alone, so `har` *sometimes* traces `restrictor.onlyWhen`, `her` *anytime* traces `restrictor.set`, and only `hur` traces `restrictor.sometimes`. `node scripts/parse.mjs --constructions 'zalazun veruvol har.'` → `z-Alazun | v-run | h-sometimes`, `restrictor.onlyWhen`.
7. **On the following adjective** (`#on-the-following-adjective-w`). § *Restrictors* of `unassigned-reserved.md` reserves the bare `/w/` forms beyond `wal wam wual wuam war wer wur wor`; the parser reads every one. `node scripts/parse.mjs --constructions 'zazozon wel guzemel.'` → `z-Azozon | [w-when-one | g-sleepy]`, `restrictor.set`.

### more-occasions.md

8. **A whole sentence as the occasion** (`#occasions-vs-a-dependent-when`), line 48: no sentence can follow a restrictor as its occasion. The parser rejects it through the hosted stand-in rule, not a restrictor rule, so no id of this family names it (`prose.pending`). `node scripts/parse.mjs 'zazozon vowurol hal blarl zalazun veruvol.'` → `ERROR hal blarl: a hosted stand-in is blarl after a listed hinge, …` (`dependents.md#dependent-clauses`).
9. **Either when, and/or when, not when** (`#more-occasions`). The set words this H3 teaches (`hel hael huel`) trace `restrictor.set`, anchored on `restrictors.md#sometimes-anytime-some-other-time`; `hul` / `hum` (*not when*) trace `restrictor.sometimes`. `node scripts/parse.mjs --constructions 'zazozon vowurol herulal hanurul hel.'` → `h-when-one`, `restrictor.set`; `'zazozon vowurol herulal hul.'` → `h-not-when`, `restrictor.sometimes`.
10. **Either when, and/or when, not when**. The example after *Open `hem` also allows or never* glosses `zazozon vowurol herulal hanurul hem.` as `z-Azozon | v-walk | h-rain | h-not-when`, *Azozon walks, but not when it rains*; the parser reads both occasions and `hem` as *when one of them, open*. The page's example looks wrong. `node scripts/parse.mjs 'zazozon vowurol herulal hanurul hem.'` → `z-Azozon | v-walk | h-rain | h-night | h-when-one.open`.
11. **Ranked** (`#ranked-with-listed-occasions`). § *Restrictors* reserves the bare `hel` … `haom` words; the parser reads them all, the ranked `hol` / `hom` / `haol` / `haom` among them (the entry stays by hand). `node scripts/parse.mjs --constructions 'zazozon vowurol hol.'` → `z-Azozon | v-walk | h-when-ranked`, `restrictor.ranked`.
12. **At some time, without saying which** (`#unspecified-member-r`). No sentence of the page states that a two-vowel restrictor takes no `-r`: the H3 lists only `har her hur hor`. `reserved.stackedJoinResume` sits on `#defined-core-full`, which its hand entry linked. `node scripts/parse.mjs 'zazozon vowurol haer.'` → `ERROR haer: stacked join vowels take no -r …` (`joins.md#unspecified-member-r-phrase`).
