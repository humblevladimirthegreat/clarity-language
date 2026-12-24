# Tips from argument-sides

**Status:** IDEA, 2026-12-24 (retro of `argument-sides.md`).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [retie-inputs.ts](../../../../scripts/lib/retie-inputs.ts), [retie.md, Tests](../../../meta/procedures/retie.md#tests)

One phase, one phase owner (`f822adcf`), no subagents: 69 tool calls, 42 API calls, 1.86M weighted, $5.76, 31 min. The story's effort (`high`) fitted: the epic had settled the lists, the owner settled only autonomous decisions, and every check passed first time.

## Problem

Tokens:

1. **Code read wider than its use while mapping** (P1, before the preflight commit in call 31), all by `sed -n` in Bash: **about 75k weighted avoidable** (medium confidence, since the needed part is an estimate).
   - Six reads carried about 149k: `standing.ts` nearly whole (calls 10 and 21, 29k and 26k), `log.ts` and `cli.ts` in long ranges (calls 15 and 16, 26k and 30k), `match.ts` in long ranges (calls 13 and 14, 20k and 18k). The named declarations would have cost about 75k.
   - The edits were small: about 60 changed lines in `standing.ts`, 34 in `cli.ts`, 15 in `log.ts` and 7 in `match.ts`.
   - The first `standing.ts` read (call 10) went out in the same message as the read of the saved outline of those files (call 11), so the outline could not narrow it.
2. **A fixture written where a retie does not walk, then moved into its test** (P1, C3, calls 54 to 59): **about 75k weighted avoidable, and about 1.5 critical-path minutes** (medium confidence).
   - The owner wrote the trial's exchanges to `src/argument/fixtures/trial.txt` (call 51). `retie-docs` walks only `src/interpret/fixtures/` and `src/spec/fixtures/`, so a respelled root would have broken the test. The owner found this in call 55, once the cluster was finished, and started the scoped check in the same message.
   - Moving the cases into `trial.test.ts` took a conversion script that was sent twice (calls 57 and 59, 39k each). Call 57 opened with a `pkill` by command line, which `deny-pattern-kill` rightly refused, and the refusal dropped the whole call.
   - C3's scoped check was started three times (calls 56, 58 and 59) where one would do. Cases written in the test from the start would have cost none of this.

## Sketch

1. **Record the cause; add no text.** This is one more run of an open opportunity. Its proposed fix, a hook that answers a long code read before the preflight commit, should also cover a read sent beside the outline of the same file. Confidence: medium on the amount, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 75k weighted tokens per run`
2. **Warn at the first write of a text fixture that no retie walks.** Add a path warning, `unwalked-fixture`, to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, for a `.txt` file in a `fixtures/` folder under `src/` other than `src/interpret/fixtures/` and `src/spec/fixtures/`, with a test. Its text, roughly: *`retie-docs` respells Ageben in fixtures only under `src/interpret/fixtures/` and `src/spec/fixtures/`. Put Ageben cases in the test file as string literals, which it does respell; a fixture with no Ageben may stay.* Run over this transcript, the hook's `bashEdits` lists `src/argument/fixtures/trial.txt` at call 51, so the warning would have come before the test was built on the file. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `edit src/*/fixtures/*.txt`

## Open questions

1. Where should the fixture rule live?
   - (a) the path warning of sketch 2
   - (b) `retie-docs` walks every fixture folder under `src/` that holds Ageben

   **Recommendation:** (a) now, medium: it is small and advisory. (b) would remove the trap, but the folders hold several formats (glosses, JSON, exchange text), and the retie's fixture pass reads one line format.

## Ledger watch

OPT-051: not exercised, about 20 heredoc calls, none ran to its timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-060: not exercised, no follow-ups refill; the owner read two items of `follow-ups.md` (call 29) and removed the one it fixed
OPT-108: not exercised, trigger not met: no leaf ran, and `engine-diff` showed 0 differences; the probe matched the report's line on the trial fixture
OPT-152: not exercised, the pack names no machine stop, and the heavy lock waited 0.0 min
OPT-154: harm, by its **Harm:** line: `--changed --lints` passed first time in all four clusters (calls 35, 47, 54 and 63; the last three took 29 s, 51 s and 33 s), and the scoped checks after them passed at once (120 s, 76 s, 67 s and 63 s), so the lint rounds caught nothing, about 2 min in all
OPT-161: not exercised, trigger not met: no recording step named a failing test, and the one full `verify` passed (233 s)
OPT-168: helped, `outline --cluster` (call 27) printed the open item on `standingOf` in `src/interpret/standing.ts`; the owner settled it within C2 and removed it, with no item met after the full `verify` and no widening beyond what the lists needed
OPT-169: not exercised, the probe matched a slice of a saved outline (call 11), not a search, and the warning did not fire
OPT-181: helped, `mkdir -p docs/plans/active` opened the command that first wrote the handoff (call 31), which was written once, with no call of its own for the `mkdir`
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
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
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-177: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
