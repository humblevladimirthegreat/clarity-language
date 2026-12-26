# Tips from argument-crux

**Status:** IDEA, 2026-12-26 (retro of `argument-crux.md`).
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), `scripts/hooks/procedure-at-edit.mjs`

One phase, one phase owner and a style editor: 1.9M weighted tokens, $6.59, 45 min, all of it on the critical path. The effort (`high`) fitted: the epic had settled the design, and the owner chose how to build it.

## Problem

Tokens:

1. **Browser probes rerun for faults in the probe** (P1, C3): **about 95k weighted tokens and 3.5 critical-path minutes avoidable** (high confidence on the cause, medium on the total).
   - Calls 41 and 42: the first probe left out the site's base path `/grammar/`, waited out its 60 s limit (the call took 131 s), and was sent again (34k).
   - Calls 52 to 54: on the built site the probe filled the names before the page had started, and waited out its limit again (64 s). The owner then looked for the build, which is in `dist/grammar`, not `docs/grammar/.vitepress/dist` (call 53, 31k), and ran the probe with a longer sleep (call 54, 32k).
   - Call 41 also hand-wrote a driver over Chromium's debugging protocol, since the owner believed that Playwright was not installed. It is in `package.json` and `node_modules`. The search that found it (call 15) went to a saved output of 617 lines, whose last two lines name it, and call 16 printed only lines 55 to 400. The driver's cost is not in the total.
   - The `site-probe` warning (OPT-136) had reached the owner before the first probe. It names none of these faults. One probe on each server should have done, plus the rerun after the real fault it found (calls 43 and 44, the dev server's allow list).
2. **Code read wider than its use while mapping** (P1, calls 8 to 16): **about 55k weighted tokens avoidable** (medium-low confidence). The owner read `sides.ts`, `exchange.ts`, `format.ts`, `solve-clingo.ts`, `trial.test.ts` and `clingo-wasm`'s files whole or nearly so and edited none of them, and read three long slices of `solve.ts`. These reads carried about 75k, where outlines and the named declarations would have cost about 20k.

## Sketch

1. **For finding 1:** tighten the `site-probe` warning in `scripts/hooks/procedure-at-edit.mjs`, with its test in `scripts/hooks/procedure-at-edit.test.ts`. Add three facts: Playwright is a dev dependency, so a script in `tmp/scratch/` imports it (`from "playwright"`); every URL starts with `/grammar/`, and the built site is in `dist/grammar`; a page takes no input until its scripts have started, so repeat the first input until the page reacts, not after a fixed sleep. It refines OPT-136, which it would supersede.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `bash /vitepress(\.js)? (?:preview|dev)/` or `bash /from "playwright"/` or `bash /remote-debugging-port/`
2. **For finding 2:** the fix the ledger already describes under this key.
   - **Confidence:** low
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 55k weighted tokens per run

## Open questions

- **Should the browser probe be a shared script instead of a warning (sketch 1)?** (a) A warning: small, and it names each fault seen so far. (b) A helper that starts the server, opens a page at the base path, waits for it to start and stops the server: it removes the faults, but it is a new script to keep. **Recommendation (medium):** (a) now, and (b) if a later run still reruns probes for their own faults.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; none of the 17 matched heredoc calls hung
OPT-101: not exercised, no parked handoff; the match is a call before the first handoff (call 23)
OPT-136: no effect, the `site-probe` warning came before the first probe and both servers were started through `node`, but 2 probe runs (calls 41 and 52) failed on faults of the probe that it does not name, about 95k weighted tokens and 3.5 minutes
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the one lock wait (179 s, behind the build of `row-quotes-whole`)
OPT-153: not exercised, no foreign-word fence was written on a page
OPT-154: helped, C2 ran `--changed --lints` first (call 34, 118 s), which failed on cites of meta sections not yet written with no tests run, and the one scoped check after the fix passed (call 36, 130 s)
OPT-161: not exercised, trigger not met: the one full `verify` passed
OPT-190: not exercised, trigger not met: the solver timings (calls 31 and 32) ended in seconds
OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted by hand
OPT-218: not exercised, trigger not met: the matched call (19) returned about 2k tokens in all
OPT-228: not exercised, trigger not met: the context ended at 275k, under the 300k threshold
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-230: not exercised, probe matched nothing
