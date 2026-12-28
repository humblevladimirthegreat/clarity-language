---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-project-settings"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "reload": true,
  "cloud": true
}
---
Builds `separate-runner.md#instructions`: the general instructions apart from this project's, and `setup`, which puts together what Claude Code reads.

## Definition of Done

- Each procedure page and agent that moves (`separate-runner.md#what-moves`) names no part of this project. What it said of this project is in `.runner/rules/` or `.runner/agents/`.
- No rule is lost: a list in the handoff matches each rule taken out of a general page to where it now stands, and a reader that did not do the split has checked it.
- `npm run procedure` prints the general sections of a task and then the project's. A project rule that replaces a general one names it, and `procedure` leaves the replaced one out.
- `setup` writes `.claude/agents/` and the runner's hooks in `.claude/settings.json`, marks what it wrote, and leaves the project's own agents and hooks as they were. Running it twice changes nothing.
- The runner refuses to start while what `setup` would write differs from what is there, and names the files.
- The hooks that guard the runner, the store and a granted command still deny everything their tests list, wired by `setup`.
- Every link and cite to a moved page or section resolves, and the pages' size limits hold.
- `AGENTS.md` sends each task to the same page as before, or to its new place.
- `npm run verify -- --changed` passes.
