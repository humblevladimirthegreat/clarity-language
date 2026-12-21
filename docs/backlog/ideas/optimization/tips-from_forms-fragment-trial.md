**Status:** IDEA, 2026-12-21, from the retro of `forms-fragment-trial.md` (6 sessions, 4.1M weighted, $12.15; phase 1 launched five times, four parks on the user's decisions, then cut).

**Related:** [conducting.md](../../../meta/procedures/conducting.md), `scripts/forms.ts`, `scripts/backlog.ts`

## Problem

1. **A park whose answer writes a story to wait on parks again at once** (about 870k weighted and 11 critical-path minutes avoidable). Decision 1 (write `forms-fixed-codes` for the trial to wait on) and decision 3 (`forms-trade-retie-gaps`, after) each had the next launch write the story and the new `after` on the run branch. They reach `main` only with this story's merge, so the runner relaunched phase 1 straight away and it parked again on how the trial waits. Launch 2 (`a99368ed`, 686k, 9 min) and launch 4 (`a7bc76af`, 436k, 6 min) did little but this. Each paid a full restart: launch prompt, the `own-phase resume` procedure (a saved output of 10-11k read whole, carried 37-83k), the story and plan reads, the park's handoff, its `handoff-check`, a verify, and the report. Writing the two stories and their `after` lines was worth about 250k and 4 minutes. On top of that came two extra rounds of the user's decisions. The owner noted the cause in `follow-ups.md` (line 56), but nothing routes it as a cost.
2. **The trade trial is rebuilt by hand in every launch that runs it** (about 420k weighted spent; about 350k and 5 minutes avoidable). Launch 1 (`ab1905f4`, calls 16-19, 33-35, 59-64) and launch 3 (`a0c141af`, calls 9-31) each did the same steps one per turn: build a detached `tmp/scratch/trial` worktree, link `node_modules`, apply `candidate.json`'s trade, commit, run `forms --map`, `retie-docs --forms --write`, `grammar-rows --confirm` on the stamps, `--render`, generators, and `npm run build`, then grep the build log. Launch 3's setup ran about 20 calls at 10-20k each (17:12 to 17:20) before the build. A single command would cost one call and a summary, about 30k a launch. The rest story, `forms-tree-trade-trial`, runs this same trial again.
3. **`apply-user-decision` leaves out the decision classes** (about 52k avoidable). Launch 2 (`a99368ed`, calls 8-10, a 3-turn grep chain, 20k) and launch 4 (`a7bc76af`, calls 10-11, 32k) grepped `conducting.md` for `#high-confidence-blocking` and `#decision-classes` (the pack's *Procedure misses*). `procedure conducting apply-user-decision` does not deliver either section, yet a resume that carries out the user's answer must weigh which decisions it may settle. The sections are about 65 tokens.

## Sketch

1. Let a park's option that makes the story wait on new work be carried out on `main` in the same round. Give `npm run backlog -- new` an `--on-main` flag (or a `backlog wait-on <id> <new story>`) that commits the new story file and the waiting story's `after` change on `main` alone, as `decide` does. Then have `conducting.md#open-decisions` say that such an option names that command, so the user's answer settles both the story and the wait. Confidence medium. **Tier:** needs-user: it touches `scripts/backlog.ts`'s writes to `main` from a run and the shape of open decisions. **Probe:** `phase-owner: bash /backlog -- new /`
2. Add a `--trial CANDIDATE` mode to `scripts/forms.ts`. It builds the detached scratch worktree at HEAD, links `node_modules`, applies the candidate's trade, and runs `--map`, `retie-docs --forms --write`, the `grammar-rows` confirms and render, the generators and `npm run build`. It prints one summary (retie warnings, failures grouped by message with counts) and removes the worktree unless given `--keep`. Name it in the `forms.ts` path warning of `scripts/hooks/procedure-at-edit.mjs`. Confidence medium. **Tier:** needs-user: a new mode of well over 80 lines, which also drives the build. **Probe:** `phase-owner: bash /git worktree add --detach tmp\/scratch\/trial/` or `worker: bash /git worktree add --detach tmp\/scratch\/trial/`
3. In `docs/meta/procedures/conducting.md`, add `apply-user-decision` to the `<!-- when: task=... -->` line of `#decision-classes` (line 160). `#high-confidence-blocking` sits under it, so the task gets both sections. Confidence medium. **Tier:** unattended. **Probe:** `phase-owner: bash /grep .*conducting\.md/`

## Open questions

1. Sketch 1 could be a flag on `backlog new` or a separate `wait-on` command. **Recommendation:** a flag on `backlog new` plus an `--after-of <story>` option, because the decision that writes the story is the one that sets the wait (medium).

## Ledger watch

OPT-011: not exercised, 8 matched commands, none ran to a timeout and no empty-variable hang (each `ids=$(…)` was guarded by `[ -n ]`)
OPT-039: not exercised, the two `git worktree add --detach` calls built a trade trial at HEAD, not a round-trip comparison at an earlier commit
OPT-051: not exercised, 4 heredoc calls by phase owners, no `deny-stdin-read` or `diagnose-background` fire, none timed out
OPT-065: no effect, 7 fires in 6 owners; one-lookup chains still ran after them: `ab1905f4` calls 36-40 (5 turns, 62k), `a0c141af` calls 34-39 (58k plus 2 more single turns)
OPT-071: no effect, re-armed once (`a0c141af`, 2 fires, 17:14 and 17:22), but calls 38-39 after the second fire were still one-lookup turns (~46k); `ab1905f4` did not re-arm for its 5-turn chain
OPT-117: no effect, 2 of 4 resumes named `apply-user-decision` in their first procedure call (`a99368ed`, `a0c141af`); `a7bc76af` and `a7d5c28a` loaded `own-phase resume` alone and pulled `apply-user-decision --no-core` later
OPT-118: not exercised, one new test file (`scripts/lib/retie-forms.test.ts`) named no epic or story fixture, no lint failure on it, no `sed -i` rename
OPT-123: no effect, trigger not met: `ab1905f4` made about 9 one-search turns past 150k context (calls 72-82, ~170k), under 10 turns and 200k
OPT-127: helped, `ab1905f4` ran `npm test -- FILE` before both C1 commits (calls 29, 58) and no `verify --since main` or full verify before its park; later launches ran `--since main` only at their ends
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing

## Sizes

The overrun (estimate 1, ran 2) came from the user's cut, not from the work. The trial and its two tool fixes fit in phase 1's contexts, and phase 2 only landed the cut. So no story was resized:

- `forms-tree-trade-trial` (1): left alone. It is the same trial, and one phase held it here.
- `forms-trade-retie-gaps` (2), `forms-degree-words` (1), `forms-job-closed-sets` (3), `forms-job-role-letters` (3): left alone. They are retie or engine work, not a trial, and this run says nothing about their cost.
- Outside the epic: none does this kind of work.
