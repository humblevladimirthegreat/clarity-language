**Status:** IN PROGRESS, 2026-12-18, phase 1 done

**Landable cut:** C6: D1, D2, D4, D6, D7 and D9 hold through it (C3's committed part is green and changes no default reading).

## Work map

- D1 (the drill respells a resume and a holder compound with its member): C1, holds.
- D2 (an overlay word read as its job's code, the realizer spells it in the given inventory): C2, holds.
- D3 (a discourse hook, a point-back hook and a pronoun read as their job's code, spelled in the given inventory): C3, open (point-back hooks hold; one pronoun case and the discourse hooks' time joins left).
- D4 (`yel thur zazozon vowurol.` realizes with no `gap noSpell edge:force`): C4, holds.
- D5 (`npm run forms -- --drill` reports every set of the two data files row-driven, `src/forms/drill-baseline.json` saved from it, `forms --help` current): C5, open.
- D6 (parser, reader, solver and realizer run on a given inventory, the default when given none): C6, holds.
- D7 (a test runs two inventories in one process, after each other and interleaved, solver included): C6, holds.
- D8 (`npm run engine-diff -- --diff` gives zero differences): C5, open: checked at each phase's end; on 2026-12-18 its one difference is D4's own fix (see *Decisions settled*).
- D9 (`npm run verify -- --changed` passes): C5, checked with every cluster; passes at phase 1's end.

- C1 (D1): landable.
- C4 (D4): landable.
- C2 (D2): landable.
- C6 (D6, D7): landable.
- C3 (D3): landable at each green commit; its rest is the two cases below.
- C5 (D5, D8, D9): landable.

## Done items that hold

- D1: C1 (`0d2502946`), `src/forms/respell.test.ts`; drill: `closed.linker` row-driven.
- D2: C2 (`096af6cbb`), `src/forms/drill.test.ts` (*reads a traded overlay word as its job's code*); drill: every `overlay.*` set row-driven or no-trade.
- D4: C4 (`ede4eee07`), `src/realize/frames-stance.test.ts`.
- D6, D7: C6 (`59bbd14b8`), `src/forms/inventory-isolation.test.ts`, 5/5, no leak.
- D9: `npm run verify -- --changed` PASS after C2 and after C3, C6; phase 1's full verify then failed only `src/round-trip/trip-cache.test.ts`, fixed in `e73ad2269`.

## Closed files

- `src/realize/frames-stance.ts`
- `src/realize/frames-stance.test.ts`
- `src/round-trip/trip-cache.test.ts`
- `src/forms/inventory-isolation.test.ts`

## Clusters left

1. C3 rest (D3). Two cases, from the C3 leaf's drill (`closed.pronoun` 1/504, `closed.discourseHook` 16/527, `closed.pointBackHook` row-driven):
   - **Pronoun resume `topicOfTopic`.** `xazozon zalen baler vayebel.` → `xazozon zawan bawar vayebel.` is accepted where the default rejects `topicOfTopic`. The row checks one word alone (root `ale` + `-r`); a resume of a traded pronoun keeps the traded stem, and in this trade `awa` is the stem of two pronoun spellings (`awan`, `awanx`), so the resume's code shows only from its antecedent. Settled below: the resume takes its bound antecedent's code root, with the check after binding. Files: `src/parse/resolve.ts`, `src/parse/classify.ts` (`pronounShape`), the `topicOfTopic` check (`grep -rn topicOfTopic src/parse`).
   - **Time joins.** All 16 `closed.discourseHook` differences come from `parser.TIME_JOINS` (`src/grammar/forms/time-joins.ts`): each bare restrictor is `same: parser.HOOK_EXTRA_NOUN.<job>`, so a hook trade moves `hal` / `wal`'s join with it (*never* becomes `am`), while the respeller leaves restrictors alone: `bareRestrictor` (`wal am …`) and `hookedJoinRestrictor` (`humxal`, `haexal`). Decide by the open decision below, then fix in `src/grammar/forms/time-joins.ts` (and run `npm run grammar-sets -- --write`, committed alone) or in `src/forms/respell.ts`.
   - Small fixes in files the branch changes: `isSpanHook`'s unused `inventory` parameter (`src/parse/hook-jobs.ts:73`); `respellWord`'s slot-trade path writes a full `-l` hook where the hook's letters equal its value, while the hooked-join path writes it short (`src/forms/respell.ts`): make them agree.
   - Check: `npm run forms -- --drill closed.discourseHook closed.pointBackHook closed.pronoun` (about 2 minutes), the tests the change touches, `verify --changed`, `engine-diff --diff`.
2. C5 (D5, D8, D9): the full `npm run forms -- --drill`, then `--save` `src/forms/drill-baseline.json`; rewrite the `forms --help` text (`scripts/forms.ts:29`, *every other set has no engine input yet that takes one*) to say the drill runs every set's traded inventory through the engines; `engine-diff --diff`; the full verify. The C6 test runs about 10 s cold (its `before` warms the parser and solver): if the test cost budget flags it, add its row to `scripts/lib/test-cost-allow.tsv`.

## Open files

- `src/forms/respell.ts`: the hook short-or-full agreement above.
- `src/parse/hook-jobs.ts`: `isSpanHook`'s unused parameter (`:73`).

## Facts

- `src/parse/word-codes.ts` exports: `actWordCode`, `actCodeForm`, `actCodeJob`; `overlaySetOf(kind)`, `overlayWordCode(kind, senseForm, inventory) → { stem, ending } | undefined`, `overlayKey(pos, senseForm)` (moved here, re-exported by `classify.ts`), `overlayCodeSpelling(pos, code, inventory, overlays) → string | undefined`; and from C3 `pronounWordCode` / `pronounCodeSpelling`, `hookWordCode` / `hookCodeSpelling`, `hookCodeKeyed`, `codeInventory`.
- `classify.ts`: `overlayCodeShape` in the `overlay` rule; `pronounShape`, `anchorPronounShape`, `hookShape` in `classifiedShapeIn`. Each keeps `raw`. Rows read the code's letters; job and gloss lookups read the word as written in `tables.inventory` (`raw`, or `hookCodeSpelling`). A range hook (`isSpanHook`, the span label) reads the code against the default inventory.
- `wholeStem` (`src/parse/resolve.ts`) strips an overlay word's written ending, and a written `-x` its code lacks, so a resume written on the traded letters finds its antecedent.
- The realizer writes a code through `spelledOverlayCode` in `leaf` (`src/realize/words.ts`), glossing a spelling the root index lacks (an `-r` overlay form) whole with `wordLeaf`; hook codes through `hookCodeSpelling` in `restrictorLeaf` and `hookFront`.
- `src/forms/respell.ts`: `respelledWords(text, from, to)` respells a content resume with its antecedent's stem (not a join on `-r`), a `/th/` holder compound's host (holder opens on `a e o u`), a hooked join's hook, and a holder's or lateral's pronoun anchor (`spellAnchor`).
- `src/forms/drill.ts` exports `tradedTables(set, cycle, ctx)`.
- Drill on 2026-12-18 at phase 1's end: every `overlay.*` set row-driven or no-trade; `closed.linker`, `closed.polar`, `closed.stance`, `closed.turn`, `closed.pointBackHook` row-driven; `closed.pronoun` 1/504; `closed.discourseHook` 16/527. `parser.*` sets are not the two data files' and stay as they are.

## Decisions settled

- **D8 and D4's own difference** (autonomous, high): `engine-diff --diff` shows one difference, `yel thur zazozon vowurol.` from `gap noSpell` to realized, which D4 asks for; D8 counts every other difference, so it holds with that one.
- **A range hook that shares a point-back hook's spelling** (autonomous, medium): the engine reads a range hook (`uer`, `aol`) by its code against the default inventory, and the respeller respells its range uses with the member, so a range stays a range wherever a trade moves its spelling; without it `closed.pointBackHook` kept about 3 collisions (`aor` between two same-role phrases).
- **A pronoun resume's code** (autonomous, medium): a bound resume takes its antecedent's code root, and `topicOfTopic` checks it after binding, rather than accepting the trade's ambiguity.
- **Time joins tied to the hooks** (autonomous, medium; for C3 rest to confirm against `docs/meta/grammar-tables.md#inventories`): recommended (a) give `parser.TIME_JOINS` its own `form` members, since *never* and *in* share letters by accident, not by job; (b) the respeller respells a bare restrictor with the hook it shares letters with. Take (b) if the inventories section says a `same` member is one spelling by design.
