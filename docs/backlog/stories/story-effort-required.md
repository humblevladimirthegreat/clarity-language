---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Make a story's `effort` a required frontmatter field, give every story that is not done one by `docs/meta/procedures/planning.md#choosing-effort`, launch every phase owner at it whatever starts the phase, and record it so refinement and the retro can judge the choice.

**Why `xhigh`:** items 3 and 6 change runner machinery on the always-review list, where a launch at the wrong effort passes every test unseen.

**Design authority:** `docs/meta/procedures/planning.md#choosing-effort` (how a story's effort is chosen), `docs/meta/procedures/backlog.md#frontmatter-fields` (the field), `docs/meta/procedures/queues.md#standing-keys` (the `owner` setting), `docs/meta/procedures/standing-epics.md#refill-work` (what a refill's stories name).

**Why.** Today `effort` is optional and no story sets one: every phase owner runs at the `owner` setting's effort (`high` unless set), so the field never steers anything. Requiring it makes whoever writes a story choose the effort its work needs, as `areas` makes them choose its areas. Nothing records the effort a phase ran at, either, so no one can tell afterwards whether a story's effort fitted its work.

**The change.**

1. **The rule.** `effort` is required on every story not done, a refill story's included (unlike `areas`). A done story needs none, since its runs already happened at whatever effort they ran at; do not back-fill `docs/backlog/done/`.
   - `scripts/lib/backlog-files.ts`: `effort` leaves `OPTIONAL_KEYS` for a story not done; the error text names the five values and no longer says *or left out*. Match how `areas` is required only off `done/` (the `backlog.md#story-checks` rules), and update `backlog-files.test.ts`.
   - `scripts/lib/backlog.ts`: the `effort` type and its doc comment follow.
2. **The writers.** Every path that writes a story sets `effort`:
   - `npm run backlog -- new` gains `--effort low|medium|high|xhigh|max`, required, refused when missing with exit 2 and a line in its `--help` exit codes.
   - The refill story `scripts/lib/backlog-standing.ts` writes (`epic: null, standing: …`) gets one; use the effort the standing epic's `## Refill` section names for its owner if it names one, else `high`.
   - Find any other code that writes a story's frontmatter (git scenes and test fixtures under `scripts/lib/` included) and give each an `effort`.
3. **The runner.** `scripts/lib/run-queue-phases.ts` reads `story.spec.effort` with no fallback to `s.owner.effort`. The `owner` setting then sets only the phase owner's model: drop its effort part (`--owner MODEL`; an old `MODEL/EFFORT` value in the store is read as its model, so no settings migration is needed), and its field in the runner UI's settings form. The runner UI's effort cell and card (`scripts/runner-ui/backlog-panel.ts`, `cards.ts`) show the story's effort with no muted fallback, and `ownerEffort` goes from the view if nothing else reads it.
   - **Every other launcher.** `scripts/conduct.ts` (which a runner session runs, `runs.md`) takes its effort from the story file, not a `high` default: `--effort` stays as an explicit override, and with none it reads the story's. `scripts/run-story.ts` (a cloud run, `cloud-runs.md`) launches each phase owner at the story's effort too. A session build (`session-builds.md`) runs at the session's own effort; `session-builds.md` says so and tells the session to say when the story's `effort` is higher than its own.
4. **The migration.** Give each story file in `docs/backlog/stories/` an `effort`, placed in key order (after `from`, before `size`, as `FRONT_KEYS` orders it), chosen by `planning.md#choosing-effort` from its Definition of Done; a story whose epic, kind row or body already names an effort for its phase owner keeps that one. Never `max` (that needs the user's word); a story set to `xhigh` gets the one-sentence reason the section asks for. The phase report lists each story set to anything other than `high`, with its row, for the user to check at the next refinement. Commit the migration alone, apart from the code change. Stories written on a run branch that has not merged (a refill under way) get theirs when that branch rebases: the run merger meets a failing check, so say in the commit message that such a story needs its `effort` added.
5. **The docs.** `backlog.md#frontmatter-fields`: `effort` is required on a story not done, with no *left out* clause; the example frontmatter block shows it; `#story-checks` names the check. `queues.md`: the `owner` setting is the model only, and every sentence that says a story's effort *wins over* the setting's says instead that the phase owner runs at the story's effort. `standing-epics.md#refill-work`: every story a refill writes names its `effort` (`npm run backlog -- new … --effort E`), the effort its work needs. Check `planning.md` (splitting a story) and `conducting.md` for any `backlog new` example that now needs `--effort`. `planning.md#choosing-effort` drops nothing: it already reads as a rule for a required field.
6. **Recording the effort.** Each phase owner's line in `tmp/state/full-runs.jsonl` (`scripts/lib/full-runs-line.ts`, `runLineSchema`) gains `effort`, the effort the phase ran at, written by every launcher in item 3 (the runner, `conduct`, `run-story`); a session build's line has none, since its effort is not known. Old lines without it read as unknown, with no backfill. `npm run -s token-report -- --story <id>` shows each phase's effort beside its cost.
7. **Refinement.** `scripts/lib/backlog-refine.ts`:
   - **size against spent** shows each story's `effort` beside its `size`, and for a done story the efforts its phases ran at (from the run lines) beside what they spent, so effort can be compared with spend as size is with phases.
   - A new section, **above high**, lists each story not done at `xhigh` or `max`, with its epic's file name or `lone`, for the user to confirm the choice; `none` when there is none. Update `backlog-refine.test.ts`, and `backlog.md#refinement`'s list.
8. **The retro.** The retro pack's token report shows each phase's effort (it comes from item 6). The `retro` agent file and `queues.md#retro-and-optimize` add one judgment: whether the story's effort fitted its work by `planning.md#choosing-effort`. Too low shows as a phase redone, a verify that failed again after a fix, or a decision a later phase or the user overturned; too high as a run whose every item was mechanical. A mismatch goes in the retro's idea as a fix naming the row that fits, the same as any other finding.
9. **The auditor.** The `auditor` agent file and `standing-epics.md#auditor`: an `auto` story whose `effort` does not fit its work by `planning.md#choosing-effort` is fixed by the auditor when the fit is `medium` or `high`, and moved to `review` when the fit is `xhigh` or `max`, which the user confirms.

## Definition of Done

- `npm test` fails on a story in `docs/backlog/stories/` with no `effort`, and passes on one in `docs/backlog/done/` with none.
- `npm run backlog -- new` without `--effort` exits 2; with it, the file has `effort` in key order.
- Every story file in `docs/backlog/stories/` has an `effort`, committed in a commit of its own.
- The refill story the runner writes has an `effort`.
- The runner launches each phase owner at the story's `effort`, with no fallback to the `owner` setting; the `owner` setting and the runner UI's settings form carry a model only.
- `npm run conduct -- <id> <N>` with no `--effort` launches at the story's `effort`; `npm run run-story` launches at it too; `session-builds.md` says a session build runs at the session's effort.
- Each phase owner's run line has `effort`, from every launcher but a session build; `token-report --story` shows it per phase.
- `npm run backlog -- refine` shows `effort` in **size against spent**, with a done story's per-phase efforts, and lists the stories at `xhigh` or `max` under **above high**.
- The `retro` agent file and `queues.md#retro-and-optimize` ask the retro whether the effort fitted; the `auditor` agent file and `standing-epics.md#auditor` say what the auditor does with an effort that does not fit.
- `backlog.md`, `queues.md` and `standing-epics.md` say `effort` is required and who sets it, with no *left out* reading left.
