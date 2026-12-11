---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null
}
---
Measure how much each cluster of a phase owner's work grew its context, against the size `npm run -s outline -- --cluster` gave it, so `CLUSTER_FACTOR` (`scripts/lib/cluster-size.ts`) is set from runs and not from one phase. The factor is 2.5 because phase 5 of `phase-owners` (2026-12-10) read files of about 65k tokens and grew its owner's context from 40k to 194k, 2.4 times that. File tokens leave out test and verify output, searches, the text of each edit and the owner's reasoning, and the factor stands in for them. A factor set too low lets an owner start a cluster that runs past the context threshold; one set too high hands off early.

**Design authority:** *none* (`token-report`, the retro pack and one agent rule; no grammar, data or site output changes).

### Cluster spans

- **A cluster's span** in an owner's session is its calls from the one after the previous cluster's last commit through its own last commit. A commit belongs to the cluster its message names (`C6b` in `phase-owners C6b: …`, as owners write them now). The calls before the first cluster's span (reading the story and the handoff, the map) are the phase's *start*. The calls after the last commit (the handoff) are its *end*.
- **Growth** is the context (input plus cache read plus cache write, as the context hook counts it) at the span's last call less that at the call before its first.
- **Read** is the tokens `outline --cluster` gives the files the span read or edited, each once (`tokensOf` of the whole file at the commit, or of the lines a `Read` with an offset took). **Ratio** is growth over read.
- A subagent's calls are not the owner's context and are left out. A leaf's files count only if the owner read them too.

### Where it shows

- `npm run token-report -- --session <id>` and `--story <id>` print a *Cluster growth* section after *Shared reads*: one line per span (story, phase, cluster, read, growth, ratio), then the start and end of each phase, then the mean ratio over the spans and `CLUSTER_FACTOR` beside it. A session with no commit naming a cluster prints *no cluster commits*.
- The retro pack prints the same section, and `retro.md` says to read it.
- A ledger watch (`optimization-ledger.md`): when the mean ratio over at least 5 phases differs from `CLUSTER_FACTOR` by more than 20%, the retro proposes the new factor as an optimization.
- `phase-owner.md` asks for the cluster's id in each commit message (`<id> C3: …`), so a span can be found. Where a commit holds two clusters, both ids are named and the span counts for both, as one.

## Definition of Done

- `token-report --session` on a fixture session with commits naming `C1` and `C2` prints a *Cluster growth* section with one line per cluster, each with its read, growth and ratio. It also prints the phase's start and end, and the mean ratio beside `CLUSTER_FACTOR`. Tests cover each.
- A commit naming two clusters gives one span for both, a session with no cluster commit prints *no cluster commits*, and a subagent's calls are left out of growth. Tests cover each.
- The retro pack prints the section, and `retro.md` names it.
- `optimization-ledger.md` has the watch on the mean ratio against `CLUSTER_FACTOR`.
- `phase-owner.md` asks for the cluster's id in each commit message.
- `token-report --story phase-owners` prints the section for that story's phases.
- `npm test` passes.
