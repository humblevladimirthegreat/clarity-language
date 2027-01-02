# Follow-ups

**Status:** READY, 2026-12-05; plan `meta-doc-stale-links.md` landed 2026-12-07; story `word-shape-leftovers.md`: plan `word-shape-leftovers.md` landed 2026-12-07 (`checkWordShape` refuses at load a position without exactly one part, a slot with no `letters` and an item with `except`; `parseWord`'s `WordParseError` carries `shape`; `grammar-rows --render` takes a row file and prints its blocks and word rules (`wordRuleLines` in `src/grammar/render.ts`); `reserved.roleNonPart`'s note names both its cases; `reserved.hookCompound.threeLetterRoot`'s PoS slot is optional, so `analul` names it); story `backlog-brief-rules.md`: plan `backlog-brief-rules.md` landed 2026-12-08 (`npm run backlog -- follow-ups-prune [--write]` drops the follow-ups a story already quotes, and the runner runs it in each refill plan's commit; `npm run brief` warns `shape` on a unit item that tells the worker to commit, counts only command reproductions toward `split`, and resolves a backticked procedure file under `docs/meta/`; the procedure pages and agent files agree on one full verify with no `npm test` before it, `HEAVY_SLOTS`, waiting for the baseline, and never stashing).; story `reader-fixes.md`: plan `reader-fixes.md` landed 2026-12-09 (a degree word before a `/th/` feeling word is a `slot:w` detail on the sake frame; a number after a `/ɡ/` stock unit nests under it; `gozowum` reads `overlay:of_relation:g`; a bare `yel.`/`yem.` is `reading:bareQuestion`; `oda` on `/h/` reads `overlay:ability:h` and the `ability.clause` row is gone; carried frames and suppositions have `link` rows; a bare asked `har`/`her`/`hor` is a blank `unit:h` detail in the occasion place, while one with occasions before it keeps its frame; the mind map's open-list badge comes from the list's own values).; story `realizer-gaps-numbers-cites.md`: plan `realizer-gaps-numbers-cites.md` landed 2026-12-09 (the realizer writes a number under `/y/` (`reactionNumberLeaf`), keeps a tone mark inside a cite (`groupPieces` renders the payload), and writes a name of several parts as its hyphenated name (`z-Ana-x-Alazun`); the examples these gaps and the closed `y<Wow>.` and numeric-derivation gaps kept inline are `>` blocks on spans.md, tone-marks.md, number-roles.md, special-values.md, initials.md and numeric-derivation.md).; story `realizer-gaps-stances-joins.md`: plan `realizer-gaps-stances-joins.md` landed 2026-12-09 (the realizer writes a ranked stance join (`thuol`, the join's own `binder` frame passes `stanceListGloss`), a WANT or PLAN bar with a holder word and its own stance word, a `blarl` clause after a CLUES bar (an optional `clause` writer on `ListStyle`), a point-back `darth` after a speech verb, a bare named stand-in after the verb, a `-l` pointer after a literal span, and an *everything* join with a hooked source; the examples these gaps and the closed `thor` gap kept inline are `>` blocks on verb-and-stance-joins.md, stance-bars.md, stand-in-roles.md, spans-as-words.md and of-relations.md).; story `browser-checks.md`: plan `browser-checks.md` landed 2026-12-09 (the dev container's create step is `.devcontainer/post-create.sh`, which moves `allow-scripts` from `~/.npmrc` to the global npmrc before `npm install` and runs `npx playwright install --with-deps chromium`, pending the user's rebuild checks; the print lint passes on the consonants, numbers, word-reach and vowels sheets, the vowels series table split in two at **Join series** as `cheat-sheets.md#print-breaks` allows; the lexicon search finds `water` (15 rows) and `🔥` (3 rows) in Chromium with no console error; `npm run build` not run, blocked by the missing `vue-tsc`); story `trait-badges-followups.md`: plan `trait-badges-followups.md` landed 2026-12-09 (one `OVERLAY_MEMBER` map in `scope.ts`; the bar's badge states *Reach: the word it attaches to* through a `slot:bar` member; `BADGE_OMIT` trims the call's layer, the reaction's and the tone mark's reach, the greeting's carry and doubling, and `#whose-stake`'s doubling; `knowing.md#knowing` is in `BADGE_SKIP`; the tone mark doubles *stronger*; the glossary defines *Carry* for every word, adds `frame`, and says *covers its whole clause*; `engine-diff` 0 differences; `npm run build` not run, blocked by the missing `vue-tsc`). Story `grammar-wording.md` landed 2026-12-12 (wording on 31 grammar pages and cheat sheets; the scope-profiles block gives *contrary to* its own rows); decided 2026-12-23: a refill groups and does not check, and the phase owner that builds a story checks first whether each item still holds.
**Standing:** stories 6
**Parallel:** yes
**Source:** `docs/backlog/follow-ups.md`
**Related:** [backlog.md](../../../.runner/node_modules/story-runner/docs/backlog.md), [conducting.md](../../../.runner/node_modules/story-runner/docs/conducting.md), [code layout](../../meta/code-layout.md), [ideas.md](../../../.runner/node_modules/story-runner/docs/ideas.md)
**Design authority:** none (small fixes; a design decision is out of scope)

## Charter
<a id="charter"></a>

Clear the small fixes people and agents noticed and left alone, listed as items in `follow-ups.md` (the **Source:** line), by grouping them into a handful of stories, each filled to about a phase of work. It covers:

- **Notes:** a dead link, a stale name or path, a page under `docs/meta/` or `docs/backlog/` that disagrees with the code or with another page.
- **Code:** dead code, a small tooling bug with an obvious fix, a test that asserts something no longer true.
- **Anything else** small enough: it needs no design decision and about one phase of work at most.

A finding of `npm run hygiene` (a file past its size limit among them) is not a follow-up: the standing epic `hygiene.md` takes it.

Items are grouped by subsystem and audit tier, not by file, and a story holds at least 5 items: each story costs an audit or a review, a retro and a merge however few items it holds (*The stories*, under `## Refill`). An item that needs a design decision, or more than about one phase, is not a follow-up: the refill writes it up as an idea instead.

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

**Always review:** a change to any output, the runner's machinery (`.runner/node_modules/story-runner/src/run-queue.ts`, `.runner/node_modules/story-runner/src/lib/run-queue-*.ts`, `.runner/node_modules/story-runner/src/conduct.ts`, `.runner/node_modules/story-runner/src/lib/plan-paths.ts`, `.runner/node_modules/story-runner/src/optimize.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check.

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

Follow-ups refill `{story}` sorts the items under `## Items` of `docs/backlog/follow-ups.md` into a handful of stories of this epic, writes an item too big for a story as an idea, and then clears from that file every item it took. Before the owner starts, the runner has removed each item a story already quotes (`npm run backlog -- follow-ups-prune --write`, committed alone on the run branch). An urgent refill, whose story has `scope: "urgent"`, takes only the items tagged urgent, and its owner reads this section with the changes `### Urgent scope` below makes.

**It groups and does not check.** Whether an item still holds is checked by the phase owner that builds its story, before anything else ([checking a refill's items](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items)): other stories land between the refill and the build, and that owner reads the same code anyway. So the refill works from the items' text. It opens no file to see whether an item still holds, looks up no line numbers, and writes no steps for a fix.

Terms are the backlog's (`.runner/node_modules/story-runner/docs/backlog.md`, `.runner/node_modules/story-runner/docs/standing-epics.md`): epic, story, **standing epic**, **refill**, **kind**, **audit** (`auto` or `review`). Procedure: `backlog#stories` and `backlog#commands-and-checks` for the stories; `ideas#write-idea` for an item too big for a story; `backlog#follow-ups` for the clean-up.

Every story costs the same overhead however many items it holds: an audit or the user's review, a phase owner's start, a retro, an optimize pass and a merge. So the refill writes few stories and fills each one. The owner does the whole refill itself and starts no subagent, since the items are short and one session holds them all.

### The areas

The **area rule** gives each item one of five areas: the area of the first file path it names. An item that names no path goes by the subsystem it names: a grammar page 1; the parser, reader, realizer, interpreter, solver, wizard, spec or mind map 2; the runner, its UI or the cloud launch 3; a script, check or tool 4; anything else 5.

1. **Grammar pages and data:** pages under `docs/grammar/` other than `.vitepress/`, their cheat sheets and their agent summaries, and `data/`. Every group here is `review`.
2. **The language engine:** `src/` (the parser, glosses, reader, interpreter, solver, realizer and round trip, grammar rows, wizard, spec, mind map) and `docs/grammar/.vitepress/`.
3. **The runner:** the always-review list's runner files in `.runner/node_modules/story-runner/docs/standing-epics.md` (*Kinds*), `.runner/node_modules/story-runner/src/lib/run-story*.ts`, `.runner/node_modules/story-runner/src/run-story.ts` and their tests. Every group here is `review`.
4. **Tooling:** every other file under `scripts/` (verify, worktrees, the heavy lock, engine-diff, lints, tests, deps, outline, the token report and the ledger), `package.json`, `.devcontainer/` and the dev environment. An item whose proof needs a browser or a local transcript makes its group not cloud-safe.
5. **Notes and the rest:** `docs/meta/` (the procedure pages among them), `docs/backlog/`, `docs/plans/`, `.claude/`, `AGENTS.md`, `.gitattributes`, and every item the area rule gives no other area. A group that only makes a sentence, link or name agree is `meta-doc`; one that changes a procedure step, `AGENTS.md` or `.claude/` is `other` and `review`.

### Sorting the items

1. Read `## Items` of `docs/backlog/follow-ups.md`, `follow-ups.md#kinds` and `follow-ups.md#turned-down`, and the open stories of every epic (`npm run -s backlog -- graph`, then read the stories whose names suggest an overlap).
2. **Drop** only what these show, and look no further:
   - an item an open story covers, or one listed under turned down;
   - an item `npm run backlog -- follow-ups-prune --stale` lists as a repeat, when it asks for the same thing as the item it repeats;
   - an item it lists as *likely obsolete*, when `git show --stat -M <commit>` shows that the commit deleted the file. When the commit moved or split the file, the item stays.
3. **Too big:** write an item whose text asks for a design decision, or for more than about one phase on its own, as an idea in `docs/backlog/ideas/` per `ideas.md`, after checking its name is free. When the text leaves that in doubt, keep the item in a group: the phase owner sends it on if it proves too big.
4. **Clusters:** run `npm run backlog -- follow-ups-prune --clusters`, which lists each source file under `src/` or `scripts/` that three or more items name, and judge each cluster from its items' text: do they share one cause, or only a busy file? Open the file only when the text does not settle it. A shared cause is a list that grows a case per item, a splice or guard that each item extends, two tables that drift apart, or a mechanism that each item works around. Write a cluster with a shared cause as one idea in `docs/backlog/ideas/root-cause/` per `ideas.md`, not as point stories: its Problem names the cause, with the items as evidence; its Sketch gives the general change; its Open questions include which open stories the change would trim. A cluster with no shared cause is grouped as step 6 says.
5. **Urgent tags:** judge every `**urgent:**` tag by the item's text and the test of `backlog.md#follow-ups`. A tag that fails the test drops; an untagged item that meets it is urgent as if tagged.
6. **Group** the rest, one group per subsystem (the runner, the backlog store, the lints, the realizer, and so on), never one per file: a group may hold a single item. Give each group its kind, its tier (`auto` only when its kind's tier is `auto`, it meets that kind's rules, and no file its items name is on the always-review list), whether it is cloud-safe by the `cloud` field's rule (`backlog.md`, *Stories*), and the open stories of any epic that name the same files.

### The stories

1. Merge the groups into stories by these rules:
   - **Tier first.** A story is `auto` only when every group in it is `auto`; never put a `review` group into an `auto` story. All the `review` groups of an area go into one story by default.
   - **Across areas.** Merge groups of different areas when they share a file or a subsystem (help texts, comments under `scripts/`, the backlog store). Two stories the refill writes never name the same file: a group that shares a file with a story joins that story.
   - **Fill each story.** A story takes about 8 to 15 items for each phase of its `size`, and `size` is at most 2; an area with more than that splits into two stories by subsystem. Some items will turn out to be settled at the build, which leaves the phase owner room for the check, so do not add items to make up for them.
   - **No small stories.** A story holds at least 5 items. A smaller group joins the story whose files or subsystem are nearest, or stays under *Left*. A group that holds an urgent item may stand alone, with the reason in the story's first sentence.
   - **Rank and cap.** Rank the stories best first by benefit for the cost, and write at most **Standing:**'s `stories`. The cap is a ceiling, not a target: write fewer when the items fill fewer. The groups of the stories past the cap stay under *Left* for the next refill.
2. Write each story with `npm run backlog -- new <id> --epic follow-ups.md --kind K --audit auto|review --areas A,B --effort E` (the areas its items change in substance, by the rule of `backlog.md#areas`; an area its items only touch with local additions or fixes is left out; the effort its hardest item needs, by `planning.md#choosing-effort`), after checking the id is free in `docs/backlog/stories/` and `docs/backlog/done/`. Give a story of several groups the kind its most groups share, or `other`. Add `--after` each open story of any epic that a group names; a runner story also goes `--after` every other story it shares a file with. Add `--cloud` only when every group in it is cloud-safe, else `--no-cloud`. Never pass `--priority`: the auditor sets the priority of an `auto` story it passes. Set `size` to the phases it needs. The body after the frontmatter holds, in order:
   - one sentence on what the story does, then: *Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*
   - for a story of one group, `**Items:**`, each item quoted verbatim, the exact line from `## Items` (a later refill's prune matches on it) but for a relative link, whose target gains one `../`, since a story's folder is one deeper (`../meta/a.md` becomes `../../meta/a.md`; the prune compares links without their leading `../`), then `**Files:**`, the files the items name. For a story of several groups, a line naming its parts in order, then a `## Part N: <group name>` section per group with those two.
   - `## Definition of Done`, as `- ` bullets, each prefixed `Part N:` in a story of several parts: for each group, *every item is fixed, or listed under `## Dropped` with its reason*, and the proof its kind asks for in `## Kinds`, as commands; then `npm run verify -- --changed` once, last.
3. Write `docs/plans/run-state/{story}/S.md` with six sections, each item quoted verbatim as one bullet, the target of a relative link with as many more `../` as its folder is deeper: two in `S.md`, one in an idea in `docs/backlog/ideas/`, and two in one in a folder under that. Write `None.` under an empty section.
   - `## Written`: under a `### <story id>` per story.
   - `## Left`: the groups not written, under their group names.
   - `## Dropped`: with the reason after the quote, on the next line.
   - `## Ideas`: under each idea's file name, the root-cause ideas first, so the user sees each shared cause before the point fixes.
   - `## Clusters`: each cluster by its file, then *shared cause* with the idea's file name, or *no shared cause* with why.
   - `## Urgent`: each group that holds an urgent item, with the reason, and each item whose tag drops, with why.
4. Run `npm test -- .runner/node_modules/story-runner/src/backlog.test.ts`, and commit the stories, the ideas and `S.md` as `{story} S: write N stories`.

The refill fixes nothing itself: it writes stories, ideas and its run-state file, and changes no other file before the clean-up. It deletes nothing it did not make. The refill never edits `AGENTS.md`, anything under `.claude/`, `data/`, `docs/grammar/`, `src/` or `scripts/`, `package.json`, or this epic, and never links to a file under `docs/backlog/` or `docs/plans/`: it names it by filename in backticks.

### The clean-up

1. Remove from `## Items` of `docs/backlog/follow-ups.md` every item `S.md` lists under *Written*, *Dropped* or *Ideas*, matching each line exactly. Leave the items it lists under *Left*, and any item it does not name; report the second kind, since the sort should have placed it.
2. Run `npm test -- .runner/node_modules/story-runner/src/backlog.test.ts` again, and commit the edited `follow-ups.md` as `{story} Y: clear N items`. Then run `npm run verify -- --since main` once, for the whole branch: no `--changed` comes before it, since it checks the same files.

No style pass, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes. The owner's final report ends with the line `refill: written N, auto N, items per story N to N`, and names anything that needs the user (an `other` or always-review story worth a word).

### Urgent scope

An urgent refill (`npm run backlog -- refill follow-ups.md --urgent`, its story `scope: "urgent"`) acts on the items tagged `**urgent:**` (`backlog.md#follow-ups`) within days, not at the next full refill. It may be open beside a full refill. Its owner works the steps above with these changes; its size is one phase.

- **The sort** takes only the tagged items under `## Items`. A tagged item that fails the urgency test goes under `## Urgent` with the reason its tag drops, in no group, so it stays under `## Items` for the full refill.
- **The stories:** one for each group, with no 5-item minimum, and two groups merge only when they share a file. **Standing:**'s cap and the `auto` and `review` tiers hold as above; each story's first sentence gives its group's reason from `## Urgent`.
- **The clean-up** removes only the items `S.md` lists under *Written*, *Dropped* or *Ideas*, and strips the `**urgent:** <reason>.` tag from each item its `## Urgent` found not urgent, so it waits untagged for the next full refill. It leaves every untagged item, and reports none of them.

The `### Definition of Done` below holds with only the tagged items sorted and no 5-item minimum.

### Definition of Done

- `docs/plans/run-state/{story}/S.md` holds its six sections, quotes every item the refill read under *Written*, *Left*, *Dropped* or *Ideas*, or names it under *Urgent* as one whose tag dropped, and is committed with the stories and ideas it names, the root-cause ideas first.
- Each cluster `follow-ups-prune --clusters` listed is judged under *Clusters*, and each one with a shared cause is an idea in `docs/backlog/ideas/root-cause/`.
- The refill wrote at most **Standing:**'s `stories` stories, each holding at least 5 items or standing alone for a reason under `## Urgent`, none with `size` over 2, and no two of them naming the same file under **Files:**.
- No `auto` story holds a `review` group, and every story with a runner group is `review`.
- No item is quoted by two stories the refill wrote.
- `## Items` of `docs/backlog/follow-ups.md` holds no item listed under *Written*, *Dropped* or *Ideas*, and still holds every item `S.md` lists under *Left*.
- Every story the refill wrote has `priority: null`, an `audit` label its groups' tiers allow, its items quoted, the sentence that says phase 1 checks them, and a `## Definition of Done` that lets an item be fixed or dropped with its reason.
- `npm test -- .runner/node_modules/story-runner/src/backlog.test.ts` and `npm run verify -- --since main` pass after the last edit.
