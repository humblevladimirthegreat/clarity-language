---
{
  "epic": "decisions.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null
}
---
Let a story name the model its phase owners run on, as it already names their effort, so one story can run on another model without changing the runner's `owner` setting for every story.

**Design authority:** none (backlog tooling, the runner and procedure pages; no form or reading changes).

**Why `xhigh`:** the runner's launch of each phase owner (`scripts/lib/run-queue-phases.ts`, `scripts/conduct.ts`) is runner machinery on the always-review list, and a model resolved wrongly passes every check unseen while it spends at another model's price.

## The field

- **`model`** is an optional key of a story's frontmatter: a model name `--owner` accepts (`parseOwnerSetting`, `scripts/lib/run-queue-args.ts`), such as `opus` or `fable`. A story that leaves it out runs on the runner's `owner` setting, whose default is `opus`, so a story with no `model` runs on Opus as today.
- **Precedence.** A story's own `model` wins over the `owner` setting and over `fableOverride`, the same way an `owner` the settings set explicitly already wins over `fableOverride` (`queues.md#standing-keys`). A story with no `model` goes through `owner` and `fableOverride` exactly as now.
- **Subagents.** Only the phase owner's model changes. The subagents a phase owner starts keep their own rules (`conducting.md#running-with-subagents`), `fableOverride` included.
- **Where it shows.** `npm run backlog -- new` takes `--model M`, `show` prints it, and the runner UI shows it beside `effort` (`scripts/runner-ui/backlog-panel.ts`), with no cell warning when it is absent. `npm run conduct` takes it from the story file, as it takes `effort`, unless a flag of its own overrides it.
- **Session builds.** A session build (`session-builds.md#no-phases`) runs on the session's own model, as it runs at the session's own effort; `model` does not apply to it.
- **What records it.** Each phase owner's line in `tmp/state/full-runs.jsonl` records the model it ran on beside its effort (`scripts/lib/full-runs-line.ts`), and the phase's `costs` and `spent` entries already record the model, so refinement's *size against spent* and the retro can weigh a story's model against its spend.

## Definition of Done

- A story's frontmatter accepts an optional `model`, and `npm test`'s story checks fail on a value `--owner` would refuse.
- `npm run backlog -- new <id> --model M` writes it, refusing a value `--owner` would refuse, and `npm run backlog -- show` prints it.
- The runner launches each phase owner on the story's `model` when the file on `main` sets one, over the `owner` setting and `fableOverride`, and on the `owner` setting through `fableOverride` when it sets none; a test covers each of the three cases.
- `npm run conduct -- <id> <N>` launches on the story's `model` by the same rule.
- Each phase owner's line in `tmp/state/full-runs.jsonl` records the model it ran on, and a line written before the field reads as unknown.
- The runner UI's story line shows the model beside `effort`.
- `backlog.md#frontmatter-fields` names `model` with its default and precedence, `queues.md#standing-keys` and `queues.md#the-phase-owner` say a story's `model` wins over `owner` and `fableOverride`, and `planning.md#choosing-effort` says the model is chosen apart from the effort, with `opus` unless the story has reason for another.
- `npm run verify -- --changed` passes.
