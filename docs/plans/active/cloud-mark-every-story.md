# cloud-mark-every-story

**Status:** IN PROGRESS, 2026-12-21, phase 1 preflight.

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (story checks fail on an open story with no `cloud`; a test): C2, open.
- D2 (`backlog new` takes `--cloud` or `--no-cloud`, refuses neither; a test): C2, open.
- D3 (each other writer sets it: the refill's work names it, a cap split and a cut's rest take the parent's; tests of the last two): C2 (code and tests), C3 (`standing-epics.md#refill-work`, `conducting.md#cap-cut`), open.
- D4 (each open story has `true` or `false` by the rule): C1, open.
- D5 (`backlog.md` *Frontmatter fields*, *What the tests check* state the rule): C3, open.

- C1 (D4): landable.
- C2 (D1, D2, D3): landable.
- C3 (D3, D5): landable.

Forecast: one phase (C1 ~5k, C2 ~60k by `outline --cluster` with `scripts/backlog.test.ts` edited by script rather than read whole, C3 ~10k); `size` 1 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 (D4)**: the 12 open story files with no `cloud`: `docs/backlog/stories/effect-foundation.md`, `effect-llm-clients.md`, `forms-fragment-trial.md`, `forms-job-closed-sets.md`, `forms-job-role-letters.md`, `forms-job-series.md`, `grammar-exceptions-audit.md`, `recall-baseline.md`, `recall-check-speed.md`, `simplify-joins-adjective-swap.md`, `simplify-joins-front-joins.md`, `typescript-6.md`, in a commit of its own. The 5 marked `true` already (`cloud-cap`, `cloud-mark-every-story`, `recall-check-back-on`, `run-background-waits`, `worker-lookup-chain-nudge`) meet the rule and stay.
2. **C2 (D1, D2, D3 code)**: `scripts/lib/backlog-files.ts` (the check beside the `effort` one in `validateFiles`, its doc comments), `scripts/lib/backlog-files.test.ts`, `scripts/lib/backlog-cli.ts` (`new`'s flags and its refusal), `scripts/backlog.ts` (the writer of `new`), `scripts/backlog.test.ts` (every `cli("new", …)` call gains a cloud flag, by script; a refusal test), `scripts/lib/backlog-standing.ts` (`refillFileFront`), `scripts/lib/backlog-standing.test.ts`, `scripts/lib/run-queue-split.ts` (`acceptSplit`), the cap-split test (`scripts/run-queue-cut.test.ts` or `scripts/run-queue.test.ts` near its `capSplit` assertion), `scripts/run-queue-stop-now.test.ts` (the cut-now rest story test), `scripts/lib/backlog-sizes.test.ts`, `scripts/test-times.ts`, the scenes `scripts/lib/git-scenes/cli-backlog.ts`, `backlog-store-cli.ts`, `backlog-doctor.ts`, `backlog.ts`, `backlog-refill.ts`, their `scripts/lib/git-answers/*.json` recorded again with `npm run record-git`, and `scripts/lib/test-doc-reads.json`.
3. **C3 (D3 docs, D5)**: `docs/meta/procedures/backlog.md` (*Frontmatter fields* `cloud` bullet, *What the tests check*), `docs/meta/procedures/standing-epics.md` (*The refill's work*), `docs/meta/procedures/conducting.md` (*The cut at the phase cap*, step 1), and `docs/meta/procedures/queues.md` where it teaches `backlog -- new`.

## Open files

None.

## Facts

- `define-cli` has no negated boolean flags, so `--no-cloud` is a boolean flag of its own, `"no-cloud"`, as `procedure`'s `"no-core"` is.
- A cut now's rest story (`writeRest` in `scripts/lib/run-queue-stop-now.ts`) spreads the parent's front matter, so it keeps the parent's `cloud` already; C2 only adds the test.
- Approach check: none called for (no recipe of three cases).

## Decisions settled

- **`--no-cloud` as its own flag** (autonomous, code shape): `new` refuses both flags at once as well as neither.
- **A cap split's value** (autonomous, following the design): `acceptSplit` writes the parent's `cloud` onto the split's file in its `capSplit` commit, so the split takes the parent's value whatever its owner passed to `new`; `conducting.md#cap-cut` step 1 tells the owner to pass the parent's value too.
- **The refill story's value** (autonomous, following the design): `false`, since a refill writes stories with `backlog new`, which writes the local store a cloud session never touches.
- **The 12 open stories** (autonomous, by the rule of `backlog.md#frontmatter-fields`): `false` for `effect-foundation` (its `git subtree` fetches an outside repo the cloud's proxy is not known to serve) and `recall-check-speed` (its Done items time the check on the local machine); `true` for the other 10, whose Done items need only git, `npm` installs and what the run makes.
