# Tips from claims-follow-ups-2026-12-29

**Status:** IDEA, 2026-12-30 (retro of `claims-follow-ups-2026-12-29.md`).
**Related:** [the edit-time warnings](../../../../scripts/hooks/edit-advice.mjs), [the full check](../../../../scripts/verify.ts), [claims](../../../meta/grammar-tables.md#claims)

One phase, one owner and 4 `Explore` readers: 2.2M weighted tokens, $7.08, 54 minutes. The effort (`high`) fitted: the design was settled, and the claims that came out false were sent on, not decided. Call numbers are those of `--show main:ae89c691:N-N`. Savings are estimates.

## Problem

Token findings:

1. **A row file and a long slice of its types read into the owner's context while mapping** (medium confidence). Before the preflight commit the owner read `src/grammar/word-groups.ts` whole (call 9, 52k of carry) and 200 lines of `src/grammar/types.ts` (call 13, 18k). It later changed a few lines of the first. An outline and a grep for the groups the claims name would have cost about 20k. Avoidable: about 50k weighted tokens.

Time findings:

2. **The full `verify` failed on stale read-by blocks alone** (high confidence). The claims changed the *grammar row cites* lines of 16 pages' read-by blocks. The owner ran `grammar-rows -- --check --render --prose` first (call 59), as the `grammar-row-edit` warning asks, and it passed; that warning names `page-readers -- --write` only for an edit that *only adds cites or verdicts*. The `verify` (call 61, 4.6 minutes) then failed on those blocks and nothing else. Meanwhile the baseline of `ageben-marked-in-tests` had asked for the heavy slot, so the second `verify` (call 62) waited 5.6 minutes behind it and ran for 3.3. With the blocks written first (seconds), the phase could have ended after call 61: about 9.8 critical-path minutes and 40k weighted tokens.
3. **The whole type check in every round of claim edits** (medium confidence). Twelve calls (32, 33, 37, 38, 40, 49 to 53, 56 and 57) ran `npm run -s typecheck`, 13 times in all, nearly always in series with `claims`. Each claim pass takes about 6 to 12 s with its start. The type check takes 7 s with nothing changed and about 40 s with no record kept (measured after the run), and calls 33, 51 and 56 leave about 60 s for it. `claims` itself names a wrong group or a fill that finds no word. One type check before each of the 2 cluster commits would do: about 7 critical-path minutes.

## Sketch

1. **Outline a row file while mapping** (low confidence that a further sentence helps).
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 50k weighted tokens
2. **Put the read-by check in the command the warning gives** (high confidence). In `scripts/hooks/edit-advice.mjs`, the `grammar-row-edit` warning: the command before the next verify becomes `npm run -s grammar-rows -- --check --render --prose > tmp/scratch/grammar-rows.log && npm run -s page-readers && npm run -s verify …`. With no flag, `page-readers` only checks, in about 2 s. Say that a claim added or changed makes these blocks stale too, and that `npm run -s page-readers -- --write` and a commit fix it (in a unit worktree, leave it out). Shorten the *only adds cites or verdicts* sentence to match. Test: `scripts/hooks/edit-advice.test.ts`.
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/grammar/**/*.ts` or `phase-owner: bash /grammar-rows -- --check --render/`
3. **Have the full `verify` check the read-by blocks before it asks for the heavy slot** (medium confidence). It already writes the cheat-sheet blocks before the build. Outside a unit worktree, `scripts/verify.ts` would run `page-readers` there too, in about 2 s, and stop with a line that names the `--write`.
   - **Tier:** deferred: a later retro finds a full `verify` that failed on stale read-by blocks alone after sketch 2 landed
   - **Probe:** `phase-owner: bash /page-readers -- --write/`
4. **Warn against a type check in each round of claims** (medium confidence). In `scripts/hooks/edit-advice.mjs`, a new warning, once per context, on a Bash call that runs both `typecheck` and `claims -- … --only`: while the claims still change, run the claims alone, since they name a group or a fill that does not exist; run `npm run -s typecheck` once, before the cluster's commit. Test: `scripts/hooks/edit-advice.test.ts`, with the command of call 33.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /run -s typecheck[^]*claims -- [^;&|]*--only/`

## Open questions

- **Finding 2: a warning, or the tool?** The warning (sketch 2) is small, and this owner did run the command it gives. The check inside `verify` (sketch 3) can't be missed, but changes what `verify` does. **Recommendation:** the warning now, the tool if it happens again (medium confidence).
- **Finding 3: leave the type check out of the rounds, or run it beside the claims?** Beside them it still holds each round up, since it is the longest of the three. **Recommendation:** leave it out (medium confidence).

## Ledger watch

OPT-154: not exercised, the owner ran no `verify -- --changed`; the probe matched the handoff's text
OPT-161: not exercised, the recording step (call 54) named no failing test, and the full `verify` failed on read-by blocks alone
OPT-195: not exercised, trigger not met: the 121 sentences went to three `Explore` readers in a brief, and no list of examples was sorted by hand
OPT-207: helped, the warning came with a deny on call 41 (`npm test … | tail; git commit`); call 43 joined them with `&&` and a redirect, so the failing test stopped the commit, and no long check later ran on past a failed one
OPT-261: not exercised, trigger not met: `engine-diff` ran once (call 58) with 0 differences
OPT-282: not exercised, both `--claims` runs (calls 14 and 53) wrote a reader's brief; nobody looked for sentences with no claim
OPT-306: not exercised, neither the parser nor the solver changed; both whole passes ran once (call 57, about 17 s) before the full `verify`, and no check failed on a claim
OPT-307: no effect, the full `verify` (call 61) failed on stale read-by blocks alone; the warning fires only on `page-readers`, so it came at call 62, after the failure, and that call still left out `lint:fallbacks` and `lint:meta-docs`
OPT-308: not exercised, no parser change; the whole claims ran in the foreground (call 57) for 11 s, since most passes were kept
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
OPT-275: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
