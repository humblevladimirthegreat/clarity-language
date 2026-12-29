# The project's settings (editors)

What the queue runner may not take for granted about the repo it runs is in one tracked file, `.runner/project.json`. Its schema is `settingsSchema` in `runner/src/lib/project-settings.ts`. The runner's own settings (`parallel`, `ceiling` and the rest) are in the [store](queues.md#the-settings), since they change while it runs.

- **A missing setting.** One with a default may be left out. Without a required one (`version`, `name`, `checks.full.command`), or with a key the schema doesn't know, the runner refuses to start and names it.
- **Whose file counts.** The runner reads the main checkout's file, never that of a branch it checks, so no branch changes its own gate. What decides no check is read from the checkout at hand: what a worktree gets, from the one it is made from, and the generators after a unit merge, from the one the leaf's commits join, and the checks a phase owner's prompt names, from the one it works in.
- **When a change takes effect.** The file counts as the runner's code, so a change on `main` takes effect at the next [reload](queues.md#reload).
- **A new setting, under a running runner.** Until its reload, a runner reads the merged file with the code it was started on, and a setting that code doesn't know ends it. So a story that adds a setting to the schema writes it in `.runner/project-added.json`, which is read together with the file: a group in both, such as `hooks`, is joined key by key, and a setting in both is refused. Once every runner and branch knows the setting, it moves to the file.
- **Read as a program loads.** `runner/src/lib/this-project.ts` reads the file of the checkout its code is in, once, for what the code names everywhere: the areas and the shared paths, the main branch, the folders and the attribution line. A program whose settings can't be used ends there with one line. A test fails on code of the runner that writes one of these out, or that names a script of this repo.

## Where the runner is
<a id="where"></a>

A project has the runner in one of two places, and `RUNNER_DIR` in `runner/src/lib/checkout-root.ts` says which.

- **Installed,** in `.runner/node_modules/story-runner/`. Such a project needs no `package.json` and no `node_modules` of its own. Its one program is `.runner/node_modules/.bin/story-runner <command>`, with the commands that these pages write as `npm run <command>`. Every worktree links the main checkout's install, so one version serves them all, and the runner works for the project of the folder it is started in.
- **In a folder of its own,** `runner/`, with an npm script for each command. The runner then works for the checkout that holds it, on that checkout's code.

These pages, the agents and the prompts are written for the second. What `setup` writes, what `procedure` prints and what a phase is told use the project's own form (`inProjectForm` in `runner/src/lib/runner-commands.ts`): the program, unless the project's `package.json` has the scripts.

## Starting a project
<a id="starting"></a>

In the root of a Git repository, which may be empty, on the branch that stories merge into:

1. **Install the runner** by its Git address and a full commit, which is the project's pin. It needs Node 24 or later.

   ```sh
   npm install --prefix .runner 'git+ssh://git@example.com/story-runner.git#<commit>'
   ```

2. **Write what it needs.** `init` writes `.runner/project.json`, the backlog's folders and the lines `.gitignore` lacks. It keeps every file that is there.

   ```sh
   .runner/node_modules/.bin/story-runner init
   ```

