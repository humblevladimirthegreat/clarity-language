# Meta docs by task: give each agent only the sections its task needs

**Status:** READY, 2026-12-09. User decisions, 2026-12-09, each in [decided](#decided): sections are delivered by task; the tag sits on the section; a brief carries a worker's sections; a command prints them for a session; the read-in-full rule goes; the lint reports what each task costs to load; the work is this epic, after the trim, and its first story measures. Plan `meta-docs-reads-report.md` landed 2026-12-09: meta reads' share of weighted cost over the window since `370f230de` (`npm run -s token-report -- --meta-reads --since 2026-12-09T19:47:15Z`; 2 sessions, 5 subagents), session 14.3% (2 transcripts, thin: this story's planner and conductor, which no run line named yet), Explore 1.2% (3 transcripts), worker 0.0% (2 transcripts, thin). Not measured in that window, so each with its share in the reference window `--since 2026-12-02 --until 2026-12-09T15:13:00Z` (865 sessions, 1594 subagents), *before the trim*: conductor 10.0% (308 transcripts), planner 10.6% (97), retro 4.3% (98), optimization-applier 20.2% (53), plan-checker 8.2% (27), style-editor 6.6% (37), researcher 7.5% (5), run-merger 6.0% (12), checkpoint-writer 13.5% (4), auditor 7.3% (4); that window's worker is 3.1% (1201), session 6.0% (286), Explore 4.2% (321). *Decided by agent* (`meta-docs-reads-report.md`): 2026-12-09, the baseline's window: the literal window as the baseline, with the seven days before the trim as a reference window beside it, labelled *before the trim*; medium, not flagged, `222ba9129`. Plan `meta-docs-task-resolver.md` landed 2026-12-09: part 2 is in, with the `when` tag and the command `npm run -s procedure`, the lint group `tasks` with its records in `scripts/lib/meta-docs-task-sizes.json`, and `docs/meta/procedures/backlog.md` tagged with nine tasks (`npm run -s lint:meta-docs -- --tasks` prints the table part 3 starts from); no agent decision is left to review. Plan `meta-docs-procedures-by-task.md` landed 2026-12-09: part 3 is in. Twenty pages carry a task table and tags: the seventeen procedures and the three notes that joined under the scope rule (`docs/meta/grammar-docs.md`, `docs/meta/code-layout.md`, `docs/meta/translation-exercises.md`); no role was skipped under that rule. `AGENTS.md` routes each procedure through `npm run -s procedure` with its rows shortened, and the two long-read hooks name the resolver for a page that has a task table. Tasks over 60% of their page (`npm run -s lint:meta-docs -- --tasks`): `retie` at 95% of `retie.md` and `run-eval` at 92% of `english-helper-eval.md` (each page is one task's procedure), `edit-allowlist` at 61% of `drill-generation.md` (the page is largely that task's table), and `refine` at 67% of `backlog.md`, tagged by the plan before this one; no agent decision is left to review. Plan `meta-docs-briefs-by-task.md` landed 2026-12-09: part 4 is in. A brief's *Procedure* part carries the sections its unit's agent line cites, by task or by id, and the sections its **May edit** paths and `npm run` scripts match, with each page's left-out list. The lint rule `procedure-calls` resolves every resolver call written on a meta page or in an agent definition. Nine definitions load their procedure sections by call (`worker`, `researcher`, `conductor`, `planner`, `retro`, `optimization-applier`, `auditor`, `checkpoint-writer`, `run-merger`); `style-editor` is left as it is, since `docs/meta/doc-style.md` stays untagged, and no role was skipped under the scope rule. The retro's view prints *Procedure misses*, and the retro routes one as a tag or a cite. Tokens each old reading list named beside what its calls print: `conductor` ~12.5k to ~15.9k (a phase with one decision), `planner` ~12.7k to ~12.4k, `retro` ~3.2k to ~4.0k, `optimization-applier` ~5.9k to ~3.1k (~4.5k with watch lines and opportunities), `auditor` ~2.4k to ~2.7k, `checkpoint-writer` ~2.8k to ~7.4k, `run-merger` ~0.7k to ~0.7k. The calls print more than the lists named for four of the seven, mostly because each task call prints its page's core again and a task brings sections the list left to links; the follow-ups hold the two fixes. No agent decision is left to review. Still to do, in the follow-ups: the token report over the three stories after this one, set beside the baseline here.

**Priority:** 0.1

**Related:** [meta-docs.md](../../../meta/meta-docs.md) (the policy), `AGENTS.md` (the *Procedures* table and its read-in-full rule), the procedures under `docs/meta/procedures/`, the agent definitions under `.claude/agents/`, [`scripts/brief.ts`](../../../../scripts/brief.ts), [`scripts/lib/brief-plan.ts`](../../../../scripts/lib/brief-plan.ts), [`scripts/outline.ts`](../../../../scripts/outline.ts), [`scripts/token-report.mjs`](../../../../scripts/token-report.mjs), [`scripts/hooks/guard-long-read.mjs`](../../../../scripts/hooks/guard-long-read.mjs), [planning.md](../../../meta/procedures/planning.md#the-plan-section), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents)

**Depends on:** `meta-docs-trim.md`.

**Design authority:** *none* (procedures, agent definitions, `AGENTS.md` and tooling; no form, reading, data or engine output changes).

## Problem

A procedure is delivered a whole page at a time, to readers who each need a part of it.

- `AGENTS.md` tells a session to read a procedure's file in full before the task. The fifteen procedures hold about 440k characters before the trim, and the three largest ([drill-generation.md](../../../meta/procedures/drill-generation.md), [queues.md](../../../meta/procedures/queues.md), [conducting.md](../../../meta/procedures/conducting.md)) about 70k each. A session that writes one story reads all of [backlog.md](../../../meta/procedures/backlog.md), with its refills, its auditor and its standing epics.
- A worker's brief names the procedure files and headings on its unit's agent line, and the worker then lists the headings and reads ranges. That costs an outline call and a read per section, and it depends on the planner having named the right headings by hand.
- An agent definition's reading list names sections in prose. Nothing checks that a named section exists, and nothing shows what the list costs to load.
- No page says which task a section is for, so a reader cannot skip a section safely, and nobody can count what a task costs to load.

The trim (`meta-docs-trim.md`) makes each page smaller. It does not change who receives which part.

## Goals

- A reader gets the sections its task needs and a list of the ones it did not get.
- Which task a section serves is stated on the section, and the build checks it.
- The cost of loading each task is printed and cannot grow unnoticed.
- A section a reader needed and was not given shows up in the retro's view of the run.

## Non-goals

- Trimming or rewriting what a section says. That is `meta-docs-trim.md`. A section is split here only where one section serves two tasks.
- Tags on a page its readers need whole: the engine pages after the trim, [doc-style.md](../../../meta/doc-style.md) for a style pass, the record files.
- Tags on grammar pages. Agent summaries already serve them ([agent summaries](../../../meta/grammar-docs.md#agent-summaries)).
- Choosing sections with a model, or by searching the text. The match is on a tag and nothing else.

## Design

### Part 1: the reads report

`npm run token-report` gains a view of the meta pages each agent read, so that the rest of the epic is aimed at what costs most and its effect can be shown.

- **What it lists.** For a window or a story, by agent type: each file under `docs/meta/` and `.claude/agents/`, and `AGENTS.md`, that a transcript read with the Read tool or printed through Bash, with the number of calls, the result tokens, their carry cost as the report already weights it, and whether the read was whole or a range.
- **What it sums.** Per agent type, the share of that type's weighted cost that went to meta reads, and the ten largest pages.
- **Baseline.** The story runs it over the runs since the trim landed and writes the per-type shares and the ten largest pages into its phase report. The clause it adds to this epic's Status line gives the shares.
- **Scope rule.** A role whose meta reads are under 3% of its weighted cost is left as it is by parts 3 and 4, and the story that skips it says so. A note outside `docs/meta/procedures/` joins part 3 only when it is among a role's ten largest pages and its readers use it in part.

**Proof:** a test over a fixture transcript with a whole read, a ranged read and a Bash print of one page; the baseline table in the phase report.

### Part 2: tags and the resolver

**The tag.** A section says when it applies in one comment line under its heading and its `<a id>` lines:

```
<!-- when: task=write-story, set-priority; edits=docs/backlog/stories/**; runs=backlog -->
```

| Key | Matches |
|-----|---------|
| `task` | A task name from the page's task table. |
| `edits` | A glob against the files a unit may edit. |
| `runs` | An `npm run` script a unit's items or checks name. |

A section matches when any key matches. A subsection takes its parent's tag unless it has its own. A top-level section with no tag is the page's **core**: every task of the page gets it. The core holds the ordered steps and the stop conditions that every reader of the page must meet, and nothing else.

**The task table.** Each tagged page opens with a table of its tasks: a short name and the words that tell a reader the task is theirs. It is the only place a task name is declared.

**The resolver**, `npm run -s procedure`, built on the section resolver that briefs use for epic cites and the heading parser `outline` uses:

| Call | Prints |
|------|--------|
| `procedure PAGE` | The page's task table, with what each task costs to load in tokens. |
| `procedure PAGE TASK…` | The core and the sections tagged for those tasks, in page order. |
| `procedure PAGE#ID…` | Those sections alone. |
| `procedure --edits FILE… --runs SCRIPT…` | Across every tagged page, the sections whose `edits` or `runs` key matches. |

Every call that prints sections ends with the page's sections it left out: one line each, with the heading, its id and its size. That list is what keeps a reader from missing a rule it did not know to ask for. It can pull any of them by id.

**Standing alone.** A tagged section is read without its neighbours, so it does not say *as above* or *the next section*; it links. The plan fixes each one it finds in a section it tags.

**The lint**, a new group of `npm run lint:meta-docs`, fails the build on:

1. a `task` name the page's task table does not declare, or a declared task no section carries;
2. a `runs` name that is no script in `package.json`, or an `edits` glob that matches no tracked file;
3. a tag that is not directly under a heading;
4. a core, or a task's load, over its recorded size. The record is a ratchet file, set from the sizes as tagged plus 10%, and a size is raised only in the same commit as the record.

It prints the cost table of every page and task on request (`--tasks`).

**The policy.** [meta-docs.md](../../../meta/meta-docs.md) gains a section, *Sections by task*: what a tag claims, what belongs in a core, the standing-alone rule, and these checks under *What the build checks*.

This part tags one page, [backlog.md](../../../meta/procedures/backlog.md), to prove the resolver and the lint on a real page.

**Proof:** tests for the resolver's four calls and the left-out list; one failing fixture per lint check; `npm run -s procedure -- backlog write-story` prints less than half of the page's tokens.

### Part 3: the procedures, and sessions

Every procedure under `docs/meta/procedures/` gets its task table and its tags, within the scope rule of [part 1](#part-1-the-reads-report).

- **Tasks come from use.** A page's tasks start from the jobs its `AGENTS.md` row lists and from the sections the agent definitions' reading lists name. A section that serves two tasks carries both names. A section that serves two tasks only in part is split.
- **A small core.** A page whose untagged text is over about 1,500 tokens has sections that were left untagged by default. The plan tags them or shows why every reader needs them.
- **`AGENTS.md`.** The read-in-full rule above the *Procedures* table is replaced: before one of these tasks, print the page's task table with `npm run -s procedure -- PAGE`, then the task's sections, and follow what it prints. Each row keeps the words that route a session to the page, and drops what the page's task table now says. The edit is the conductor's ([one session or several workers](../../../meta/procedures/planning.md#one-session-or-several-subagents)).
- **The long-read hook.** The message of `scripts/hooks/guard-long-read.mjs` names the resolver for a page that has a task table.

**Proof:** `npm run lint:meta-docs` exits 0; the cost table, before and after, for each page: the whole page against its largest task; no task of a page loads more than 60% of it, or the plan names the page and why.

### Part 4: briefs and reading lists

One story, run alone (`global`), since it changes what every worker and conductor starts from.

- **Cited sections go into the brief.** A procedure section a unit's agent line cites, by id or by page and task, is put into the brief under *Procedure*, as an epic section a unit cites already is. The line that tells the worker to list a page's headings and read ranges goes.
- **Matched sections go in too.** The brief generator adds the sections whose `edits` key matches the unit's **May edit** list or whose `runs` key matches a script its items or checks name. It uses the matcher that part 4 of `meta-docs-trim.md` gave it for conditional rules; this part adds sections as a second thing that matcher attaches. A section the unit both cites and matches goes in once.
- **A brief that grows too large.** A *Procedure* part over a size the plan sets gets the brief warning `procedure`, on the brief's line and never in the brief.
- **The left-out list** closes the *Procedure* part, as it closes a resolver call.
- **Reading lists.** Each agent definition's reading list becomes `procedure` calls: a page and its tasks, or sections by id. A line that tells the agent to read a section when some condition holds keeps its condition and names the call. The lint checks that every call in a definition resolves.
- **Agent lines.** [The plan section](../../../meta/procedures/planning.md#the-plan-section) and the planner's definition say how an agent line cites a procedure: a page and a task, or an id.
- **Misses.** The retro's compact view of `token-report` lists each section an agent pulled by id, or read from the page, after a brief or a task call that left it out. A fix for a miss is a tag, and it is routed as any fix is ([where a new sentence goes](../../../meta/meta-docs.md#where-a-new-sentence-goes)).

**Proof:** `npm test -- scripts/brief.test.ts` passes with tests for a cited section, a matched section, the two at once and the warning; the lint resolves every definition's calls; the reads report of [part 1](#part-1-the-reads-report), run over the first three stories that run after this lands, against its baseline, in the phase report or in a follow-up when those runs have not happened yet.

## Decided

User decisions, 2026-12-09:

1. **By task.** An agent is given the sections of a meta page its task needs, not the page.
2. **The tag is on the section.** It names what makes the section relevant: a task name, a path a unit may edit, a command it runs.
3. **Workers** get their sections in the brief and do not open the page.
4. **Sessions** print a task's sections with a command, and the read-in-full rule in `AGENTS.md` goes.
5. **The lint** checks the tags and prints what each task costs to load, with a ratchet.
6. **A separate epic**, after `meta-docs-trim.md`, whose first story measures which pages each role reads.

Settled in writing the epic, within those: the tag's syntax and its three keys; an untagged section is core, so that a forgotten tag delivers too much and never too little; the left-out list; reading lists as resolver calls in place of a `role` key; the 3% scope rule.

## Open decisions

None.
