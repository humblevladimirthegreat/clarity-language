**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (the build fails an untagged fragment, a tag naming no member, letters differing from the tag's member, a sequence tag whose joined parts differ; the untagged message names the tagger and the candidates; a test for each): C1, open.
- D2 (the trial retie in a scratch worktree, a trade of two members of a set with sequence tags; the engines read the respelled examples and witnesses as the originals; the build fails only on the trade's own checks; nothing merged): C2, open.
- D3 (retie-safe writing states the fragment rule, the tag, the sequence tag, the tagger and `--apply`; the paragraph above names the tag beside the comments a retie reads): C3, open.
- D4 (`AGENTS.md` names the tagger among what is never done by hand): C3, open.
- D5 (`npm run build` is clean): C4, open.
- D6 (`npm run verify -- --changed` passes): C4, open.

- C1 (D1): landable.
- C2 (D2): landable (it changes no tracked file; its findings go in the phase report).
- C3 (D3, D4): landable.
- C4 (D5, D6): landable.

Forecast: one phase (C1 ~5k, C3 ~10k of reads, C2 command output only), as `size` 1 says.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1, the build check: `src/forms/fragments.ts` (`fragmentIssues`, 346-365: judge a page by its path as `tagFragments` in `scripts/forms.ts:101` does, `grammarFile(page) === path`, else no section sets; the untagged message names `npm run forms -- --tag-fragments` and its `--apply FILE`), `src/forms/fragments.test.ts` (the untagged message, a page judged by path), `scripts/lint-ageben-docs.ts` (`lintPage` 428-539 counts `fragmentIssues` per page, the totals and the fail sum 742-841), `src/lint/hints.ts` (a `fragments` hint). Settles D1.
2. C2, the trial: `git worktree add --detach tmp/scratch/trial HEAD` with a `node_modules` symlink; trade `form.roleLetter.extraNoun` and `form.roleLetter.adjective` (`b` and `g`, `src/grammar/forms/role-letter.ts`), commit there, `npm run forms -- --map HEAD~1`, `npm run retie-docs -- --forms tmp/state/forms-map.json --write`, `npm run build`; the engines judged by `npm run engine-diff -- --forms FILE` on a candidate file with the same trade; remove the worktree after. Settles D2.
3. C3, the notes: `docs/meta/grammar-docs.md` (`#retie-safe-writing`, 695-707, and the paragraph at 687), `AGENTS.md` (the *Never by hand* bullet). Settles D3, D4.
4. C4, the phase end: the full `verify`, which runs the build. Settles D5, D6.

## Open files

none.

## Facts

- `fragmentIssues(text, path, rule = judgedSets())` in `src/forms/fragments.ts` already fails an untagged fragment (with its candidates), a tag naming no member and a spelling or sequence join that differs (`tagProblem`); nothing in the build calls it yet.
- The tagger's dry run (`npm run forms -- --tag-fragments`) leaves 0 fragments untagged on 2026-12-20.
- Follow-ups of 2026-12-20 in `docs/backlog/follow-ups.md` (from `forms-fragment-hand-tags`) list tags that name the wrong one of two members spelled alike (bare `x`, `th`, `w`, root-tail letters on `root-tails.md` tagged `form.roleLetter.*`); a trade of `b` and `g` respells the root-tail ones wrongly, and the trial names them.

## Decisions settled

1. **Where the check runs.** In `lintPage` of `scripts/lint-ageben-docs.ts` (the build's `lint ageben` job), on every page under `docs/grammar/`, as the tagger reads them; the page cache keeps it, since its result depends only on the page's path, text and the code. Class: autonomous, Code shape.
2. **The trial's trade.** `form.roleLetter.extraNoun` and `form.roleLetter.adjective`: both carry sequence tags (`bl-`, `gl-` with `form.wordMark.hosted`), as the story names. Class: autonomous, Following the grammar.
3. **The known wrong tags.** The trial runs before the reading pass of the 2026-12-20 follow-ups: the story's Done item judges the engines on examples and witnesses, which tags do not reach, and the trial names each fragment it respells against its sentence. Class: autonomous, Following the grammar.
