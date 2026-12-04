# R5: refit join-relations (P5b)

`src/grammar/join-relations.ts`. Checks after the refit: `grammar-rows --check` 0 findings (27 rows), `--page
join-relations.md` 29 of 29 ids named, `--lint` 0, `engine-diff --diff` 0 differences.

## Rows before and after

- Before: 26 rows, all written out. 2 token rows (`token.joinRelationG`, `token.joinRelationH`), 4 placement rows
  (`sentence.*.boundJoinTail*`), 20 overlay rows `overlay.<member>.<g|h>`.
- After: 9 written rows, 27 expanded rows.
  - Written: the 2 token rows, the 4 placement rows, 2 set rows `overlay.joinRelation.g` / `overlay.joinRelation.h`
    (`eachMember: true`, `memberId: "overlay.{member}.g"` / `".h"`, `reads.job: "fromMember"`), and the reservation row
    `reserved.wJoinRelation` (J2).
  - Expanded: the 2 token rows, the 4 placement rows, the 20 member rows `overlay.<member>.<g|h>` (the ids the parser
    and the coverage use, each with its member's job from `JOIN_RELATION_JOBS`), and `reserved.wJoinRelation`. No member
    row is written out: every member's fields are the same apart from its job.
- What moved in the refit:
  - Each set row has one witness with `{member}` (`zugedal g{member} bluwedal.`, `zazozon h{member} blalazun vowurol.`),
    the first witness every written row had.
  - Each written row's second accept witness and its `differ` pair (the member against a near neighbor, a cycle through
    the ten) are now on the token row of its letter, so no witness was dropped.
  - Each written row cited its own table row; the set rows cite the sentence over the table (*The ten vowels are the
    ones the list verbs have, and each gives one adjective and one adverb*). The anchor is the same
    (`join-relations`), so the class rows `overlay:join_relation:g` / `:h` keep their anchor. The read-by block of
    `join-relations.md` counts grammar row cites, so `page-readers --write` may change its count.
- Decision 2 fields:
  - `reads.attaches`: `noun` on `token.joinRelationG` and `overlay.joinRelation.g`, `clause` on `token.joinRelationH`
    and `overlay.joinRelation.h`. The engine supports this: `npm run -s reading -- 'zazozon han blalazun vowurol.'` puts
    the detail under the claim (`detail relation … han of blalazun`), and `'zugedal gan bluwedal vowurol.'` puts it on
    the noun (`z zugedal {relation … gan of bluwedal}`). No engine reads `attaches` today (only `render.ts`).
  - More than one cite: `token.joinRelationG` adds the sentence that allows the bare form (*After a join-relation you can
    leave the `/b/` word out …*); `token.joinRelationH` adds the *describes a noun … works as one adverb* sentence and
    *The adverbs work the same way …*. The first cite of each row is unchanged, so its class row's anchor is unchanged.

## Rules that fit no row

1. **J1, `/th/`…`-n`.** No row, settled by the orchestrator. The parser accepts it today: `zazozon than vowurol.` reads
   `th-and.named`, the `/th/` join with the name ending (also `then`, `thaen`, `thun`, `thuan`, `thuen`, `thon`,
   `thaon`, `thoen`, `thuon`, each `th-<join>.named`). By decision 5 an entry the parser accepts is a difference for the
   user, so J1 goes to the sitting as a difference (below), not as a reservation row. With a `bl-` partner it fails
   with `blNoHost` (`zazozon than blalazun vowurol.`).

Nothing else on the page fits no row.

## Differences page vs engine

- New, for the sitting: J1. The page reserves `/th/` + join vowel + `-n` with no reading yet; the parser reads
  `zazozon than vowurol.` as the `/th/` join `th-and` with the name ending (`th-and.named`).
- P3's six (`p3-rows.md` § join-relations) still hold. They were not rechecked one by one, but `engine-diff` is 0 and
  no witness changed its reading.

## Fields still missing

1. Carried from P3 and not settled here: `Slot` cannot say a `bl-` hosted prefix or *a join word*; there is no field for
   the `(named)` mark or a realizer gap.
2. A member's own `differ` neighbor has no `{member}` template (it names a second member); the pairs sit on the token
   rows instead. Not needed while they can.

## J2 row

`reserved.wJoinRelation`: `status: "open"`, U1's note, `noWord: true`, slot `{ letters: ["w"], endings: ["n"] }`,
witnesses `zazozon wan vowurol.` and `zugedal wan.` (each: *found `wan` … expected EOF*, no rejection id).
`zugedal wan bluwedal.` is not usable as a witness: it fails with `blNoHost` on the `bl-` word first. The row sits
in this file, but the page entry is under Restrictors. If restrictors gets its own file, the row moves there.
