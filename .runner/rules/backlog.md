# Backlog: this project

## The areas here
<a id="project-areas"></a>
<!-- when: adds=areas -->

- **There are five:** `language`, `engine`, `learner`, `workflow` and `tooling`.
- **Paths of no area:** the backlog and plan folders, the merge-safe and `merge=union` paths, and the hub paths that are not grammar belong to none.
- **Also major:** a change to a reading. A `retie-docs` respelling is a mechanical rewrite across many files, so it is major too.

| Area | A major change names it | A minor change does not |
|------|-------------------------|-------------------------|
| `language` | a new reading on a grammar page, or a respelled root | grammar examples added for an engine change |
| `engine` | a solver row family added, or a reader field renamed | an interpreter test case for a new parse |
| `learner` | a new Claritish lesson, or a flashcard note type changed | a flashcard fixture for a new root |
| `workflow` | a runner step or a procedure step changed | a call site updated after a shared helper moved |
| `tooling` | a script's flag or output format changed | a typo fixed in a script's help |

## The backlog's tests
<a id="project-story-checks"></a>
<!-- when: adds=story-checks, no-priority-not-ready, follow-ups -->

- **The command.** The backlog's tests, which check the stories, the epics and the items of each **Source:** file, are part of `npm test`.
- **A warning on areas.** `npm test -- scripts/backlog-data.test.ts` also prints a `warning: test data:` line for each area that owns a path under a story's **Files:** and that the story's `areas` leave out. It fails nothing, since a minor change names no area: add the area when the change there is major by the table above, and leave it out when it is not.

## Follow-ups here
<a id="project-follow-ups"></a>
<!-- when: adds=follow-ups -->

- **What is urgent.** `npm run verify` is part of the development pipeline, so an item that harms it can be urgent. A fault in the parser, the solver, the realizer, an application or a page is not urgent, even when it gives a wrong answer with no error.
- **When to decide on a fix.** The phase's `full` check is the full `npm run verify`. Decide whether to fix a fault or add an item before it starts. A `verify` that waits for its slot counts as started.

## The follow-ups refill here
<a id="project-follow-ups-refill"></a>
<!-- when: adds=follow-ups-refill -->

- **Clusters.** The source folders that `npm run backlog -- follow-ups-prune --clusters` reads are `src/` and `scripts/`.
