---
{
  "epic": "simplify-clause-words.md",
  "after": [
    "simplify-clause-words-attachment"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The label-reach slot, the two seam meanings and the compound rules, `simplify-clause-words.md#seams` (audit candidates S2, S4, S13, bold idea 3, and the last-root rule). No reading change. `label-seams.md#reach-vowels` owns the reach vowels and pairs, with the slot at the role word's `w` front or the `th` seam. `role-parts.md#reach` and `roles.md#one-time-or-a-practice` point back and keep only what differs (reach required, D-40; reach at the front, *Role reach at the front*). `compound-families.md#decision-order` replaces its ordered family list with the two seam meanings (`x` combines with the head on the right; `th` frames the root on its left), and the variant is picked by what follows the seam. The epic's stated exceptions stay (D-36, direction roots, *Hooked joins*). `compounds.md` and tail-suffixes say that dictionary words and tail suffixes are looked up, never built. The ending going on the last root is stated once in compounds, and viewpoint and roles point back to it. The phonotactics `th` line belongs to `simplify-page-fixes`, not here.

Pages: `beginner/label-seams.md`, `beginner/roles.md`, `intermediate/role-parts.md`, `intermediate/compound-families.md`, `beginner/compounds.md`, `advanced/tail-suffixes.md`, `intermediate/viewpoint.md`.

## Definition of Done

- `label-seams.md#reach-vowels` owns the reach vowels and pairs, with the slot at the role word's `w` front or the `th` seam.
- `role-parts.md#reach` and `roles.md#one-time-or-a-practice` point back and keep only what differs (reach required, D-40; reach at the front).
- `compound-families.md#decision-order` gives the two seam meanings (`x` combines with the head on the right; `th` frames the root on its left) in place of its ordered family list, with the variant picked by what follows the seam and the epic's stated exceptions kept (D-36, direction roots, *Hooked joins*).
- `compounds.md` and tail-suffixes say that dictionary words and tail suffixes are looked up, never built.
- The ending going on the last root is stated once in compounds, and viewpoint and roles point back to it.
- `npm run -s lint:forward-links` passes for every new back-pointer.
- No example's parse changes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
