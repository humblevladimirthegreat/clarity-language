---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-by-id"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "engine",
    "tooling"
  ]
}
---
The rest of the engine work of `forms-from-rows.md#by-id` and `forms-from-rows.md#injectable`, split from story `forms-by-id` on 2026-12-18 at the phase cap: every word of a data-file set is read as its job's code and spelled from the given inventory, the drill proves it, and a test proves two inventories never leak into each other. The lint and its docs are `forms-literal-lint`'s.

**What `forms-by-id` left.** `src/forms/inventory.ts` gives the lookups (`formOfJob`, `jobOfForm`, `jobOfFormIn`, `membersByJob`, `perInventory`, `movedFormInventory`); `ClassifyTables.inventory` carries the inventory, and engine code reads `tables.inventory`, never `defaultFormInventory()`. Act, stance and polar words are the pattern: `src/parse/word-codes.ts` (`actWordCode`, `actCodeForm`) and `classify.ts` `actWordShape` give a word its job's code, the default spelling, as `family.series` and `ending`, keeping `raw`; the realizer spells the code in `tables.inventory` (`src/realize/acts.ts`). The drill (`npm run forms -- --drill SET…`, about 15 s for four sets, 2 minutes for all; log `tmp/logs/forms-drill.log`, with each first difference's `expected:` and `got:` line) runs a set's texts under a traded inventory.

**The drill on 2026-12-18.** Row-driven: `closed.polar`, `closed.stance`, `closed.turn`, `overlay.attempt`, `overlay.decision`, `overlay.locative`, `overlay.mention`, `overlay.mirative`, `overlay.notional`, `overlay.ofRelation`, `overlay.plan`, `overlay.want`. Differ: `closed.discourseHook` 43/481, `closed.linker` 3/66, `closed.pointBackHook` 10/31, `closed.pronoun` 395/416, `overlay.clauseHinge` 149/448, `overlay.evidential` 3/502, `overlay.joinRelation` 90/100, `overlay.likeness` 18/99, `overlay.listVerb` 33/34, `overlay.may` 13/122, `overlay.phasal` 3/77. A set with no trade (one member a word spells) counts as row-driven (agent decision `forms-by-id-1`).

## The work

1. **The drill's respelling of derived forms** (`src/forms/respell.ts`, `src/forms/drill.ts`), first, so the later drills measure the engines alone. The drill respells a traded member but not a form built on it: `closed.linker` (`resume-sense.md:109`: `xezem` → `xugohul`, but its resume `xezer` stays and reads `←zebra`; `sentence-linkers.md:322`, reject `topicUnbound`), `overlay.clauseHinge` (`resume-sense.md:117`: `thohem` → `thoval`, resume `thoher` stays), `overlay.likeness` (`say-people-places.md:1149-1161`: `hewem` → `hewel`, resume `dewer` stays), `overlay.evidential` (`holder.md:329`: the holder compound `theyomazozon` keeps `eyom`). Respell a resume (stem + `-r`) and a holder compound with its member.
2. **Overlay words read as their job's code.** A traded overlay member takes another member's ending or series (`henam` → `henar`, `gan` → `gaon`), and parser rules, glosses and the reader read those letters (`asOfResumeBound`, `unpickedEnding`, `likenessDegreeClosed`, `retiredNotYet`, `-r` as `.strong`, `g-starting-with`). A tried fix, whose parser half worked: `word-codes.ts` gains `overlaySetOf(kind)` (`join_relation` → `overlay.joinRelation`) and `overlayWordCode(kind, senseForm, inventory) → { stem, ending } | undefined` (the default sense form of the job, split by `/^(.*[aeiou])([lmnr])$/`); the `overlay` rule of `CLASSIFY_RULES` (`classify.ts`, about `:743-752`) sets a content word's `roots` to `[stem]` or a join word's `series` to `stem`, and `ending`, when the code differs from `senseForm`. That alone made `overlay.joinRelation`, `listVerb`, `may` and `phasal` row-driven, but broke the realizer: `overlay.evidential` 31/502 at realize (traded `thevur` *memory* realized as `thevum`), and `src/realize/terms-bar.test.ts` *spells a bar the rows put on -r* failed. The realizer half: spell an overlay word's code in `tables.inventory` at the one leaf speller the overlay sites share (`src/realize/terms.ts` `barWord` `:495-523`, and each site that spells an overlay word from `root` and `ending` through `leaf` or `wordLeaf`), as `actCodeForm` does for act words. The tried diff, while it lasts: `/workspaces/clarity-language/tmp/scratch/forms-by-id-overlay-code.patch`.
3. **Discourse and point-back hooks, and pronouns.** `closed.discourseHook` (parse `hooked-joins.md:95`: `zaxual` → `z-over-x-everything` for `z-in-x-everything`, the hook compound reads the hook's letters; `:215` `blaexar` likewise; `:413` reject `hookedJoinRestrictor`), `closed.pointBackHook` (parse `ranges.md:156` reject `hookResumeNoun`; `:164`, `:180` `aor` → `uer` read as `through-excluding`), `closed.pronoun` (parse `as-of.md:449`: traded `zuwenx` spelling *speaker* glosses `speaker-x`, the word grammar splitting off the plural `-x`; `hooked-joins.md:175` `bluwenx` likewise). The act-word pattern again: a word of the set takes its job's code in `classifiedShape` (`classify.ts`), keeping `raw`, and its realizer speller spells the code. A pronoun whose traded spelling gains or loses a plural `-x` is read by `raw` without the role letter against `closed.pronoun`, in TypeScript; if a set still differs only through `src/parse/word.peggy` (its own `EXTRA_NOUN_HOOKS` list, its token shapes), stop and alert: generating the word grammar is story `forms-word-grammar`'s.
4. **The standalone join under a question.** `npm run realize -- view 'yel thur zazozon vowurol.'` → `gap noSpell edge:force`: the realizer writes the standalone join as `th-something-else` where the parse reads `th-why-else`, since `standaloneJoinGloss` passes no `fillAsk`.
5. **The drill's verdict.** The full `npm run forms -- --drill`, then `--save` the new `src/forms/drill-baseline.json`; the `forms --help` text (*every other set has no engine input yet that takes one*) is stale.
6. **The two-inventory test**, last: a new `src/forms/inventory-isolation.test.ts` runs the default and a traded inventory one after the other and interleaved (parse, read, realize, and `runProbeCase(probe, tables, {})` with its awaits interleaved). Every engine takes a `ClassifyTables`: `parseWithTables(text, tables)`, `readText(text, tables)`, `project(readTurn(text, tables), tables)`, `runProbeCase` (as `src/forms/drill.ts` calls them). A derived value is kept per inventory by `perInventory` (a `WeakMap`); a leak the test finds is this story's to fix.

## Definition of Done

- The drill respells a resume and a holder compound with the member it is built on.
- An overlay word is read as its job's code, and the realizer spells that code in the given inventory.
- A discourse hook, a point-back hook and a pronoun are each read as their job's code, and the realizer spells that code in the given inventory.
- `npm run realize -- view 'yel thur zazozon vowurol.'` no longer gives `gap noSpell edge:force`.
- `npm run forms -- --drill` reports every set of the two data files as row-driven, `src/forms/drill-baseline.json` is saved from that run, and `forms --help` describes the drill as it now runs.
- The parser, the reader, the solver and the realizer each run on an inventory given to them, and on the default when given none.
- A test runs two inventories in one process, one after the other and interleaved, the solver's calls included, and each gives what it gives alone.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
