# Tips from forms-trade-retie-gaps-11

**Status:** IDEA, 2026-12-29 (retro of `forms-trade-retie-gaps-11.md`).
**Related:** [the edit-time warnings](../../../../scripts/hooks/edit-advice.mjs), [the claims script](../../../../scripts/claims.ts)

One phase, one subagent: 1.64M weighted tokens, $4.97, 46 minutes. The effort (`high`) fitted: the story named its gaps, and the owner chose how to close them. It ran its size of one phase.

## Problem

Time findings:

1. **The owner waited on every claim of the grammar for a brief of five sentences** (high confidence on the wait, medium on the cause). About 8 critical-path minutes avoidable (P1, call 33).
   - The `seam` slot's new value changed the stamps of five sentences, all on `hooked-joins.md`. Call 33 ran `npm run claims` (161 s) and then `npm run claims -- --solver` (334 s), whole and in the foreground. The reader, started in the same message (call 34), took about 1 minute. Nothing else ran beside them.
   - The retro ran the claims of those sections and of `numeric-derivation.md#numeric-derivation` with `--only` and `--no-cache`: 7 s for the parser's and 5 s for the solver's.
   - The `claims-brief` warning, which arrived with call 32's brief, asks for both whole runs before the reader starts, and names neither `--only` nor the background. The `solver-long-checks` warning names both, but it comes only with a test run on the solver's files.
   - A whole run still has to pass once. The full `verify` reused the passes of call 33. Run in the background, beside C3, it would have held nobody up.

Not findings:

- **The first read of the gaps' lines and long rows** (about 40k tokens, the report's *Inefficient* line): the story names those lines, and the owner had to judge each.
- **The scoped check of C1 and C2** (406 s, call 38): it ran once, passed, and covered 130 test files before the commit.
- **The full `verify`** (397 s) and the baseline (445 s, with the owner mapping and editing beside it).

## Sketch

1. **For finding 1:** change the text of the `claims-brief` warning in `scripts/hooks/edit-advice.mjs`. Before the reader starts, run the brief's sections alone: `npm run claims -- --only PAGE#ID…`, then the same with `--solver`. Once the claims and the engine code are final, run both whole once, in the background beside the next work, and read their logs before the full `verify`. The rest of the text stays: write the brief again when a claim changed, the reader's `model` and `effort`, and two rounds at most. Update the warning's test in `scripts/hooks/edit-advice.test.ts`.
   - It refines OPT-301 with the flag of OPT-302.
   - **Confidence:** medium-high: `--only` is enough before the reader (high), and the owner follows the warning (medium).
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims [^;&|]*--brief/`

## Open questions

1. **The warning, or the brief's own output?** `grammar-rows -- --claims --brief` could print the two `--only` commands with its sections filled in, which leaves nothing to look up. **Recommendation:** the warning first, since it is a change of words, and the output if a later retro finds a whole run before a reader again (medium confidence).

## Ledger watch

OPT-039: not exercised, the one `git worktree add --detach` was the scratch tree of the trade, not an earlier commit to compare round trips with
OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 11 heredoc calls, none hung
OPT-060: not exercised, no refill; the owner read `follow-ups.md` to add one item
OPT-101: not exercised, no parked handoff; the match printed an earlier story's handoff (call 11)
OPT-152: not exercised, the pack has no *Machine stops* section, and the heavy lock was waited on for 0.0 min
OPT-154: not exercised, the one scoped check (call 38, 406 s) ran without `--lints` and passed
OPT-161: not exercised, trigger not met: the recording step (call 38) named no failing test, and the full `verify` passed
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand; the matches are edit scripts and a scan of literals
OPT-207: no effect, the warning reached the owner, and call 37 still put a pipe and `;` between checks before the scoped check; `guard-long-output` refused it, and call 38 joined them with `&&` and a log
OPT-254: not exercised, `--check` gave 0 findings and no `verify` failed on a cite
OPT-275: helped, the owner ran `--leftovers` (call 47) before `--write` (call 49); the list of lone endings (call 48, 4k tokens, 12k carry) showed one false positive of the story's own new code, fixed in call 50
OPT-282: not exercised, no search for sentences with no claim; the match wrote a brief of changed claims
OPT-301: no effect, the warning came with the brief (call 32), but the owner started the reader in the same message as the claims (calls 33 and 34), not after they passed; one reader, not refused, and no claim changed; the two whole runs it asks for took 8.3 minutes (finding 1)
OPT-302: no effect, call 33 ran the claims whole and in the foreground (161 s and 334 s) for five changed sentences, with no `--only` (finding 1)
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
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
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-276: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-285: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
OPT-288: not exercised, probe matched nothing
OPT-289: not exercised, probe matched nothing
OPT-291: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-298: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-300: not exercised, probe matched nothing
