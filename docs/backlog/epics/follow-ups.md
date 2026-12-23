# Follow-ups

**Status:** READY, 2026-12-05; plan `meta-doc-stale-links.md` landed 2026-12-07; story `word-shape-leftovers.md`: plan `word-shape-leftovers.md` landed 2026-12-07 (`checkWordShape` refuses at load a position without exactly one part, a slot with no `letters` and an item with `except`; `parseWord`'s `WordParseError` carries `shape`; `grammar-rows --render` takes a row file and prints its blocks and word rules (`wordRuleLines` in `src/grammar/render.ts`); `reserved.roleNonPart`'s note names both its cases; `reserved.hookCompound.threeLetterRoot`'s PoS slot is optional, so `analul` names it); story `backlog-brief-rules.md`: plan `backlog-brief-rules.md` landed 2026-12-08 (`npm run backlog -- follow-ups-prune [--write]` drops the follow-ups a story already quotes, and the runner runs it in each refill plan's commit; `npm run brief` warns `shape` on a unit item that tells the worker to commit, counts only command reproductions toward `split`, and resolves a backticked procedure file under `docs/meta/`; the procedure pages and agent files agree on one full verify with no `npm test` before it, `HEAVY_SLOTS`, waiting for the baseline, and never stashing).; story `reader-fixes.md`: plan `reader-fixes.md` landed 2026-12-09 (a degree word before a `/th/` feeling word is a `slot:w` detail on the sake frame; a number after a `/ɡ/` stock unit nests under it; `gozowum` reads `overlay:of_relation:g`; a bare `yel.`/`yem.` is `reading:bareQuestion`; `oda` on `/h/` reads `overlay:ability:h` and the `ability.clause` row is gone; carried frames and suppositions have `link` rows; a bare asked `har`/`her`/`hor` is a blank `unit:h` detail in the occasion place, while one with occasions before it keeps its frame; the mind map's open-list badge comes from the list's own values).; story `realizer-gaps-numbers-cites.md`: plan `realizer-gaps-numbers-cites.md` landed 2026-12-09 (the realizer writes a number under `/y/` (`reactionNumberLeaf`), keeps a tone mark inside a cite (`groupPieces` renders the payload), and writes a name of several parts as its hyphenated name (`z-Ana-x-Alazun`); the examples these gaps and the closed `y<Wow>.` and numeric-derivation gaps kept inline are `>` blocks on spans.md, tone-marks.md, number-roles.md, special-values.md, initials.md and numeric-derivation.md).; story `realizer-gaps-stances-joins.md`: plan `realizer-gaps-stances-joins.md` landed 2026-12-09 (the realizer writes a ranked stance join (`thuol`, the join's own `binder` frame passes `stanceListGloss`), a WANT or PLAN bar with a holder word and its own stance word, a `blarl` clause after a CLUES bar (an optional `clause` writer on `ListStyle`), a point-back `darth` after a speech verb, a bare named stand-in after the verb, a `-l` pointer after a literal span, and an *everything* join with a hooked source; the examples these gaps and the closed `thor` gap kept inline are `>` blocks on verb-and-stance-joins.md, stance-bars.md, stand-in-roles.md, spans-as-words.md and of-relations.md).; story `browser-checks.md`: plan `browser-checks.md` landed 2026-12-09 (the dev container's create step is `.devcontainer/post-create.sh`, which moves `allow-scripts` from `~/.npmrc` to the global npmrc before `npm install` and runs `npx playwright install --with-deps chromium`, pending the user's rebuild checks; the print lint passes on the consonants, numbers, word-reach and vowels sheets, the vowels series table split in two at **Join series** as `cheat-sheets.md#print-breaks` allows; the lexicon search finds `water` (15 rows) and `🔥` (3 rows) in Chromium with no console error; `npm run build` not run, blocked by the missing `vue-tsc`); story `trait-badges-followups.md`: plan `trait-badges-followups.md` landed 2026-12-09 (one `OVERLAY_MEMBER` map in `scope.ts`; the bar's badge states *Reach: the word it attaches to* through a `slot:bar` member; `BADGE_OMIT` trims the call's layer, the reaction's and the tone mark's reach, the greeting's carry and doubling, and `#whose-stake`'s doubling; `knowing.md#knowing` is in `BADGE_SKIP`; the tone mark doubles *stronger*; the glossary defines *Carry* for every word, adds `frame`, and says *covers its whole clause*; `engine-diff` 0 differences; `npm run build` not run, blocked by the missing `vue-tsc`). Story `grammar-wording.md` landed 2026-12-12 (wording on 31 grammar pages and cheat sheets; the scope-profiles block gives *contrary to* its own rows).
**Standing:** stories 6
**Parallel:** yes
**Source:** `docs/backlog/follow-ups.md`
**Related:** [backlog.md](../../meta/procedures/backlog.md), [conducting.md](../../meta/procedures/conducting.md), [code layout](../../meta/code-layout.md), [ideas.md](../../meta/procedures/ideas.md)
**Design authority:** none (small fixes; a design decision is out of scope)

## Charter
<a id="charter"></a>

Clear the small fixes people and agents noticed and left alone, listed as items in `follow-ups.md` (the **Source:** line), by grouping them into a handful of stories, each filled to about a phase of work. It covers:

- **Notes:** a dead link, a stale name or path, a page under `docs/meta/` or `docs/backlog/` that disagrees with the code or with another page.
- **Code:** dead code, a small tooling bug with an obvious fix, a test that asserts something no longer true.
- **Anything else** small enough: it needs no design decision and about one phase of work at most.

A finding of `npm run hygiene` (a file past its size limit among them) is not a follow-up: the standing epic `hygiene.md` takes it.

Items are grouped by subsystem and audit tier, not by file, and a story holds at least 5 items: each story costs an audit or a review, a retro and a merge however few items it holds (*The synthesizer*, under `## Refill`). An item that needs a design decision, or more than about one phase, is not a follow-up: the refill writes it up as an idea instead.

## Kinds
<a id="kinds"></a>

A story is `auto` only when its kind's tier is `auto`, it meets its kind's rules, and it touches nothing on the always-review list.

| Kind | Tier | Rules |
|------|------|-------|
| `meta-doc` | auto | Markdown under `docs/meta/` or `docs/backlog/` only, never `AGENTS.md` or a procedure step: a link, a name or a sentence made to agree with the code or another page, adding no rule; about 5 files at most; the build passes |
| `move` | auto | `npm run move-decl` moves or a file split per [code layout](../../meta/code-layout.md#splitting-a-file); importers change only their import lines; output unchanged |
| `dead-code` | auto | removes code nothing imports or calls; about 3 files at most; output unchanged |
| `tooling` | review | a bug fix or small change under `scripts/`, with a test that shows it |
| `test` | review | a test that asserts something no longer true |
| `grammar` | review | a fix on a grammar page |
| `other` | review | anything else |

**Always review:** a change to any output, the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/lib/plan-paths.ts`, `scripts/optimize.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check.

A story's proof commands are its Definition of Done: its phase owner runs each before it reports `DONE`.

## Turned down
<a id="turned-down"></a>

## Open decisions
<a id="open-decisions"></a>

1. **A span as a `bl-` word's body** (story `parse-solve-spec-fixes.md`, part 1, step 4; found by its planner, 2026-12-08). `zanaxageran gorel bl<loans>.`, `zanaxageran hewem bl<loans>.` and `zazozon gorel bl@<Sam>.` all fail with `blNoHost` (*a bl- word … needs one there*), though a `/ɡ/` or `/h/` host stands right before each. The cause: `hostedType` (`src/parse/mark-context.ts` lines 476-503) retypes only a `B` or `JoinB` token as hosted, and a span after `bl-` is tokenized as `WritingSpanB` (`src/parse/tokens.ts` line 255), so it is never attached, and `enforceLocks` (`src/parse/enforce-word.ts` line 180) throws `blNoHost`. A plain `/b/` takes a span (`zazozon vowurol b@<Sam>.` parses, and `spans.md` lists a foreign-name `/b/`). The story asked for an existing rejection that names the body. None fits: `blAfterRole` and `blNoHost` (`src/grammar/clause/core.ts` lines 226 and 244) name the missing host, `blListItem` (line 257) is about hosted lists, and `spanSlot` (`src/grammar/spans/core.ts` line 137) says a cite, mention or opaque span fills `/b/`, which would contradict the error. The story says to stop here rather than add a rejection id, and this epic's design authority is *none*.

   - **(a) Accept a span as a `bl-` body.** `gorel bl@<Sam>` names a second label, here a foreign name, and `bl<…>` cites one. `hostedType` takes `WritingSpanB`, and the owning sections (`clause.md#extra-nouns`, `spans.md`, `predication.md#identity`) teach it with a grammar row. This is a grammar change, so it would go to its own story or epic, not to this follow-up.
   - **(b) Reject it under a new id** (for example `blSpanBody`): a reservation row in `src/grammar/clause/core.ts`, an `unassigned-reserved.md` entry, and a line on the owning page saying a span cannot be a `bl-` word's body. The error names the span.
   - **(c) Leave it.** Drop step 4 from the story: the `needs one there` message stays wrong for a span after a host.

   **Recommendation:** (a). A foreign name as a second label (`zazozon gorel bl@<Sam>.`, *Azozon is Sam*) comes naturally, a plain `/b/` already takes the same span, and no cost has been stated for banning it. Take step 4 out of `parse-solve-spec-fixes.md` and write (a) up as an idea, so that the story's other eight items, which need no decision, can run. Confidence: medium.

   **User decision (2026-12-08):** accepted: (a). Step 4 is out of `parse-solve-spec-fixes.md`, and (a) is written up as the idea `bl-span-body.md`.

## Refill
<a id="refill"></a>

Follow-ups refill `{story}` turns the items under `## Items` of `docs/backlog/follow-ups.md` into a handful of stories of this epic, writes an item too big for a story as an idea, and then clears from that file every item it took. Before the owner starts, the runner has removed each item a story already quotes (`npm run backlog -- follow-ups-prune --write`, committed alone on the run branch). An urgent refill, whose story has `scope: "urgent"`, takes only the items tagged urgent, and its owner reads this section with the changes `### Urgent scope` below makes.

Terms are the backlog's (`docs/meta/procedures/backlog.md`, `docs/meta/procedures/standing-epics.md`): epic, story, **standing epic**, **refill**, **kind**, **audit** (`auto` or `review`). Procedure: `backlog#stories` and `backlog#commands-and-checks` for the synthesizer; `ideas#write-idea` for an item too big for a story; `backlog#follow-ups` for the clean-up.

Every story costs the same overhead however many items it holds: an audit or the user's review, a phase owner's start, a retro, an optimize pass and a merge. So the refill writes few stories and fills each one. The checkers below sort and check items by area; one synthesizer then writes the stories, across areas.

### The areas

The **area rule** gives each item one of five areas: the area of the first file path it names. An item that names no path goes by the subsystem it names: a grammar page 1; the parser, reader, realizer, interpreter, solver, wizard, spec or mind map 2; the runner, its UI or the cloud launch 3; a script, check or tool 4; anything else 5.

1. **Grammar pages and data:** pages under `docs/grammar/` other than `.vitepress/`, their cheat sheets and their agent summaries, and `data/`. A sentence a page shares with a quote in a `src/grammar/` row changes with that row: name the row file in the group.
2. **The language engine:** `src/` (the parser, glosses, reader, interpreter, solver, realizer and round trip, grammar rows, wizard, spec, mind map) and `docs/grammar/.vitepress/`. A realizer or reader gap still stands only when the tool the item names still shows it: check them all in one batched call.
3. **The runner:** the always-review list's runner files in `docs/meta/procedures/standing-epics.md` (*Kinds*), `scripts/lib/run-story*.ts`, `scripts/run-story.ts` and their tests. Runner files change often: check each item against `git log --oneline -5 -- <file>` and the code as it stands. Every runner group is `review`.
4. **Tooling:** every other file under `scripts/` (verify, worktrees, the heavy lock, engine-diff, lints, tests, deps, outline, the token report and the ledger), `package.json`, `.devcontainer/` and the dev environment. A check that needs a browser or a local transcript makes its group not cloud-safe.
5. **Notes and the rest:** `docs/meta/` (the procedure pages among them), `docs/backlog/`, `docs/plans/`, `.claude/`, `AGENTS.md`, `.gitattributes`, and every item the area rule gives no other area. A group that only makes a sentence, link or name agree is `meta-doc`; one that changes a procedure step, `AGENTS.md` or `.claude/` is `other` and `review`.

### The checkers

Before splitting the items into areas, the owner runs `npm run backlog -- follow-ups-prune --stale` and marks each item it lists, in its area's run-state file, *likely obsolete (<commit>)* or *repeat of item <n>*, so the checker drops it after one check. Beside it, the owner runs `npm run backlog -- follow-ups-prune --clusters`, which lists each source file under `src/` or `scripts/` that three or more items name, and writes each cluster, its file and its items' numbers, into the run-state file of the file's area, so that area's checker judges the cluster as one thing. Each area's checker writes only its run-state file, `docs/plans/run-state/{story}/W1.md` to `W5.md` by area number, and any idea files; no area needs another's output, so the owner may give each area to a subagent, all five in parallel, as leaves, or work through the areas itself. A checker writes no story.

1. Read `## Items` of `docs/backlog/follow-ups.md`, `follow-ups.md#kinds` and `follow-ups.md#turned-down`, and the open stories of every epic (`npm run -s backlog -- graph`, then read the stories whose names suggest an overlap with the area); take only the area's items.
2. Check each against the repo as it stands (`grep -n`, `ls`; for Ageben, one batched `node scripts/parse.mjs`, `npm run -s reading` or `npm run -s realize -- view` call). Drop an item that is already fixed, one an open or done story covers (a story an urgent refill wrote among them, as `follow-ups-prune --write` drops one at take-up), and one listed under turned down.
3. Write an item that needs a design decision, or more than about one phase on its own, as an idea in `docs/backlog/ideas/` per `ideas.md`, after checking its name is free.
4. Judge each cluster the owner gave the area: do its items share one cause, or only a busy file? A shared cause is a list that grows a case per item, a splice or guard that each item extends, two tables that drift apart, or a mechanism that each item works around. Write a cluster with a shared cause as one idea in `docs/backlog/ideas/root-cause/` per `ideas.md`, not as point stories: its Problem names the cause, with the items as evidence; its Sketch gives the general change; its Open questions include which open stories the change would trim. Its items go under `## Ideas`, under the idea's file name, so the clean-up removes them as items made into an idea. A cluster with no shared cause is sorted into groups as the next step says.
5. Sort the rest into **groups**, one per subsystem of the area (the runner, the backlog store, the lints, the realizer, and so on), never one per file: a group is the unit the synthesizer merges, and it may hold a single item. Give each group its kind, its tier (`auto` only when its kind's tier is `auto`, it meets that kind's rules, and it touches nothing on the always-review list), whether it is cloud-safe by the `cloud` field's rule (`backlog.md`, *Stories*), and the open stories of any epic that edit the same files.
6. Write the run-state file with five sections, each item quoted verbatim as one bullet, the exact line from `## Items`. `## Groups`: a `### <group name>` per group, with a line for its kind, tier, cloud and `after`; then its items; then **State at the refill:** (what still holds, with today's line numbers); **The change.** (numbered steps a phase owner with no other context can work from, naming each file and function with the line it sits at today, and picking one way, with a reason, where an item leaves a choice; a step that uses existing code (a command, a function, a throw or branch to test) names where it is today, found with `grep`; a step that needs something missing makes it a step of its own, or leaves the choice as an open decision that makes the story `review`); **Files:**; and **Proof:** (one `- ` bullet per proof command). `## Urgent`: the names of any groups that hold an urgent item, by the test of `backlog.md#follow-ups`, each with its reason. Check every `**urgent:**` tag against that test: a group whose only tagged items fail it is not urgent, so name each such item here with the reason its tag drops; an untagged item that meets the test is urgent as if tagged. `## Dropped` (with the reason after the quote, on the next line), `## Ideas` (under the idea file's name), and `## Clusters`: each cluster the owner gave the area, by its file, then *shared cause* with the idea's file name, or *no shared cause* with why (only a busy file, the items' causes apart). Write `None.` under an empty section.

After each area, run `npm run verify -- --changed`, and commit the area's run-state file and ideas as `{story} W1: check N items, M groups` (`W2` to `W5` the same).

### The synthesizer

Once all five run-state files are written, one session, the owner or a single subagent, writes the stories from every area's groups at once.

1. Read `docs/plans/run-state/{story}/W1.md` to `W5.md`. When two areas list the same item, keep it in the lower-numbered area's group.
2. Merge the groups into stories by these rules:
   - **Tier first.** A story is `auto` only when every group in it is `auto`; never put a `review` group into an `auto` story. All the `review` groups of an area go into one story by default.
   - **Across areas.** Merge groups of different areas when they share a file or a subsystem (help texts, comments under `scripts/`, the backlog store). Two stories the refill writes never edit the same file: a group that shares a file with a story joins that story.
   - **Fill each story.** A story takes about 8 to 15 items for each phase of its `size`, and `size` is at most 2; an area with more than that splits into two stories by subsystem.
   - **No small stories.** A story holds at least 5 items. A smaller group joins the story whose files or subsystem are nearest, or stays under *Left*. A group named under `## Urgent` may stand alone, with the reason in the story's first sentence.
   - **Rank and cap.** Rank the stories best first by benefit for the cost, and write at most **Standing:**'s `stories`. The cap is a ceiling, not a target: write fewer when the items fill fewer. The groups of the stories past the cap stay under *Left* for the next refill.
3. Write each story with `npm run backlog -- new <id> --epic follow-ups.md --kind K --audit auto|review --areas A,B --effort E` (the areas its items change in substance, by the rule of `backlog.md#areas`; an area its items only touch with local additions or fixes is left out; the effort its hardest item needs, by `planning.md#choosing-effort`), after checking the id is free in `docs/backlog/stories/` and `docs/backlog/done/`. Give a story of several groups the kind its most groups share, or `other`. Add `--after` each open story of any epic that a group names; a runner story also goes `--after` every other story it shares a file with. Add `--cloud` only when every group in it is cloud-safe. Never pass `--priority`: the auditor sets the priority of an `auto` story it passes. Write the body after the frontmatter: one sentence on what the story does. For a story of one group, its **Items** (each quoted verbatim, date and where found), **State at the refill:**, **The change.** and **Files:** follow. For a story of several groups, a line naming its parts in order, then a `## Part N: <group name>` section per group with those four. Last, one `## Definition of Done` section: each group's proof commands as `- ` bullets, each prefixed `Part N:` in a story of several parts, and `npm run verify -- --changed` once, last. Set `size` to the phases it needs.
4. Write `docs/plans/run-state/{story}/S.md` with three sections, each item quoted verbatim: `## Written` (under a `### <story id>` per story), `## Left` (the groups not written, under their group names), and `## Ideas` (each idea the checkers wrote, by its file name, the root-cause ideas first, so the user sees each shared cause before the point fixes). Write `None.` under an empty section.
5. Run `npm test -- scripts/backlog.test.ts`, then `npm run verify -- --changed`, and commit the stories and `S.md` as `{story} S: write N stories`.

The refill fixes nothing itself: it writes stories, ideas and run-state files, and changes no other file before the clean-up. It probes in `tmp/scratch/` and deletes nothing it did not make. The refill never edits `AGENTS.md`, anything under `.claude/`, `data/`, `docs/grammar/`, `src/` or `scripts/`, `package.json`, or this epic, and never links to a file under `docs/backlog/` or `docs/plans/`: it names it by filename in backticks.

### The clean-up

1. Remove from `## Items` of `docs/backlog/follow-ups.md` every item `S.md` lists under *Written* and every item a `W` file lists under *Dropped* or *Ideas*, matching each line exactly. Leave the items `S.md` lists under *Left*, and any item no run-state file names; report the second kind, since the area rule should have given it an area.
2. Run `npm test -- scripts/backlog.test.ts`, then `npm run verify -- --changed`, and commit the edited `follow-ups.md` as `{story} Y: clear N items`.

No style pass, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes. The owner's final report ends with the line `refill: written N, auto N, items per story N to N`, and names anything that needs the user (an `other` or always-review story worth a word).

### Urgent scope

An urgent refill (`npm run backlog -- refill follow-ups.md --urgent`, its story `scope: "urgent"`) acts on the items tagged `**urgent:**` (`backlog.md#follow-ups`) within days, not at the next full refill. It may be open beside a full refill. Its owner works the steps above with these changes; its size is one phase.

- **One checker.** It takes only the tagged items under `## Items`, with no area split: one checker over all of them writes `docs/plans/run-state/{story}/W1.md` and commits it as `{story} W1: …`. Each group still gets the tier, kind and rules of its items' area under `### The areas`. A tagged item that fails the urgency test goes under `## Urgent` with the reason its tag drops, in no group, so it stays under `## Items` for the full refill.
- **The synthesizer** writes a story for each group, with no 5-item minimum, and merges two groups only when they share a file. **Standing:**'s cap and the `auto` and `review` tiers hold as above; each story's first sentence gives its group's reason from `## Urgent`.
- **The clean-up** removes only the items the refill took, those `S.md` lists under *Written* and `W1.md` under *Dropped* or *Ideas*, and strips the `**urgent:** <reason>.` tag from each item `W1.md`'s `## Urgent` found not urgent, so it waits untagged for the next full refill. It leaves every untagged item, and reports none of them.

The `### Definition of Done` below holds with `W1.md` the only checker file and no 5-item minimum.

### Definition of Done

- Each area, 1 to 5: `docs/plans/run-state/{story}/W<n>.md` holds its sections, every item of the area quoted under *Groups*, *Dropped* or *Ideas*, and its ideas are written and committed.
- `docs/plans/run-state/{story}/S.md` quotes every grouped item under *Written* or *Left*, and the stories it names are written and committed; it names every idea the checkers wrote under *Ideas*, the root-cause ideas first.
- Each cluster `follow-ups-prune --clusters` listed is judged under *Clusters* of its area's file, and each one with a shared cause is an idea in `docs/backlog/ideas/root-cause/`.
- The refill wrote at most **Standing:**'s `stories` stories, each holding at least 5 items or standing alone for a reason under `## Urgent`, none with `size` over 2, and no two of them naming the same file under **Files:**.
- No `auto` story holds a `review` group, and every story with a runner group is `review`.
- No item is quoted by two stories the refill wrote.
- `## Items` of `docs/backlog/follow-ups.md` holds no item listed under *Written*, *Dropped* or *Ideas*, and still holds every item `S.md` lists under *Left*.
- Every story the refill wrote has `priority: null`, an `audit` label its groups' tiers allow, its items quoted, and a `## Definition of Done` of proof commands.
- `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit.
