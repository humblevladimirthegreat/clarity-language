# Tips from the run of rulings-member-claims

**Status:** IDEA, 2026-12-22

One phase, no subagents: $4.54, 1.49M weighted tokens, 42 minutes, all of it on the critical path. Two causes reach the threshold, both in the checks. Calls are those of `0db501f8`.

## Problem

1. **Three of the four scoped verifies were avoidable** (P1, calls 39, 43, 44 and 52): about 10.0 minutes, and about 85k weighted tokens by estimate.
   - Call 39 (C1, 191 s) failed on an agent summary sentence with no verdict and on the stale golden `src/grammar/fixtures/expand-rows.jsonl`. The owner had run `--prose` and `lint:agent-summaries`, as the `grammar-markdown` warning says, but neither gives a summary sentence's verdict. `grammar-rows -- --summaries <page>` does, in about 2.5 s, and the warning does not name it. No warning names the golden, whose test runs in about 1 s.
   - Call 43 (C1, 201 s) ran the generators and the verify in one command. The generators printed `confirm (1): … extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m`, and the verify then failed on that stamp. Call 44 confirmed it and passed (180 s).
   - Call 52 (C2, the last cluster, 207 s) passed, and the full `verify` followed (call 56) with only commits, `engine-diff`, `sweep`, `round-trip` and a follow-up between. `conducting.md#quiet-verification` gives such a cluster no scoped verify. `.claude/agents/phase-owner.md` (*Check a cluster scoped*) asks for one with no exception, and the story's Definition of Done lists one.
   - It should have cost one scoped verify, call 44's. Finding and fixing the two failures took calls 40 to 43 (115k), where one call of about 30k would have done.

2. **An idle wait for the heavy slot, with `sweep` queued behind it** (P1, call 53): about 10 minutes in one foreground call, plus 0.7 minutes of slot wait before the full `verify` (call 56).
   - `engine-diff -- --diff` waited 5.0 minutes for builds of `generic-ui-host` and `forms-spelling-code-types`, then ran 0.9.
   - `sweep -- --diff`, chained after it, took 4.0 minutes, about 2 of them to compute the fork's counts. It takes no heavy slot, so it would have fitted in the wait. The chain passed the 600 s Bash timeout.
   - Side by side, the two would have taken about 6 minutes in place of 10. The slot wait itself, 5.6 minutes over the run, is the cause the opportunity `heavy-slot-wait` measured before.

## Sketch

1. **Name the fast summary check in the `grammar-markdown` warning** (`WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, with its test). Where it says to run `lint:agent-summaries` after touching an agent summary, add `npm run -s grammar-rows -- --summaries <pages>`: each page's line must say `0 with no verdict`. Confidence: high.
   - **Tier:** `unattended`
   - **Probe:** `edit docs/grammar/**/*.md` or `bash /grammar-rows -- --summaries/`

2. **Add a `grammar-row-edit` path warning for `src/grammar/**/*.ts`, tests left out** (the same file and test). Its text, in about two sentences: before the scoped verify, run `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` and `npm run grammar-rows -- --render --write`; when that prints a `confirm (N):` line, read those sections and run it, and start `verify -- --changed` only in a later call. Confidence: high.
   - **Tier:** `unattended`
   - **Probe:** `edit src/grammar/**/*.ts` or `bash /UPDATE_GOLDEN/`

3. **Give the phase-owner file the exception the procedure has** (`.claude/agents/phase-owner.md`, *Check a cluster scoped*). Add one clause: a cluster whose next check is the full `verify` takes no `verify --changed`, only its `npm test -- FILE`, also when the Definition of Done lists `verify -- --changed`, since the full run covers it. The user already applied this rule to `conducting.md#quiet-verification` (OPT-113, kept), so no check is newly skipped. Confidence: medium.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /verify -- --changed/`

4. **Run `sweep` beside `engine-diff`, not after it** (the `engine-diff` warning in `scripts/hooks/procedure-at-edit.mjs`, with its test). Add one sentence: when you also want `npm run sweep -- --diff`, start it first in its own call with `run_in_background`, since it takes no heavy slot and about 4 minutes, and collect it with `npm run sweep -- --wait`. The `engine-diff` warning fired at 18:34, 24 minutes before the chained call; the `sweep` warning fires only on the `sweep` call itself, too late. Confidence: medium.
   - **Tier:** `unattended`
   - **Probe:** `bash /sweep -- --diff/`

5. **Record the slot wait.** Its fix is in the shared lock or the queue, and this run shows no new one. Confidence: medium.
   - **Tier:** `opportunity: heavy-slot-wait, 5.6 critical-path minutes`

## Open questions

1. Should one command run the generators in an owner's checkout? The owner wrote `tmp/scratch/gen.sh`, a copy of `POST_MERGE_GENERATORS`, and ran it for each cluster, since only `unit-worktree -- merge --generate` runs that list.
   - (a) No: the warning of sketch 2 names the commands a row edit needs.
   - (b) Yes: a `unit-worktree -- generate` command that runs the list and exits non-zero while a `confirm (N):` line is open, so a verify chained with `&&` does not start.

   **Recommendation (medium):** (a) now, and (b) if a later retro finds an owner writing the script again.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire, on the chained `sweep` of call 53 at its 600 s timeout; the owner started no second copy, did not poll, and read the output once (call 55); 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-118: not exercised, no fixture named an epic or story; the one `xargs sed -i` (call 52) listed only files under `src` and `docs/grammar`, so no tool-written JSON was in reach
OPT-120: not exercised, no runner test file ran; the probe matched the `diagnose-background` fire on `sweep`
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
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
