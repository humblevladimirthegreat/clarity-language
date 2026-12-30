# Tips from the run of `family-member-by-slot.md`

**Status:** IDEA (2026-12-30)

One phase, 26 minutes, $3.62, 1.12M weighted tokens, no subagents.

## Problem

Token finding:

1. **The owner read code well past what it edited while mapping** (P1, calls 12 to 20 and 30 to 33; high confidence on the cause, medium on the amount). About 65k weighted tokens of carry were avoidable, and the context stood at 215k before the first edit.
   - Call 16 printed `src/parse/scope.ts` lines 330 to 620 (about 18k of carry). The commit changed nothing in that file past line 296.
   - Call 17 printed most of `src/parse/slot-match.ts`, which the commit does not touch (about 12k); its outline was already printed by call 11.
   - Calls 18 to 20 printed test files, `scripts/cheat-sheet-blocks.ts`, `src/realize/meaning.ts` and `src/interpret/equal.ts` in slices, where the few lines around each hit would do (about 20k).
   - Calls 30 to 33 read ranges of `scope-profiles.ts`, `scope.ts` and `types.ts` again that calls 12 and 13 had printed with `sed -n` (about 17k). The edits then went through a script, which needs no Read.
   - It should have cost the named declarations alone.
   - Not counted, since they are under the threshold alone: two wide greps, call 8 (30k characters) and the `.member` grep of call 14 (7.5k), about 30k of avoidable carry.

Time finding:

2. **A scoped check ran in full before the full `verify` of a one-cluster story** (P1, calls 45 and 51; high confidence on the times, medium on the saving). About 6.6 critical-path minutes.
   - Call 45 ran `verify -- --changed` (396 s, 201 test files). Then `engine-diff -- --diff` and `round-trip -- --check` ran (4 minutes with their wait), and call 51 ran the full `verify` (437 s), which covers all that the scoped check covers. Both passed.
   - The owner followed the rule: `.runner/agents/phase-owner.md` (*The checks here*) lets a last cluster skip the scoped check, but has one that runs `engine-diff` or a drill first take it, since a fix after the full `verify` reruns them.
   - Here that guarded a rerun of about 1 minute of work (`engine-diff` reported 57.9 s in all) with a check of 6.6 minutes, after typecheck and over 1,000 tests chosen by name had passed (call 43).

## Sketch

1. **For finding 1:** no new fix; the same cause as the open opportunity. This run adds that ranges printed by `sed -n` were read again with Read though the edits were scripted, so a hook that answers a long slice with the outline should also count ranges already printed.
   - **Confidence:** low on the fix
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 65k weighted tokens per run`
2. **For finding 2:** in `.runner/agents/phase-owner.md` (*The checks here*), narrow the exception: a last cluster that runs only `engine-diff` or `round-trip -- --check` before the full `verify` takes no `--changed`; it runs typecheck, the tests of the code it changed and the quick lints, then those two, then the full `verify`. A drill, which takes much longer, keeps the scoped check before it. When the full `verify` fails, the fix is checked by name, and `engine-diff` runs again only if the fix touched the engine.
   - **Confidence:** medium, from one run
   - **Tier:** `needs-user: it drops a check that a standing rule asks for`
   - **Probe:** `phase-owner: bash /engine-diff -- --diff/`

## Open questions

- **Should a last cluster that runs `engine-diff` skip the scoped check?** Options: always; only when no drill or other long run comes first; never, as now. **Recommendation:** only when no drill or other long run comes first (medium confidence). The full `verify` still runs, so nothing goes unchecked, and a failure costs a second full run in place of the scoped one.

## Ledger watch

OPT-154: no effect, C1 edited `docs/meta/interpreter.md` and the owner ran no `--changed --lints`; it ran the lints by name, and its one scoped check (call 45, 396 s) passed first time
OPT-161: not exercised, trigger not met: the recording step (call 44) named no failing test, and the full `verify` passed
OPT-195: not exercised, no list of examples was sorted; both matches are edit scripts
OPT-207: helped, the warning came with calls 43 and 44, which used `;` and pipes, and call 45 joined its checks with `&&` and redirected the row check
OPT-261: not exercised, trigger not met: `engine-diff` (call 48) showed 0 differences, so nothing was taken back
OPT-307: helped, `page-readers`, `lint:fallbacks` and `lint:meta-docs` were chained before the scoped check (call 45), and it and the full `verify` (call 51) passed; the scoped run before the full one came from the `engine-diff` rule of finding 2, not from the chain
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-306: not exercised, probe matched nothing
OPT-308: not exercised, probe matched nothing
