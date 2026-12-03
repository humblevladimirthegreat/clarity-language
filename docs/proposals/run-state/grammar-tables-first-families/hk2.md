# HK2: core hook rows (hooks.md, extra-noun-hooks.md)

Rows in `src/grammar/hooks/core.ts` (15). Every witness was run through `node scripts/parse.mjs --check-lexicon` on 2026-12-03; the outputs quoted are as printed (errors cut after the anchor). None of these differences is acted on: the rows follow the engine.

## Differences

### hooks.md § Including (`am` / `al`)

1. **A hook with no B.** The page: *Put a hook between the two phrases* (`A HOOK B`). The parser takes a trailing in-clause hook with nothing after it.
   Repro: `node scripts/parse.mjs --check-lexicon 'zazozon vowurol bazozon al.'` → `z-Azozon | v-walk | b-Azozon | including`. (The same case as the proposal's known `hookBeforeJoin` bug; `enforceSameRole` returns when a side is missing.)
2. **`hookSameRoleStack`: message against check.** The message says *between same-role words only the plain hooks (al el ol ul) and the range hooks (oel uel ual uol aol) have a reading*; the check (`enforceHookSlot`, enforce-structure.ts) rejects only the vowels `ae` with the job `clause`. Seen in code (M6a Difference 3); not probed form by form.
3. **`unassigned-reserved.md` § Hooks — in-clause, the `ael` entry:** *same-role `ael` (and `aem` / `aen` / `aer`) … The parser rejects it (`hookSameRoleStack`)*. `aer` there takes the job `resume`, so another id fires.
   Repro: `node scripts/parse.mjs --check-lexicon 'zazozon aer zalazun vowurol.'` → `ERROR aer: a resume hook (-r) points back and takes no noun on its right — in-clause-hooks.md#hook-resume`.

## Fields

- **An exception on a partner row by a clause-join neighbour** (`hookSameRole`): the test is skipped when the unit before the hook is a clause join (`xual ul …`). No position or partner field says *unless the unit before is a clauseCoord*; the row names `enforceSameRole` as its predicate.
- **An exception by form and partner on a construction row** (`hookStandIn`): forbidden for every hook except `ul` with a stand-in of series `a`. `RuleException` exists on `WordRule` only, and `Slot` has no `notRoot`; the row names `enforceHookStandIn`.
- **A per-job class key for a `hook.*` id**: a `hook.*` row's `reads.classKey` becomes the key of the form in every job (`HOOK_ROWS`, classes.ts). `oel`, `uel`, `ual`, `uol` are range hooks too (ranges.md), so the eight extra-noun rows give no key and keep `wordFamily:hook`; the extra-noun key `hookJob:extraNoun` sits on `sentence.hookUnit.ExtraNoun`.
- **The extra-noun reader values** (`onLeft`, `fromTo`, `titleLeft`, `read.ts:336-345`) and the `/g/` host (`read.ts:449-454`): no `reads` field holds a value by job condition; not written.
- **Sets not in `sets.generated.ts`**: all hook forms (the slots use `kind: "hook"`), hook vowel parts.
- **Job selection order** (`hookJob`, first match wins): named as the predicate on `sentence.hookUnit.ExtraNoun`, as on the discourse rows.

## For HK1

- `hooks.md#discourse-hooks`: *A hook at the front is glue only when the next word is not a `/b/` word.* is cited by `sentence.hookUnit.ExtraNoun` here (the extra-noun side of the job choice). HK1 may want the same quote on `sentence.leftEdge.Hook` beside its differ pair `aol zalazun vezuvel.` / `aol bazozon zalazun vezuvel.`.
- The other three absolutes of that section are judged `noise` in `core.ts` (meanings only).
