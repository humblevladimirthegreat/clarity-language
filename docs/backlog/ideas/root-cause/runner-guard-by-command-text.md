# Guard the runner's start in the runner, not in the command text

**Status:** IDEA (2026-12-20). Written by phase 1 of story `tooling-follow-ups-2026-12-20.md` under [same fix again](../../../meta/procedures/conducting.md#same-fix-again).

**Related:** [`scripts/hooks/deny-run-queue.mjs`](../../../../scripts/hooks/deny-run-queue.mjs) (`runsQueue`, `startsUi`, `segments`, `managerScriptIndex`, `commandScriptIndex`), [`scripts/run-queue.ts`](../../../../scripts/run-queue.ts), [`scripts/runner-ui.ts`](../../../../scripts/runner-ui.ts).

## Problem

`deny-run-queue.mjs` keeps an agent session from starting the runner or its UI by reading the Bash command's text: which word is a package manager, which flags take a value, which word runs a script, what a quoted `-c` string holds. Every shell, wrapper and launcher spells a start its own way, so each fix teaches the hook one more spelling and the next review finds more. Fixes of this shape:

- `0d83c78e2` (`runner-ui-read-only` C3): package-manager flags and their values;
- `tooling-follow-ups-2026-12-20` C3: eleven starts (npm's `rum`/`urn`, wrapper and node value flags, `bun run`, `npx`/`exec` re-read, `yarn workspace`, `bash -c`);
- `tooling-follow-ups-2026-12-20` C8: `npx -c`, shell value flags, a manager's flag values before `exec`, `node -p`.

The C8 leaf still names starts that pass: `npm exec -c "…"`, `bash --norc -c "…"`, a flag value before the script word of `npx`/`npm exec` (`-w x`), and a whole-quoted `"--call=…"`. Reading each lean-to-deny would deny lines that only name the script (`npx --no-install eslint scripts/runner-ui.ts`).

## Sketch

Let the runner refuse to start itself: `run-queue.ts` and `runner-ui.ts` (outside `--status` and the read-only start) exit with the hook's reason when `CLAUDECODE` is set and the user's own token or flag is not, whatever command line reached them. The hook stays as the cheap first line that answers before the process starts, and stops growing: a start it misses is caught by the runner, so no new spelling needs a rule. The tests of the eleven and C8 starts then shrink to one test of the runner's own refusal and a few of the hook's common spellings.
