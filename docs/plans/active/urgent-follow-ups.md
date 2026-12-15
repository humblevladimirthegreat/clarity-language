# urgent-follow-ups

**Status:** IN PROGRESS, 2026-12-15. Phase 1 preflight: the work map below, no edit yet. *Decided by agent:* none yet.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 the lead line shows the tag; open items that meet the test tagged, own commit | C2 | open |
| D2 `npm test` fails on a misspelled `urgent` head, and on `scope` on a story that is not a refill | C1 | open |
| D3 `--status`, the runner UI head, `refine` and `next` show the urgent count and the oldest age | C3 | open |
| D4 `refill follow-ups.md --urgent` writes `follow-ups-urgent-refill-<date>`, one open per scope, `no urgent items` | C1, C3 | open |
| D5 the epic's `### Urgent scope`, checker step 4 cites `backlog.md#follow-ups` | C4 | open |
| D6 `backlog.md`, `standing-epics.md`, the refill `--help` state the tag, the scope and the per-scope rule | C3, C4 | open |
| D7 `npm run verify -- --changed` | each cluster | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the shared modules** (D2, D4's rules): `scripts/lib/backlog-standing.ts` (`itemParts` reads `**urgent:** <reason>.` into `urgent: string | null`; new `urgentItems(root, source)` and a tag-shape check; `refillRefusal`, `openRefill`, `refillFileFront`, `refillId` take the scope), `scripts/lib/backlog-standing.test.ts`, `scripts/lib/backlog-files.ts` (`scope` in `storyFileSchema`, `FRONT_KEYS` and `OPTIONAL_KEYS` after `standing`, `KEY_PROBLEMS`; `refillChecks` refuses `scope` on a non-refill and counts open refills per scope), `scripts/lib/backlog-files.test.ts`, `scripts/backlog-data.test.ts` (the tag check on the repo's items file).
2. **C2, the items file** (D1), its own commit: `docs/backlog/follow-ups.md`.
3. **C3, the callers** (D3, D4, D6's `--help`): `scripts/lib/backlog-refill.ts` (`writeRefill` and `refillBody` take the scope), `scripts/lib/backlog-refill.test.ts`, `scripts/lib/git-scenes/backlog-refill.ts` (re-record if its calls change), `scripts/backlog.ts` (`refill --urgent`, help and exits, exit 2 with no **Source:**; the `next` hint line), `scripts/backlog.test.ts`, `scripts/lib/runner-api.ts` (`backlogItemSchema.refill`, the `refill` action's `urgent`), `scripts/runner-ui.ts` (the `refill` POST passes `urgent`), `scripts/lib/run-queue-status.ts` (`RefillView`, the print line), `scripts/lib/run-queue-status.test.ts`, `scripts/runner-ui/backlog-panel.ts` (`refillControls`: the count in a warning style, **New urgent refill**), `scripts/lib/backlog-refine.ts` (`standingLines`, urgent items first), `scripts/lib/backlog-refine.test.ts`.
4. **C4, the docs** (D5, D6): `docs/backlog/epics/follow-ups.md` (`## Refill`'s checker step 4, a new `### Urgent scope`), `docs/meta/procedures/backlog.md` (`#follow-ups`, `#follow-ups-refill`, `#story-checks`), `docs/meta/procedures/standing-epics.md` (`#refill`), `docs/meta/procedures/queues.md` (`#the-runner-ui`, if it describes the refill controls).

## Open files

None yet.

## Facts

- The story names no epic, so no **Decisions:** *audited* applies.
- `scripts/lib/git-scenes/*.ts` hold recorded git answers (`npm run record-git`); a test whose git calls change needs its scene re-recorded.

## Decisions settled

None yet. Open, each autonomous (none blocking; the story spells out every procedure-page change):

1. **Which open items to tag** (following the stated test): the round-trip variant ratchet (a check fails on `main`) for sure; each other item judged against the test when C2 runs, on the file as it stands then.
2. **Where the tag check lives** (code shape): a function in `backlog-standing.ts` that lists the bad-shape heads, unit-tested in `backlog-standing.test.ts` and run on the repo's items file in `backlog-data.test.ts`, beside the story checks.
3. **The urgent view's shape** (code shape): one summary `{ count, oldest }` per standing epic with a **Source:** line, plus the open urgent refill's id and the urgent refusal, so the UI can disable its button with the reason; the age in whole days from the backlog's today.
4. **The `next` hint's reach** (following the story): every standing epic with a **Source:** line and tagged items, not only `follow-ups.md`.
