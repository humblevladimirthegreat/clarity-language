---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Replace the runner UI's one **not ready** badge with kinds that say what clears each block, and carry the same kinds through every reader of a story's blocks.

**Design authority:** none (tooling). The block texts and when each applies are `docs/meta/procedures/backlog.md#ready-and-next`'s; the runner UI is `docs/meta/procedures/queues.md#the-runner-ui`'s.

**Problem.** `itemReadiness` (`scripts/runner-ui/stage-view.ts`) shows `not ready` for an item with a priority whose waiting stories all have some block other than a missing priority. That one badge covers a decision only the user can settle, a story or epic that needs more writing, a reference to a story or epic that does not exist, work that clears itself when another story lands, and a defer date. The user has to open the item and read each block line to learn whether anything is theirs to do. The badge also hides as soon as any sibling story is under way or ready, even when another story of the item waits on the user. `run-queue --status` has the same problem from the other side: its `notReady` flag (`scripts/lib/run-queue-status.ts`) means only *no priority*, yet it prints `not ready yet`.

**Goals.** Every block carries a kind from the code that writes it, and every reader groups or filters on that kind rather than on the block's text. The UI shows the kind that most needs the user, and a block that clears on its own never looks like one that needs them.

**The kinds**, most urgent first:

| Kind | Blocks | What clears it |
|------|--------|----------------|
| `decision` | `user decision open`, `parked: …`, `epic X parked: …` | the user answers or lifts the park |
| `broken` | `after X (no such story)`, `epic X not found`, `epic X has no **Status:** keyword` | a data fix: the reference or the epic's header is wrong |
| `incomplete` | `no Definition of Done`, `no **Design authority:** line`, `epic refining` | more writing or refinement on the story or epic |
| `waiting` | `after X (<status>)`, `epic depends on X (not landed)`, the held-by-another-slot reason `next` adds (`NextOptions.exclude`) | clears by itself when other work lands |
| `deferred` | `deferred until D` | clears by itself on that date |
| `priority` | `no priority`, `epic has no priority` | the user sets a priority |
| `status` | `status <s>` | not a block the user acts on; the story is already past `todo` |

`scripts/lib/run-story-session.ts` already pairs each claim block with a kind (`BLOCK_KINDS`, `CLEARS`); follow its shape.

**The change.**

1. **`readiness()` returns kinds.** In `scripts/lib/backlog.ts`, a block becomes `{ kind: BlockKind; text: string }`, built where each block is pushed today (`readiness`, `parkBlocks`, the `exclude` reason in `storyReport`), with `BlockKind` and the urgency order exported beside `NO_PRIORITY`. The text stays exactly what it is now, so `next --explain`, `backlog show` and every log line read the same. Drop `PRIORITY_BLOCKS` and every prefix test on block text (`startsWith("status ")`, `/^after (\S+) \(/`, `startsWith(\`after ${id} (\`)`) for a test on `kind`; where a reader needs the story an `after` block names, carry it as a field (`on: id`) rather than parsing the text.
2. **Every reader.** Update each consumer of `blocks` to the new type: `scripts/lib/backlog-queue.ts`, `run-queue-planning.ts`, `run-queue-store.ts`, `run-queue-status.ts`, `run-story-launch.ts` (`cloudReadiness`), `scripts/backlog.ts` (`show`), `scripts/lib/runner-api.ts` (the zod schema: an array of `{ kind, text }`), and the runner UI. Find any other with `grep -rn "\.blocks\b" scripts` before starting; `npm run deps` before moving any code.
3. **`run-queue --status`.** Rename `notReady` to what it means (`noPriority`) and print `no priority` where it now prints `not ready yet`; for an item with a priority whose waiting stories are all blocked, print the item's kind (rule 4) in the same place.
4. **The item's kind.** `itemReadiness` returns the most urgent kind among the item's `todo` stories' blocks, with `status` never counted and `priority` counted only for the item's own missing priority (a story that lacks only its own priority keeps showing through its `set` input, as now). The badge shows for `decision`, `broken` and `incomplete` even while a sibling story is ready or under way; `waiting` and `deferred` show only when no story of the item is ready or under way, as `not ready` does today.
5. **The UI.** The badge reads the kind's label (`needs decision`, `broken ref`, `incomplete`, `waiting`, `deferred`, `no priority`), with `decision` and `broken` in the bad colour, `incomplete` in warn, and `waiting`, `deferred` and `no priority` plain; when other kinds are present too, a count follows (`needs decision · 2 waiting`). Its title lists the first block of each kind present. Each story's block line (`scripts/runner-ui/backlog-panel.ts`, where `shownBlocks` is read) leads with a chip of its block's kind, in the same colour.
6. **Docs.** `queues.md#the-runner-ui` names the badges and what each means; `backlog.md#ready-and-next` groups its list of blocks by kind, the text of each unchanged.

## Definition of Done

- `readiness()` returns each block with a kind from the table, and its text is byte-for-byte what it is today: `npm run backlog -- next --explain` prints the same lines before and after (record both in the handoff).
- A unit test in `scripts/lib/backlog.test.ts` builds one story for each block and checks its kind.
- No code in `scripts/` decides what a block is from its text: `PRIORITY_BLOCKS` is gone, and no reader tests a block with `startsWith` or a regex.
- The runner API's schema carries `{ kind, text }` blocks, and `runner-ui.test.ts` covers one item of each badge kind, a `decision` story beside a ready sibling showing its badge, and a `waiting` story beside a ready sibling showing none.
- Each story's block line in the runner UI leads with its kind's chip.
- `run-queue --status` prints `no priority` for an item with none and the item's kind for one blocked otherwise; `notReady` is gone from `run-queue-status.ts` and its test.
- `queues.md#the-runner-ui` and `backlog.md#ready-and-next` describe the kinds.
- `npm run verify --since origin/main` passes.
