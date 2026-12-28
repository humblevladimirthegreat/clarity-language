# runner-own-rules: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 1 done.

**Landable cut:** C2: D3, D4, D5 and D6 hold through it.

**Files:** `docs/meta/procedures/`, `.runner/rules/`, `scripts/lib/general-names.ts`, `scripts/lint-meta-docs.ts`, `scripts/lib/meta-docs-task-sizes.json`, `scripts/lib/meta-docs-sizes.json`, `docs/meta/meta-docs.md`, `AGENTS.md`

## Work map

- D1 (moved pages and agents name no part of this project): C2 the agents, done but for the lint; C3 the pages; open
- D2 (no rule lost, the list, a second reader): C2's list is under **Facts**; C3 adds the pages' lists, C4 has them checked; open
- D3 (`procedure` prints general, then project; a replacing rule names what it replaces): C1; holds
- D4 (`setup` writes agents and hooks, marks them, leaves the project's own, twice changes nothing): C2; holds
- D5 (the runner refuses to start on a difference and names the files): C2; holds
- D6 (the guarding hooks deny as before, wired by `setup`): C2; holds
- D7 (links, cites and size limits hold): C4; open
- D8 (`AGENTS.md` sends each task to its page): C4; open
- D9 (`npm run verify -- --changed` passes): C4; open

Clusters:

- C1 (D3): landable. Done.
- C2 (D4, D5, D6, D1 and D2 for agents): landable. Done.
- C3 (D1 and D2 for pages): landable, page by page. The 19 general pages, and a lint that keeps this project's names out of them and of `runner/`.
- C4 (D2, D7, D8, D9): landable. The second reader, links to moved sections, `AGENTS.md`, the landing.

## Done items that hold

- D3: phase 1, `scripts/lib/project-rules.test.ts`
- D4: phase 1, `scripts/lib/runner-setup.test.ts`
- D5: phase 1, `setupRefusal` in `scripts/lib/runner-setup.test.ts`, called in `scripts/run-queue.ts` beside `settingsRefusal`
- D6: phase 1, the tests of `scripts/hooks/`, and the build job `runner setup`

## Closed files

- `scripts/lib/project-rules.ts`, `scripts/lib/project-rules.test.ts`, `scripts/lib/procedure-sections.ts`, `scripts/procedure.ts`, `scripts/lib/meta-docs-tasks.ts`, `scripts/lib/meta-docs-pages.ts`
- `scripts/setup.ts`, `scripts/lib/runner-setup.ts`, `scripts/lib/runner-setup.test.ts`, `scripts/agent-rules.ts`, `scripts/hooks/bash.mjs`, `scripts/hooks/procedure-at-edit.mjs`, `scripts/lib/project-settings.ts`
- `runner/hooks.json`, `runner/agent-rules.json`, `.runner/agent-rules.json`, `.claude/settings.json`, `docs/meta/agents-md.md`, `docs/meta/code-layout.md`, `docs/meta/project-settings.md`
- `runner/agents/` and `.runner/agents/` (C4's reader reads them)

## Clusters left

1. C3 (D1, D2), about 117k of pages, so leaves (`worker`), each with whole pages and their `.runner/rules/` files, none shared. Sizes in tokens:
   - `conducting` 13.3k, `final-phase` 1.4k, `decisions` 5.5k
   - `planning` 6k, `runs` 6.1k, `session-builds` 4k, `ideas` 1.4k, `implementation-experiments` 1.9k
   - `backlog` 10.2k, `refinement` 1.9k, `backlog-store` 2.2k, `standing-epics` 3.3k
   - `queues` 22.7k, alone
   - `stops` 6.4k, `slots` 6k, `runner-ui` 4k, `driver-session` 2.8k
   - `optimizations` 7.1k, `cloud-runs` 6k
   - The lint first, by the owner: `scripts/lib/general-names.ts`, a rule of the meta-docs lint (`tasks` group) over the 19 pages, `runner/agents/*.md` and `runner/agent-rules.json`, with the names to refuse under **Facts**. A leaf runs it on its own pages.
2. C4 (D2, D7, D8, D9): `npm run -s procedure -- meta-docs#project-rules` for the policy, `AGENTS.md`'s *Procedures* table and *Tools and commands* links, links to sections that moved (`npm run page-refs -- PAGE --id ID`), the task sizes (`npm run -s lint:meta-docs -- --record PAGE…`), and a `researcher` that did not do the split, which reads `git diff main` of the pages and agents against the lists and names each rule it can't find.

## Open files

None.

## Facts

**The recipe for a page.**

- Text that would hold in a repo of another language stays, reworded where it names a part of this project: `npm run verify -- --changed` becomes *the `quick` check*, a full `npm run verify` *the `full` check*, `npm test -- FILE` *the tests of the code it changed*. The setting's names are in `docs/meta/project-settings.md#checks`.
- What is only true here goes to `.runner/rules/<page>.md`, whose title is `# <Page>: this project`. A section there has a heading, an `<a id>` of its own and a tag, `<!-- when: adds=ID -->` or `<!-- when: replaces=ID -->`, `ID` a section of the general page. It then loads with that section's tasks, files and scripts, so it needs no other key, and the page has no task table.
- A general section keeps its heading and id, so links to it stay right. `npm run -s procedure -- PAGE#ID` prints the project's rules on that section too. A section that is wholly this project's (`conducting#harness-diff`) moves with its id, and the leaf reports the id.
- Links from `.runner/rules/` start with `../../docs/meta/`.
- The runner's own commands may be named, as `OWN` in `scripts/lib/runner-script-names.test.ts` lists them: `agent-rules`, `backlog`, `conduct`, `fold-run-state`, `handoff-check`, `launch-driver`, `optimization-ledger`, `optimize`, `outline`, `procedure`, `run-queue`, `run-story`, `runner-ui`, `setup`, `token-report`; so may `unit-worktree`, `unit-cap` and `land`, the runner's files under `scripts/`, and `docs/meta/project-settings.md`, `docs/meta/optimization-ledger.md`, `docs/meta/model-providers.md` and `docs/meta/run-recordings.md`.
- A leaf's report lists each rule it took out: its first words, the page and id it left, the file and id it now stands under.

**Names to refuse on a general page:** Ageben, grammar, lexicon, parser, interpreter, solver, realizer, sitting, checkpoint (as Practice), Claritish, `parse.mjs`, `reading.mjs`, `find.mjs`, `retie`, `round-trip`, `engine-diff`, `sweep`, `forms --`, `grammar-rows`, `page-readers`, `cheat-sheet`, `npm run verify`, `npm run build`, `npm test`, `npm run typecheck`, `checkpoint-writer`, `style-editor`, `docs/grammar`, `design-decisions`, `doc-style`, `src/`, `data/`, `TODO.md`.

**Code.** `joinRules(pages: readonly ProcedurePage[]): ProcedurePage[]` and `parseTogether(pages: readonly MetaPage[], keep?: (text: string) => boolean): ProcedurePage[]` in `scripts/lib/project-rules.ts` read a general page with its rules. `setupChanges(root: string): SetupChange[]` in `scripts/lib/runner-setup.ts` gives what setup would write. After an edit to an agent's source, run `npm run setup`; for `checkpoint-writer` and `style-editor`, `npm run agent-rules -- --write`. The meta-docs lint reads the written agents in `.claude/agents/`, not their sources.

**Deleted or moved:** `scripts/agent-rules.json` is now `.runner/agent-rules.json` and `runner/agent-rules.json`; the seven general agents' sources are in `runner/agents/`.

**The rules taken out of the agents** (general file, the rule, where it stands now):

| From | Rule | Now |
|------|------|-----|
| `phase-owner` *Rules that hold throughout* | *Check a cluster scoped*: the commands, the generators before it, `--changed` against `--since`, one call with no pipe, `--reuse`, `engine-diff` or a drill, `--lints`, `typecheck`, a stale generator, the saved failure logs | `.runner/agents/phase-owner.md`, *The checks here*; the parts that hold anywhere stay in the general bullet |
| `phase-owner` *Rules that hold throughout* | the specialists `checkpoint-writer` and `style-editor` | the same section, second bullet |
| `phase-owner` *Choosing your work* | grep over `src`, `scripts`, `data` and `docs`; never filter `.test.ts` | reworded in place: the code, the data and the docs; the tests |
| `worker` lead and *Scope* | lexicon choices are the leaf's; no new form, no changed reading | `.runner/agents/worker.md`, *Lexicon and forms* |
| `worker` *Working* | agent summaries first; the scoped check's flags and timeout; what to do on a FAIL; the wait for a slot or a baseline | `.runner/agents/worker.md`, *Working here* |
| `worker` *Stop and report* | the line on lexicon choices | `.runner/agents/worker.md`, *Reporting here* |
| `researcher` *Research tools* | no build or verify; where tools and probes are; `outline --summaries` and `--exports`; never trust a form from memory; the grammar tables | `.runner/agents/researcher.md`, *Research here* |
| `researcher` *Weighing options* | the whole section | the same section, last bullet |
| `retro` *Write* | the order of carriers, by page | `.runner/agents/retro.md`, *Carriers here* |
| `retro` *What qualifies* | which runs are heavy, by command | the same section |
| `optimization-applier` *Checks* | the commands | `.runner/agents/optimization-applier.md`, *Checks here*, in place of the general section |
| `auditor` *Checks* | where the areas are | reworded: `areas` in `.runner/project.json` |
| `run-merger` *Rebasing* | no `npm run verify` | reworded: the `full` check |
| the short rules | 16 hold anywhere, the rest are this project's | `runner/agent-rules.json` and `.runner/agent-rules.json`, texts unchanged; `also` in the second gives the project's own agents rules of the first |
| hooks | `deny-prettier` and `deny-release` are this project's | `hooks.bash` in `.runner/project.json`; `check-new-skills` stays an entry of the project's own in `.claude/settings.json` |

## Decisions settled

- The general pages stay in `docs/meta/procedures/` until `runner-own-folder` moves the whole runner (autonomous, code shape): `AGENTS.md` may send a task to the same page, and moving them twice would break every link twice.
- The general agents' text is in `runner/agents/`, since `.claude/agents/` is output (autonomous, code shape): the next story puts the runner there, and links keep their depth.
- A project rule names the general section it belongs to with a key of its `when:` tag, `replaces=ID` or `adds=ID`, and takes that section's tags unless it has its own (autonomous, code shape).
- The project's Bash rules are named in its settings and asked in the runner's one Bash hook, not by a second hook (autonomous, code shape): `docs/meta/code-layout.md#hook-launcher` allows one hook a Bash call.
- A hook that setup wrote is known by the shell comment `# story-runner` at the end of its command (autonomous, code shape): JSON has no comments, and Claude Code owns the keys.
