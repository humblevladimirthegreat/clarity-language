---
{
  "epic": "agent-ideas.md",
  "after": [
    "forms-drill-moves-by-parts"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Makes every slot of a word say which set's trade moves it, so that a slot left out fails the type check, and fixes the one that is left out today: the hook of a hook compound.

**Ideas:**

- `trade-slots-from-shape-rows.md`, *Read which set spells a word's slot from the shape rows*:

  > The respeller lays a word out in slots (`horizon`, `part`, `stance`), and `SPELLED_AS` in `src/forms/respell.ts` says by hand which slots another slot's map trades. It gained a case each time a set was first traded and some of its words kept their old letters:
  >
  > - a feeling word's `horizon` trades with the endings (`forms-word-grammar` C7);
  > - a `part` consonant trades with the role letters (`forms-role-letter-readers` C1);
  > - a hook compound's `leftEnding` trades with the endings (`forms-trade-retie-gaps` C3);
  > - the `stance`, `reach`, `pointer`, `locus`, `answer` and `tag` trade with the vowel series (`forms-vowel-series-codes` C3).
  >
  > A slot that is left out fails no type and no check under the default inventory. It shows only in a drill of its set.

**State at the refill (2026-12-23):** holds; no part has landed. `SPELLED_AS` (`src/forms/respell.ts:66-76`) has nine entries in a `Partial` record, read by `slotSpelledAs` (86), so a slot left out raises no error.

**The live gap.** The drill never trades the hook of a hook compound. A hook set's made-of is `words`, so `movedInventory` (`src/forms/drill-sets.ts:363-376`) fills `words` and leaves `slots.hook` empty, and `spellHook` (`src/forms/respell.ts:124`) reads `words` only for a hooked join. So the tables move the hook and the text does not. Under the trade of `parser.HOOK_EXTRA_NOUN`:

| Word | Untraded | Today, under the traded tables | With `slots.hook` filled |
|------|----------|--------------------------------|--------------------------|
| `vowurolul` | `v-leave` | not respelled, an unknown word | read as `v-leave` |
| `vowurolum` | `v-recede` | not respelled, read as `v-leave` | read as `v-recede` |

The 12 corpus texts that hold a hook compound are skipped under six hook trades, with no line that says so, because `drillSet` (`src/forms/drill.ts:460`) skips a text whose respelling equals it. With the slot filled in a scratch copy, all four engines read them from the rows. `respellerInventory` (`src/forms/code-respell.ts`) does fill the slot, which is why `boundary.test.ts` passes.

**Why the idea's own change does not fit.** The shape rows cannot be the one source:

- `leftEnding` and a compound's `hook` have no row (`hookCompound` is written by hand, `src/forms/word-shape-fns.ts:131`), so reading the sets from the rows would not have found the gap above.
- A row names a field, and a field is not a slot: `vowels` is the slot `tag`, and `reach` and `reachVowel` are both `reach`.
- `reach`, and the stance of a sake, name the shape `SeamVowel`, not a set.
- A built word (`src/forms/built.ts:26`) has no parse, so it needs a lookup from slot to set in any case.

**Cases so far:** `270cbd6b1` (`horizon`), `b504bb233` (`part`), `3661fc476` (`leftEnding`) and `5e553a0cb` (six vowel slots). Since the idea was written, `96d9a35d8` added two rules by hand beside the table: `spellHook`, and `slots.seam` in `code-respell.ts`.

**Cases still open:** the hook of a hook compound.

**Open stories it would trim:** none. `forms-no-copied-tables`, `forms-subsets-as-job-lists` and `forms-drill-moves-by-parts` edit the same files, and the last one promises an unchanged baseline, so this story waits for it.

## Open decisions

1. **A table with every slot, or an entry each time.** A slot that no one adds passes every check and shows only as texts the drill skips.
   - (a) A table that must name every slot, checked against the shape rows, and the hook fixed in it. One phase.
   - (b) Fix the hook alone, and add an entry when the next set is traded. Half a phase now, and a cluster of the story that trades the next set.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The drill is the check that a respelling breaks no reading, and today it skips 12 texts without saying so. They read right once the slot is filled, so nothing is broken yet, but a break there would not show. (b) leaves the next slot to be found the same way.

   **User decision (2026-12-23):** (a). The drill is the check that a respelling breaks no reading, and today it skips 12 texts without saying so. They read right once the slot is filled, so nothing is broken yet, but a break there would not show. (b) leaves the next slot to be found the same way.

## The change

Written for the recommended pick. Under (b), steps 1 to 5 alone.

1. Run `npm run engine-diff -- --save --reuse`, then `npm run forms -- --drill --save`, committed alone. The saved baseline is older than the corpus (`form.vowelSeries` holds 1377 texts and reads 5705), and `--compare` passes growth, so without a fresh one it would not see texts lost.
2. In `src/forms/drill-sets.ts`, `movedInventory` returns, for a `words` set of hooks, `slots: { hook: new Map(moves) }` beside `words`. Tell a set of hooks by the root set of its members being in `codeSets("hook")`, as the hook moves of `src/forms/drill.ts` do, never by its spelling: `parser.EXTRA_NOUN_HOOKS` and its like name their hooks by `same`, or are lists of jobs once `forms-subsets-as-job-lists` has landed. It needs the set's name from its callers (`tradedInventory` and `withPartMoves`).
3. `mapInventory` (`src/forms/map.ts:256`) calls the same function, so a committed respelling of a hook has the same gap: read, not probed. Pass it the set too, with a case in `src/forms/map.test.ts`.
4. In `src/forms/drill.test.ts`, under the trade of `parser.HOOK_EXTRA_NOUN`, `zazozon dezahol vowurolul.` is counted and reads the same.
5. Drill the hook sets with `npm run forms -- --drill SET… --compare`. They gain up to 12 texts each, and nothing else changes.
6. In `src/forms/respell.ts`, replace the `Partial` with a record over every slot but the opaque ones (`digits`, `span`, `foreign`). Each slot gives the slot whose map trades it, or a reason that no trade moves it (`bound`, `plural`, `endingMark`, `root`). `slotSpelledAs` keeps its callers.
7. In `src/forms/respell.test.ts`, read the named parts of the shape rows (`src/grammar/shape-rows.ts`), following `SeamVowel`, and fail when a field's set is not the one its slot trades by. `leftEnding` and `hook` are listed as the two with no row.
8. Bring `docs/meta/grammar-tables.md` in line where it names `slotSpelledAs` (219) and what a trade moves (`#forms-drill`).

**Files:** `src/forms/drill-sets.ts`, `src/forms/drill.test.ts`, `src/forms/map.ts`, `src/forms/map.test.ts`, `src/forms/respell.ts`, `src/forms/respell.test.ts`, `src/forms/drill-baseline.json`, `docs/meta/grammar-tables.md`.

## Definition of Done

- `npm test -- src/forms/drill.test.ts src/forms/map.test.ts src/forms/respell.test.ts src/forms/boundary.test.ts`
- `npm run forms -- --drill --compare` passes, and against the baseline step 1 saved, `src/forms/drill-baseline.json` changes only in the text counts of the hook sets
- `npm run engine-diff -- --diff` gives zero differences
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
