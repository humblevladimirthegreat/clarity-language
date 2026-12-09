# Follow-ups

**Status:** READY, 2026-12-05; plan `meta-doc-stale-links.md` landed 2026-12-07; story `word-shape-leftovers.md`: plan `word-shape-leftovers.md` landed 2026-12-07 (`checkWordShape` refuses at load a position without exactly one part, a slot with no `letters` and an item with `except`; `parseWord`'s `WordParseError` carries `shape`; `grammar-rows --render` takes a row file and prints its blocks and word rules (`wordRuleLines` in `src/grammar/render.ts`, agent-settled, autonomous); `reserved.roleNonPart`'s note names both its cases; `reserved.hookCompound.threeLetterRoot`'s PoS slot is optional, so `analul` names it); story `backlog-brief-rules.md`: plan `backlog-brief-rules.md` landed 2026-12-08 (`npm run backlog -- follow-ups-prune [--write]` drops the follow-ups a story already quotes, and the runner runs it in each refill plan's commit; `npm run brief` warns `shape` on a unit item that tells the worker to commit, counts only command reproductions toward `split`, and resolves a backticked procedure file under `docs/meta/`; the procedure pages and agent files agree on one full verify with no `npm test` before it, `HEAVY_SLOTS`, waiting for the baseline, and never stashing).; story `reader-fixes.md`: plan `reader-fixes.md` landed 2026-12-09 (a degree word before a `/th/` feeling word is a `slot:w` detail on the sake frame; a number after a `/ɡ/` stock unit nests under it; `gozowum` reads `overlay:of_relation:g`; a bare `yel.`/`yem.` is `reading:bareQuestion`; `oda` on `/h/` reads `overlay:ability:h` and the `ability.clause` row is gone; carried frames and suppositions have `link` rows; a bare asked `har`/`her`/`hor` is a blank `unit:h` detail in the occasion place, while one with occasions before it keeps its frame (conductor, autonomous, medium); the mind map's open-list badge comes from the list's own values).; story `realizer-gaps-numbers-cites.md`: plan `realizer-gaps-numbers-cites.md` landed 2026-12-09 (the realizer writes a number under `/y/` (`reactionNumberLeaf`), keeps a tone mark inside a cite (`groupPieces` renders the payload), and writes a name of several parts as its hyphenated name (`z-Ana-x-Alazun`); the examples these gaps and the closed `y<Wow>.` and numeric-derivation gaps kept inline are `>` blocks on spans.md, tone-marks.md, number-roles.md, special-values.md, initials.md and numeric-derivation.md).; story `realizer-gaps-stances-joins.md`: plan `realizer-gaps-stances-joins.md` landed 2026-12-09 (the realizer writes a ranked stance join (`thuol`, the join's own `binder` frame passes `stanceListGloss`), a WANT or PLAN bar with a holder word and its own stance word, a `blarl` clause after a CLUES bar (an optional `clause` writer on `ListStyle`), a point-back `darth` after a speech verb, a bare named stand-in after the verb, a `-l` pointer after a literal span, and an *everything* join with a hooked source; the examples these gaps and the closed `thor` gap kept inline are `>` blocks on verb-and-stance-joins.md, stance-bars.md, stand-in-roles.md, spans-as-words.md and of-relations.md).; story `browser-checks.md`: plan `browser-checks.md` landed 2026-12-09 (the dev container's create step is `.devcontainer/post-create.sh`, which moves `allow-scripts` from `~/.npmrc` to the global npmrc before `npm install` and runs `npx playwright install --with-deps chromium`, pending the user's rebuild checks; the print lint passes on the consonants, numbers, word-reach and vowels sheets, the vowels series table split in two at **Join series** as `cheat-sheets.md#print-breaks` allows (agent-settled, autonomous); the lexicon search finds `water` (15 rows) and `🔥` (3 rows) in Chromium with no console error; `npm run build` not run, blocked by the missing `vue-tsc`); story `trait-badges-followups.md`: plan `trait-badges-followups.md` landed 2026-12-09 (one `OVERLAY_MEMBER` map in `scope.ts`; the bar's badge states *Reach: the word it attaches to* through a `slot:bar` member; `BADGE_OMIT` trims the call's layer, the reaction's and the tone mark's reach, the greeting's carry and doubling, and `#whose-stake`'s doubling (agent-settled, autonomous); `knowing.md#knowing` is in `BADGE_SKIP`; the tone mark doubles *stronger*; the glossary defines *Carry* for every word, adds `frame`, and says *covers its whole clause*; `engine-diff` 0 differences; `npm run build` not run, blocked by the missing `vue-tsc`).
**Priority:** 0.5
**Standing:** stories 40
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

## Open decisions
<a id="open-decisions"></a>

**A span as a `bl-` word's body** (story `parse-solve-spec-fixes.md`, part 1, step 4; found by its planner, 2026-12-08). `zanaxageran gorel bl<loans>.`, `zanaxageran hewem bl<loans>.` and `zazozon gorel bl@<Sam>.` all fail with `blNoHost` (*a bl- word … needs one there*), though a `/ɡ/` or `/h/` host stands right before each. The cause: `hostedType` (`src/parse/mark-context.ts` lines 476-503) retypes only a `B` or `JoinB` token as hosted, and a span after `bl-` is tokenized as `WritingSpanB` (`src/parse/tokens.ts` line 255), so it is never attached, and `enforceLocks` (`src/parse/enforce-word.ts` line 180) throws `blNoHost`. A plain `/b/` takes a span (`zazozon vowurol b@<Sam>.` parses, and `spans.md` lists a foreign-name `/b/`). The story asked for an existing rejection that names the body. None fits: `blAfterRole` and `blNoHost` (`src/grammar/clause/core.ts` lines 226 and 244) name the missing host, `blListItem` (line 257) is about hosted lists, and `spanSlot` (`src/grammar/spans/core.ts` line 137) says a cite, mention or opaque span fills `/b/`, which would contradict the error. The story says to stop here rather than add a rejection id, and this epic's design authority is *none*.

- **(a) Accept a span as a `bl-` body.** `gorel bl@<Sam>` names a second label, here a foreign name, and `bl<…>` cites one. `hostedType` takes `WritingSpanB`, and the owning sections (`clause.md#extra-nouns`, `spans.md`, `predication.md#identity`) teach it with a grammar row. This is a grammar change, so it would go to its own story or epic, not to this follow-up.
- **(b) Reject it under a new id** (for example `blSpanBody`): a reservation row in `src/grammar/clause/core.ts`, an `unassigned-reserved.md` entry, and a line on the owning page saying a span cannot be a `bl-` word's body. The error names the span.
- **(c) Leave it.** Drop step 4 from the story: the `needs one there` message stays wrong for a span after a host.

**Recommendation:** (a). A foreign name as a second label (`zazozon gorel bl@<Sam>.`, *Azozon is Sam*) comes naturally, a plain `/b/` already takes the same span, and no cost has been stated for banning it. Take step 4 out of `parse-solve-spec-fixes.md` and write (a) up as an idea, so that the story's other eight items, which need no decision, can run. Confidence: medium.

**User decision (2026-12-08):** accepted: (a). Step 4 is out of `parse-solve-spec-fixes.md`, and (a) is written up as the idea `bl-span-body.md`.

## Refill
<a id="refill"></a>

### Phases

- **P1, the area writers and the clean-up.** Units: W1, W2, W3, W4, W5. Tail: Y. Each writer takes the items of `docs/backlog/follow-ups.md` in its own area (the area rule in the rule digest), checks them against the repo, groups them, and writes their stories and ideas; no writer edits `follow-ups.md`. A writer writes only new story and idea files, whose names it checks are free, and its own run-state file, so no file is on two lists and none needs another's output. Y, the tail, reads the merged writers' files and removes from `follow-ups.md` every item a writer wrote into a story, dropped, or made an idea.

### Units

**W1 Grammar pages writer.**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/procedures/backlog.md` (*Stories*, *Commands and checks*); `docs/meta/procedures/ideas.md` for an item too big for a story.
(1) Take the items of area 1, grammar pages and data (the area rule in the rule digest): pages under `docs/grammar/` other than `.vitepress/`, their cheat sheets and their agent summaries, and `data/`. (2) Follow the writer steps of the rule digest, writing at most 8 stories. A sentence a page shares with a quote in a `src/grammar/` row changes with that row: name the row file in the story.
**May edit:** `docs/backlog/stories/` (the files `backlog new` creates), `docs/backlog/ideas/` (new idea files only), `docs/plans/run-state/{story}/W1.md`.

**W2 Language engine writer.**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/procedures/backlog.md` (*Stories*, *Commands and checks*); `docs/meta/procedures/ideas.md` for an item too big for a story.
(1) Take the items of area 2, the language engine: `src/` (the parser, glosses, reader, interpreter, solver, realizer and round trip, grammar rows, wizard, spec, mind map) and `docs/grammar/.vitepress/`. (2) Follow the writer steps of the rule digest, writing at most 8 stories. A realizer or reader gap still stands only when the tool the item names still shows it: check them all in one batched call.
**May edit:** `docs/backlog/stories/` (the files `backlog new` creates), `docs/backlog/ideas/` (new idea files only), `docs/plans/run-state/{story}/W2.md`.

**W3 Runner writer.**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/procedures/backlog.md` (*Stories*, *Commands and checks*); `docs/meta/procedures/ideas.md` for an item too big for a story.
(1) Take the items of area 3, the runner: the always-review list's runner files in `docs/meta/procedures/standing-epics.md` (*Kinds*), `scripts/lib/run-story*.ts`, `scripts/run-story.ts` and their tests. Runner files change often: check each item against `git log --oneline -5 -- <file>` and the code as it stands. (2) Follow the writer steps of the rule digest, writing at most 8 stories. Every runner story is `review`; give it `--after` each open story of any epic that is `global` or edits the same files.
**May edit:** `docs/backlog/stories/` (the files `backlog new` creates), `docs/backlog/ideas/` (new idea files only), `docs/plans/run-state/{story}/W3.md`.

**W4 Tooling writer.**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/procedures/backlog.md` (*Stories*, *Commands and checks*); `docs/meta/procedures/ideas.md` for an item too big for a story.
(1) Take the items of area 4, tooling: every other file under `scripts/` (verify, unit worktrees, briefs and plan checks, the heavy lock, engine-diff, lints, tests, deps, outline, the token report and the ledger), `package.json`, `.devcontainer/` and the dev environment. (2) Follow the writer steps of the rule digest, writing at most 8 stories. A check that needs a browser or a local transcript makes its story not cloud-safe.
**May edit:** `docs/backlog/stories/` (the files `backlog new` creates), `docs/backlog/ideas/` (new idea files only), `docs/plans/run-state/{story}/W4.md`.

**W5 Notes writer.**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/procedures/backlog.md` (*Stories*, *Commands and checks*); `docs/meta/procedures/ideas.md` for an item too big for a story.
(1) Take the items of area 5, notes and the rest: `docs/meta/` (the procedure pages among them), `docs/backlog/`, `docs/plans/`, `.claude/`, `AGENTS.md`, `.gitattributes`, and every item the area rule gives no other area. (2) Follow the writer steps of the rule digest, writing at most 8 stories. A story that only makes a sentence, link or name agree is `meta-doc`; one that changes a procedure step, `AGENTS.md` or `.claude/` is `other` and `review`.
**May edit:** `docs/backlog/stories/` (the files `backlog new` creates), `docs/backlog/ideas/` (new idea files only), `docs/plans/run-state/{story}/W5.md`.

**Y The clean-up (tail).**
Agent `worker`, `model: opus`, effort `medium`. `docs/meta/procedures/backlog.md` (*Follow-ups*).
(1) Read `docs/plans/run-state/{story}/W1.md` to `W5.md`. (2) When two writers quote the same item, keep it in the story of the lower-numbered writer and remove its quote from the other story; when that story is left with no item, delete its file with `git rm`. (3) Remove from `## Items` of `docs/backlog/follow-ups.md` every item a writer's file lists under *Written*, *Dropped* or *Ideas*, matching each line exactly. Leave the items listed under *Left*, and any item no writer's file names; report the second kind, since the area rule should have given it a writer. (4) Run `npm test -- scripts/backlog.test.ts`. End your report with the line `refill: written N, auto N`, counting the stories the writers wrote less any you deleted.
**May edit:** `docs/backlog/follow-ups.md`, `docs/backlog/stories/` (only to remove a duplicated item from a story the writers wrote this phase).

### Rule digest

> Follow-ups refill `{story}`: five writers, one per area, turn the items of `follow-ups.md` into stories, similar items together; the tail clears the items they took.
>
> - Terms are the backlog's (`docs/meta/procedures/backlog.md`, `docs/meta/procedures/standing-epics.md`): epic, story, **standing epic**, **refill**, **kind**, **audit** (`auto` or `review`). Never *task* for a unit.
> - **Area rule:** an item belongs to the area of the first file path it names (1 grammar pages and `data/`, 2 `src/` and `docs/grammar/.vitepress/`, 3 the runner, 4 other `scripts/` and the dev environment, 5 notes and the rest). An item that names no path goes by the subsystem it names: a grammar page 1; the parser, reader, realizer, interpreter, solver, wizard, spec or mind map 2; the runner, its UI or the cloud launch 3; a script, check or tool 4; anything else 5.
> - **Writer steps.** (1) Read `## Items` of `docs/backlog/follow-ups.md`, `follow-ups.md#kinds` and `follow-ups.md#turned-down`, and the open stories of every epic (`npm run -s backlog -- graph`, then read the stories whose names suggest an overlap with your area); take only your area's items. (2) Check each against the repo as it stands (`grep -n`, `ls`; for Ageben, one batched `node scripts/parse.mjs`, `npm run -s reading` or `npm run -s realize -- view` call). Drop an item that is already fixed, one an open or done story covers, and one listed under turned down. (3) Group the rest by similarity: the same files, the same subsystem or procedure page, or the same kind of fix, so a group's story reads one set of files and fits in about one phase. An item that needs a design decision, or more than about one phase, is not a follow-up: write it as an idea in `docs/backlog/ideas/` per `ideas.md`. (4) Write at most 8 stories, best first by benefit for the cost; the other items stay for the next refill. Label a story `auto` only when its kind's tier is `auto`, it meets that kind's rules, and it touches nothing on the always-review list; label every other story `review`. Write each with `npm run backlog -- new <id> --epic follow-ups.md --kind K --audit auto|review`, after checking the id is free in `docs/backlog/stories/` and `docs/backlog/done/`; add `--after` each open story of any epic that edits the same files, and `--cloud` when the story is cloud-safe by the `cloud` field's rule (`backlog.md`, *Stories*): everything its plan and its Definition of Done need is in git or made during the run, so no local transcript, no file under the local `tmp/`, no key from `.env`, no check by hand or in a browser, and no probe commit left on the run branch. Never pass `--priority`: the auditor sets the priority of an `auto` story it passes. Write the body after the frontmatter: one sentence on what the story does; `**Items**`, each item it takes quoted verbatim (date and where found); `**The change.**`, numbered steps a planner with no other context can plan from, naming each file and function with the line it sits at today, and picking one way, with a reason, where an item leaves a choice; `**Files:**`; and a `**Definition of Done:**` line with the proof commands, which the planner copies into its plan's checks. Set `size` to the phases it needs, usually 1. (5) Write your run-state file with four sections, each item quoted verbatim as one bullet, the exact line from `## Items`: `## Written` (under a `### <story id>` per story), `## Dropped` (with the reason after the quote, on the next line), `## Ideas` (under the idea file's name) and `## Left` (past the cap). Write `None.` under an empty section.
> - Fix nothing yourself: write the stories and change only the files the unit lists. Probe in `tmp/scratch/` and delete nothing you did not make. No writer edits `follow-ups.md`; only Y does.
> - Every story names the items it takes, quoted, and the commands that prove it done.
> - Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, list the items you did not reach under `## Left`, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `docs/backlog/epics/`, `data/`, `docs/grammar/`, `src/`, `scripts/`, `package.json`, and every file another unit of the phase may edit.
>
> *Report* (about 100 words): done: one line | stories: count, with ids, kinds and audit labels | items dropped, left, made ideas: counts | files: count | check: the line | anything that needs the user (an `other` or always-review story worth a word) | **left:** | **read:** | inefficient:

### Checks

- **Writers:** `npm test -- scripts/backlog.test.ts`, then `npm run verify -- --changed`.
- **Y:** `npm run verify -- --changed`.
- **The phase:** after Y, one full `npm run verify` against the phase's baseline; it is the final check. No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit per writer: `{story} W1: write N stories` (W2 to W5 the same), with its stories, its ideas and its run-state file. One commit for Y: `{story} Y: clear N items`, with the edited `follow-ups.md` and any story it trimmed. Then the consolidated plan. Expected: about 7.
