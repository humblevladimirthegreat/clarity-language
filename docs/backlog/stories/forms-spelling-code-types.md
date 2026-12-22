---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-job-role-letters-close"
  ],
  "related": [
    "forms-job-series",
    "forms-job-closed-sets",
    "decisions-hook-form-row"
  ],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
A word part's spelling and its code become two types, so that reading a form against the wrong inventory does not compile. This turns into a type error the one kind of fault the epic's drill (`forms-from-rows.md#drill`) keeps finding late.

**The fault.** The [code table](../../meta/grammar-tables.md#code-table) has every engine read a word through two inventories:
- **The tables' inventory** (`ClassifyTables.inventory`), which spells each member as this parse spells it.
- **The code inventory** (`codeInventory()`, `defaultFormInventory()`, `src/parse/word-codes.ts` and `src/forms/inventory.ts`), which spells each job as its code.

Both are plain `string` in and out, so a spelling handed to a code lookup type-checks. Under the default inventory the two agree and every test passes. Only under a trade do they part, and only the full drill trades in memory (about 8 minutes, run at the runner's merge gate, `queues.md#the-merge`).

A trade test that commits the trade as the default inventory (`src/forms/closed-trade.test.ts`, `src/forms/series-trade.test.ts`) makes the two inventories one again, so it cannot see the fault either. `forms-job-series` landed one such fault on `main` (`a6a6f2bd3`), and it was found two stories later.

**Reproduction:** with `joinOverlayShape` in `src/parse/classify.ts` as it was before `a9ad7aca8` (`jobOfFormIn(codeInventory(), set, senseForm)`, the spelled sense form looked up as a code), run `npm run forms -- --drill overlay.joinRelation` → `90 of 100 differ`, `gaon` glossed `g-starting-with` where it should be `g-including`.

**The rule the types state:**
- A value's type names the inventory it is read against. A **spelling** is read against the tables' inventory: the word as written, an overlay row's sense form, a member a respeller writes. A **code** is read against the code inventory: its job's default spelling, as the word parser gives a part and `readCode` returns one.
- Only the boundary functions turn one into the other:
  - `readCode` and `formJob` go from a spelling to a code or a job.
  - `spellCode`, `codeMember`, `spellRole` and `spellFront` go from a code to a spelling.
  - The word parser's parts and the tokenizer's words are where the two types start.
- The hard part is the values made of both: a sense form joins code parts (`seriesCode(…) + endingCode(…)`, `overlaySenseForm`) and is then looked up as an overlay member. The rule decides each one: give it the type of the lookup it feeds. Where that lookup is wrong for the value, as in the reproduction, fix the lookup, not the type.

**Where the lookups are.** On 2026-12-22, outside test files, 55 files call `codeInventory()` or `defaultFormInventory()`, 122 times. The most are in `src/parse/word-codes.ts` and `src/parse/inspect.ts` (8 each), `src/forms/drill-sets.ts` (7), `src/parse/classify.ts` and `src/forms/code-respell.ts` (6 each), and `src/parse/slot-match.ts` (5). The role-letter stories before this one change these counts. Nine calls have the shape of the fault, `jobOfFormIn(codeInventory() …)` or `jobOfFormIn(defaultFormInventory() …)`: list them with `grep -rn -E "jobOfFormIn\((codeInventory|defaultFormInventory)\(\)" src`. Tools that show a learner the tree's spellings (the flashcards, the Claritish editor, the cheat sheets) read the default inventory on purpose, and keep it.

**A hook word's members, read in the word parser.** On 2026-12-22 a hook word's members are worked out twice, and the first result is a code read as if it were a spelling:
- `parseWord` (`src/parse/word.ts:123`) runs `readHookMembers` (`:94`). It casts the family to `{ form: string }` and reads `form`, the codes the row `HookForm.1` captures (`src/grammar/shape-rows.ts:64`), with `hookMembersOfCode`: the members whose *default* spelling those letters are. The word parser holds no inventory (`WordParser`, `src/parse/word.ts:48`), so it can do no better.
- `hookShape` (`src/parse/classify.ts:829`) reads the members again from `word.raw` against the tables' inventory (`hookMembersOfSpelling`), and replaces them. Under a trade of a hook set the two differ, and only the second is right.
- Every reader that takes a word from a traded parser classifies it before it reads the members: `tokenizeUtterance`, `analyzeLine` (`morph-gloss.ts`), `glossOne` (`gloss-inverse.ts`), the inspect page, and `ambiguity.ts` (through `classifyHits`). The readers that skip classify use the default parser, where a code and a spelling are one: `wordLetters` (`src/flashcards-letters.ts:260`), and `wordParts` (`src/forms/parts.ts:227`), which the respeller and the drill index read through `tryParseWord`. So the members must stay on the parsed word; it is where they are read from that changes.

The change: the word parser reads a hook word's members from the word as written in its own inventory, `hookMembersOfSpelling(word.raw, inventory)`. `hookShape` and the cast in `readHookMembers` are removed, and every reader of a hook's members reads the parser's. The catch is that `wordParserFor` (`src/parse/word-grammar.ts:39`) gives one parser to every inventory with the same word blocks: `DEFAULT_WORD_PARSER`, or one built and cached by `wordBlocksText`. A trade of a hook set alone changes no block, since `HookForm` reads the vowel series and the endings. So that parser, and its memo of parsed words by surface (`parser.words`), would be shared by two inventories whose hook words are different members. The parser takes the inventory in its key and its memo, or the members are read in a step after the memo, per inventory. The phase owner picks one and records why in the handoff. Under this story's types, `form` is a code and `hookMembersOfSpelling` takes a spelling, so the old call reading `form` as a spelling no longer compiles. The row `HookForm.1` keeps `value: { code: "form" }`, and its readers read it as a code. The idea `hook-form-written-capture.md` and the decision story `decisions-hook-form-row` asked what reading this row should have.

**Why `xhigh`:** a wrong type on a value made of both kinds, or a cast that silences one, would pass every check but the full drill unseen.

**Why size 3:** stage A brands the inventory and code-table functions and their direct callers. The engines' call sites (about 120) follow, folder by folder, the hook word's members in the word parser among them. The last stage holds the checks, the docs and the full drill.

## Definition of Done

- A spelling and a code are distinct types (`src/forms/inventory.ts` or a module beside it). A spelling passed where a code is wanted, or a code where a spelling is wanted, does not compile, and a type test holds both directions with `@ts-expect-error`.
- Every exported function of `src/forms/inventory.ts` and `src/parse/word-codes.ts` that takes or returns a member's form types it as a spelling or a code by the rule of this story. `jobOfFormIn` and `formOfJob` take the tables' inventory with a spelling, and a code is read by a function that takes a code and reads the code inventory itself.
- No module under `src/` outside test files calls `codeInventory()` except through the code-typed functions of the item before. Each call of `defaultFormInventory()` that stays outside the table builders carries a `// default inventory: <reason>` marker on its line or the line above, naming it as the tree's spelling shown to a learner or as a table built for the default. A check that the build runs fails on an unmarked call.
- No value is cast to a spelling or a code outside the module that defines the two types, and a check that the build runs fails on such a cast.
- The word parser gives a hook word the members its spelling is in the parser's inventory, and two inventories that share word blocks but differ in a hook set never share a parsed hook word. `hookShape` in `src/parse/classify.ts` and the `as unknown as { form: string }` cast in `readHookMembers` (`src/parse/word.ts`) are gone. A test parses one hook word under a trade of a hook set alone and gets the traded member straight from `parseWord`, with no classify.
- The reproduction above, made again in a scratch copy, fails to compile at `joinOverlayShape`; the handoff records the error.
- The [code table](../../meta/grammar-tables.md#code-table) section of `grammar-tables.md` states the two types, which inventory each is read against, and the boundary functions.
- `npm run forms -- --drill --compare` passes, with `src/forms/drill-baseline.json` unchanged.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
