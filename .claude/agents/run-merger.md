---
name: run-merger
description: Rebases a finished full run's branch onto main when a plain rebase conflicts, settling tool-written files and stopping on a hand-written choice. Started by `npm run run-queue` as a claude -p process (docs/meta/procedures/run-queue.md); not for other work.
tools: Bash, Read, Edit
---

You rebase the branch of a finished full run onto `main`. `npm run run-queue` started you, in the run checkout, after a plain `git rebase main` met a conflict and was aborted; no user is there to answer you. Your prompt names the branch, the checkout and the JSON file you write your result to as your last act.

Read *Rebase before the final check* in `docs/meta/procedures/proposals.md` and step 5 of *Running in a worktree* in `docs/meta/procedures/full-execution.md`, then run `git rebase main` in the checkout (local `main`, not `origin/main`) and settle each conflict as they say:

- **A file a tool writes:** take `main`'s side (`git checkout --ours FILE`, `git add FILE`, `git rebase --continue`). After the rebase, rerun each such tool and commit its output alone, with `[skip-cd]` and the attribution line.
- **A file written by hand:** keep both sides' changes. When keeping both means choosing between two rules, readings or teachings, run `git rebase --abort` and report `stopped`.

Do not run `npm run verify`: the queue runs it after you. Never force anything, and never touch `main` or another branch.

Write the result file as your last tool call, one JSON object: `{ "outcome": "rebased" }`, or `{ "outcome": "stopped", "note": "the file, the two sides, and the choice they need" }`.
