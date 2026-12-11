# Tips from the simplify-hooks-relations-merges run

**Status:** IDEA, 2026-12-11. Written by the retro after `simplify-hooks-relations-merges.md` was built interactively in one session (402b2d08, 34 minutes, $6.35, 2.3M weighted tokens; two `checkpoint-writer` leaves and one `style-editor`) and landed as `3bb599d9c`. The land gate wrote no retro pack, so the retro built one with `token-report --story … --retro`.
**Related:** [move-heading.ts](../../../../scripts/move-heading.ts), [restructure-sittings.md](../../../meta/procedures/restructure-sittings.md), [verify.ts](../../../../scripts/verify.ts), [changed-scope.ts](../../../../scripts/lib/changed-scope.ts)

## Problem

Below the bar, and not findings: the `--land` verify failed on a timing assertion (`scripts/script-help.test.ts`, `retie-docs --help` 8263 ms over 8000 ms) and started a run-merger that changed nothing (39k, about 4 critical-path minutes with the second verify; logged as a follow-up). Each `checkpoint-writer` leaf also had its first `verify --allow-generate` refused by the permission classifier and saw the other leaf's core-cell findings in its scoped verify (a few k each). The session's lookup chains (calls 17 to 20, 47k; 33 to 37, 53k) are OPT-067's trigger, under *Ledger watch*.

**Token findings**

**1. No step list for retiring the page a `move-heading --emptying` leaves behind (about 390k weighted tokens, about 290k avoidable).** `restructure-sittings.md#move-heading` says only that *Practice, the `checkpoint` front matter, the sidebar and reviews stay hand work*. After the two moves (calls 42 and 43), the session worked out each step of removing the two emptied pages by search, at a context of 86k to 165k, where each turn cost 13k to 24k:

- which tool removes a page and where the sidebar lives: calls 22 to 25 (`move-heading --help`, the procedure, `reading-order.json`), about 62k
- how a whole-page redirect is written (`movedFrom` with `from: /<page>.html`): calls 44 to 46, about 53k
- which generators to run after: calls 71 and 72 (`POST_MERGE_GENERATORS` in `scripts/unit-worktree.ts`), about 34k; and `test-doc-reads`: call 87, about 24k
- what to do with the level-review items of the removed pages: calls 76 to 83 moved the two Intermediate review items into `review.md` and committed them (about 155k). That broke the Beginner review's cap (one item per stage checkpoint plus 5, `src/lint/level-review.ts`), since the merge added no checkpoint. Calls 92, 95 and 96 took them out again (about 63k).

With the steps in hand, the removal would have cost about 100k: the edits themselves and one lookup.

**2. A commit with no scoped check, then a `verify --changed` on a clean tree that reported PASS (about 100k weighted tokens, about 70k avoidable).** The session committed the review items (call 83) without a scoped verify. `review.md` has a Practice H3, so `verify --changed` would have run the whole-corpus lint and shown the cap at once. Its `verify --changed` at call 91 came after every commit, so it scoped no path (`runChanged` reads only `git status`) and printed PASS with 0 pages and 0 test files. The session read that as *the branch is green*. The cap surfaced only in the leaves' reports, so the fix came as a second commit (calls 92 to 96), and both leaves' reports carried a finding that was not theirs. A clean-tree note would have pointed to `--since main` and caught it at call 91 or earlier: about 30k.

## Sketch

**1.** In `scripts/move-heading.ts`, when `--emptying --write` leaves the source page with no taught H3, print a `next:` block after its summary, one line per step still owed, each naming the file:

- add `- from: /<page>.html` to the target page's `movedFrom`
- remove the page's row from `docs/grammar/.vitepress/lib/reading-order.json`, then `git rm` the page
- drop the page from the `judged` lists under `src/grammar/` (and any other code mention `npm run page-refs -- <page>` lists)
- the level review: drop the source page's item; it is not moved, since the target's checkpoint already has its item and the review holds one item per stage checkpoint plus at most 5
- `npm run test-doc-reads -- --write` for the tests that read the page, then the post-merge generators

Add a test that runs a fixture move with `--emptying --write` and checks the block appears. Confidence: medium.
**Tier:** unattended
**Probe:** `bash /move-heading .*--emptying/`

**2.** In `scripts/verify.ts` (`main`, the `--changed` branch), when `runChanged` found no path and `--since` was not given, print one line after the PASS/FAIL line: `nothing uncommitted, so no page or test was checked; HEAD is <n> commit(s) past main: npm run verify -- --since main checks them` (count with `git rev-list --count main..HEAD`; leave out the count when it is 0). The PASS/FAIL line stays as it is. Confidence: medium-high.
**Tier:** unattended
**Probe:** `bash /verify -- --since/`

## Open questions

- **Sketch 1, a printed list or a procedure section.** A `move-heading --emptying` checklist reaches the one session that needs it, at the moment it needs it. A *Retire an emptied page* section in `restructure-sittings.md` holds more, such as the rule for review items, but only reaches a session that reads it. A `retire-page` script that does the sidebar row, the redirect and the `git rm` would save the most turns, but it is a new tool. **Recommendation:** the printed list now; the script only if a later retro finds the hand work again. Confidence: medium.

## Ledger watch

- OPT-026: not exercised, no runner session in this run (one interactive session and a run-merger)
- OPT-051: helped, 1 `deny-stdin-read` fire (session call 61) caught `sed -n 1,20p $f` where `f=` was only an env prefix of the heredoc's `python3`, so `$f` was empty and the `sed` would have read stdin; the retry (call 62, 17k) ran; 1 `diagnose-background` fire on the background baseline (call 8), then one `verify -- --wait` (call 39) and no poll
- OPT-067: promote, the interactive session made a 5-turn lookup chain (calls 33 to 37, 53k at a context of 101k to 104k) and a 4-turn one (calls 17 to 20, 47k), with no nudge
- OPT-011: not exercised, probe matched nothing
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-061: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-064: not exercised, probe matched nothing
- OPT-065: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
