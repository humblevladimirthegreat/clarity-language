# KN4: the holder's pairs with the notional, and the say-word reservations

Rows in `src/grammar/knowing/holder.ts` and `src/grammar/knowing/say.ts`. Each difference below is logged, not acted on: the row follows the engine. Repro lines run `node scripts/parse.mjs --check-lexicon` in the KN4 worktree; the worklist's witnesses printed as `m2.md` and the brief's probe say (rechecked, none changed).

## Rows written

- `holder.ts`: one pair exception `{ over: { anyOf: ["notional"], seam: true }, under: { anyOf: [the 10] }, rules: "noRow" }` on `holder.md#what-the-holder-covers` (names `mirative×notional`, `notional×sake`, `contrary×notional`, `notional×say`, `intention×notional`, `ability×notional`, `notional×phase`, `notional×residue`, `notional×occasion`, `binder×notional`), and `{ over: "holder", under: "notional", rules: "noRow" }` on `notional.md#follow-up-endings-notional` (names `holder×notional`). Both inert at run time: `pairFrame` marks only a channel or MAY host as the seam, and `translate.ts` leaves NOTIONAL with a holder before any pair lookup.
- `say.ts`: 5 reservation rows: `retiredDeonticRoot` (closed, D-46, predicate `enforceRetiredWord`), `saySpeaker` (closed, D-46, predicate `enforceSaySpeaker`), `sayHost` (closed, D-78, predicate `enforceSayHost`), `reserved.sayPlural` (open, rejection `pluralOnPos`), `reserved.sayN` (open, `noWord`); and the pair exception `say` over `contrary`, `data`, on `contrary-to.md#contrary-to-say` (RS2's row). The pair row is inert: `translate.ts` decides a say word over the zone by position (`sayOver`), not by `readingPair`.

## Differences (rows follow the engine)

### holder.md#what-the-holder-covers / notional.md#follow-up-endings-notional

1. **NOTIONAL as a seam host.** The notional family row is `seamHost` (scope stage), so the 10 *notional (seam) over X* pairs exist; holder.md never names NOTIONAL as a host and the parser rejects one: `zalazun theyumazozon vudurul.` → `ERROR theyumazozon: only an evidential or MAY stance takes a holder seam` (`holderHost`). Carried from `m2.md` difference 1.
2. **Missing solver rows (decision 4).** None of the 10 seam pairs nor `holder×notional` has a solver row: with a holder elsewhere, `zalazun theyomazozon theyum vudurul.` parses (`z-Alazun | th-CLUES-Azozon | th-NOTIONAL | v-departure`) and the solver leaves the reading (`translate.ts:634`, `frames.notional && frames.holder` → `frameCombination`, `noRow`). 11 pair ids, logged as one difference.

### permission-consent.md#consent

3. **`-x` on a say word.** The page states it flatly (*A say word takes no group ending `-x`: a group's say comes from a group in the clause.*), and the parser rejects it (`zazozon vowurol hwuvamx.` → `ERROR hwuvamx: -x is unused on /w/, /h/, /th/ …`, `pluralOnPos`), but the hand entry gives it **open**. The row keeps open, as the entry does; whether it is closed is for the audit.

## Coverage left

- `word.family.say` (construction id on permission-consent.md) is named by no row: not in this unit's items (family item 2 is the reservations).
- `unassigned-reserved.md` § *Say words* `Source:` link text names feelings.md, the target is permission-consent.md (`m2.md` difference 3, doc nit).

## PLACEMENT keys needed (orchestrator)

`npm run unassigned-rows` lists the five rows as unplaced. All go under § *Say words*:

- `"knowing|permission-consent.md#say-words": "Say words"` (`retiredDeonticRoot`, `reserved.sayN`, by `site`)
- `"knowing|permission-consent.md#permission": "Say words"` (`saySpeaker`, first cite)
- `"knowing|permission-consent.md#consent": "Say words"` (`sayHost`, `reserved.sayPlural`, first cite)

## Fields

| Rule | Missing | Rows held back |
|---|---|---|
| `retiredDeonticRoot`: `/th/` on any of three closed roots | a slot names one `root`; no field for a list of roots | 1 (predicate `enforceRetiredWord`) |
| `saySpeaker`: a bare `v` say word on `-m` in a statement with the speaker in the clause | no slot field for the say family's part; no scope or position for *a statement whose clause holds the speaker* | 1 (predicate `enforceSaySpeaker`) |
| `sayHost`: a hosted `bl-` word on a say word whose part is not `v` and whose reach has no `e` | no slot field for the say family's part or reach | 1 (predicate `enforceSayHost`) |
| `reserved.sayPlural`: `-x` on a say word | no slot field for the say family, nor for the group ending `-x` (`seam` is the holder or reach seam) | 1 (slot names `h` only) |
