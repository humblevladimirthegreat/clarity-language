# Tips from the simplify-reference-restate run

**Status:** IDEA, 2026-12-11. Written by the retro after the `npm run run-queue` run of `simplify-reference-restate.md` (one phase, P1, 2026-12-11, 27 minutes, about 3.0M weighted tokens, $9.08).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [lint-forward-links.ts](../../../../scripts/lint-forward-links.ts), [style-editor.md](../../../../.claude/agents/style-editor.md)

## Problem

P1 ran five worker leaves (C1 to C5) in one message, then a style tail, then the full verify. Its critical path was about 27 minutes: the owner's 11, the slowest leaf's 9 (C2), and the style tail's 7. Two causes pass the bar.

### Tokens

1. **Leaves guessed the `lint:forward-links --from/--to` page format** (about 51k weighted tokens; it should have cost one call, about 5k). The tool only accepts a stage page's file name (`topic.md#topic-return`). The leaves first wrote the site link form (`topic#…`, `/topic#…`), and then the repo path (`intermediate/topic.md#…`, `docs/grammar/…`). Each wrong form gets the reply `… is not a stage page`. The help says only `PAGE[#ID]`.
   - C4 (`ad94d01a`): calls 4 to 8, then 4 avoidable calls, about 20k
   - C2 (`af9c9b23`): calls 16 to 19, then 3 avoidable calls, about 22k
   - C3 (`a1dcbe45`): call 5 checked five targets in the link form. All five failed, and it gave up on the tool, about 9k

   This is the second run in a row with this cause: B2 of `simplify-numbers-prefix-rule.md` spent 5 calls on it (OPT-017's run line). The `forward-links` path warning gives the same bare `PAGE[#ID]`. It is delivered on the first edit of a stage page, but C4 and C2 checked their links before their first edit.

### Time

2. **A scoped verify did the job of a prose check** (about 5.4 critical-path minutes and about 54k weighted tokens; it should have cost about 0 minutes and 10k).
   - **The leaves.** C1, C2 and C3 ran `verify --changed` after a prose edit: 3.2 to 3.9 minutes each. Verify then reported a `beginner-lead` or `long-paragraph` warning. Each leaf grepped `tmp/logs/verify-last.log` for it, ran `lint:prose -- --report`, fixed the warning and checked again. C1 and C2 reran verify; C3 reran lint:prose only.
     - C1: calls 31 to 35, 15k avoidable
     - C2: calls 48 to 52, 19k avoidable, and about 2 minutes on the critical path, since C2 was the last leaf to finish
     - C3: calls 33 to 34, 9k avoidable

     All three leaves ran `grammar-rows --prose` before verify, as the `grammar-markdown` path warning says. That warning does not name `lint:prose`.
   - **The style editor** (`a2e2ea21`, call 49) ran `verify --changed`, as its step 9 says. Its `lint:prose --report` and `wording-only` had already passed (calls 46 to 48). The owner committed its edits unchanged and ran the full verify (owner call 49). So the style editor's 3.4 minutes and about 11k tokens bought nothing. That step sits on the critical path, because the style tail runs alone.

## Sketch

1. **Name the page format where the agent meets it.** Make two changes:
   - In `scripts/hooks/procedure-at-edit.mjs`, add `runs: (name) => name === "lint:forward-links"` to the `forward-links` warning, so the first run also delivers it. Reword its text to: `--from topic.md#ID --to knowing.md#ID: PAGE is the page's file name, not its link (/topic) or its repo path`.
   - In `scripts/lint-forward-links.ts`, the `--from` and `--to` help lines say *a stage page's file name, such as `topic.md`*.

   Confidence **high**.
   **Tier:** unattended
   **Probe:** `worker: bash /lint:forward-links -- --from/` or `style-editor: bash /lint:forward-links -- --from/`
2. **Run lint:prose before the scoped verify.**
   - a. In the `grammar-markdown` warning in `scripts/hooks/procedure-at-edit.mjs`, change *run `npm run -s grammar-rows -- --prose <pages>` before the scoped verify* to: *run `npm run -s grammar-rows -- --prose <pages>` and `npm run -s lint:prose -- --report <pages>` before the scoped verify, and fix their lines first: a prose warning verify finds costs a rerun*. Confidence **high**: all three leaves followed the `grammar-rows` half of this warning.
     **Tier:** unattended
     **Probe:** `worker: bash /verify-last\.log/` or `worker: bash /lint:prose -- --report/`
   - b. In `.claude/agents/style-editor.md` step 9, drop the closing `verify --changed`. The launcher's full verify always follows the style tail, and `wording-only` plus the `lint:prose` baseline check already cover the style editor's own edits. Confidence **medium**.
     **Tier:** needs-user: it removes a check step, and the style editor's agent file is outside the applier's envelope
     **Probe:** `style-editor: bash /npm run verify -- --changed/`

## Open questions

- **For 1, should `lint:forward-links` also accept the link and repo-path forms?** The other option is to leave the format to the help and the warning. To accept more forms, `place()` would reduce `topic`, `/topic` and `intermediate/topic.md` to their file name, as `targetPage()` already does for hrefs. That would end the guessing for good, and it is about 5 lines plus a test. It is not on the unattended list, though, since it changes what the script accepts. **Recommendation:** make sketch 1 now, and accept the other forms only if a later retro still finds the guessing. Confidence **medium**.
- **For 2b, is a cheaper closing check better than none?** For example, `grammar-rows --prose` on the style editor's pages. That would keep a check while dropping 3 of its 3.4 minutes. **Recommendation:** no closing verify. The launcher's full verify runs within minutes, on the same tree. Confidence **medium**.

## Ledger watch

- OPT-025: not exercised, 3 workers (C1, C2, C3) grepped `verify-last.log` once each, for a `beginner-lead` or `long-paragraph` prose warning, not for a `no verdict` sentence
- OPT-026: not exercised, a queue run with no runner transcript (1 phase-owner session, 6 subagents)
- OPT-046: not exercised, the 3 `verify-last.log` greps (C1, C2, C3) looked up new prose warnings their own edits caused, not unbaselined keys; no edit was set aside and no rerun was about baseline keys
- OPT-051: not exercised, 0 `deny-stdin-read` or `diagnose-background` fires, and none of the 11 matched heredoc calls ran to its timeout
- OPT-011: not exercised, probe matched nothing
- OPT-024: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-061: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-064: not exercised, probe matched nothing
- OPT-065: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-067: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-070: not exercised, probe matched nothing
- OPT-071: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
