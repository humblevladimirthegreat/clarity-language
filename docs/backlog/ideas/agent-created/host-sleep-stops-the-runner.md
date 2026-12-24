# The host's sleep stops the runner

**Status:** IDEA (2026-12-24). Sent on from `runner-tooling-follow-ups-2026-12-24.md`, which could not reach the host.

**Related:** [the machine samples](../../../meta/procedures/slots.md#overload); code `scripts/lib/machine-load.ts` (the samples), `scripts/run-queue.ts` (the runner).

## Problem

On 2026-12-23 the machine stopped for about 2 hours (10:25 to 12:25) with stories under way: `tmp/state/machine-load.jsonl` has no sample between. It cost about 120 critical-path minutes in each of two stories, and 285k and 470k weighted tokens, since the prompt cache expired (`tips-from_forms-drill-at-boundary.md` sketch 1, `tips-from_wizard-quest-models.md` sketch 2). The host probably slept. That is inferred: the host's power log would settle it.

An agent can neither read that log nor change the setting. The repo runs in a Docker container under WSL 2 with no Windows interop (no `powershell.exe`, no `/mnt/c`, no `WSLInterop` in `/proc/sys/fs/binfmt_misc`), so `run-queue` cannot hold a wake request there either.

## Sketch

- **The user, on the host** (recommended): set sleep to never on mains power, in an administrator terminal `powercfg /change standby-timeout-ac 0`. First, `powercfg /sleepstudy` or the System event log around 2026-12-23 10:25 says whether the host slept.
- **Or a wake request on the host:** a small script the user starts there, which holds the request while the runner's heartbeat is fresh and drops it after. It is one more process to keep running, and the setting does the same with none.
