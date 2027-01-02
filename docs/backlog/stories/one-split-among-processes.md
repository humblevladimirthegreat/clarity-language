---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling"
  ],
  "kind": "root-cause",
  "audit": "auto"
}
---
Gives the three commands that split their work among processes one function for the parent and one for the child.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `one-split-among-processes.md`, *One split of a run among processes*:

  > **Problem.**
  >
  > Three commands split their work among processes with `--jobs N`, and each wrote the same pieces again around `dealShares`, `forkJob` and `mergeShares`:
  >
  > - the truth check (3f84e1fc7, `OPT-216`), three times in one file: `inShares`, `readInShares`, `chooseInShares`;
  > - the word test (4146b66d3, `full-check-word-test` C1);
  > - the solver's claims (`claims-solver-in-shares` C1).
  >
  > Each has the line that deals, passes over an empty share and merges, and a child entry with its own guard, its own listener that must be `on` and not `once`, and its own turn of the event loop between items (the truth check's has none, so its forks notice a parent that has gone only at the end of a share).
  >
  > Only the claims let the parent try a share. In the other two the parent waits while it holds tables of its own. For the claims that change alone took two processes from 80 to 57 s and from 3.7 to 2.7 GB (one or two runs each; other work was on the machine in the slower ones).
  >
  > The claims also settle how many processes there are by how many claims are left (`partsFor`, `claims-not-follow`), where the other two take a fixed number from the job table, and send each fork what the parent has already worked out for its share, the words of each claim. That took a fork from 1.0 to 0.65 GB and a third of the claims from 88 to 65 s of user CPU (one run each, 2026-12-27).

  > **The general change.**
  >
  > `scripts/lib/shares.ts` takes both halves:
  >
  > - **The parent's:** one function that is given the items, how many of them make a process and the most processes, how to try a share here, how to send one to a fork, and from how many items a fork pays. It deals, starts the forks, tries the first share itself, and merges.
  > - **The child's:** one function that is given how to try one item, and holds the guard, the listener and the turn of the event loop.
  >
  > The three files keep only what is their own: what an item is, and how it is tried. Measure the word test and the truth check with the parent trying a share before that becomes their default: the word test's parent has walked the pages but built no solver, so it may gain less.

**Fixes so far:** the truth check (three times in one file), the word test and the claims. **Cases still open:** two of the three commands still wait while their parent tries nothing, and the truth check's forks see a parent that has gone only at the end of a share.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or case by case.**
   - (a) Both halves in `shares.ts`. One or two phases, once.
   - (b) Carry what the claims learned over to the other two by hand, in about one phase, and write it again for a fourth command.

   **Class:** autonomous, General fix or case by case. **Confidence:** medium.
   **Pick:** (a). It costs little more than (b), and each of the three lacks something that another has.
2. **Whether the parent tries a share in the word test and the truth check.**
   - (a) Where a measurement shows that the command takes less time and no more memory.
   - (b) In all three, as the claims do.

   **Class:** autonomous, Code shape. **Confidence:** high.
   **Pick:** (a). The word test's parent has built no solver, so it may gain nothing.

**The change.** As the idea has it. Each command gives the answers it gave, in the same order.

**Files:** `scripts/lib/shares.ts`, `scripts/lib/word-test-shard.ts`, `scripts/lib/truth-check-shard.ts`, `scripts/lib/claims-shard.ts`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- The guard, the listener, the turn of the event loop and the merge are each written once, in `shares.ts`.
- A test shows that a child stops between two items when its parent is gone.
- The handoff has the time and the memory of each command before and after, and a parent tries a share only where they are no worse.
- The truth check, the word test and the claims give the results they gave before, with one process and with several.
- `npm test` passes.
- `npm run verify -- --changed` passes.
