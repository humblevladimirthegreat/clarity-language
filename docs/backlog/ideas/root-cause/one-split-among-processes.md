# One split of a run among processes

**Status:** IDEA, 2026-12-26.

**Related:** [`scripts/lib/shares.ts`](../../../../scripts/lib/shares.ts), [`scripts/lib/word-test-shard.ts`](../../../../scripts/lib/word-test-shard.ts), [`scripts/lib/truth-check-shard.ts`](../../../../scripts/lib/truth-check-shard.ts), [`scripts/lib/claims-shard.ts`](../../../../scripts/lib/claims-shard.ts).

## Problem

Three commands split their work among processes with `--jobs N`, and each wrote the same pieces again around `dealShares`, `forkJob` and `mergeShares`:

- the truth check (3f84e1fc7, `OPT-216`), three times in one file: `inShares`, `readInShares`, `chooseInShares`;
- the word test (4146b66d3, `full-check-word-test` C1);
- the solver's claims (`claims-solver-in-shares` C1).

Each has the line that deals, passes over an empty share and merges, and a child entry with its own guard, its own listener that must be `on` and not `once`, and its own turn of the event loop between items (the truth check's has none, so its forks notice a parent that has gone only at the end of a share).

Only the claims let the parent try a share. In the other two the parent waits while it holds tables of its own. For the claims that change alone took two processes from 80 to 57 s and from 3.7 to 2.7 GB (one or two runs each; other work was on the machine in the slower ones).

The claims also settle how many processes there are by how many claims are left (`partsFor`, `claims-not-follow`), where the other two take a fixed number from the job table, and send each fork what the parent has already worked out for its share, the words of each claim. That took a fork from 1.0 to 0.65 GB and a third of the claims from 88 to 65 s of user CPU (one run each, 2026-12-27).

## The general change

`scripts/lib/shares.ts` takes both halves:

- **The parent's:** one function that is given the items, how many of them make a process and the most processes, how to try a share here, how to send one to a fork, and from how many items a fork pays. It deals, starts the forks, tries the first share itself, and merges.
- **The child's:** one function that is given how to try one item, and holds the guard, the listener and the turn of the event loop.

The three files keep only what is their own: what an item is, and how it is tried. Measure the word test and the truth check with the parent trying a share before that becomes their default: the word test's parent has walked the pages but built no solver, so it may gain less.
