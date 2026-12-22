---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-spelling-code-types"
  ],
  "related": [
    "forms-words-spelled-once"
  ],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling",
    "workflow"
  ]
}
---
Written on 2026-12-22 as a follow-up to `forms-spelling-code-types`. That story makes a spelling and a code two types. This one makes them two kinds of value, so that the engines between the tokenizer and the final spelling cannot read a spelling at all, and a trade of spellings cannot change what they compute. It builds toward `forms-from-rows.md#drill` and `forms-from-rows.md#goals`.

## Problem

**A code is its job's default spelling** ([code table](../../meta/grammar-tables.md#code-table)). Under the default inventory a code and a spelling are the same string, so every fault that reads one as the other passes `npm test`. Only a trade parts them, and only the full drill trades: `npm run forms -- --drill --compare`, about 8 minutes.

**So the merge runs the full drill for most engine changes.** The runner's merge (`queues.md#the-merge`, `verifyAfterRebase` in `scripts/lib/run-queue-phases.ts`) runs the full compare whenever a run branch changes a path under `src/parse/`, `src/realize/` or `src/forms/`: once per rebase round, and once more after a fix. It cannot compare only the sets a diff reaches. Any engine function may branch on a spelling, so a diff cannot be mapped to the sets it reaches.

**`forms-spelling-code-types` narrows the fault, not its reach.** Its types catch a spelling handed to a code lookup, but a code is still a string shaped like a spelling. Engine code can still compare one with a literal shorter than the literal lint checks (`MIN_LENGTH` in `scripts/lint-form-literals.ts`), slice it, or test its letters (`form.startsWith("th")`), and each of those passes every check but the drill.

**Words built in codes rely on the sameness.** The realizer and the glosser build a word as a string of codes, which the respeller parses under the default inventory and spells under the tables' (`forms-words-spelled-once`). That works only because a string of codes is a word the default parser reads.

**Reproduction:** the fault of `forms-spelling-code-types`, `joinOverlayShape` in `src/parse/classify.ts` as it was before `a9ad7aca8`: `npm test` passes, and only `npm run forms -- --drill overlay.joinRelation` finds it (`90 of 100 differ`).

## The change

**Spellings only at the edges.**

1. **Codes are opaque.** A code names a set and a job (an id such as `overlay.joinRelation:including`, or an object of the two; the owner chooses and the handoff says why) and equals no spelling of any inventory.
2. **One boundary.** One module or folder holds every function that turns a spelling into a code (the tokenizer's words, the word parser's parts, an overlay row's sense form) or a code into a spelling (the realizer's final word, the gloss and inspect text, a member the respeller writes). The word grammar, `src/parse/word.peggy` with its generated blocks, belongs to it, since it reads letters.
3. **Only codes inside.** Every module of the parser, the reader, the solver and the realizer outside the boundary takes and returns codes, jobs and trees of codes. None imports the spelling type or reads an inventory's spellings.
4. **Words as parts.** A word the realizer or the glosser builds is a sequence of codes, spelled once at the boundary, in place of a string of codes the respeller parses again. A value made of codes (a sense form, `seriesCode(…) + endingCode(…)`) is a tuple of codes, not a joined string.

**What this does to the drill.** Every engine result but the boundary's final spelling then depends on codes alone, so a trade of spellings changes nothing inside, by construction. The drill splits in two:

- **A boundary test** for each set: under the set's traded inventory, every member reads to its code and every code spells back to its member, word grammar included. It is cheap enough for `npm test`.
- **The full drill** stays a command, and the merge runs it only when a run branch changes the boundary: its module, the word grammar and its generated blocks, the respeller, the code table or the form tables.

**Design authority:** none. No spelling, reading, rejection or message changes, and `npm run engine-diff -- --diff` gives zero differences.

**Why `xhigh`:** a spelling that survives inside (a letter test on a code, a gloss string read back as a form) passes the boundary test and shows only under a trade the full drill makes, which after this story the merge no longer runs for an interior change. So the check that keeps spellings out of the interior must have no hole.

**Why size 4:** a map phase across four engines; the opaque codes and the boundary with its direct callers; the interior's call sites and words as parts, folder by folder; the boundary test, the merge's narrowed paths, the docs and the full drill.

## Definition of Done

- A code is a value that names its set and job and equals no member's spelling under the default inventory or any inventory the drill trades, and a test holds that no code of any set equals any member's spelling.
- One boundary, a module or a folder named in `grammar-tables.md#code-table`, holds every function that turns a spelling into a code or a code into a spelling, and the word grammar's generated blocks are read only through it.
- No module of `src/parse/`, `src/interpret/`, `src/realize/` or `src/round-trip/` outside the boundary imports the spelling type or reads a member's spelling from an inventory, and a check the build runs fails on one that does.
- The realizer's and the glosser's word builders build a word as a sequence of codes, spelled once at the boundary; the respeller's word step no longer parses a string of codes under the default inventory to find its parts.
- Every value made of codes (a sense form, a series code joined with an ending code) is a tuple of codes, and no code outside the boundary joins, slices or tests the letters of a code.
- The reproduction above, made again in a scratch copy, fails `npm test` (a type error, or a test under the default inventory), not only the drill; the handoff records the failure.
- A boundary test that `npm test` runs within the [test cost budget](../../meta/testing.md) checks, for every set of `src/grammar/sets.generated.ts`, that under the set's traded inventory each member reads to its code and each code spells to its member, word grammar included.
- The merge's drill compare (`DRILL_PATHS` in `scripts/lib/run-queue-phases.ts`) runs only when a run branch changes a path of the boundary, the word grammar, the respeller, the code table or the form tables; `queues.md#the-merge` and the runner's merge test say so.
- `grammar-tables.md` (the code table and *The baseline*) states the opaque codes, the boundary, the boundary test and when the full drill runs.
- `npm run forms -- --drill --compare` passes, with `src/forms/drill-baseline.json` unchanged.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
