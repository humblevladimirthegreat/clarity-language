# agent-ideas-refill-2026-12-23-3 S: the stories

7 idea files read at `487cedeac` (2026-12-24): 4 in `docs/backlog/ideas/agent-created/` and 3 in `docs/backlog/ideas/root-cause/`. Ranked best first.

Choices about how the stories fit together:

- `gate-rule-rulings` takes two ideas, since both change `generic-ui.md`, `agent-permissions.md` and what the check reports.
- `shared-adjective-then-genitive` holds one idea, the only one of its subsystem (relations in a list). It waits on `knowledge-realizer-follow-ups-2026-12-24`, which changes `sharedHookList` in `src/interpret/read.ts`. It has no `after` for `simplify-joins-adjective-swap` and `simplify-joins-front-joins`, though the refill's step asks for one for each open story of another epic that edits the same file (`list-structure.md`): their epic has no priority, so the story would wait on it with no date.
- `hook-shell-reader` is `review`: a parser package or our own reader is a blocking decision (Maintainability), and all of its work waits on it.

Where the refill's pick differs from the idea's recommendation: links between folders (`gate-rule-rulings`, decision 3), from (a) at low confidence to (b) at medium. The filesystem server's own code answered it, so no `researcher` was started: it follows a link that stays inside its folders, so a ban on a folder is passed through one.

## Written

### gate-rule-rulings

- `agent-created/gate-query-inputs-and-folders.md`
- `agent-created/stacked-rule-in-the-gate.md`

### hook-shell-reader

- `root-cause/one-shell-reader.md`

### shared-adjective-then-genitive

- `agent-created/genitive-after-shared-adjective.md`

## Stale

- `root-cause/drill-held-back-by-kind.md`: settled by `forms-no-copied-tables`, `forms-subsets-as-job-lists` and `forms-drill-moves-by-parts`, all done. The last refill found that the three take all of it but one piece (`R2.md` of `agent-ideas-refill-2026-12-23-2`), and that piece, the vowel series cycling single vowels and pairs together, is the whole of `root-cause/drill-texts-left-out.md`, which stays.

## Left

- `agent-created/helper-summaries-effect.md`: outside the refill, since the open story `recall-baseline` names it.
- `root-cause/drill-texts-left-out.md`: holds, and not worth a story. Its change wins back one text, which six other trades already read, and gives up the only trade that changes the length of a seam vowel (`R2.md` of `agent-ideas-refill-2026-12-23-2`). Best turned down by the user, or each refill reads it again.
