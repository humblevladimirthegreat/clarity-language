# Meta docs policy

Editors only. What belongs in the pages agents read to do their work: the notes under `docs/meta/`, the procedures under `docs/meta/procedures/`, the queue runner's pages under `.runner/node_modules/story-runner/docs/`, `AGENTS.md`, and the agent definitions under `.claude/agents/`. [AGENTS.md policy](agents-md.md) adds the rules for `AGENTS.md` alone.

## Why this policy exists

A sentence on one of these pages has two costs. Every agent that reads the page pays for it, on every later turn of its session. And when the sentence describes code, nothing keeps it true: the code changes and the sentence stays.

## The test

Before you add or keep a paragraph, ask:

1. **Can the reader get this from the code, a test, or a tool's output at the moment they need it?** Then it does not belong on the page.
2. **Does a different reader need it than the rest of the page?** Then it belongs in a file or section of its own, behind a pointer.
3. **Will anything fail when it goes stale?** If not, it must be something that rarely changes: a policy, a contract, a reason.

## Keep

- **Policy and boundaries:** who may run a thing, what it may write, what it never does.
- **Contracts between parts:** file formats, data columns, what a tool reads and writes, and rules that span modules.
- **Decisions and their reasons**, including why a form or a feature is absent.
- **Steps whose order matters** and that no tool enforces.
- **Shared terms** that code, tests, briefs and pages all use.
- **Routing:** one line that names the file or command that owns a thing.

## Cut or move

| Content | Goes to |
|---------|---------|
| Presentation: badges, labels, layout, confirm wording | the code and its tests |
| Quoted tool output, log lines, timings, measured numbers | the tool's own output |
| A walk-through of how code works: which function calls which, how files are laid out | the file's header comment, which `npm run -s outline -- --exports` prints |
| A function's signature, a type's fields | doc comments on the declaration |
| A table that mirrors code or data: kinds, keys, defaults | a generated block, or the command that prints it |
| A flag's meaning | the script's `--help`; the page keeps what the tool is for and what it writes |
| A value that a command prints | no page |
| A value no command prints | one owning page; other pages link to it |
| Incident history, and what a thing used to be | the [optimization ledger](optimization-ledger.md) and git; the rule keeps a reason of one clause |
| A rule another page owns | a link to that page |
| A paused or dead instruction | deleted; git restores it |

Before you cut a statement from a section, run `npm run page-refs -- docs/meta/<page>.md --id <id>`: a code comment that cites the section for that statement either takes the statement or loses the cite.

## Where a new sentence goes

A fix or a lesson goes to the first of these that can carry it:

1. a tool or a hook, which enforces it and says the fix in its message
2. a test, which pins it
3. a warning of the edit-time hook (`WARNINGS` in `scripts/hooks/edit-advice.mjs`, or, for one about the runner itself, in `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`), when only the sessions that edit a path or run a script need it
4. a section of the procedure the task already reads
5. an agent definition, when most launches of that agent need it

A sentence added to a page under this policy replaces or tightens what is there when it can.

## Shape

- **One reader and one task per file.** A section that most readers of a page skip becomes a file of its own, with a pointer row where the page was routed from.
- **Every anchor sits on a heading.** `npm run -s outline` lists a page by its headings, so a paragraph with only a bold lead-in and an `<a id>` cannot be read by range.

## Engine pages

An engine page describes one engine under `src/`: the parser, the interpreter, the solver, the realizer, the grammar tables, the mind map. The grammar pages and the grammar rows state what the engine must do, and the code states how. The engine page holds only what neither can:

- **Purpose and limits:** what the engine is for and what it never does.
- **Terms:** the words its rows, tests and briefs use.
- **Invariants:** one sentence each, naming the test that pins it.
- **Contracts** other code relies on.
- **Engine decisions with their reasons**, where no grammar page owns the decision.
- **How to change it:** a pointer to the steps and the commands.

## Record files

A record file is a log, not guidance: the [optimization ledger](optimization-ledger.md), [design-decisions.md](design-decisions.md), [unassigned-reserved.md](unassigned-reserved.md), [syntax-test-corpus.md](syntax-test-corpus.md), [syntax-test-results.md](syntax-test-results.md), [cool-features.md](cool-features.md), [cool-features-archive.md](cool-features-archive.md) and [lexicon-review.md](lexicon-review.md). The settings name them (`notes.ledger` and `notes.records` in `.runner/project.json`). Dates and history belong there, and the cut-or-move table does not apply to their entries. The procedure that writes a record file owns its format.

## Always-loaded files

