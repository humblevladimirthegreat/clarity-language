# runner-own-rules: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

**Files:** `scripts/procedure.ts`, `scripts/lib/procedure-sections.ts`, `scripts/lib/meta-docs-pages.ts`, `scripts/lib/meta-docs-tasks.ts`, `scripts/lib/meta-docs-content.ts`, `scripts/lib/meta-docs-agent-caps.json`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`, `scripts/lint-meta-docs.ts`, `scripts/agent-rules.ts`, `scripts/agent-rules.json`, `scripts/setup.ts`, `scripts/lib/runner-setup.ts`, `scripts/run-queue.ts`, `scripts/hooks/bash.mjs`, `scripts/hooks/procedure-at-edit.mjs`, `.claude/settings.json`, `.claude/agents/`, `runner/agents/`, `runner/hooks.json`, `.runner/agents/`, `.runner/rules/`, `.runner/project.json`, `docs/meta/procedures/`, `docs/meta/meta-docs.md`, `docs/meta/agents-md.md`, `docs/meta/project-settings.md`, `AGENTS.md`, `package.json`

## Work map

- D1 (moved pages and agents name no part of this project): C2 the agents, C3 the pages; open
- D2 (no rule lost, the list, a second reader): C2 and C3 write the list, C4 has it checked; open
- D3 (`procedure` prints general, then project; a replacing rule names what it replaces): C1; open
- D4 (`setup` writes agents and hooks, marks them, leaves the project's own, twice changes nothing): C2; open
- D5 (the runner refuses to start on a difference and names the files): C2; open
- D6 (the guarding hooks deny as before, wired by `setup`): C2; open
- D7 (links, cites and size limits hold): C4; open
- D8 (`AGENTS.md` sends each task to its page): C4; open
- D9 (`npm run verify -- --changed` passes): C4; open

Clusters:

- C1 (D3): landable. The page model reads `.runner/rules/<page>.md`, and `procedure`, the edit-time hook and the lints read both.
- C2 (D4, D5, D6, D1 and D2 for agents): landable. `setup`, the general agents in `runner/agents/`, the project's parts in `.runner/agents/`, the hooks, the runner's refusal.
- C3 (D1 and D2 for pages): landable. The 19 general procedure pages, split by leaves of about 25k tokens, one page with its rules file to one leaf, and a lint that keeps the project's names out.
- C4 (D2, D7, D8, D9): landable. Links to moved sections, the second reader, `AGENTS.md`, the landing.

Forecast: 3 phases, as the story's size says.

## Done items that hold

None.

## Closed files

None.

## Clusters left

C1, C2, C3, C4, in that order, each with the files of its line in the work map.

## Open files

None.

## Facts

- The pages that move: `conducting`, `decisions`, `final-phase`, `planning`, `runs`, `session-builds`, `backlog`, `refinement`, `backlog-store`, `standing-epics`, `ideas`, `queues`, `runner-ui`, `driver-session`, `stops`, `slots`, `cloud-runs`, `optimizations`, `implementation-experiments`, all under `docs/meta/procedures/`.
- The agents that move: `phase-owner`, `worker`, `researcher`, `retro`, `auditor`, `run-merger`, `optimization-applier`. `checkpoint-writer` and `style-editor` stay the project's, written by hand in `.claude/agents/`.

## Decisions settled

- The general pages stay in `docs/meta/procedures/` until `runner-own-folder` moves the whole runner (autonomous, code shape): `AGENTS.md` may send a task to the same page, and moving them twice would break every link twice.
- The general agents' text goes in `runner/agents/`, since `.claude/agents/` becomes output (autonomous, code shape): that is where the next story puts them, and links keep their depth there.
- A project rule names the general section it belongs to with a key of its `when:` tag, `replaces=ID` or `adds=ID`, and takes that section's tags unless it has its own (autonomous, code shape).
