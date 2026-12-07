# NR: the **No row** lines stated after the P2 merge

## What changed

`prefer` stated on 20 rows in 12 files under `src/grammar/`, and 5 accept witnesses added (`overlay.obom.h`, `overlay.ewem.h`, `sentence.hUnitRule.H`, `sentence.bodyClause.Linker`, `token.linker`). Checks: `npm run -s round-trip -- --prefer` over the 12 files, 69 rows, 0 failing; `grammar-rows --check` and `--lint` at 0 on each file.

## Choices (19)

- Line 48 (R1) → `sentence.unit.zCoord` (`endings.ts`): `preferSlot: "before"`. `src/realize/claim.ts:bodyPieces:282`. `'zazozon dalazun vayebel.'` → itself, trip ok `claim`.
- Line 50 (R1) → `word.reading.number` (`numbers/roles.ts`): `preferSlot: "detailsBefore"` (beside its `realize`). `src/realize/details-adverb.ts:adverbDetail:17`. `'h_15,30 zazozon vowurol.'` → `zazozon h_15,30 vowurol.`, trip ok.
- Line 66 (R1) → `overlay.locative.h` (`relations/of-and-locative.ts`, set row, beside its `realize: "landmark"`), `overlay.obom.h` (same file), `overlay.eham.h`, `overlay.anem.h` (`relations/core.ts`): `preferSlot: "detailsBefore"`. `src/realize/details-relation.ts:relationDetail:34`. `'zalazun vowurol hohom blohol.'` → `zalazun hohom blohol vowurol.`, trip ok; `'zazozon vudurol hobom bleguval.'` → `zazozon hobom bleguval vudurol.` (added as `overlay.obom.h`'s witness).
- Line 79 (R1, its `hJoinClose` half) → `sentence.hCoordPart.hJoinClose` (`joins/verbs.ts`): `preferSlot: "stanceList"`. `src/realize/claim.ts:bodyPieces:167`. `'zazozon vowurol thahum blerulal thul.'` → itself, trip ok.
- Line 126 (R1) → `sentence.unit.gCoord` (`joins/lists.ts`): `preferSlot: "afterHost"`. `src/realize/terms.ts:adjective:376`. `'zodozel gonumul gelazem gal vowurol.'` → itself, trip ok.
- Line 100 (R1) → `sentence.sharedAfterJoin.gPackage` (`joins/lists.ts`, class row of `slot:adj`): `realize: "plainWord"`. `src/realize/terms.ts:plainWord:211`. `'zodozel zogozel zal gamahum vowurol.'` → itself, trip ok.
- Line 86 (R2, the `galam` part) → `overlay.alam.g` (`dependents/hinges.ts`): `preferSlot: "afterHost"`. The entry named the key's class row at line 172, `overlay.alam.h`, whose `halam` is not written after a host; `overlay.alam.g` has the same class key and is the `galam` construction. `src/realize/terms.ts:adjective:366` (`isTimeHinge`). `'zalazun dowurol galam blozulul vayebel.'` → itself, trip ok.
- Line 98 (R2) → `overlay.ewem.h` (`clause/core.ts`): `preferSlot: "detailsBefore"`, `realize: "likenessDetail"`. `src/realize/details-likeness.ts:likenessDetail:46`. `'zazozon hewem bladozal vowurol.'` → itself (added as a witness); `'zodozel vezuvel hewem blazozon.'` → `zodozel hewem blazozon vezuvel.`
- Line 99 (R2) → `overlay.orel.g` (`predication/core.ts`): `preferSlot: "afterHost"` (beside R1's `realize`). `src/realize/details-likeness.ts:relationWord:23`. `'zalazun danal gorel varuyol.'` → itself, trip ok.
- Line 55 (R4) → `sentence.turnWord.glAdj` (`clause/modifiers.ts`): `preferSlot: "beforeHost"`. `src/realize/acts.ts:described:82`. `'glonumul yodozel.'` → itself, trip ok.
- Line 101 (R6) → `sentence.hUnitRule.H` (`clause/modifiers.ts`): `realize: "plainWord"`. `src/realize/terms.ts:plainWord:186`. `'zazozon huronon vowurol.'` → itself, trip ok `unit:h` (added as a witness).
- Line 63 (R8) → `sentence.sharedAfterJoin.hUnitRule` (`joins/verbs.ts`), `sentence.gPackage.W` (`clause/modifiers.ts`), `sentence.sharedAfterJoin.gPackage` (as line 100): `realize: "plainWord"`. `src/realize/terms.ts:plainWord:186`. R8's probes.
- Line 121 (R7) → `sentence.vpItemUnit.dCoord` (`joins/verbs.ts`): `realize: "clauseVerb"`. `src/realize/terms-clause-verb.ts:clauseVerb:12`. `'zazozon vowurol dahelan vayebel val.'` → itself, trip ok.
- Line 96 (R7) → `sentence.bodyClause.Linker` (`speech/turns.ts`): `preferSlot: "linker"`. `src/realize/link-linker.ts:53`, placed by `claim.ts:toneMarked:322`. R7's probe.
- Line 129 (R7) → `sentence.bodyClause.Linker` (the `unit:linker` class row, turns.ts 387): `realize: "linkerDenial"`. `src/realize/lists.ts:linkerDenial:169`. `'zazozon vowurol. xun zahelan vowurol.'` → itself, trip ok (added as a witness).
- Line 114 (R8) → `token.linker` (`speech/turns.ts`): `preferSlot: "topic"` (earliest line; no line's anchor is the row's first cite). `src/realize/link-linker.ts:LINKER_LINKS:68`. `'xazozon zalen vowurol. xazozor zalen vehohel.'` → itself, trip ok (added as a witness).
- Line 115 (R8) → `token.linker`: `realize: "topicLeaf"` (earliest `realize` line). `src/realize/link-linker.ts:topicLeaf:23`. As line 114.
- Line 163 (R8) → `token.linker`: `realize: "topicLeaf"`, the value line 115 already states. `src/realize/link-linker.ts:topicLeaf:33`.
- Line 119 (R8) → `sentence.turnWord.W` (`speech/more-turns.ts`): `realize: "thingLeaf"` (beside R4's `preferSlot`). `src/realize/terms.ts:thingLeaf:114`. `'yazozor.'` → itself, trip ok `edge:vocative` (not added: the row is the describing `/w/` word, which `yazozor.` lacks).

## Fields (3)

- Line 99 (R2) → `overlay.orel.g`: `realize: "relationWord"`; the row holds R1's `realize: "beforeNounRelations"` (line 173).
- Line 137 (R6) → `token.linker`: `realize: "linkerNumberLeaf"`; the row holds `topicLeaf` (line 115).
- Line 144 (R8) → `token.linker`: `realize: "spellGloss"`; the row holds `topicLeaf` (line 115).

## Stays (27)

- Line 49 (R1): `slot:newMember` is a family `forms` entry (`joins/universals.ts` 259), no `prefer`.
- Line 71 (R1): `overlay:may:th`, `overlay:evidential:th` are family `forms` entries (`knowing/core.ts` 248, 246). Construction rows `overlay.may.th` (`knowing/may.ts`) and `overlay.evidential.th` (`knowing/channels.ts`) exist, unnamed by the entry.
- Line 77 (R1): `overlay:phasal:h`, `:phasal:th`, `:residue:h`, `:former_climate:h`, `:notional:th`, `:mirative:th` are all family `forms` entries.
- Line 79 (R1, its `joinSeries:u` half): family `forms` entry (`joins/verbs.ts` 461).
- Line 85 (R1): names a key range in `hinge.ts`, whose entries are family `forms`; no concrete row. The `overlay:clause_hinge:*:while` … `:after` class rows are in `dependents/hinges.ts` (104 to 172).
- Line 90 (R1): every key it names (`wordFamily:say`, `hookJob:zone`, `joinSeries:u:standalone`, `overlay:clause_hinge:th`, `lexReading:restrictor`, `overlay:may:th`, `joinSeries:ua`) is a family `forms` entry.
- Line 134 (R1): `lexReading:number:th` is a family `forms` entry with no construction id.
- Line 156 (R1): `wordFamily:say` is a family `forms` entry.
- Line 173 (R1): `slot:newMember` is a family `forms` entry (R1 stated the value on `overlay.orel.g`).
- Line 174 (R1): `overlay:stimulus:g` is a family `forms` entry (`sakes/core.ts` 24).
- Line 62 (R2): `joinSeries:ua` is a family `forms` entry.
- Line 120 (R3): family row of `force`; the recommended `sentence.clause.midJoin` needs the conductor's leave.
- Line 89 (R4): no construction row; `slot:th` is a family form.
- Line 140 (R4): a candidate only, not stated.
- Line 142 (R4): `unit:writingSpan` is a family form.
- Line 130 (R5): `edge:force` is a family form; the anchor's row is a rule row.
- Line 111 (R6): candidate only.
- Line 136 (R6): candidate only.
- Line 138 (R6): candidate only.
- Line 162 (R6): candidate only.
- Line 171 (R6): no row; `claim` has no class row.
- Line 70 (R7): `edge:force` is a family form.
- Line 83 (R7): `lexReading:restrictor` is a family `forms` entry (`restrictors/core.ts` 18).
- Line 92, line 97, line 157 (R7): no row.
- Line 127 (R7): `edge:force` is a family form.
- Line 146 (R7): the named row `joinSeries.a` (`joins/lists.ts` 35) is the and-list join word, not the asked adverb the choice places (`claim.ts:bodyPieces:203`, `hostsBlank`); `askedFirst` there would misstate the row.
- Line 155 (R7): the named class row of `unit:h` is `sentence.sharedAfterJoin.hUnitRule`, a shared adverb after a verb list; `askedFirst` holds only for an adverb hosting a blank (`claim.ts:bodyPieces:203`), a condition, not the row's place.
