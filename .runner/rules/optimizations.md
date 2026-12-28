# Applying retro optimizations: this project

## The optimization epic
<a id="optimization-epic"></a>
<!-- when: adds=tiers, ledger-opportunities -->

- **Its file.** The optimization epic, whose refills read the tips files and the ledger, is `optimization.md`.

## What an unattended fix may touch
<a id="unattended-here"></a>
<!-- when: adds=unattended -->

- **Agent files.** Beside `phase-owner` and `worker`, an unattended sentence or two may go in the `checkpoint-writer` agent file.
- **Order of carriers.** It is the order of [where a new sentence goes](../../docs/meta/meta-docs.md#where-a-new-sentence-goes).
- **The user's rules.** The record of design decisions that a fix must not contradict is [design-decisions.md](../../docs/meta/design-decisions.md).

## The product's folders
<a id="product-folders"></a>
<!-- when: adds=needs-user, applier-result -->

- **Never unattended.** The folders of the product itself are `src/`, `data/` and `docs/grammar/`. A sketch that touches anything under them is `needs-user`, and the applier never edits them.

## The applier's checks
<a id="applier-checks"></a>
<!-- when: adds=applier, applier-watch-lines -->

- **Commands.** One test file runs with `npm test -- <file>`. The `quick` check is `npm run verify -- --changed`.
