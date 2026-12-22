# Tips from generic-ui-host

**Status:** IDEA, 2026-12-22 (retro of `generic-ui-host.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), `scripts/verify.ts`

One phase, one phase owner (`f552ff9f`), no subagents: 51 tool calls, 33 API calls, 1.61M weighted, $5.13, 32 min. The heavy lock was waited on for 0.3 min.

## Sizes

No story was resized. `generic-ui-host` counts as far under its size only because its first estimate, 4, still held the work later split into `generic-ui-resolution` and `generic-ui-two-applications`. Against its size after the split, 2, it ran one phase and ended at 283k of a 300k context threshold. `size-estimate-across-splits.md` already holds the fix for that measure.

- `generic-ui-mcp`: left at 2. It is other work (a new dependency, a stub server over the game engine, timeouts, nine end-to-end cases), and a phase as full as this one gives no reason to cut it.
- `generic-ui-resolution`, `generic-ui-two-applications`, `generic-ui-filesystem`: left at 1, which is also their ratio size.
- The open stories outside the epic: left alone. None builds a host over the interpreter, and the overestimate came from the split, not from a kind of work they share.
