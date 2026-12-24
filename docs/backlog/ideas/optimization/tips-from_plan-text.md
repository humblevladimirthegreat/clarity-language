# Tips from plan-text

**Status:** IDEA, 2026-12-24 (retro of `plan-text.md`).

One phase, one phase owner (`5075b00e`), no subagents: 50 tool calls, 31 API calls, 1.39M weighted, $4.41, 26 min. The story's effort (`high`) fitted: the epic had settled the design, and the owner chose how to build it.

## Problem

Tokens:

1. **The owner read code wider than its use while mapping** (cause key `owner-reads-code-whole-while-mapping`): about 122k of carry, where about 65k would have done, so **about 55k weighted avoidable** (medium-low confidence: the needed part is an estimate, and the total is close to the bar).
   - All of it was by `cat` and `sed -n` in Bash, before the handoff in call 34, which came at 225k of context.
   - `kinds.ts`, `users.ts`, `names.ts` and `entries.ts` whole, beside `store.ts` and most of `pack.ts` (P1, call 9, 33k). Only `store.ts` and `pack.ts` were edited; the reader imports one function of `kinds.ts`.
   - `evaluate.ts` lines 1 to 275 and `run.ts` lines 160 to 325 (call 11, 31k). The change exports one type and one function of `evaluate.ts`, and imports from `run.ts`. The owner had outlined both in call 7.
   - `types.ts` lines 36 to 418 (call 13, 24k), `log.ts` lines 60 to 275 (call 20, 15k) for a two-line edit, and `host.ts` lines 257 to 547 (call 21, 19k), not edited.
   - The phase report also names `actions.ts` and `admission.ts`. Those reads cost little: the output of calls 12 and 27 was too long, so it was saved to a file and only a 2 KB preview reached the context (3k of carry each).

Time: no cause reached 5 critical-path minutes. The one long lock wait was 4.6 min, for `engine-diff -- --diff` (call 48) behind the start baseline of `point-back-hooks-all`; the full `verify` after it waited for nothing and ran 3.8 min.

## Sketch

1. **Count this run under the open opportunity.** Its entry in `docs/meta/optimization-ledger.md` already holds the fix's shape, a read hook that answers a long code read before the preflight commit with the file's outline. This run bears out two of its points: the hook has to take each file of a command, since call 9 read six, and it has to ask for line ranges, since a printed outline did not narrow the reads of call 11. Confidence: medium on the cause, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 55k weighted tokens per run`

## Open questions

None beyond those in the opportunity's entry.

## Ledger watch

OPT-051: not exercised, at least 12 matched heredoc Bash calls by the phase owner, 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no call flagged for a timeout
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the 4.6 min lock wait (`engine-diff --diff`, 278 s, behind the baseline of `point-back-hooks-all`)
OPT-154: harm, by its **Harm:** line: on C1, which added files and a page, `--changed --lints` passed first time (call 42, 59 s) and the scoped check then passed at once (call 43, 80 s), so the lint round caught nothing; C2 edited three pages with no `--lints` round, and its scoped check passed first time (call 46, 130 s)
OPT-161: not exercised, trigger not met: no recording step (calls 42 and 46) named a failing test, and the one full `verify` passed
OPT-168: not exercised, `outline --cluster` (call 32) printed 3 open follow-ups (lines 14, 36 and 46 of `follow-ups.md`), none of which the change fixed; the owner neither widened the story for them nor reported one met late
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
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
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-177: not exercised, probe matched nothing
OPT-178: not exercised, probe matched nothing
