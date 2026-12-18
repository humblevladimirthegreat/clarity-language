---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-inventories",
    "rulings-realizer-doc-residue",
    "engine-follow-ups-2026-12-16"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Engine code names a closed form by its set and job, and the engines run on an inventory given to them, as designed in `forms-from-rows.md#by-id` and `forms-from-rows.md#injectable`.

**Split on 2026-12-18**, when the story reached the runner's phase cap after 8 phases. This story lands what its run branch holds: the lookups module (`src/forms/inventory.ts`), the inventory carried on `ClassifyTables`, the tables each engine reads per inventory, act, stance and polar words read as their job's code, and the form-literal lint script (`scripts/lint-form-literals.ts`) with its measured length. The rest went to two stories: `forms-word-codes` (overlay words, hooks and pronouns by job, the drill's verdict, the two-inventory test) and `forms-literal-lint` (the remaining literals, the lint in the build, the docs).

**Every item below held on 2026-12-18**, measured on `run/forms-by-id` at `b8bbbf80e` (rebased on `main`): the drill on the three act sets row-driven, `npm run verify -- --since main` PASS, and engine-diff with only the difference the engine-diff item accepts. The phase that takes this story up checks the items, deletes the handoff and reports `DONE`; it changes no engine code.

The accepted difference: the speller now spells `y-question` as `yel` where it spelled `yen`, which no parse accepts, so the realizer's own gap shows instead: it writes the standalone join as `th-something-else` where the parse reads `th-why-else`, since `standaloneJoinGloss` passes no `fillAsk`. One gap replaces another, and the realizer fix is `forms-word-codes`'s.

## Definition of Done

- One module gives the lookups (the form of a set's job, the job of a set's form, a set's members by job), each throwing on a miss, and it uses no Node API.
- An act, stance or polar word is read as its job's code, and the realizer spells that code in the given inventory.
- `npm run forms -- --drill closed.turn closed.stance closed.polar` reports each of the three sets as row-driven.
- The lint's shortest checked length is set from a measured count of false matches, and the count and the length are in the handoff.
- No module computes a value from the default inventory when it is imported.
- `npm run engine-diff -- --diff` gives no difference but `realize: gap changed | yel thur zazozon vowurol. | gap noParse edge:force -> gap noSpell edge:force`, accepted as a fix.
- `npm run verify -- --changed` passes.
