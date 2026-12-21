# cloud-push-probe: handoff

**Status:** IN PROGRESS, 2026-12-21, phase 1 (preflight).

**Landable cut:** none (C1 not yet committed).

## Work map

- D1: C1, open. The probe: a commit pushed to the scratch branch `probe/cloud-push-probe`, rewritten (`git commit --amend`) and pushed again with `git push --force-with-lease`; nothing of it on `run/cloud-push-probe`.
- D2: C1, open. `docs/meta/procedures/cloud-runs.md#what-the-design-rests-on` records the result, the date, a refusal's message, and the scratch branch left on `origin`.
- D3: C1, open. The same section's sentence that the first real cloud run is owed names `cloud-push-probe` as that run.
- C1 (D1, D2, D3): landable. Files: `docs/meta/procedures/cloud-runs.md:98-103`. Docs-only story; forecast 1 phase, matching `size` 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): the probe (git only, no file), then `docs/meta/procedures/cloud-runs.md:98-103`.

## Open files

None.

## Facts

- The phase owner pushes only to `probe/cloud-push-probe`, never to `run/cloud-push-probe`; the runner pushes the run branch.

## Decisions settled

- The probe's push, against the phase owner's rule never to push: the story's Definition of Done and `max-cloud.md#part-1-the-proxy-probe-and-the-first-real-run` ask the phase owner for it, on a scratch branch only. Class: none (the story states it).
