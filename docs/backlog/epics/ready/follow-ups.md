# Follow-ups

**Status:** READY, 2026-12-05; plan `meta-doc-stale-links.md` landed 2026-12-07; story `word-shape-leftovers.md`: plan `word-shape-leftovers.md` landed 2026-12-07 (`checkWordShape` refuses at load a position without exactly one part, a slot with no `letters` and an item with `except`; `parseWord`'s `WordParseError` carries `shape`; `grammar-rows --render` takes a row file and prints its blocks and word rules (`wordRuleLines` in `src/grammar/render.ts`, agent-settled, autonomous); `reserved.roleNonPart`'s note names both its cases; `reserved.hookCompound.threeLetterRoot`'s PoS slot is optional, so `analul` names it).
**Priority:** 0.5
**Standing:** stories 5, back-off 7
**Source:** `docs/backlog/follow-ups.md`
**Related:** [backlog.md](../../../meta/procedures/backlog.md), [conducting.md](../../../meta/procedures/conducting.md), [code layout](../../../meta/code-layout.md), [ideas.md](../../../meta/procedures/ideas.md)
**Design authority:** none (small fixes; a design decision is out of scope)

## Charter
<a id="charter"></a>

Clear the small fixes people and agents noticed and left alone, listed as items in `follow-ups.md` (the **Source:** line), by grouping similar items into stories. It covers:

- **Notes:** a dead link, a stale name or path, a page under `docs/meta/` or `docs/backlog/` that disagrees with the code or with another page.
- **Code:** a file past its size limit, dead code, a small tooling bug with an obvious fix, a test that asserts something no longer true.
- **Anything else** small enough: it needs no design decision and about one phase of work at most.

Items are grouped by similarity: the same files, the same subsystem or procedure page, or the same kind of fix, so that one story's plan reads one set of files. An item that needs a design decision, or more than about one phase, is not a follow-up: the refill writes it up as an idea instead.

## Kinds
<a id="kinds"></a>

A story is `auto` only when its kind's tier is `auto`, it meets its kind's rules, and it touches nothing on the always-review list.

| Kind | Tier | Rules |
|------|------|-------|
| `meta-doc` | auto | Markdown under `docs/meta/` or `docs/backlog/` only, never `AGENTS.md` or a procedure step: a link, a name or a sentence made to agree with the code or another page, adding no rule; about 5 files at most; the build passes |
| `move` | auto | `npm run move-decl` moves or a file split per [code layout](../../../meta/code-layout.md#splitting-a-file); importers change only their import lines; output unchanged |
| `dead-code` | auto | removes code nothing imports or calls; about 3 files at most; output unchanged |
| `tooling` | review | a bug fix or small change under `scripts/`, with a test that shows it |
| `test` | review | a test that asserts something no longer true |
| `grammar` | review | a fix on a grammar page |
| `other` | review | anything else |

**Always review:** a change to any output, the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/lib/plan-paths.ts`, `scripts/optimize.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check.

A story's proof commands are its Definition of Done: the planner copies them into its plan's checks.

## Turned down
<a id="turned-down"></a>

## Refill
<a id="refill"></a>

### Phases

- **P1, the grouper.** Units: G. G reads `docs/backlog/follow-ups.md`, groups its items, writes the stories, and removes the items it wrote from the file.

### Units

**G The grouper.**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/procedures/backlog.md` (*Stories*, *Standing epics*, *Commands and checks*); `docs/meta/procedures/ideas.md` for an item too big for a story.
(1) Read the `## Items` section of `docs/backlog/follow-ups.md`, the **Standing:** line, `follow-ups.md#kinds` and `follow-ups.md#turned-down`, and the open stories of every epic (`npm run -s backlog -- graph`, then read the stories whose names suggest an overlap). Check each item against the repo as it stands (`ls`, `grep -n`): drop one that is already fixed, one an open or done story already covers, and one listed under `follow-ups.md#turned-down`, and remove each dropped item from the file. (2) Group the rest by similarity: the same files, the same subsystem or procedure page, or the same kind of fix, so a group's story reads one set of files and fits in about one phase. An item that needs a design decision or more than about one phase is not a follow-up: write it as an idea in `docs/backlog/ideas/` per `ideas.md`, and remove it from the file. (3) Choose at most 5 groups (the **Standing:** line's `stories`), best first by benefit for the cost; the other items stay in the file for the next refill. Label a story `auto` only when its kind's tier is `auto`, it meets that kind's rules, and it touches nothing on the always-review list; label every other story `review`. (4) Write each with `npm run backlog -- new <id> --epic follow-ups.md --kind K --audit auto|review`, adding `--cloud` for a story that is cloud-safe by the `cloud` field's rule in `docs/meta/procedures/backlog.md` (*Stories*): everything its plan and its Definition of Done need is in git or made during the run. That rules out a local transcript, a file under the local `tmp/`, a key from `.env`, a check done by hand, and a probe commit left on the run branch. Write proof commands a cloud session can run wherever the change allows. Never pass `--priority`: every story you write keeps `priority: null`, and the auditor sets the priority of an `auto` story it passes. Then write the story's body after its frontmatter: each item it takes, quoted as the file had it (date and where found); the change, in words a planner with no other context can plan from; the files it touches; and a **Definition of Done:** line with the proof commands, which the planner copies into its plan's checks. Set `size` to the phases it needs, usually 1. (5) Remove each item you wrote into a story from `## Items`. When no item is left worth a story, write none. End your report with the line `refill: written N, auto N`.
**May edit:** `docs/backlog/follow-ups.md`, `docs/backlog/stories/` (the files `backlog new` creates), `docs/backlog/ideas/` (new idea files only).

### Rule digest

> Follow-ups refill `{story}`: the grouper turns the items of `follow-ups.md` into stories, similar items together.
>
> - Terms are the backlog's (`docs/meta/procedures/backlog.md`): epic, story, **standing epic**, **refill**, **kind**, **audit** (`auto` or `review`). Never *task* for a unit.
> - Fix nothing yourself: write the stories and change only the files the unit lists. Probe in `tmp/scratch/` and delete nothing you did not make.
> - Every story names the items it takes, quoted, and the commands that prove it done. An item already fixed, already in a story, or turned down goes, with no story.
> - Write stories only with `npm run backlog -- new`, with `--cloud` on each story that is cloud-safe (`backlog.md`, the `cloud` field), and never set a priority.
> - Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `docs/backlog/epics/`, `data/`, `docs/grammar/`, `src/`, `scripts/`, `package.json`.
>
> *Report* (about 100 words): done: one line | stories: count, with ids and kinds | items dropped, kept for later, made ideas: counts | files: count | check: the line | anything that needs the user (an `other` or always-review story worth a word) | **left:** | **read:** | inefficient:

### Checks

- **G:** `npm run verify -- --changed`.
- **The phase:** after G's merge, one full `npm run verify` against the phase's baseline; it is the final check. No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit for G: `{story} G: write N stories`, with the stories, the ideas and the edited `follow-ups.md`. Then the consolidated plan. Expected: about 2.
