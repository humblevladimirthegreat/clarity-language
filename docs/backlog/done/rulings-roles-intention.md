---
{
  "epic": "grammar-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null
}
---
The roles and intention settled on their rows: what is left of `grammar-rulings.md#roles-intention` after a first session build, worked as `grammar-rulings.md#how` says. Decisions 6 and 7 of `grammar-rulings.md#decisions` are left to build as settled, and then the story's close.

**Already on `run/rulings-roles-intention`** (worktree `.claude/worktrees/rulings-roles-intention`, handoff `docs/plans/active/rulings-roles-intention.md`): items 1, 2, 3, 5, 7, 9 and 10, and decision 9, each settled on its row with its page, stamps confirmed. They land with this story. The handoff names each item's rule and what the close still checks for it.

**Why `xhigh`:** decision 6 adds a rejection and a reading of `oda` on `/v/` across the parser, the reader and the solver.

**Phases:** decisions 6 and 7 in one phase; the close (`find.mjs`, `engine-diff`, the build, the landing) in the next.

The `engine-diff` record of the story's start is the run worktree's `tmp/state/engine-diff.json`, saved at `75de3c135` before the first change. The handoff records what `--diff` against it showed for the work already done. A later save replaces it, so a phase saves its own record only after the handoff has that result.

Decision 6's doc examples: `node scripts/find.mjs` finds none that use `oda` with `x` on a letter other than `/h/`, `/w/` and `/v/`; the two `oda` hits, `odal` and `odam`, are plain content words. Measure again with `--count` before the parser change, and rewrite with `--from REV` after it.

## Definition of Done

- Decision 6, `/v/`: `zazozon vodaxol.` and `zazozon hodaxol.` are a `same` pair on an `oda` row, and `can-and-cant.md#ability-fallback` teaches `oda` on `/v/`. Repro: `zazozon vodaxol.` is accepted, but `classify.ts` `hostOverlay()` finds no overlay row for `odam` on `/v/` (`data/lexicon-overlays.csv` has rows for `/h/` and `/w/` only), so it reads unlike `hodaxol`.
- Decision 6, the solver: `node scripts/reading.mjs probe 'zazozon vodaxol.'` encodes the ability as `zazozon hodaxol.` does (solver row 61).
- Decision 6, every other letter: the hostless `oda` with `x` on any letter but `/h/`, `/w/` and `/v/` (`/th/` and the nouns included), and as a name (`odaxon.`), is rejected with an id of its own, on a reservation row `open` with no reading, generated onto `unassigned-reserved.md`. Repro: `npm run -s rejection-of -- 'zodaxol vowurol.' 'zazozon dodaxol vayebel.' 'zazozon thodaxol vowurol.'` → accepted three times, `/th/` read as a frame.
- Decision 7: `stance-bars.md#who-sets-the-bar` says that a time offset names when, not whose, and that WANT takes it; a person `/b/` stays `intentionHost`.
- Decision 7: `zanal thalom blugorum gragel zuol garolem.` is an accept witness of the `intentionHost` row, cited on that sentence. Repro: `npm run -s rejection-of -- 'zanal thalom blugorum gragel zuol garolem.'` → accepted; the parser needs no change.
- `npm run grammar-rows -- --check` passes for `src/grammar/roles/` and `src/grammar/intention/`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from 75de3c135` lists no broken doc example.
- `npm run engine-diff -- --diff` shows only the changes of the items settled: the handoff's result for the work already done, and a diff for decisions 6 and 7.
- The last phase report names, for each item of `grammar-rulings.md#roles-intention`, the rule that settled it, or that it was already settled.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
