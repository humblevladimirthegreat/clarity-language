# AGENTS.md policy

Editors only. What belongs in the root `AGENTS.md`, which every agent session loads before reading anything else, except the custom subagents that [start without it](#custom-agents). The [meta docs policy](meta-docs.md) holds for this file too; this page adds what is particular to it.

## Why this policy exists

A summary in `AGENTS.md` is a second copy of what the grammar docs say, and nothing keeps it in sync. `retie-docs` fixes spellings but not meanings, and `npm run build` does not check claims made there. Agents also trust the loaded file more than the doc it summarizes, so a stale summary can override a correct grammar page.

## Include

1. **Invariants that apply everywhere and rarely change**: the language name, present-the-current-language-only, orthography basics, the `SELF` slot (its spelling and what it is for).
2. **A routing table**: each source file and one line of *topic nouns* saying what it owns. It tells an agent which file to open, not what the file says.
3. **Workflow and tooling that applies to most tasks**: build and test, build exceptions, the commit tag, never-by-hand rules, how to handle large output.
4. **One pointer row per procedure**: a task named in a few words and the [procedure page](#procedures) whose task table and sections `npm run -s procedure` prints.
5. **Judgment rules that are not grammar**, such as how to weigh dev effort, or that the parser is not design authority.

## Exclude

- **Ageben forms paired with meanings**: no form-to-gloss pairs, ending tables, or vowel-series meanings. An agent that needs them opens the owning doc.
- **Anything a design change would force you to edit.** Test: would any of the last five grammar commits have required editing this line? If so, it belongs in the grammar doc.
- **Anything already stated in `docs/meta/`.** Link to it instead.
- **Duplicate indexes** of the routing table.

**Exception:** a form may appear as an identifier the agent must recognize, with no gloss (for example the glasses root behind the name).

## Procedures {#procedures}

A procedure is the step-by-step for one kind of task (parsing, respelling, peeling a sitting, writing a checkpoint): commands, flags, order, and what to check after. It lives in `docs/meta/procedures/`, one file per task family (the queue runner's own are in `.runner/node_modules/story-runner/docs/`), and `AGENTS.md` keeps only its pointer row. That keeps the always-loaded file small, so an agent or subagent pays for a procedure only when its task needs it.

- Plain Markdown files, not tool-specific skills: every coding agent reads `AGENTS.md` and can follow a path, and one copy cannot drift from another.
- Put a step in a procedure when only that task needs it. Keep it in `AGENTS.md` when breaking it causes silent damage in unrelated work (a hand-spelled root, an epic link); say it there in one line and link the procedure.
- Policy and rationale (what a page should say, why a form is absent) stay in the flat `docs/meta/` files. A procedure links to them rather than restating them.
- A custom agent definition names the resolver calls its task needs in its body (`npm run -s procedure -- PAGE TASK`), not procedure files to read first.

## Custom agents {#custom-agents}

What an agent definition holds is [always-loaded files](meta-docs.md#always-loaded-files). The custom agents under `.claude/agents/` but `phase-owner` work from a prompt that names their pages, so they set `omitClaudeMd: true` and start without `AGENTS.md`: the routing tables and the rules they never use would otherwise cost every subagent call. Each gets, in its *Repo rules* section, only the `AGENTS.md` rules its task needs, and greps `AGENTS.md` when it needs a route its prompt does not give. The `phase-owner` runs with `AGENTS.md`, so its *Repo rules* hold only what `AGENTS.md` lacks.

**The queue runner's agents are written by `npm run setup`,** and never edited under `.claude/agents/`, where a line under the frontmatter marks each one. Its general text is `.runner/node_modules/story-runner/agents/<name>.md`, which is changed in [the runner's repository](code-layout.md#runner-edge). What this project adds is `.runner/agents/<name>.md`: each section names a section of the general text in its tag, with `adds=ID` or `replaces=ID` ([a project's rules](meta-docs.md#project-rules)), and only its body is written. Setup also writes the runner's hooks (`.runner/node_modules/story-runner/hooks.json`) into `.claude/settings.json`, each command ending in `# story-runner`. The project's own agents (`checkpoint-writer`, `style-editor`), hooks and other settings are edited in place, and setup leaves them alone. The build fails while a written file differs from its sources, and so does a start of the runner.

The *Repo rules* bullets are generated from two files, `.runner/node_modules/story-runner/agent-rules.json` for the rules that hold in any project and `.runner/agent-rules.json` for this one's. Each holds a rule once: an id, its one-line text, and the agents that get it. The second file's `also` gives a rule of the first to an agent of the project's own. Setup fills the block of the runner's agents, and `npm run agent-rules -- --write` that of the others, between its `agent-rules` generated markers; `npm run agent-rules` fails on a stale block. When you change a rule in `AGENTS.md`, change it in the rules file and run both. A new custom agent sets `omitClaudeMd: true` and gets its rules by being named in the rules file, with the markers in its *Repo rules* section, unless its task needs the routing tables.

## Size

Keep the file short enough to read in full. When a row grows past one line, move the detail into the doc it points at.
