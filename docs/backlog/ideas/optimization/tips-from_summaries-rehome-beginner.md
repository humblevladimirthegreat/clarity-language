# Tips from summaries-rehome-beginner

**Status:** IDEA, 2026-12-22 (retro of `summaries-rehome-beginner.md`).

One phase, one phase owner (`633e9398`), no subagents: 50 tool calls, 29 API calls, 1.19M weighted, $3.83, 28 min. The story's size and effort fitted.

## Problem

Tokens:

1. **The owner built its own section printer, and it printed more than prose** (calls 27 and 29 to 33). `--summary-only` lists only the sentences that hold one of a row's forms, so for about 35 sections the owner had to read the section itself. It found no command that prints a section as a learner reads it, and wrote `tmp/scratch/sections.ts`.
   - Calls 29 and 30 printed about 58k characters with most examples and tables still in; the prose alone is about 33k. The turn that took them in cost 101k.
   - The script stopped where a cheat sheet shares a stage page's name, so call 33 printed the missed sections in one more turn (48k).
   - **About 85k weighted avoidable** (medium confidence): about 40k of examples and tables, the rest the repair turn. `summaries-rehome-intermediate-1`, `summaries-rehome-intermediate-2` and `summaries-rehome-advanced` do the same work next.
2. **Tool pages and code read wide while mapping** (calls 9 to 11, 13, 14). The owner read `summary-only.ts` and `add-verdicts.ts` nearly whole, and three long ranges of `grammar-tables.md`, though it edited none of them and wrote its cites through `--add-verdicts`. They carried about 84k; the `--help` text, *Cites and verdicts* and *Teaching witnesses* would have cost about 30k. **About 55k weighted avoidable** (medium confidence).

Time:

3. **Two scoped verifies after the full one** (calls 47 and 49). The full `verify` passed (call 46, 552 s). The owner then ran `verify -- --since origin/main`, which the Definition of Done names, and it built again: 172 s, FAIL, then 173 s, PASS. **About 6 critical-path minutes and 60k weighted avoidable** (calls 48 and 49, at 250k context); it should have taken seconds.
   - `--since REV --reuse` passes on the full run's keys with no build, as the runner's gate already does. The owner left `--reuse` out.
   - The FAIL was not the story's. `origin/main` was 8 commits behind the local `main`, so the check counted `procedure-at-edit.test.ts`, which OPT-139's commit (`c8e2f8f57`) changed on `main` with no doc-reads record.
4. **Waits for the heavy slot** (calls 44 and 46). `engine-diff -- --diff` waited 1.7 min (behind `forms-vowel-series-codes`) and the full `verify` 4.4 min. **6.1 critical-path minutes**, with no other work running.

## Sketch

1. **Print a section's prose.** A flag on `scripts/outline.ts`, `--prose PAGE#ID…`: each named section of a stage page without generated comments, tables, example lines and `{data-form=…}` marks, found with `pageSections` (`src/lint/learning-order.ts`) in the three band folders only. It names each anchor it can't find and prints the rest. Name the flag in the `--summary-only` help in `scripts/grammar-rows.ts`, so the next three stories find it. Confidence: high on the cause, medium on the saving.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /grammar-rows -- --summary-only/`
2. **Wide reads while mapping.** Add this run to the open opportunity; `phase-owner.md` already holds the rule. Confidence: medium.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 55k weighted tokens per run`
3. **Reuse the full verify for a `--since` Done item.** In `.claude/agents/phase-owner.md`, *Check a cluster scoped*, tighten the end of the landing sentence (OPT-140's): the last commit then only deletes the handoff, and a Done item that names `verify -- --since` is checked right after the full `verify` as `npm run verify -- --since main --reuse`, which takes that run's keys in seconds. With no record that serves, the command runs the scoped check itself. Confidence: high.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /verify -- --since (?:origin\/)?main/`
4. **Have the applier record the tests it changes.** In `.claude/agents/optimization-applier.md`, run `npm run test-doc-reads -- --write FILE…` on each test file a fix edits, before its commit. Confidence: medium (the missing record is certain; why the applier left it out was not traced).
   **Tier:** `needs-user: .claude/agents/optimization-applier.md is on the needs-user list`
5. **Heavy-slot waits.** Record the cost under its key; no new fix. Confidence: high on the measurement.
   **Tier:** `opportunity: heavy-slot-wait, 6.1 critical-path minutes per run`

## Open questions

1. **Where does the prose printer go?** (a) A flag on `outline`, which every agent already knows. (b) The whole section's prose inside the `--summary-only` report, which would lengthen a report of about 1,500 lines and changes `src/grammar/`. **Recommendation (medium):** (a).

## Ledger watch

OPT-051: not exercised, 5 heredoc calls, none ran to a timeout; no `deny-stdin-read` or `diagnose-background` fire
OPT-065: not exercised, the one `lookup-chain` fire came at call 49 of 50, and no lookup followed it
OPT-071: not exercised, one fire, at call 49 of 50, with no chain after it
OPT-101: not exercised, the handoff was not parked; call 23 read an earlier story's handoff in one batched call
OPT-123: not exercised, past 150k context (from call 24) the owner made no run of one-search turns
OPT-140: no effect, no `--changed` ran before the full `verify`, but two branch-wide verifies followed it (172 s and 173 s), the second after a test-record commit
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
OPT-066: not exercised, probe matched nothing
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-138: not exercised, probe matched nothing
OPT-139: not exercised, probe matched nothing
