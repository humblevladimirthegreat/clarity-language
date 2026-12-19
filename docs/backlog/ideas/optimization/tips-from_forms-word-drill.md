# Tips from forms-word-drill

**Status:** IDEA, 2026-12-19, retro of `forms-word-drill.md` (three phases, phase 1 in two launches around the user's decisions; 6.6M weighted tokens, $18.22, 105 minutes of phase time, no subagents)

**Related:** `.claude/agents/phase-owner.md`, `scripts/hooks/guard-long-read.mjs`, `src/forms/drill.ts`, `scripts/forms.ts`

## Problem

### Token findings

1. **Each phase owner took two to five turns to get `conducting own-phase` into its context (about 90k weighted; about 10k would do).** The print is about 10k tokens (28-34k characters), which is more than Bash shows inline, so it is always saved to `tool-results/`. Every owner then took extra turns to read it:
   - P1, first launch (`a076f14f`): call 2 chained it with `cat` of the story. The Read of the saved file at call 3 was refused by `guard-long-read`, and call 4 read the same file again with `limit: 198`. About 5k extra.
   - P1, second launch (`ad4f5045`): call 3 listed the saved file's headings with `sed`, and call 4 printed it with `awk`. About 6k extra.
   - P2 (`aabb3b4d`): call 2 chained it with the handoff and `git log`. Calls 3-5 read the saved file in three `sed`/`awk` slices (35k for the API calls). About 29k extra.
   - P3 (`a0b68565`): call 2 chained it with `git log`, `git status` and the handoff, and call 5 chained it again with the story. Call 7, a Read with only `offset`, was refused by `guard-long-read`, and call 8 ran the procedure a third time with `head -150`. About 50k extra (call 5 alone cost 37k).

   Each owner needed the whole print, so the right cost is one Read of the saved file with a `limit` at the line count: one turn, which calls 4 and 8 already paid for.

### Time findings

2. **Each drill of a single set reran every corpus text while the owner narrowed down its differences (about 6 critical-path minutes).** In P1's second launch, `forms --drill parser.WORD_ENDING_CONSTRUCTIONS` ran at calls 27, 42 and 51, about 3 minutes each (gaps of 3.1 and 3.3 min), with a small edit before each rerun. Each rerun drilled all of the roughly 8,000 texts again, though the owner only needed to know whether the few texts the last run listed still differed. The owner's *Inefficient* line names it. P2's single-set drill at call 31 (1.7 min) had the same shape. If a rerun drilled only the texts the last log listed, each check would take seconds. One whole-set drill at the end, which catches new differences, would bring the total to about 3 minutes.

## Sketch

1. **Have the owner read the own-phase print once, whole, with a `limit`.** In `.claude/agents/phase-owner.md`, tighten the *At the start* line (line 21) to: run `npm run -s procedure -- conducting own-phase` in a call of its own, never chained with `cat` or `git log`. Its print is longer than Bash shows, so it is saved; Read that saved file once, with `limit` set to its line count (`guard-long-read` refuses a Read with none), and slice nothing. Confidence: medium. The sentence names the failure in the agent file every owner loads. No hook or flag on the *Unattended* list can carry it without changing a deny hook (see *Open questions*).
   **Tier:** unattended
   **Probe:** `hook guard-long-read` or `phase-owner: bash /tool-results\//`

2. **Rerun only the texts that differed last time.** Add `--retry` to `forms --drill SET…` in `scripts/forms.ts`. It drills the named sets over only the texts that `tmp/logs/forms-drill.log` lists as differing for them (the log from a `--all` run, whose ids such as `realize advanced/as-of.md:223` it already prints). The summary line says the run was a retry, so nobody takes it for a whole-set result. The text filter belongs in `drillSet` in `src/forms/drill.ts`. Confidence: medium. Whether a retry also has to show new differences is an open question.
   **Tier:** needs-user: the change is under `src/`.
   **Probe:** `phase-owner: bash /forms -- --drill [a-z]/` or `worker: bash /forms -- --drill [a-z]/`

3. **A resume after the user's decisions loads `apply-user-decision`.** The pack lists one procedure miss: in P1's second launch, call 7 needed `conducting.md#open-decisions`, which `own-phase resume` leaves out. The section's tag already names `apply-user-decision`. In `.claude/agents/phase-owner.md` line 21, add: when the prompt says the user decided, also add `apply-user-decision`. The cost was under 10k this run, so this sits below the threshold. It is listed because the pack names the miss. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /conducting#open-decisions/`

## Open questions

- **Sketch 1: an agent-file sentence, or let a phase owner read a procedure's saved print whole?** `guard-long-read` checks a saved output before it checks `EXEMPT`, so a phase owner, which may read a long page whole, is still refused on the print it most needs. Checking the print's first line (`docs/meta/procedures/…`) and letting it through for `phase-owner` would remove the refused turn without depending on the owner reading the sentence. That relaxes a deny hook, so it needs the user. **Recommendation:** the agent-file sentence now; the exemption if a later retro still finds refused or sliced reads of the own-phase print. Confidence: medium.
- **Sketch 2: should `--retry` also show new differences?** (a) Only the listed texts: fastest, but a fix that breaks another text goes unseen until the whole-set drill. (b) The listed texts plus a sample of the rest: slower, and still not a proof. **Recommendation:** (a), with the summary line saying a whole-set drill is still owed. The whole-set drill is already a step before the handoff. Confidence: medium.

## Ledger watch

OPT-011: not exercised, the probe matched 25 calls by `${…}` paths, but no Bash call ran to its timeout in any of the 4 owners (the owners run as subagents, so there is no exit gap)
OPT-051: no effect, diagnose-background fired once (P1 first launch, the baseline verify at call 5 moved to the background); no heredoc call ran to its timeout in any phase
OPT-059: helped, P2's scoped verify after call 106 failed a `lint meta docs` key on `grammar-tables.md`; the owner checked the fix with `lint:meta-docs` (calls 107, 109), not another verify
OPT-060: not exercised, no follow-ups refill; P1 and P2 read `follow-ups.md` only to append items
OPT-065: no effect, lookup-chain fired once per owner early (4 fires), and one-lookup chains still came after each: P1 first launch 78k (calls 19-21, 40-42), P1 second launch 36k, P2 114k (calls 17-19, 45-47, 81-83), P3 41k (calls 26-29)
OPT-071: promote, P2's one-lookup chains after its lookup-chain fire (03:57) cost 114k weighted, and P1's first launch 78k, both over the 50k trigger
OPT-094: harm, guard-long-read refused 2 Reads of saved `conducting own-phase` prints that the owners needed whole: P1 reread with `limit: 198` (1 extra turn), P3 reran the procedure with `head -150` (2 extra turns, about 20k)
OPT-109: not exercised, size-before-reading never fired; the owners ran `outline --cluster` without it (P1 second launch call 23, P2, P3)
OPT-113: no effect, P1's second launch ran `verify -- --changed` for C5 (03:50:35, about 2 min), then the full verify 4 s after its one small edit, which is the scoped run the change says to skip
OPT-114: helped, the rewrite nudge fired twice (P1 second launch on `src/parse/gloss-inverse.ts`, P3 on `src/forms/drill.ts`); no Edit or Write was refused after it (0 edit-fail) and no whole-file Read followed
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
