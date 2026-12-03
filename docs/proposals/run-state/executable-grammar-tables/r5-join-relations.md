# R5: refit join-relations (P5b)

`src/grammar/join-relations.ts`. Checks after the refit: `grammar-rows --check` 0 findings, `--page join-relations.md`
29 of 29 ids named, `--lint` 0, `engine-diff --diff` 0 differences.

## Rows before and after

- Before: 26 rows. 2 token rows (`token.joinRelationG`, `token.joinRelationH`), 4 placement rows
  (`sentence.*.boundJoinTail*`), 20 overlay rows `overlay.<member>.<g|h>`.
- After: 27 rows. The same 26, plus the reservation row `reserved.wJoinRelation` (J2). No `eachMember` row: the 20
  overlay rows stay written out (see *Fields* 1).
- Decision 2 fields:
  - `reads.attaches`: `noun` on `token.joinRelationG` and the ten `overlay.*.g` rows, `clause` on
    `token.joinRelationH` and the ten `overlay.*.h` rows. The engine supports this: `npm run -s reading -- 'zazozon han blalazun vowurol.'` puts the
    detail under the claim (`detail relation … han of blalazun`), and `'zugedal gan bluwedal vowurol.'` puts it on the noun
    (`z zugedal {relation … gan of bluwedal}`). No engine reads `attaches` today (only `render.ts`).
  - More than one cite: `token.joinRelationG` adds the sentence that allows the bare form (*After a join-relation you can
    leave the `/b/` word out …*); `token.joinRelationH` adds the *describes a noun … works as one adverb* sentence and
    *The adverbs work the same way …*. The first cite of each row is unchanged, so its class row's anchor is unchanged.

## Rules that fit no row

1. **The 20 overlay rows as set-ranging rows.** The parser's construction registry names each overlay row
   `overlay.<sense_form>.<pos>` (`constructionRegistry`, `src/parse/constructions.ts`), so coverage asks for `overlay.an.g`.
   `expandRows` names a member row `<id>.<member>`, with the member last, so no set row id can give `overlay.an.g`. Two
   set rows `overlay.g` / `overlay.h` would give `overlay.g.an`, and coverage would report 20 ids named by no row. Even
   with matching ids, the per-member `differ` pairs (each member against a near neighbor) and the second accept witness
   have no `{member}` template.
2. **J1, `/th/`…`-n` (`reserved.thJoinRelation`).** It is not written. The row check requires an `open` row to have a
   rejection id or `noWord` (`checkStatus`, `src/grammar/check.ts` line 116), and J1 has neither:
   - `/th/` with a join vowel and `-n` is a word today, the `/th/` join with the name ending (`zazozon than vowurol.`
     → `th-and.named`; also `then`, `thaen`, `thun`, `thuan`, `thuen`, `thon`, `thaon`, `thoen`, `thuon`, each
     `th-<join>.named`). So `noWord` does not hold.
   - With a `bl-` partner it fails with `blNoHost` (`zazozon than blalazun vowurol.` → *a bl- word completes the /ɡ/ /h/
     or /th/ word right before it …*).
   - Options: (a) give J1 `rejection: "blNoHost"` and the witness `zazozon than blalazun vowurol.` instead of
     `noSpelling`; (b) let the check accept an `open` `noSpelling` row with no rejection id (`check.ts` change, R7's or
     the orchestrator's). Recommendation: (b), medium confidence. The reservation is about meaning, not one
     rejection. `blNoHost` rejects every `bl-` word with no host, so (a) would state a rule the reservation does not have.

## Differences page vs engine

None new. P3's six (`p3-rows.md` § join-relations) still hold. They were not rechecked one by one, but
`engine-diff` is 0 and no witness changed.

## Fields still missing

1. A member row's id pattern, so a set row can name its member rows as the parser does (`overlay.{member}.g`): for
   example `memberId: "overlay.{member}.g"`, or `{member}` allowed inside `id`. With it, two set rows (`g`, `h`) with
   `job: "fromMember"` and `attaches` would replace the 20 rows. Each member's own `differ` pair would still need a
   written-out row, or a field for a member's neighbor.
2. Something to write J1 with (see *Rules that fit no row* 2).
3. Carried from P3 and not settled here: `Slot` cannot say a `bl-` hosted prefix or *a join word*; there is no field for
   the `(named)` mark or a realizer gap.

## J2 row

`reserved.wJoinRelation`: `status: "open"`, U1's note, `noWord: true`, slot `{ letters: ["w"], endings: ["n"] }`,
witnesses `zazozon wan vowurol.` and `zugedal wan.` (each: *found `wan` … expected EOF*, no rejection id).
`zugedal wan bluwedal.` is not usable as a witness: it fails with `blNoHost` on the `bl-` word first. The row sits
in this file, but the page entry is under Restrictors. If restrictors gets its own file, the row moves there.
