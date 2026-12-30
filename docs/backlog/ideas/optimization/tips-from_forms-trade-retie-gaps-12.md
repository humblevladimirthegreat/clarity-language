# Tips from forms-trade-retie-gaps-12

**Status:** IDEA, 2026-12-29 (retro of `forms-trade-retie-gaps-12.md`).
**Related:** [the meta lint's identifier rule](../../../../scripts/lib/meta-docs-identifiers.ts)

One phase, no subagents: 1.36M weighted tokens, $4.08, 32 minutes. The effort (`high`) fitted: the gaps were named, and the owner chose how to close them. Savings are estimates.

## Problem

Token findings:

1. **The meta lint refused a true sentence, and only after the full `verify`** (high confidence). About 88k weighted tokens and 1.3 critical-path minutes (P1, calls 48 to 50); about 5k tokens and a few seconds would have done.
   - Call 34 wrote `word.endsWith('l')` into `docs/meta/form-tables.md` and committed it with no `lint:meta-docs` run. The full `verify` of call 47 (572 s) then failed on that lint alone.
   - The lint was wrong. `endsWith` is a method of every JavaScript string, but the `identifiers` rule knows only names that the repo's code declares, and global objects such as `JSON`. So it reported `no member endsWith`, and after the first rewording `no declaration of endsWith`. Its advice, *correct the reference, or delete its sentence*, fits neither.
   - Call 48 was refused for a pipe, call 49 failed the lint again, and call 50 took the example out of the page.
   - Not counted: whether the gate had to repeat the full `verify` because this one failed.

Not findings:

- the grep of the leftovers list (call 39): 5k tokens, 17k of carry
- the repeat of the retie for *Olazun*, which the Definition of Done's trial brought to light
- the waits on the heavy lock, 4.5 minutes over three runs

## Sketch

1. **For finding 1, the lint:** in `scripts/lib/meta-docs-identifiers.ts`, count the methods of JavaScript's own types as declared: the property names of the prototypes of `String`, `Array`, `Map`, `Set`, `RegExp`, `Promise` and `Number`, read at run time. Apply it to a call (`endsWith(`), and to a dotted reference whose first name the code declares (`word.endsWith`). Add a test with both spans of this run, and one that a made-up method still fails.
   - **Confidence:** high on the cause, medium on the saving.
   - **Tier:** `needs-user: it makes a check accept more`
   - **Probe:** `phase-owner: bash /lint:meta-docs/`

## Open questions

- **How should the lint learn the language's methods?** (a) From the prototypes at run time. (b) A line in `IDENTIFIER_ALLOW` for each method as a page needs it. **Recommendation:** (a) (medium confidence). With (b) each new method fails once more. The cost of (a) is that a dead reference to a function of ours named like a built-in method would pass.
