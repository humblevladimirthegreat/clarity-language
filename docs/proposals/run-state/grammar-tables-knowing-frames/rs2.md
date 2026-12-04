# RS2: contrary-to and mirative rows (P2)

Rows in `src/grammar/residue/contrary.ts`: 2 families (`contrary`, `mirative`), 4 constructions
(`sentence.hookUnit.zone`, `sentence.hUnitRule.Held`, `overlay.mirative.th` over each ending, `directiveMirative`),
10 pair exceptions (16 pair ids, 6 of them anchored on both pages). `grammar-rows --check`: 18 rows, 0 findings;
`--lint` 0; `--page contrary-to.md` 13 ids and `--page mirative.md` 12 ids, 0 named by no row. Both pages are in
`prose.judged`: contrary-to.md 4 backed, 7 noise; mirative.md 1 backed, 5 noise; none pending.

Every difference below is logged, not acted on (decision 3 of the plan). Reproduce them all with
`node scripts/reading.mjs probe tmp/scratch/rs2-probe.txt` (18 cases; the case name is in brackets).

## Differences, page vs engine (rows follow the engine)

### contrary-to.md#contrary-to-stance

The page teaches `uom` and its stance on a command (*On a command, request, or prohibition, `uom` and its stance make a
reluctant or defiant order*), in a question (*In a question, `uom` and its stance stay yours and outside what is
asked*), and beside another stance (*A stance anywhere else in the clause still applies to the claim*). The scope stage
orders them; the solver has no row for the pair and leaves it:

- [contrary-command] `yol vowurol uom thagom.` and [contrary-question] `yel zazozon vowurol uom thagom.`: `left t:0.0 noRow edge:force`.
- [contrary-channel] `zazozon vowurol uom thagom thebam.`: `left t:0.0 noRow overlay:evidential:th`.
- [contrary-intention] `zazozon vowurol uom thebam thagom.`: `left t:0.0 noRow overlay:plan:th` (the intention slot fits alone, translate-holder.ts).
- [attitude-contrary] `zazozon theguyom vowurol uom thagom.`: `left t:0.0 noRow slot:th`.
- [contrary-sake] `zazozon vowurol uom thagom thudathum blalazun.`: `left t:0.0 noRow lexReading:sake`.
- [contrary-mirative] `zazozon vowurol uom thagom themem.`: `left t:0.0 noRow overlay:mirative:th`.

MAY composes ([contrary-may] `zazozon vowurol uom thagom thomam.`: `note t:0.0 overlay:may:th`, `holds(may(E))`), so
the family row has `composesWith: ["stance.may"]`.

### mirative.md#mirative

The page teaches MIRATIVE as a frame on the clause (*Put the `/th/` word `themem`, called MIRATIVE, on the clause.*),
in a question (*In a question, the surprise is still yours.*), beside a speaker attitude and beside a sake word. The
solver has no row for MIRATIVE (`Frames.other`, translate.ts):

- [mirative] `zalazun themem vudurul.`: `left t:0.0 noRow overlay:mirative:th`; every MIRATIVE sentence gives it.
- [attitude-mirative] `zazozon theguyom themem vowurol.`: `left t:0.0 noRow slot:th`.
- [mirative-sake] `zazozon themem vowurol thudathum blalazun.`: `left t:0.0 noRow overlay:mirative:th`.
- [force-mirative] `yel themem vowurol zazozon.`: `left t:0.0 noRow edge:force`. A directive is rejected
  (`directiveMirative`), as the page says.

### The `attitude×sake` pair (both pages' `remark` escapes)

Neither family is this file's; the row is a pair exception here (decision 4) until a batch writes the attitude or sake
rows. Probed before writing, as the brief asked: [attitude-sake] `zazozon theguyom vowurol thudathum blalazun.`:
`left t:0.0 noRow slot:th` (the attitude slot fits alone, translate-holder.ts). Alone, [attitude]
`zazozon theguyom vowurol.` is `note t:0.0 slot:th` and [sake] `zazozon vowurol thudathum blalazun.` is clean.

### contrary-to.md#contrary-to-holder

No difference: [held-plan] `zazozon vowurol uom theyomalazun thagom.` reads `against(E, plan(alazu))` (the
`sentence.hUnitRule.Held` row), and [held-channel] `zazozon vowurol uom thebamalazun.` is clean.

## Fields

1. The scope stage's commutes `contrary-stance` and `contrary-intention` (EXCEPTIONS, `src/parse/scope-profiles.ts`)
   have no field: a family row has no way to say it commutes with a whole family (`m3.md` Fields 1). The rows note
   them in comments.
2. The `contrary` family's `inShortReply: "carried"` comes from reading `carries` in read-reply.ts (the frame's word is
   the hook `uom`, not a `/th/` word), not from a probe.
3. What may follow `uom` stays the named predicate `isZoneStance` (classify.ts) on `sentence.hookUnit.zone`: no field
   states "a channel, PLAN, DECISION or WANT overlay, a say word with answer `u` or `o`, or an ordinary content root".

## Prose verdicts

- Backing cites added: the say-word *yes* sentence of #contrary-to-say on `sentence.hookUnit.zone` (with reject
  witnesses `uom hwuvam` / `hwudam` / `hwuzal`, `zoneKind`); *The holder covers only that pair* on
  `sentence.hUnitRule.Held`; the comparison-bar sentence of mirative.md on `overlay.mirative.th` (reject witness
  `zazozon th{member} zol bral vavurol.`, `barKind`, from `isBarStance`, classify.ts).
- Noise: readings of examples, advice, exercise answers, and the two sentences that restate a family's `remark`.

## Notes

- The plan counted 12 distinct pairs (`m3.md`); the rows hold 10 (16 ids, 6 anchored on both pages).
- The `stance` family row is KN1's (`knowing/core.ts`); `composesWith: ["stance.may"]` depends on it.

## For KN4: a say-word row in `knowing/say.ts`

contrary-to.md#contrary-to-say needs the order of a say word under the contrary frame. Today it is decided by position
in translate.ts (`sayOver`, with `frames.zone`). The row, not written here (`knowing/say.ts` is not this unit's file):

```ts
{ over: "say", under: "contrary", rules: "data", cite: { anchor: "contrary-to.md#contrary-to-say" } }
```
