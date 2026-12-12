---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": null,
  "defer_until": null,
  "reload": true,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Rename the way of building a whole story in one editor session's own context, with no phases, to **session build** across the repo. Today it goes by several loose names: *interactive implementation* (the procedure page), *interactive session*, *interactive claim* and *interactive build* (prose, comments, help text), *here* (`run-story --here`, the runner UI's **Here** cards and `here` badge, `/api/status`'s `here`), and **Build here** (the runner UI button). One name, used everywhere, says the session builds the story itself, not the runner.

**Design authority:** this story. The user chose the name *session build* (verb: *build in session*).

### What changes

- **Meta files:** `git mv docs/meta/procedures/interactive-implementation.md` to `docs/meta/procedures/session-builds.md`, and fix every link and path literal to it (AGENTS.md's procedure table, `procedure` command names, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`, `scripts/lib/test-doc-reads.json`, and any `when:` tags). Rename its headings and anchors to match, and update inbound links (`npm run page-refs`). Reword `queues.md`, `cloud-runs.md`, `runs.md`, `conducting.md`, `backlog.md` and `optimization-ledger.md` to say *session build* / *a session's claim*.
- **Runner UI:** the **Build here** button becomes **Build in session**; the **Here** cards and `here` badge become **Session** / `session`; the copied prompt becomes *Build story `<id>` in session*, and the session-build procedure's trigger wording matches it.
- **CLI:** `run-story --here` becomes `run-story --session` (with its help text and refusals); no alias for the old flag.
- **Code:** identifiers, files and comments (`run-story-here.ts`, `here-view.ts`, `interactiveSchema`, `Interactive`, `seedHere`, `HereView`, `buildHerePrompt`, `buildHereShown`, the hook in `scripts/hooks/deny-run-queue.mjs`), moved with `git mv` and renamed with `LSP`/`move-decl` where it applies.
- **Stored data:** the store record's `interactive` part and run-stats entries' `interactive: true` get the new name through a store migration (`migrate --write`, raising the store version) so existing records read; `/api/status`'s `here` field is renamed with its page.

Leave alone: done stories under `docs/backlog/done/`, retro tips files and `agent-decisions.md` (history), and the word *interactive* where it means something else (an interactive terminal, an interactive prompt).

## Definition of Done

- `docs/meta/procedures/session-builds.md` exists, `interactive-implementation.md` does not, and `git grep -n interactive-implementation` finds nothing outside `docs/backlog/done/`, retro tips and `agent-decisions.md`.
- `git grep -n -i -E "build here|--here\b|interactive (session|claim|build|implementation)"` finds nothing outside those history files.
- The runner UI shows **Build in session** on a ready, unclaimed story's row and a `session` badge on a claimed story's card; `scripts/runner-ui.test.ts` checks both.
- `npm run run-story -- <id> --session` claims a story as `--here` did, and `--here` is refused as an unknown flag.
- A store written before the change migrates and reads: claims and run-stats entries keep their sessions and spend; a test covers the migration.
- `npm test` and `npm run verify --since origin/main` pass.
