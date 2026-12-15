---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "high",
  "size": null,
  "defer_until": null,
  "kind": "refill",
  "standing": "follow-ups.md",
  "scope": "urgent"
}
---
An urgent refill of standing epic `follow-ups.md`: its scope is the **Source:** items tagged `**urgent:**` only, and its work is the epic's `## Refill` section as its `### Urgent scope` subsection changes it, with `{story}` read as this story's id.

**Design authority:** none (small fixes; a design decision is out of scope)

## Notes

Triage notes from a session on 2026-12-15 on the one tagged item (the variant ratchet failing on `main`), for the checker to start from. Not checked further; recheck against the repo as it stands.

- **State on 2026-12-15** (`main` at `66eaca0c2`): `npm run round-trip -- --variants --check` still exits 1 (about 33 s), with no listed trip reported as no longer `ok` (ok list 6568 → 6760; 1137 new, 945 gone). Rose or new: `lexReading:sake` 0 → 15, `overlay:evidential:th` 35 → 83, `shared:ordinary` 203 → 292, `unit:h` 10 → 13, `slot:th` 0 → 7, `xFamily:holder` 0 → 7, `overlay:want:th` 0 → 6, `wordFamily:say` 0 → 6, `overlay:plan:th` 3 → 5, `overlay:former_climate:h` 0 → 3, and new `overlay:ability:h` (3), `overlay:notional:th` (3). Fell: `edge:force` 59 → 55, `edge:polar` 25 → 22, `edge:vocative` 6 → 0, `lexReading:number:th` 35 → 29, `shared:equative` 7 → 4, `shared:scale` 17 → 12, `slot:listener` 21 → 20, `slot:newMember` 112 → 108. The trips behind each rise are in `tmp/logs/round-trip-variants-check.log`.
- **Likely coverage, not regression (unconfirmed).** Nearly every failing trip is a join-series vowel-swap variant (`zol series o→ae`, `zuol series uo→e`, `zal series a→o`, `zoel series oe→ae`, and the `bral` / `thror` marker swaps) of examples on `bars.md`, `stance-bars.md`, `evidentiality.md`, `usually-vs-must.md`, `collectives.md`, `joins.md` and `say-reasons.md`, each `gap:noRule` (or `gap:noSpell` for `unit:h` and three `overlay:plan:th` trips). `src/round-trip/variants.ts` is unchanged since before the last lower (`254fc9cc9`, 2026-12-09, `realizer-gaps-stances-joins` P3); about 2,400 commits and 400 files under `src/realize`, `data` and `docs/grammar` have changed since, so new or edited doc examples likely brought the new variants.
- **Sorting the rises** is `realizer.md#round-trip`'s last paragraph: run `npm run round-trip -- --variants --texts KEY…` (or `--detail`) for the risen keys in the main tree and in a temporary worktree at `254fc9cc9`; a text new since then is coverage, one that was there and passed is a regression to fix in `src/realize/`.
- **What `--accept` can take.** Rules 5 to 7 of the ratchet (`realizer.md#round-trip`): `--lower --accept KEY … --reason TEXT` raises only a key that already had failures, so it can cover `overlay:evidential:th`, `shared:ordinary`, `unit:h` and `overlay:plan:th`. It refuses the six keys stored at 0 (`lexReading:sake`, `slot:th`, `xFamily:holder`, `overlay:want:th`, `wordFamily:say`, `overlay:former_climate:h`) and the two new keys. Those eight need their trips made to pass (realizer rules for sake, holder, the say family and the stance overlays on series variants, possibly a grammar-row decision where a page leaves the meaning unsaid), or a change to the accept rule itself, which is a tooling design decision and out of this epic's scope. So the story this refill writes may be larger than one phase, or the realizer part may go to an idea, with the `--lower` and the four acceptable keys as the urgent fix.
- **Beside the runner.** On 2026-12-15 `rulings-clause` and `rulings-roles-intention` were running in the language and engine areas; a story that edits `src/realize/` may conflict with them, so its `after` may name them.
