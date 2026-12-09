# Tips from the run of `realizer-gaps-numbers-cites.md`

**Status:** IDEA, 2026-12-09

**Related:** [verify.ts](../../../../scripts/verify.ts), [lib/verify.ts](../../../../scripts/lib/verify.ts), [lib/verify.test.ts](../../../../scripts/lib/verify.test.ts)

A queue run: planning took 5 min and $2.96, and phase P1 took 18 min and $4.03 (2.1M weighted tokens in all). One cause reached the threshold; its sketch is applied as OPT-042. No time cause reaches 5 critical-path minutes. The longest gaps were waits on running workers or on the phase's full `npm test`. The one rerun was call 55's second `verify --since`, about 1.4 min and 11k.

## Open questions

1. **Fix the cause.** The missing `vue-tsc` in the main checkout's `node_modules` has now cost three runs, and `follow-ups.md` lists it twice (from `runner-fixes.md` and `markup-next-index.md`). Running `npm install` in the main checkout removes the cause of the old `lint ageben` keys that every scoped verify counted as new in this run (about 135k weighted tokens; OPT-042 now labels such keys). Making `verify --baseline` refuse a baseline whose build exited before its test job is needs-user. **Recommendation:** run `npm install` in the main checkout, **high** confidence.
