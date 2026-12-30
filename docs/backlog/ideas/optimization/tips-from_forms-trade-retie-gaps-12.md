# Tips from forms-trade-retie-gaps-12

**Status:** IDEA, 2026-12-29 (retro of `forms-trade-retie-gaps-12.md`).
**Related:** [the meta lint's identifier rule](../../../../scripts/lib/meta-docs-identifiers.ts), [the edit warnings](../../../../scripts/hooks/edit-advice.mjs)

One phase, no subagents: 1.36M weighted tokens, $4.08, 32 minutes. The effort (`high`) fitted: the gaps were named, and the owner chose how to close them. Savings are estimates.

## Problem

Token findings:

1. **The meta lint refused a true sentence, and only after the full `verify`** (high confidence). About 88k weighted tokens and 1.3 critical-path minutes (P1, calls 48 to 50); about 5k tokens and a few seconds would have done.
   - Call 34 wrote `word.endsWith('l')` into `docs/meta/form-tables.md` and committed it with no `lint:meta-docs` run. The full `verify` of call 47 (572 s) then failed on that lint alone.
   - The lint was wrong. `endsWith` is a method of every JavaScript string, but the `identifiers` rule knows only names that the repo's code declares, and global objects such as `JSON`. So it reported `no member endsWith`, and after the first rewording `no declaration of endsWith`. Its advice, *correct the reference, or delete its sentence*, fits neither.
   - Call 48 was refused for a pipe, call 49 failed the lint again, and call 50 took the example out of the page.
   - The `page-readers` warning, which names `lint:meta-docs`, reached the owner at call 46, just before that `verify`. It says to chain the quick checks *before a scoped verify*, and the owner went on to a full one.
   - Not counted: whether the gate had to repeat the full `verify` because this one failed.
2. **The owner read code whole while mapping** (medium confidence on the cause, low on the amount). About 130k of carry (P1, calls 11, 14, 15 and 16), where outlines and the named declarations would have cost about 60k: about 70k avoidable.
   - Call 14 printed `stale-names.ts`, `name-labels.ts`, `retie-steps.ts` and `retie-inputs.ts` whole, and call 15 the first 230 lines of `follow.ts`. The story edited none of them.
   - Calls 11 and 16 read `retie-forms.ts` and its test whole, for edits of about 40 and 7 lines.
3. **A second copy of `AGENTS.md`** (high confidence on the cause, medium on the amount). About 55k weighted tokens: the owner's first Read of a file in the run worktree after its prompt (call 11) brought in that worktree's copy, about 11k tokens, carried to the end.

Not findings:

- the grep of the leftovers list (call 39): 5k tokens, 17k of carry
- the repeat of the retie for *Olazun*, which the Definition of Done's trial brought to light
- the waits on the heavy lock, 4.5 minutes over three runs

## Sketch

1. **For finding 1, the lint:** in `scripts/lib/meta-docs-identifiers.ts`, count the methods of JavaScript's own types as declared: the property names of the prototypes of `String`, `Array`, `Map`, `Set`, `RegExp`, `Promise` and `Number`, read at run time. Apply it to a call (`endsWith(`), and to a dotted reference whose first name the code declares (`word.endsWith`). Add a test with both spans of this run, and one that a made-up method still fails.
   - **Confidence:** high on the cause, medium on the saving.
   - **Tier:** `needs-user: it makes a check accept more`
   - **Probe:** `phase-owner: bash /lint:meta-docs/`
2. **For finding 1, the order:** in the `page-readers` warning of `scripts/hooks/edit-advice.mjs`, change *Before a scoped verify* to *Before any verify, scoped or full*, and update its test in `scripts/hooks/edit-advice.test.ts`. It refines OPT-139, which is `kept`.
   - **Confidence:** medium. The warning came one call before the `verify`, and the lint takes about 3 s.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /page-readers -- --write/`
3. **For finding 2:** the fix that the open opportunity describes.
   - **Confidence:** low.
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 70k weighted tokens`
4. **For finding 3:** the fix that the open opportunity describes.
   - **Confidence:** low on which of its fixes works.
   - **Tier:** `opportunity: worktree-agents-md-reloaded, about 55k weighted tokens`

## Open questions

- **How should the lint learn the language's methods?** (a) From the prototypes at run time. (b) A line in `IDENTIFIER_ALLOW` for each method as a page needs it. **Recommendation:** (a) (medium confidence). With (b) each new method fails once more. The cost of (a) is that a dead reference to a function of ours named like a built-in method would pass.

## Ledger watch

- OPT-153: not exercised, no grammar page was edited and no foreign-word fence written
- OPT-154: no effect, the owner edited two docs pages and ran no `--lints` before its full `verify` (call 47, 572 s), which failed only on `lint meta docs`
- OPT-161: not exercised, no recording step named a failing test, and the full `verify` failed on a lint, not a test
- OPT-195: not exercised, no list of examples was sorted by hand
- OPT-275: helped, the owner ran `--leftovers` (call 37) before `--write` (call 39) and wrote no scan of its own; reading the list (calls 37 to 39) carried about 27k tokens; the share of real leftovers was not measured
- OPT-277: not exercised, `src/closed-roots.ts` was read (calls 9 and 12) and not edited
- OPT-025: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-207: not exercised, probe matched nothing
- OPT-213: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-218: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-224: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-229: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-239: not exercised, probe matched nothing
- OPT-240: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-249: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-254: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-258: not exercised, probe matched nothing
- OPT-260: not exercised, probe matched nothing
- OPT-261: not exercised, probe matched nothing
- OPT-264: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-266: not exercised, probe matched nothing
- OPT-271: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-281: not exercised, probe matched nothing
- OPT-282: not exercised, probe matched nothing
- OPT-284: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-293: not exercised, probe matched nothing
- OPT-294: not exercised, probe matched nothing
- OPT-295: not exercised, probe matched nothing
- OPT-296: not exercised, probe matched nothing
- OPT-297: not exercised, probe matched nothing
- OPT-299: not exercised, probe matched nothing
- OPT-303: not exercised, probe matched nothing
- OPT-304: not exercised, probe matched nothing
- OPT-305: not exercised, probe matched nothing
- OPT-306: not exercised, probe matched nothing
