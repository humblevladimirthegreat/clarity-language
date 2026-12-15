---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": null,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Have whoever writes a follow-up item flag it as urgent, show urgent items wherever the backlog is read, and add an urgent-only refill, so an urgent item is acted on within days, not at the next full refill.

**Why `xhigh`:** the urgent count in `run-queue-status.ts` and the runner UI, and the one-open-refill rule per scope, change runner machinery on the always-review list.

**Design authority:** `docs/meta/procedures/backlog.md#follow-ups` (the item and its tag), `docs/meta/procedures/standing-epics.md#refill` (the refill and its scope), the `## Refill` section of `docs/backlog/epics/follow-ups.md` (the checker's and synthesizer's work).

**Why.** Today nothing decides that an item is urgent until a refill is under way. Step 4 of the follow-ups epic's checker writes the `## Urgent` section of an area's run-state file. A refill is only written when someone asks for one (`standing-epics.md#refill`). In `follow-ups-refill-2026-12-14` the urgent groups held items from 2026-12-10 to 2026-12-12: `english-helper-recall --check` failing on `main`, `optimization-ledger --triage` reading no session for a queue run, and `verify` printing `PASS` when the build stopped before its test job. Each waited days, unseen. When this story was written, `## Items` held another item of this kind: `round-trip --variants --check` exiting 1 on `main`.

**The change.**

1. **The tag.** An urgent item carries `**urgent:** <reason>.` right after its `(<where>): ` head, e.g. `- 2026-12-14 (story P2): **urgent:** a check fails on main. <what is wrong and where>`.
   - **The test** moves from the epic's checker step 4 into `backlog.md#follow-ups`, so whoever writes an item applies it. An item is urgent when it makes a check pass when it should fail, hides a failure or its cause, makes a check fail on `main`, or blocks other work. The epic's step 4 cites that section and no longer states the test itself. The checker still checks every tag and may drop one, with a reason under its area's `## Urgent`. It may also tag an item no one tagged.
   - `scripts/lib/backlog-standing.ts`: `itemParts` (about line 108) reads the tag into a field `urgent: string | null`, the reason. Add an export, e.g. `urgentItems(root, source)`, giving each tagged item's date and reason. `sourceItems` stays a count of every item.
   - **The check.** `npm test` fails on an item that names `urgent` in its head in any other shape (`urgent:` without bold, `**Urgent**`, a tag with no reason), so a misspelled tag cannot stay hidden. Put this check beside the story checks, in `backlog-standing.test.ts` or wherever the items file is already read in a test.
   - `docs/backlog/follow-ups.md`'s lead line (above `## Items`) shows the tag. Tag the open items that pass the test, the round-trip ratchet among them. Make this its own commit.
2. **Showing urgent items.** Wherever a standing epic's refill state is shown today, a follow-ups epic with urgent items adds `N urgent, oldest D days` (D from the oldest tagged item's date):
   - the `RefillView` in `scripts/lib/run-queue-status.ts` (about line 96) and its print line (about line 359), so `npm run run-queue -- --status` shows it;
   - `backlogItemSchema.refill` in `scripts/lib/runner-api.ts` and `refillControls` in `scripts/runner-ui/backlog-panel.ts` (about line 153): the head shows the count in a warning style next to the **New refill** button, plus the **New urgent refill** button of step 3;
   - the standing-epic line in `scripts/lib/backlog-refine.ts` (about line 158), so refinement lists the count, with each urgent item first among the items it raises;
   - `npm run backlog -- next`: when urgent items wait and no urgent refill has a priority, print one line after the pick, naming the count and the command of step 3. `next`'s pick does not change.
   Nothing here makes a check fail or stops the runner: an urgent item is a nudge, never a block.
3. **The urgent refill.** `npm run backlog -- refill follow-ups.md --urgent` writes the refill story `follow-ups-urgent-refill-<date>`, whose scope is the tagged items only.
   - **Frontmatter.** A refill story gets the field `scope`: `"urgent"`, or left out for a full refill. Add it to `FRONT_KEYS` and `OPTIONAL_KEYS` in `scripts/lib/backlog-files.ts`, after `standing`; `npm test` refuses it on any story that is not a refill. `refillFileFront` and `writeRefill` (`scripts/lib/backlog-refill.ts`) take the scope, and `refillId` takes the `urgent-refill` stem for it.
   - **The one-open rule, per scope.** A standing epic has at most one open refill of each scope. `refillRefusal` and `openRefill` take the scope; with `--urgent` the third reason becomes `no urgent items` (from `urgentItems`). The test in `backlog.md#story-checks` counts per scope. An open full refill does not refuse an urgent one; its checkers drop the items an urgent refill's story already quotes, as `follow-ups-prune --write` does today.
   - **`--urgent`** is refused on a standing epic with no **Source:** line, exit 2.
   - **The runner UI** posts `refill` with `urgent: true` from the **New urgent refill** button. The button is disabled, with the reason as its title, while the urgent refill is refused.
   - **The work.** The follow-ups epic's `## Refill` gains a `### Urgent scope` subsection. An urgent refill runs one checker over the tagged items, with no area split. Its synthesizer writes a story for each group with no 5-item minimum, merging groups only when they share a file, under the same cap and the same `auto` and `review` tiers. Its clean-up removes only the items it took. `refillBody` names the scope, so the owner reads that subsection. Size: one phase.
   - **Slots.** An urgent refill is a refill story: the slot rules of `queues.md#slots` apply to it unchanged. Its priority, as any refill's, is the user's.
4. **The docs.** `backlog.md#follow-ups` (the tag and its test, step 1), `#follow-ups-refill` (the urgent scope, in a sentence that points to the epic's subsection) and `#story-checks` (the tag check, the `scope` field, one open refill per scope). `standing-epics.md#refill` (the `--urgent` flag, `scope`, the per-scope rule and the `no urgent items` refusal). `queues.md#the-runner-ui` (the count and the button), if it describes the refill controls. `npm run backlog -- refill --help` and its exit codes.

## Definition of Done

- `docs/backlog/follow-ups.md` shows the tag in its lead line. Every open item that meets the test is tagged, in a commit of its own.
- `npm test` fails on an item whose head names `urgent` in any other shape, and on a `scope` field on a story that is not a refill.
- `npm run run-queue -- --status`, the runner UI's follow-ups head, `npm run backlog -- refine` and `npm run backlog -- next` each show the urgent count and the oldest item's age when there are tagged items, and nothing extra when there are none.
- `npm run backlog -- refill follow-ups.md --urgent` writes `follow-ups-urgent-refill-<date>` with `scope: "urgent"`. A second one is refused while the first is open, and an open full refill does not refuse it. With no tagged items it is refused with `no urgent items`.
- The follow-ups epic's `## Refill` has a `### Urgent scope` subsection, and the epic's checker step 4 cites `backlog.md#follow-ups` for the test.
- `backlog.md`, `standing-epics.md` and the refill command's `--help` state the tag, the urgent scope and the per-scope rule.
- `npm run verify -- --changed`.