`AGENTS.md` is loaded by every session, and an agent definition by every launch of its agent, so each line there meets one more test: **most sessions, or most launches of that agent, use it.**

An agent definition holds:

1. **The role:** who launches it, what its input is, what it may edit and decide, and what it never does.
2. **A reading list:** the procedure sections to read first, as `npm run -s procedure` calls: a page and its tasks, or sections by id. The build resolves each call ([what the build checks](#what-the-build-checks)).
3. **Role deltas:** where this role departs from what the procedure says.
4. **Repo rules:** the `AGENTS.md` rules whose breach does silent damage in this role's work, one line each ([custom agents](agents-md.md#custom-agents)).
5. **Stop conditions and the report format** its launcher reads.
6. **Harness facts** that no page owns and that are costly to miss.

A rule that only some launches meet goes in the prompt that launches them. A hook's rule is restated only when the refused call is costly or the hook's message does not name the fix.

## Sections by task
<a id="sections-by-task"></a>

A procedure serves several tasks, and a reader with one task needs only some of its sections. A tag is one comment line under a section's heading and its `<a id>` line, and it says which readers need the section:

```
<!-- when: task=write-story, set-priority; edits=docs/backlog/stories/**; runs=backlog -->
```

| Key | The section is needed |
|-----|-----------------------|
| `task` | for a task that the page's task table names |
| `edits` | by a session or subagent that edits a file the glob matches |
| `runs` | by a session or subagent that runs that `npm run` script |

A reader that matches no key may skip the section. A subsection takes its parent's tag unless it has its own.

- **The task table declares the names.** A tagged page opens with a table of its tasks: each one's short name, and the words that tell a reader the task is theirs. A task name is declared nowhere else.
- **The core is what every reader must meet.** A section with no tag, its own or a parent's, is core, and every task gets it. It holds the ordered steps and the stop conditions that bind every reader of the page, and anything else gets a tag. No tag means core because a forgotten tag then delivers too much and never too little.
- **A tagged section stands alone.** It is read without its neighbours, so it links to what it relies on and never says *as above* or *the next section*.
- **`edits` and `runs` arrive at edit time.** The [edit-time hook](../../.runner/node_modules/story-runner/docs/queues.md#the-edit-time-hook) delivers a section, once per context, the first time a session or subagent edits a file its `edits` glob matches or runs its `runs` script.
- **A miss is fixed with a tag.** `npm run token-report -- --retro` lists each section a reader pulled by id, or read from the page, after the hook or its task call left it out. The fix is a tag on that section, routed as any fix is ([where a new sentence goes](#where-a-new-sentence-goes)).
- **Not tagged:** the [engine pages](#engine-pages), [doc-style.md](doc-style.md) and the [record files](#record-files), which are read whole.

## A project's rules
<a id="project-rules"></a>

A page under `.runner/node_modules/story-runner/docs/`, on running, planning or the backlog, is the queue runner's and holds for any project, so it names no part of this one: no check, tool, page or folder that another project lacks. What it means here is in `.runner/rules/<page>.md`, under the same file name, and `npm run -s procedure` prints it after the general sections. `.runner/node_modules/story-runner/src/lib/project-rules.ts` reads the two together.

A section of a rules page names the general section it belongs to with a key of its tag:

| Key | The section |
|-----|-------------|
| `adds=ID` | holds what this project adds to the general section `#ID` |
| `replaces=ID` | stands in place of the general section `#ID`, which `procedure` then leaves out, its subsections too |

- **It loads with its general section:** for the same tasks, files and scripts, unless its tag names some of its own. A rules page has no task table. A section with no tag is core.
- **The project's rule wins** where the two differ. Use `replaces` when a reader who follows the general section would do the wrong thing, and `adds` for everything else.
- **A new rule** goes on the general page when it would hold in a repo of another language with other checks, and else in the rules file.

## What the build checks

`npm run lint:meta-docs` runs five groups of rules on the pages under `docs/meta/` (the [record files](#record-files) excepted), `.runner/node_modules/story-runner/docs/` and `.runner/rules/`, in `AGENTS.md` and in the agent definitions, inside code spans as well as outside. A references, shape or tasks finding fails the build. A size finding never does, on any page, and a content finding fails only on `AGENTS.md` and an agent definition: the rest are [hygiene](hygiene-checks.md) findings, which the lint does not print and `npm run hygiene` reports.

A change that retires a name (a file, a folder, a role, a concept) adds it to `RETIRED_TERMS` in the same commit, with what to say instead.

To fix a failure, correct the reference or the tag, or delete or reword the sentence; a reference whose target is gone loses its sentence.

An exception is for a false positive only: an entry with its reason in the rule's own file. The content allowlist, `CONTENT_ALLOW` in `scripts/lib/meta-docs-content.ts`, holds the thresholds and timeouts a rule states. A real finding gets none.

`npm run lint:meta-docs -- --report` lists every finding, per page and group, and fails nothing.

The `tasks` group checks the tags that [sections by task](#sections-by-task) describes, and the `procedure` calls of every page. `npm run -s procedure` prints a task's sections, and `npm run -s lint:meta-docs -- --tasks` the size of each page's core and task loads.

### The rules

| Rule | Group | Finds |
|------|-------|-------|
| `paths` | references | A backticked or linked repo path that does not exist. Skipped: a path with a placeholder (angle brackets, a glob, an ellipsis), and a backlog or plan file named by its bare filename. Under the `tmp` folder, only the tier folder must exist |
| `commands` | references | An `npm run` command whose script `package.json` does not define |
| `flags` | references | A flag, in the same code span as a command, that the command's spec does not have: the spec of the subcommand its first word names, or the spec's own when that word names none. A word that stands for any command (`<command>`) admits any command's flags. A command that reads its arguments without `defineCli` ([script arguments](code-layout.md#script-arguments)) is a finding, and is never run |
| `identifiers` | references | A backticked span shaped like code (a camel-case name before a parenthesis, an upper-case name with underscores, a dotted name) that nothing under `src/` or `scripts/` declares |
| `code-cites` | references | A meta page, or an id on one, that a comment, string or test name under `src/` or `scripts/` names and that does not exist |
| `cite-number` | references | A cite of a meta page in code whose sentence names a step, principle, item, part or section by a number that the section does not give as a label. Row numbers are ids and pass |
| `cite-backlog` | references | A comment under `src/` or `scripts/` that names a plan or story file, by a path under `docs/backlog/` or `docs/plans/` or by a name only such a file has |
| `retired-terms` | references | A term of `RETIRED_TERMS` (`scripts/lib/meta-docs-retired.ts`) on a page, in an epic, or in what `code-cites` reads, outside the term's exempt files. No history is read: the record files, done stories, ideas, follow-ups, agent decisions and plans |
| `allow-unused` | references | An allowlist entry, or an exempt file of `RETIRED_TERMS`, that passed no finding. It runs only when no file is named, and judges `PATHS_ALLOW` against tracked paths only |
| `anchor-on-heading` | shape | An `<a id>` that is not on its own line right under its heading |
| `section-size` | size | A stretch between two headings over `SECTION_TOKEN_CAP` tokens (`scripts/lib/meta-docs-shape.ts`). One that is listed in `scripts/lib/meta-docs-sizes.json` is a finding only past its entry |
| `file-size` | size | A page over its record in `scripts/lib/meta-docs-sizes.json`, or one with no record. `npm run lint:meta-docs -- --record FILE` raises a record. `AGENTS.md` and each agent definition have hard caps in `scripts/lib/meta-docs-agent-caps.json`, which `--record` never raises, so such a file is trimmed |
| `task-size` | size | A core, or a task's load, over its record in `scripts/lib/meta-docs-task-sizes.json`, or one with no record. `npm run lint:meta-docs -- --record FILE` raises the record |
| `task-names` | tasks | A `task` value that the page's task table does not declare, a declared task that no section carries, or a tag on a page with no task table |
| `tag-targets` | tasks | A `runs` value that is no script in `package.json`, an `edits` glob that matches no tracked file, or an `adds` or `replaces` value that is no section of the general page |
| `tag-shape` | tasks | A tag that is not directly under its heading or the heading's id line, or one with an unknown key, a repeated key or an empty value |
| `procedure-calls` | tasks | An `npm run -s procedure -- …` call, in a code span or a fenced block, that names a page, a task or an id that does not exist. Skipped: a call with a flag or a placeholder (a word with an upper-case letter, an angle bracket or an ellipsis) |
| `general-names` | tasks | A part of this project (a tool, script, page or folder of its own) that a page of the queue runner names: `.runner/node_modules/story-runner/docs/`, `.runner/node_modules/story-runner/agents/` and `.runner/node_modules/story-runner/agent-rules.json` ([a project's rules](#project-rules)). `NAMES` in `scripts/lib/general-names.ts` lists them |
| `history` | content | A date, a unit id such as `P3 E2`, a duration or a token count in prose outside code |
| `tool-output` | content | A code span that starts with a script's log prefix, `name: ` |
| `restated` | content | A run of 12 words or more, within one line, that two pages share outside fenced code and generated blocks |
