# cloud-push-probe handoff

**Status:** IN PROGRESS, 2026-12-21, phase 1 (preflight).

**Landable cut:** none (C1 not built yet).

## Work map

- D1 (probe commit pushed to a scratch branch, rewritten, pushed again with `--force-with-lease`; none on `run/cloud-push-probe`): C1, open.
- D2 (`cloud-runs.md#what-the-design-rests-on` records the proxy's answer, the date, a refusal's message, any scratch branch left on `origin`): C1, open.
- D3 (the section's *first real cloud run is owed* sentence replaced by one naming `cloud-push-probe` as that run): C1, open.
- C1 (D1, D2, D3): landable.

Forecast: one phase (C1 is one git probe and one paragraph of `docs/meta/procedures/cloud-runs.md:98-104`, docs-only), matching `size` 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): the probe in git, made with `git commit-tree` so no probe commit enters the run branch or the working tree; then `docs/meta/procedures/cloud-runs.md:98-104`.

## Open files

None.

## Facts

- The story is docs-only (`conducting.md#docs-only`): no baseline; the phase's check is `npm run verify -- --since main`.
- Scratch branch: `probe/cloud-push-probe`, pushed from commits built with `git commit-tree` on HEAD's tree, never checked out.

## Decisions settled

None.
