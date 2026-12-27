# Guess test: forms whose word is taught elsewhere

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).

**Landable cut:** none (nothing is built yet)

The idea holds: the dry run of `shortlist` withholds 10 of its 36 ideas today, and all the sets together 89.

## Work map

- D1 (the idea built as decided): C1, open
- D2 (the test of a marked and an unmarked item): C1, open
- D3 (the shortlist's dry run lists the marked forms among those asked): C1, open
- D4 (`npm test`): C1, open; the full `verify` runs it
- D5 (`npm run verify -- --changed`): C1, open; the full `verify` meets it

Clusters:

- C1 (D1, D2, D3, D4, D5): landable. The mark in the items file and its check, the calls, the report, the marks themselves, the procedure page. About 32k by `outline --cluster`, so one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `scripts/lib/guess-test/items.ts`, `scripts/lib/guess-test/ask.ts`, `scripts/lib/guess-test/sets.ts`, `scripts/lib/guess-test/report.ts`, `scripts/guess-test.ts`, `scripts/lib/guess-test/items.test.ts`, `scripts/lib/guess-test/ask.test.ts`, `scripts/lib/guess-test/sets.test.ts`, `scripts/lib/guess-test/run.test.ts`, `docs/backlog/ideas/unassigned-audit/guess-items.json`, `docs/meta/procedures/fresh-reader.md`, `scripts/lib/test-doc-reads.json`

## Open files

None.

## Facts

- No paid run belongs to this story: only `--dry-run`.
- Replies are recorded by prompt, so a changed prompt for an unmarked form would make its paid replies worthless.

## Decisions settled

- **Decisions 1 and 2 of the story:** the user's, (a) and (a), 2026-12-27.
- **Marked forms go in calls of their own** (autonomous, code shape). Their task can't say *a form you have not met*, which is false of them, and the prompts of the other forms stay as they are, so their recorded replies still count.
- **The shortlist's taught forms still number the unmarked ideas it can ask about** (autonomous, code shape). They are the bar of those ideas alone, and they are most of the cost.
- **A withheld form gets the mark only when its summaries give the word another meaning** (autonomous, by decision 2's reason). One whose summaries teach the meaning asked about stays withheld.
