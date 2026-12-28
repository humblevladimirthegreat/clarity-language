# runner-own-rules: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 2, C3 done and C4 under way.

**Landable cut:** C3: D1, D3, D4, D5 and D6 hold through it.

**Files:** `docs/meta/procedures/`, `.runner/rules/`, `scripts/lib/general-names.ts`, `scripts/lint-meta-docs.ts`, `scripts/lib/meta-docs-task-sizes.json`, `scripts/lib/meta-docs-sizes.json`, `docs/meta/meta-docs.md`, `AGENTS.md`

## Work map

- D1 (moved pages and agents name no part of this project): C2, C3; holds
- D2 (no rule lost, the list, a second reader): C2's list is under **Facts**; C3 adds the pages' lists, C4 had them checked; holds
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
- C3 (D1 and D2 for pages): landable, page by page. Done. The 19 general pages, and a lint that keeps this project's names out of them and of `runner/`.
- C4 (D2, D7, D8, D9): landable. The second reader, links to moved sections, `AGENTS.md`, the landing.

## Done items that hold

- D1: phase 2, the `general-names` rule of `npm run lint:meta-docs`
- D2: phase 2, the lists and the second reading under **Facts**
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

1. C4 (D2, D7, D8, D9): `npm run -s procedure -- meta-docs#project-rules` for the policy, `AGENTS.md`'s *Procedures* table and *Tools and commands* links, links to sections that moved (`npm run page-refs -- PAGE --id ID`), the task sizes (`npm run -s lint:meta-docs -- --record PAGE…`), and a `researcher` that did not do the split, which reads `git diff main` of the pages and agents against the lists and names each rule it can't find.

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

