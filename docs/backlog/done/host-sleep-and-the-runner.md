---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "workflow"
  ],
  "kind": "decision",
  "audit": "review"
}
---
Settles what is done about the machine under the runner going to sleep with stories under way, which cost two stories about two hours each on 2026-12-23.

*Its idea is quoted as it was found: phase 1 [checks it](../../meta/procedures/conducting.md#check-items) before its work map.*

**Ideas:**

- `host-sleep-stops-the-runner.md`, *The host's sleep stops the runner*:

  > **Problem.**
  >
  > On 2026-12-23 the machine stopped for about 2 hours (10:25 to 12:25) with stories under way: `tmp/state/machine-load.jsonl` has no sample between. It cost about 120 critical-path minutes in each of two stories, and 285k and 470k weighted tokens, since the prompt cache expired (`tips-from_forms-drill-at-boundary.md` sketch 1, `tips-from_wizard-quest-models.md` sketch 2). The host probably slept. That is inferred: the host's power log would settle it.
  >
  > An agent can neither read that log nor change the setting. The repo runs in a Docker container under WSL 2 with no Windows interop (no `powershell.exe`, no `/mnt/c`, no `WSLInterop` in `/proc/sys/fs/binfmt_misc`), so `run-queue` cannot hold a wake request there either.
  >
  > **Sketch.**
  >
  > - **The user, on the host** (recommended): set sleep to never on mains power, in an administrator terminal `powercfg /change standby-timeout-ac 0`. First, `powercfg /sleepstudy` or the System event log around 2026-12-23 10:25 says whether the host slept.
  > - **Or a wake request on the host:** a small script the user starts there, which holds the request while the runner's heartbeat is fresh and drops it after. It is one more process to keep running, and the setting does the same with none.

## Open decisions

1. **What keeps the machine awake under a run.** Nothing in the container can hold the host awake or read its power log.
   - (a) You turn sleep off on mains power, once, in an administrator terminal on the host: `powercfg /change standby-timeout-ac 0`. The story adds a line on it to the page on starting the runner, for the next machine. The machine then never sleeps on mains power, with a run or without one.
   - (b) A small script you start on the host holds it awake while the runner's heartbeat is fresh, and lets it sleep after. The machine still sleeps when idle, and you have one more process to start at each boot. A run started without it stops as before.
   - (c) The runner only says so: when the machine samples stop for more than a few minutes, its log and the retro's pack name the gap and its length. Nothing is prevented, and no retro has to work out where two hours went.
   - (d) Nothing. A sleep costs the run its hours and the prompt cache again.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is one command, and it has no part that can fail to start. That the host slept is inferred: `powercfg /sleepstudy`, or the System event log around 2026-12-23 10:25, says whether it did. If it didn't, pick (c), which finds the next gap whatever its cause.

   **User decision (2026-12-27):** (c), with the note of (a). The user has turned sleep off on mains power and wants to be alerted when the machine stops anyway. When the machine samples stop for more than a few minutes with a story under way, the runner says so where the user looks: its log, `--status` and the runner UI, each with the gap's start and length, and the retro's pack names it too. `queues.md` also gets the sentence of (a) on the host's sleep setting. The cause is not always sleep: the Windows log shows sleep on mains power for the gaps of 2026-12-22 (04:52 to 07:35 ET) and 2026-12-23 (05:25 to 07:25 ET; the 10:25 to 12:25 above is UTC), and none for the one of 2026-12-26 (02:13 to 05:18 ET), so the alert says that the machine or the runner stopped, not that it slept.

## The change

Under (a), a sentence or two in *Starting, stopping, resuming* of `queues.md`: the host must not sleep while the runner runs, the command that sets it on Windows, and what a sleep looks like afterwards (no line in `tmp/state/machine-load.jsonl` for the time). Under (b), the script and the same place in the page, which says how to start it. Under (c), a check of the samples in the runner's log and in the retro pack, which is runner machinery and needs `xhigh`. Under (d), the story lands with its record alone.

Its effort is `xhigh` for (c), a change to runner machinery.

**Files:** `docs/meta/procedures/queues.md`; under (c) also `scripts/run-queue.ts` and `scripts/lib/machine-load.ts`

## Definition of Done

- The idea is built as decided, or listed under `## Dropped` with its reason
- Under (a) or (b), *Starting, stopping, resuming* of `queues.md` says that the host must stay awake and how
- Under (c), a test shows that a gap in the samples with a story under way is named with its start and length in the runner's log, `--status`, the runner UI and the retro pack, and `npm test` passes
- *Starting, stopping, resuming* of `queues.md` says that the host must stay awake, how to set it, and where a gap shows
- `npm run verify -- --changed`
