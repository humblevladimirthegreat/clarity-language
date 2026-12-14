---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Make a story's `effort` a required frontmatter field, and give every story that is not done one.

**Design authority:** `docs/meta/procedures/backlog.md#frontmatter-fields` (the field), `docs/meta/procedures/queues.md#standing-keys` (the `owner` setting), `docs/meta/procedures/standing-epics.md#refill-work` (what a refill's stories name).

**Why.** Today `effort` is optional and no story sets one: every phase owner runs at the `owner` setting's effort (`high` unless set), so the field never steers anything. Requiring it makes whoever writes a story choose the effort its work needs, as `areas` makes them choose its areas.

**The change.**

1. **The rule.** `effort` is required on every story not done, a refill story's included (unlike `areas`). A done story needs none, since its runs already happened at whatever effort they ran at; do not back-fill `docs/backlog/done/`.
   - `scripts/lib/backlog-files.ts`: `effort` leaves `OPTIONAL_KEYS` for a story not done; the error text names the five values and no longer says *or left out*. Match how `areas` is required only off `done/` (the `backlog.md#story-checks` rules), and update `backlog-files.test.ts`.
   - `scripts/lib/backlog.ts`: the `effort` type and its doc comment follow.
2. **The writers.** Every path that writes a story sets `effort`:
   - `npm run backlog -- new` gains `--effort low|medium|high|xhigh|max`, required, refused when missing with exit 2 and a line in its `--help` exit codes.
   - The refill story `scripts/lib/backlog-standing.ts` writes (`epic: null, standing: …`) gets one; use the effort the standing epic's `## Refill` section names for its owner if it names one, else `high`.
   - Find any other code that writes a story's frontmatter (git scenes and test fixtures under `scripts/lib/` included) and give each an `effort`.
3. **The runner.** `scripts/lib/run-queue-phases.ts` reads `story.spec.effort` with no fallback to `s.owner.effort`. The `owner` setting then sets only the phase owner's model: drop its effort part (`--owner MODEL`; an old `MODEL/EFFORT` value in the store is read as its model, so no settings migration is needed), and its field in the runner UI's settings form. The runner UI's effort cell and card (`scripts/runner-ui/backlog-panel.ts`, `cards.ts`) show the story's effort with no muted fallback, and `ownerEffort` goes from the view if nothing else reads it.
4. **The migration.** Give each story file in `docs/backlog/stories/` an `effort`, placed in key order (after `from`, before `size`, as `FRONT_KEYS` orders it). Use `high`, what each runs at today, so no story's run changes, except: a story whose epic, kind row or body names an effort for its phase owner takes that one. Commit the migration alone, apart from the code change. Stories written on a run branch that has not merged (a refill under way) get theirs when that branch rebases: the run merger meets a failing check, so say in the commit message that such a story needs its `effort` added.
5. **The docs.** `backlog.md#frontmatter-fields`: `effort` is required on a story not done, with no *left out* clause; the example frontmatter block shows it; `#story-checks` names the check. `queues.md`: the `owner` setting is the model only, and every sentence that says a story's effort *wins over* the setting's says instead that the phase owner runs at the story's effort. `standing-epics.md#refill-work`: every story a refill writes names its `effort` (`npm run backlog -- new … --effort E`), the effort its work needs. Check `planning.md` (splitting a story) and `conducting.md` for any `backlog new` example that now needs `--effort`.

## Definition of Done

- `npm test` fails on a story in `docs/backlog/stories/` with no `effort`, and passes on one in `docs/backlog/done/` with none.
- `npm run backlog -- new` without `--effort` exits 2; with it, the file has `effort` in key order.
- Every story file in `docs/backlog/stories/` has an `effort`, committed in a commit of its own.
- The refill story the runner writes has an `effort`.
- The runner launches each phase owner at the story's `effort`, with no fallback to the `owner` setting; the `owner` setting and the runner UI's settings form carry a model only.
- `backlog.md`, `queues.md` and `standing-epics.md` say `effort` is required and who sets it, with no *left out* reading left.
