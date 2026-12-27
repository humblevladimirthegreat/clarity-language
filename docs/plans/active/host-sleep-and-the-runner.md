# host-sleep-and-the-runner: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1.
**Landable cut:** none (no cluster is committed yet).

The idea holds: the samples show the stops of 2026-12-22 and 2026-12-23. The retro pack already names a stop from a late sample's `intervalS` (`machineStops`, OPT-152); nothing else does, and it misses a stop the runner did not outlive or one a reload followed at once.

## Work map

- D1 (built as decided): C1, C2, open.
- D2 (`queues.md` says that the host must stay awake and how, the note of (a)): C2, open.
- D3 (a test shows a gap named with its start and length in the log, `--status`, the runner UI and the retro pack): C1, open.
- D4 (`queues.md` says how to set it and where a gap shows): C2, open.
- D5 (`npm run verify -- --changed`): C1, C2, open.

Clusters:

- C1 (D3): landable. `scripts/lib/machine-stops.ts` (new), `scripts/lib/machine-stops.test.ts` (new), `scripts/lib/machine-load.ts`, `scripts/lib/machine-load.test.ts`, `scripts/run-queue.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/git-scenes/runner-status.ts`, `scripts/lib/runner-api.ts`, `scripts/runner-ui/status-panel.ts`, `scripts/runner-ui-marks.test.ts`, `scripts/lib/token-report-retro.ts`, `scripts/lib/token-report-retro.test.ts`. About 70k by `outline --cluster`.
- C2 (D1, D2, D4, D5): landable. `docs/meta/procedures/queues.md`, `docs/meta/procedures/slots.md`, `docs/backlog/follow-ups.md`. About 10k.

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `scripts/lib/machine-stops.ts`, `scripts/lib/machine-load.ts`, `scripts/run-queue.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-api.ts`, `scripts/runner-ui/status-panel.ts`, `scripts/lib/token-report-retro.ts` and their tests; settles D3.
- C2: `docs/meta/procedures/queues.md`, `docs/meta/procedures/slots.md`, `docs/backlog/follow-ups.md`; settles D1, D2, D4 and D5.

## Open files

None.

## Facts

- What the last week's samples and the runner's log say of each long gap: 2026-12-22 09:52Z to 12:35Z was a stop with `forms-degree-words` under way, and a reload within 30 s of the wake lost its `intervalS`; 2026-12-23 10:25Z to 12:25Z was a stop. 2026-12-26 07:13Z to 10:18Z, which the user's decision counts as a stop, was not one: the run ended at its `stopAt` (`stop at 2026-12-26T07:00:00.000Z passed`), and the user launched the next at 10:18Z. 2026-12-23 13:27Z (its `stories` limit) and 2026-12-22 17:32Z (a second Ctrl-C) ended as asked too. On 2026-12-25 at 04:57Z the runner died with no end line.
- The last sample before an asked end still names the story that just ended, so the samples alone cannot tell such an end from a stop.

## Decisions settled

- The user's (2026-12-27, in the story): (c), with the note of (a).
- An asked end is marked in the samples (autonomous, code shape): the sampler writes one last line with `ended: true` when the runner stops it, and a gap after such a line is no stop. Without the mark every `stopAt` or `stories` limit would raise the alert. A runner that is killed or throws leaves no mark, so its gap is one.
- A gap with a story under way shows in `--status` and on the page for 24 hours, as the memory guard's stops do, and one still open shows until the runner starts again (autonomous, code shape).