**The rules taken out of the pages** (the general section, each rule's first words, the section of `.runner/rules/<page>.md` that holds it). `backlog-store`, `driver-session` and `final-phase` were reworded in place and have no rules file.

| From | Rules | Now |
|------|-------|-----|
| `backlog` #areas | There are five: `language`, `engine`, `learner`; Paths of no area: the backlog; Also major: a change to a; Area A major change names it; `language` a new reading on a; `engine` a solver row family added; `learner` a new Claritish lesson, or; `workflow` a runner step or a; `tooling` a script's flag or output | #project-areas |
| `backlog` #story-checks, #no-priority-not-ready, #follow-ups | The command. The backlog's tests, which | #project-story-checks |
| `backlog` #follow-ups | What is urgent. `npm run verify`; When to decide on a fix | #project-follow-ups |
| `backlog` #follow-ups-refill | Clusters. The source folders that `npm | #project-follow-ups-refill |
| `cloud-runs` #the-routine | Name. The routine on claude.ai is; Keys. In the main checkout's `.env` | #routine-names |
| `cloud-runs` #what-the-design-rests-on | Beyond the test world. The story | #real-cloud-run |
| `conducting` #folder-and-links | Published pages are the grammar pages; No link to an epic, a; What a story lands is absorbed | #backlog-names-here |
| `conducting` #phases | When a Done item ends the | #preflight-here |
| `conducting` #landable-ends | The check is `verify` with the; A parser change lands with the | #landable-here |
| `conducting` #check-items | The batched calls that answer whether | #check-items-here |
| `conducting` #quiet-verification | *The baseline. At the start of; *What waits for it. The first; *A cluster's check is `npm run; A change that adds or edits; Outside a unit worktree, the scoped; When the full `verify` is the; The phase's one full `verify` has; *Heavy runs are a full `verify`; *Reading a failure. When verify reports | #checks-here |
| `conducting` #quiet-verification | A story is docs-only when every; No full verify. Wherever a step; A FAIL. With no baseline, every; Leaving it. Before its first other | #docs-only |
| `conducting` #quiet-verification | When the story's Definition of Done | #harness-diff |
| `conducting` #long-checks | A leaf's long checks are `verify`; An owner under the driver session | #long-checks-here |
| `conducting` #script-bulk-work | The type check is `npm run; Moves, peels and `movedFrom` entries go | #bulk-edits-here |
| `conducting` #probe-in-batches | What is probed is sentences: a; The probe file is one for; Before a leaf whose rows or | #probes-here |
| `conducting` #running-with-subagents | Registry files that count as shared; The specialists are `checkpoint-writer`, for a; Test slots. The leaves' test runs; The user's `TODO.md` is the file; A prompt that writes grammar prose; A leaf that makes only a; The strongest model takes grammar judgment | #leaves-here |
| `conducting` #commits | Two steps come between the registry; `npm run round-trip -- --lower` (or; A style tail, if the phase; When the phase's full `verify` fails | #after-merge-here |
| `conducting` #rebasing-onto-main | In a run, each phase's start; A session's own branch runs `npm; Files a tool writes: `scripts/lib/test-doc-reads.json`, a; Blocks a tool writes: a grammar; A stamp line: confirm its section; The tools to rerun after the; A hand-written conflict over a reading | #rebasing-here |
| `conducting` #fence-automated-rewrites | The tools whose output is committed | #large-rewrites-here |
| `conducting` #phase-end | In step 1, run `npm run; The gate in step 6 is | #phase-end-here |
| `conducting` #same-fix-again | Another entry in a list of | #same-fix-here |
| `conducting` #a-plan-that-lands | A grammar edit made mid-story, such | #style-tail |
| `conducting` #resuming | The owner saves a fresh baseline | #resuming-here |
| `decisions` #open-decisions | The end user is the learner; A link on a stage page; The story checks run in `npm; High confidence means that the grammar; Where the answer goes. A settled; Applying recommendations to an epic or | #write-ups-here |
| `decisions` #decision-classes | An autonomous decision is recorded on | #records-here |
| `decisions` #what-each-class-holds | Each test has the general test's; *Blocking decisions, which are the user's; Language goals. It makes a parse; Contradiction. It goes against a `design-decisions.md`; Scope. It drops an epic item; *Review later decisions; New learning. It adds a form; Meanings. It gives a reading to; Names. It sets a learner-facing English; Band. It places a form in; *Autonomous decisions; Combining readings. How two readings combine; Data detail. A root's sense, alias; Following the design. How the parser; Writing. Wording, example sentences, house cast; Stated by an owner. What the; Pages and tools in line. The; - drop a statement that no; - state that a form is; - place an example on the; - fix an anchor or gloss; General fix or case by case; A point inside a write-up of | #classes-here |
| `decisions` #high-confidence-blocking | A blocking decision is accepted at | #high-confidence-here |
| `decisions` #settling-a-decision | Research on a low-confidence decision uses; Where a decision lands. The settled | #settling-here |
| `decisions` #audited-runs | The user audits the whole grammar; Weaker checks. Changing or deleting a; Language identity. It changes phonology, orthography; Overriding the user. It goes against; An option that makes a parse | #audited-here |
| `decisions` #ruling-rules | Every blocking or review-later decision of; Rule The decision How it is; `page-wins` A page sentence rules out; `rule-covers` The page is silent, or; `no-reading` The page is silent and; `loosen-page` The page's own rule bans; `precedent` It sets a general rule; `new-form`, `meaning`, `name`, `band` The four | #ruling-rules-here |
| `decisions` #low-confidence | A premise the work can test; Cheapest to reverse means allow over | #low-confidence-here |
| `decisions` #the-rulings-ledger | The file is `src/grammar/agent-rulings.tsv`. Its cells; Its check. `npm run grammar-rows --; In the audit, the user undoes | #rulings-ledger-here |
| `ideas` #folder-and-links | Links out. An idea may link; A done epic is deleted once | #idea-links-here |
| `ideas` #what-an-idea-holds | Problem says what a learner or; A recommendation is weighed by its | #idea-learner-here |
| `ideas` #rules | Grammar decisions belong to the user | #idea-grammar-decisions |
| `ideas` #dropping-and-cutting-back | A dropped idea whose reason goes; The landed part of a story | #idea-dropping-here |
| `implementation-experiments` #isolating-the-arm | Symlink `node_modules` and `.venv` from the; Copy `tmp/cache` | #shared-installs |
| `implementation-experiments` #comparing | The tests to run in both | #tests-of-the-two-sides |
| `optimizations` #tiers, #ledger-opportunities | Its file. The optimization epic, whose | #optimization-epic |
| `optimizations` #unattended | Agent files. Beside `phase-owner` and `worker`; Order of carriers. It is the; The user's rules. The record of | #unattended-here |
| `optimizations` #needs-user, #applier-result | Never unattended. The folders of the | #product-folders |
| `optimizations` #applier, #applier-watch-lines | Commands. One test file runs with | #applier-checks |
| `planning` #what-an-epic-holds | A part whose change cannot be | #bulk-commands-here |
| `planning` #header-lines | Related: links out to the grammar; Areas: names areas of this project; Design authority: is *none*, or names | #epic-header-here |
| `planning` #body-and-status | An epic whose design authority changes | #epic-breakage-here |
| `planning` #epic-only-checks | The runs every session makes are; A warning that blocks nothing is | #warnings-here |
| `planning` #what-a-plan-holds | A proof that is a command; A result the story wants kept; The story checks run in `npm; Measured breakage. A story whose work; Rows reached. A story that changes; Reproductions. The one line of an | #story-body-here |
| `planning` #a-ready-epic | *Design authority: names exactly which forms | #ready-epic-here |
| `planning` #definition-of-done | A story's merge comes after a; A done epic is deleted, since | #done-here |
| `planning` #phases | Fixed phases. The clusters' count gains; The specialists are a `checkpoint-writer` that | #sizing-here |
| `planning` #the-unit-cap | The checks. A scoped check (`verify; Test runs share two slots. `MEM_GUARD_MAX_MB`; Where a wait is logged. A; The heavy builds that share `HEAVY_SLOTS`; The levers. Lowering `TEST_SLOTS` is the | #test-slots-here |
| `planning` #choosing-effort | What the hardest item looks like; `max`: a design no row or; `xhigh`: a grammar row change with; `high`: grammar prose teaching a settled | #effort-here |
| `queues` #granted-commands | Where it runs. The launcher `npm | #grant-launcher-here |
| `queues` #dependency-sync | What it means. A checkout is; The setup (`checks.setup`) is `scripts/npm-ci.mjs`, a; The hooks' own package. The hooks | #setup-here |
| `queues` #commands-at-reload | A release. `run-queue` refuses a session's | #reload-denials-here |
| `queues` #beside-the-runner | The notes that may be changed | #main-checkout-edits-here |
| `queues` #two-machines | The two machines that share the | #wsl-and-dev-container |
| `queues` #places | The lint that fails on code | #life-writes-here |
| `queues` #the-merge | The whole check (`checks.full`) is the; The narrower check of a later; Extra checks (`checks.extra`): there are none | #merge-checks-here |
| `queues` #what-the-merge-records-and-pushes | Pushing `main` deploys nothing (releases) | #pushing-main-here |
| `queues` #the-gate | The commands of `checks.full.gate` are `npm; A reused run. `verify` gives the; Errors by file. A changed test; Failed tests. `npm test` writes no | #gate-commands-here |
| `queues` #the-edit-time-hook | The tags of a section, `edits=` | #section-tags-here |
| `refinement` #agent-decisions | The check. The tests that check; Old lines. Lines from before the | #project-agent-decisions |
| `refinement` #refinement | The epic that takes them. The | #project-shared-causes |
| `runner-ui` #the-runner-ui | The last check row shows the; The lock held row counts as | #checks-in-the-live-rows |
| `runs` #roles | The specialists here are `checkpoint-writer` and | #project-specialists |
| `runs` #running-in-a-worktree | Not under `tmp/worktrees/`. Heavy builds refuse; What to link. `node_modules` and `.venv`; What to copy. `tmp/cache/` and `tmp/state/`; The heavy-build lock. The run worktree | #worktree-packages-and-builds |
| `runs` #merging-the-run-branch | The `full` check is the full; What it doesn't read: `docs/meta/`, `docs/backlog/` | #check-before-the-merge |
| `runs` #phase-report | `- Checks:` holds the phase's final | #report-checks-line |
| `runs` #after-each-phase | Dirty paths the run goes on; The gate's commands are `npm run | #dirty-paths-and-gate |
| `session-builds` #worktree | The `setup` check syncs the worktree's | #worktree-packages |
| `session-builds` #building | The baseline. Start `npm run verify | #baseline |
| `session-builds` #landing | The `full` check is the full; A docs-only story runs `npm run | #check-before-landing |
| `session-builds` #stopping | The `full` check before the handoff | #check-before-a-stop |
| `slots` #slots | `npm ci` is a heavy build | #setup-slot |
| `slots` #overload | The memory guard's lines. A job | #load-log-lines |
| `slots` #footprints | What is on the list. `shared.hubs`; Grammar pages are not on it | #the-hubs |
| `slots` #merge-safe-paths | `merge=union` files. Follow-ups, the rulings ledger; Files with a merge driver. `merge=ageben-lexicon`; `shared.mergeSafe` holds two files. `AGENTS.md` is; Installing the drivers. The npm `prepare` | #merge-safe-files |
| `standing-epics` #story-fields | The standing epics are `optimization.md`, `follow-ups.md` | #project-standing-epics |
| `standing-epics` #the-epic-file | The left-out list. `optimization.md` keeps a; The passes line. `full-check.md` has a | #project-epic-files |
| `standing-epics` #refill, #passes-age | The command. The tests that check | #project-refill-tests |
| `standing-epics` #passes-age | At a release. A release prints | #project-release-passes |
| `standing-epics` #refill-work | They group. The refills of `follow-ups.md`; They measure. The refills of `optimization.md`; It runs checks. The refill of; Scouts. The epic whose refill searches | #project-refill-work |
| `standing-epics` #auditor | Quoted items and ideas. The epics; `xhigh` it may set. `agent-ideas.md#kinds` lets | #project-auditor |
| `standing-epics` #kinds | Also always review: a change to; Taken off the list. `agent-ideas.md#kinds` takes; Proof of a refactor. A `refactor` | #project-kinds |
| `stops` #stops | A phase that still fails the; A failed setup. The `setup` check | #reading-a-failed-check |

**The second reading.** Two `researcher` subagents that did not do the split read the diffs of the pages and the agents against the lists. They found no rule lost, and eight weakened, changed or not loaded with every task that had them, all put right in C4.

## Decisions settled

- The general pages stay in `docs/meta/procedures/` until `runner-own-folder` moves the whole runner (autonomous, code shape): `AGENTS.md` may send a task to the same page, and moving them twice would break every link twice.
- The general agents' text is in `runner/agents/`, since `.claude/agents/` is output (autonomous, code shape): the next story puts the runner there, and links keep their depth.
- A project rule names the general section it belongs to with a key of its `when:` tag, `replaces=ID` or `adds=ID`, and takes that section's tags unless it has its own (autonomous, code shape).
- The project's Bash rules are named in its settings and asked in the runner's one Bash hook, not by a second hook (autonomous, code shape): `docs/meta/code-layout.md#hook-launcher` allows one hook a Bash call.
- A hook that setup wrote is known by the shell comment `# story-runner` at the end of its command (autonomous, code shape): JSON has no comments, and Claude Code owns the keys.
- The class tests *Lexicon detail* and *Following the grammar* are called **Data detail** and **Following the design** on the general page and in `DECISION_CLASSES` (autonomous, a name of the tooling): the first names were this project's, and `.runner/rules/decisions.md` says what each covers here.
- `#docs-only` and `#harness-diff` moved whole to `.runner/rules/conducting.md`, and the rules on waiting for a long check, which stood under `#docs-only`, have the general section `conducting#long-checks` (autonomous, pages and tools in line).