3. **Answer the questions** in `.runner/project.json`. Each is a text that starts with `ANSWER:`, and the answer takes the place of the whole text. The runner refuses settings with one left.
   - `push`: `true` or `false`.
   - `checks.setup`: what a new worktree needs, or nothing, with the line deleted ([when it runs](#setup)).
   - `checks.full.command`: the command that checks the whole project ([checks](#checks)).
4. **Write the agents and hooks,** and add the lines it prints to `AGENTS.md`.

   ```sh
   .runner/node_modules/.bin/story-runner setup
   ```

5. **Commit,** since a story's worktree has only what is committed, and make the backlog's store.

   ```sh
   git add --all
   git commit --message='Start the runner'
   .runner/node_modules/.bin/story-runner backlog migrate --write
   ```

6. **Ask what is missing.** `doctor` names each thing with what settles it, and tries the setup in a throwaway worktree. It may be run after any step.

   ```sh
   .runner/node_modules/.bin/story-runner doctor
   ```

7. **Write a story.** `new` writes its file, `docs/backlog/stories/first-story.md`. Say in it what to build, with the line `**Design authority:** none.` and a list under `## Definition of Done` ([the product backlog](backlog.md)). Then commit it.

   ```sh
   .runner/node_modules/.bin/story-runner backlog new first-story --effort low --areas all --no-cloud --priority 1
   git add docs/backlog
   git commit --message='first-story: the story'
   ```

8. **Start [the queue runner](queues.md).**

   ```sh
   .runner/node_modules/.bin/story-runner run-queue
   ```

## The settings

| Setting | Default | What it says |
|---------|---------|--------------|
| `version` | required | the version of the file's shape, `1` |
| `name` | required | the project's name |
| `mainBranch` | `main` | the branch that stories merge into |
| `push` | `true` | whether the runner pushes the main branch to `origin` after each merge; turn it off where a push deploys. A repository with no `origin` is never pushed. A cloud run needs its launch's own push, which this doesn't stop |
| `attribution` | `Co-Authored-By: Claude` | how the line starts that ends the message of an agent's commit: a trailer's key, a colon and the start of its value |
| `folders.backlog`, `folders.plans`, `folders.runState` | `docs/backlog`, `docs/plans`, `docs/plans/run-state` | the folders of the backlog, the handoffs and the stories' run state |
| `folders.notes`, `folders.procedures` | `docs/meta`, `docs/meta/procedures` | the folder of the project's notes, and of its own procedure pages |
| `notes.ledger` | `docs/meta/optimization-ledger.md` | the [optimization ledger](optimizations.md#ledger) |
| `notes.records` | none | the notes that are records and not guidance, beside the ledger |
| `areas` | one area, `all` | each [area](backlog.md#areas) with its path patterns |
| `shared.noArea` | none | the paths that belong to no area |
| `shared.mergeSafe` | none | the files that two runs may [both change](slots.md#merge-safe-paths) |
| `shared.hubs` | none | the paths a tool rewrites across the repo, where two runs overlap |
| `shared.generated`, `shared.tests` | none | the files whose changed lines don't count toward an area |
| `worktrees.link`, `worktrees.copy`, `worktrees.make` | none | what a new worktree links from the main checkout, what it copies, and the empty folders it gets |
| `worktrees.handBack` | none | the files a story's merge copies from its worktree to the main checkout, where they are newer: what the checks keep for their next run, keyed by content, with no absolute path in it |
| `worktrees.results` | none | the folders of results that cost money to make again, such as a paid model's replies. At a run's end, whether it merged or was cut, `fold-run-state` adds each `.jsonl` file's new lines to the main checkout's file, and copies any other file where it is newer |
| `worktrees.unitLeaves` | none | patterns of what a leaf's worktree doesn't copy: records it reads from its parent checkout, and what is that checkout's alone |
| `worktrees.unitIgnores` | none | the files whose uncommitted change doesn't keep a leaf's worktree from being made |
| `hooks.bash` | none | the project's own rules about a Bash call, each a file that exports `rule`, which the runner's Bash hook loads (`runner/src/hooks/project-rules.mjs`) |
| `hooks.advice` | none | the project's own advice at an edit or a Bash call, each a file that exports `WARNINGS`, `notes` or both (`projectAdvice` in `runner/src/hooks/project-rules.mjs`), which the [edit-time hook](queues.md#the-edit-time-hook) gives beside its own |
| `hooks.folders` | none | the top folders, beside `docs` and `runner`, in which a path that a Bash call writes counts as an edit for that hook |
| `hooks.agents` | none | the project's own agents, beside the runner's: the hooks treat each as a leaf, and count the idle calls of one that `hooks.wholePages` does not name |
| `hooks.longScripts` | none | the npm scripts that take minutes, beside `test`: the runner's hook lets no subagent but the phase owner chain two of them in one call |
| `hooks.wholePages` | none | the project's agents that may read a long page whole, beside the phase owner |
| `checks` | `checks.full` is required | [the checks](#checks) |
| `machine.folder` | `story-runner` in `$XDG_STATE_HOME`, else in `~/.local/state` | the folder through which the projects on a machine [share its limits](slots.md#one-machine): an absolute path, or one from `~/`. It is read from the main checkout |
| `report.queries` | none | the commands that only look something up, for the token report and the runner's page: each an npm script by its name or a script file by its path, with the words that must follow it, if any |
| `report.probes` | none | the commands that try one case, written the same way |
| `report.checks` | none | the commands that run a check, beside `build`, `verify`, `test` and each `lint` |
| `report.reruns` | none | the commands whose second run with no edit between counts as a rerun, beside `build`, `verify` and `test` |
| `report.lineKinds` | none | the project's own kinds of file for the counts of changed lines, each with its path patterns, tried in this order after tests and code |
| `generators.afterUnitMerge` | none | commands run in order once a leaf's commits are on the story's branch |
| `generators.afterRebase` | none | commands run after the rebase of `land` and `optimize`, before their check |

In a pattern, a `/` at the end makes a folder, `*` matches any characters but `/`, and `**` any at all. The output of each generator is committed alone. Its `command` is as a check's; with `paths` it runs only when one of them changed, and `writes` names the files to commit.

## Checks
<a id="checks"></a>

A check is a command line, run in a worktree. It passed when it exits 0. An exit of 69 says that it checked nothing, for want of memory say, and may be tried again.

| Check | When it runs | Without it |
|-------|--------------|------------|
| `checks.setup` | in a checkout that is out of step with its [inputs](#setup): the main checkout at a launch and a reload, and a worktree once it is made and after each rebase | nothing is set up |
| `checks.quick` | a phase owner checks a cluster | the owner runs `full` |
| `checks.full` | the gate after a phase, and the merge | the runner refuses to start |
| `checks.failures` | after a failed `full`: prints what failed, one a line, as a file, or a file, a tab and the test's name | the whole failure is one item |
| `checks.rerun` | runs the failed files again, on the branch and on the main branch's commit; needs `failures` | `full` runs on the main branch's commit |
| `checks.extra` | a list: each runs once at the merge, after a `full` the merge owes, when the branch changes one of its `paths`, and again after a rebase or a fix that brings something new; `name` is what the log calls it | none |

- **`full` in parts.** `gate` lists the command lines that the gate runs in place of `command`, in turn. `since` is a narrower check from `{since}` on, for a merge whose earlier round passed the whole check, and for `land`. `ignores` names the paths that `full` doesn't read: a rebase that brings changes to these alone needs no new check.
- **How a check runs.** Each has a `weight`, `light` by default; `heavy` takes one of the [machine's slots](slots.md#slots), so a command that takes one itself stays `light`. `minutes` is its time limit, 120 by default, and `env` adds variables to its environment, whose values may hold placeholders.
- **Placeholders.** `{main}`, `{worktree}`, `{since}`, `{log}` and `{result}` each stand for one value, and `{files}`, alone in its argument, becomes one argument for each file. A command line is a list of arguments that no shell reads, so a path with a space, a quote or a `$` arrives as it is. The schema refuses a placeholder that a check doesn't fill in.
- **What a check may say at `{result}`** is `checkResultSchema` in `runner/src/lib/project-checks.ts`: the new errors with their files, whether it took over an earlier pass, and whether that pass stands for the whole of `full`. The [gate](queues.md#the-gate) goes by it. An error marked `later` is left to the next command of `gate`, which finds it too, and one marked `always` counts whoever owns its files.
- **When a check fails at the merge,** the run merger fixes it once and it runs again; a second failure stops the story.
- **When a check failed at the gate without a result,** the gate asks `failures` for a list, and drops what passes on a `rerun` or fails on the main branch too. Only `failures`' stdout counts. An empty list, or an exit of 69, 124 (its time ran out), 126 or 127 (it could not start), fails the gate as it stands, since it says nothing of the code.

### When the setup runs
<a id="setup"></a>

`inputs` names the files it depends on, and `installs` the folder it fills. The runner keeps the hash of each input in that folder, so a worktree that links the main checkout's needs no setup while its inputs are the same. When they aren't, the link is removed and the worktree gets a folder of its own. Without `installs` the hashes are kept for each checkout, so the setup runs once in every worktree. For a `package-lock.json` beside the `node_modules` it fills, npm's own record is read instead, which also shows a package that went missing.

## Changing the settings' shape
<a id="changing-the-shape"></a>

- **A new setting** has a default that keeps what the runner did before, so a file without it still works.
- **A renamed or dropped one** raises `SETTINGS_VERSION` and adds a step to `UPGRADES`, both in `runner/src/lib/project-settings.ts`. A file of an older version goes through each step as it is read, so a project that updates late still can.
- **A file newer than the runner** is refused, with both versions named.
- A test holds the tables above to the schema, so each setting has a row or a mention here.
