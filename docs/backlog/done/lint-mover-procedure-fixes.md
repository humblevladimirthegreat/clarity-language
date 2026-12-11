---
{
  "epic": "follow-ups.md",
  "after": [
    "registry-leaf-entries"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine",
    "learner",
    "workflow",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fix what the link and meta-doc lints miss or wrongly flag, the rough edges of `move-decl`, `move-heading` and `deps --importers`, the procedure resolver's left-out ids and repeated core, and the procedure pages and hooks that disagree with each other or load too much.

It runs in 6 parts, in this order (1. lint-link-fixes; 2. meta-docs-lint-false-positives; 3. move-decl-rough-edges; 4. move-tools-fixes; 5. procedure-resolver-ids-and-core; 6. procedure-pages-and-hooks). Each part keeps its items, its state at the refill and its change; the story is done when every bullet of its Definition of Done is met.

## Part 1: lint-link-fixes

Make the link and meta-doc lints see what they miss today: anchors of same-folder cheat-sheet links, headings after an unpaired backtick, a procedure call followed by prose punctuation, and a fixture tree for the forward-links lint.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`cli-lint-fixes.md` P1): `scripts/lint-forward-links.ts` always reads the real stage pages, so `scripts/lint-forward-links.test.ts` cannot reach the new same-page message; add a flag such as `--root DIR` pointing it at a fixture tree, and a case for that message.
- 2026-12-08 (`cli-lint-fixes.md` P1): `resolveLinkPage` (`scripts/lib/peel-band.ts`, about line 368) reads a bare same-folder name in `docs/grammar/cheat-sheets/` (such as `joins-hooks.md` in `to-english.md:33`) as a stage page, so `deadAnchors` in `scripts/lint-anchors.ts` never checks the anchors of such links; resolve a name that exists beside the linking file first.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P1): the heading scan of `npm run lint:meta-docs` blanks code spans across line breaks (`scripts/lib/meta-docs-shape.ts`, the inline-code pattern of `scripts/lint-anchors.ts`), so one unpaired backtick hides every heading after it from `section-size` while `npm run -s procedure` still sees them; stop a code span at the end of its block, or report an unpaired backtick as a finding.
- 2026-12-09 (`meta-docs-briefs-by-task.md` P1): the lint rule `procedure-calls` (`procedureCalls`, `scripts/lib/meta-docs-tasks.ts`) reads a call's arguments up to a backtick or a quote, so a call on a fenced line followed by prose punctuation (`write-story,`) would be resolved with the comma and fail; none exists today.

**State at the refill (2026-12-11):** every item still holds. `scripts/lint-forward-links.ts` reads the stage pages from a fixed `grammarDir` (line 26) and `lessonPages()` (line 28); its test (`scripts/lint-forward-links.test.ts`) only runs it on the real pages. `resolveLinkPage` (`scripts/lib/peel-band.ts` line 368) maps a bare name with no folder to a stage page (`${stem}.md`, line 378) unless the linking page is a lesson. `blankCode` (`scripts/lint-anchors.ts` line 39), which `scripts/lib/meta-docs-shape.ts` uses (line 57), blanks inline code with `` /(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g `` (line 55), which runs across line breaks and blank lines. `procedureCalls` is at `scripts/lib/meta-docs-tasks.ts` line 183.

**The change.**

1. `scripts/lint-forward-links.ts`: add `--root DIR` (default the repo's `docs/grammar`) that sets `grammarDir` (line 26), and take the stage order from the real `lessonPages()` filtered to the pages present under that root; document it in `USAGE`. Have the test write a fixture tree to a temp folder (two stage pages, one with a same-page link) and a case in `scripts/lint-forward-links.test.ts` that reaches the same-page message.
2. `scripts/lib/peel-band.ts` `resolveLinkPage` (line 368): when `dirs` is empty and the linking page is in `cheat-sheets/` (`pageKeyOf(from)` starts with `${SHEET_DIR}/`), resolve the name beside it first (`${SHEET_DIR}/${stem}.md`); add the case to the file's test (`scripts/lib/peel-band.test.ts`), and check that `deadAnchors` in `scripts/lint-anchors.ts` now checks `joins-hooks.md#…` links in `docs/grammar/cheat-sheets/to-english.md`. Fix any dead anchor the wider check finds only if it is a typo; report any other.
3. `scripts/lint-anchors.ts` `blankCode` (line 55): stop an inline code span at a blank line, as CommonMark ends it at the end of its paragraph (`[\s\S]*?` becomes a pattern that cannot cross `\n\s*\n`), so one unpaired backtick hides no heading after its paragraph; add a case in `scripts/lint-anchors.test.ts` and one in the `section-size` test of `scripts/lib/meta-docs-shape.ts`.
4. `scripts/lib/meta-docs-tasks.ts` `procedureCalls` (line 183): trim trailing prose punctuation (`,`, `.`, `;`, `:`, `)`) from each argument before resolving it, and add a case in `scripts/lib/meta-docs-tasks.test.ts` with `write-story,` on a fenced line.

**Files:** `scripts/lint-forward-links.ts`, `scripts/lint-forward-links.test.ts`, `scripts/lib/peel-band.ts`, `scripts/lib/peel-band.test.ts`, `scripts/lint-anchors.ts`, `scripts/lint-anchors.test.ts`, `scripts/lib/meta-docs-shape.ts` and its test, `scripts/lib/meta-docs-tasks.ts`, `scripts/lib/meta-docs-tasks.test.ts`.


## Part 2: meta-docs-lint-false-positives

Stop `lint:meta-docs`'s content rules from warning on what is not history or tool output: an HTTP status on `site-redirects.md`, and the ledger's commit-message formats and the opportunity bar's thresholds on `optimizations.md`.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-notes.md` P1): the `lint:meta-docs` history check flags *301s* (HTTP 301 redirects) on `site-redirects.md` as a duration.
- 2026-12-09 (`meta-docs-always-loaded.md` P1): `lint:meta-docs` flags the `optimization-ledger: …` commit-message formats in `docs/meta/procedures/optimizations.md#applier` as `tool-output`, and its thresholds (50k, 5 minutes, 2 minutes) as `history`; both are false positives.

**State at the refill (2026-12-10):** `npm run -s lint:meta-docs -- docs/meta/site-redirects.md docs/meta/procedures/optimizations.md` prints 7 warnings: `site-redirects.md:16` *301s* (duration); `optimizations.md:206` *500k* (token count) and `:207` *30 minutes* (duration), the opportunity bar; and `optimizations.md:247, 256, 257, 264`, four `optimization-ledger: …` commit-message formats (tool-output). The thresholds the item names (50k, 5 minutes, 2 minutes) are on `.claude/agents/retro.md` and already in `CONTENT_ALLOW`; the bar's 500k and 30 minutes are the same kind of false positive today.

**The change.**

The rules match on text alone and cannot tell a threshold or a commit format from history or a log line, so use the mechanism built for this: `CONTENT_ALLOW` (`scripts/lib/meta-docs-content.ts` line 27), one entry per span, each limited to its page with `files` and carrying its `why`, as the retro thresholds' entries are. Do not loosen the regexes in `HISTORY_MARKERS` (line 51) or `toolOutput` (line 114): that would drop true findings on every page.

1. Add `{ rule: "history", span: "301s", files: ["docs/meta/site-redirects.md"], why: "an HTTP status, not a duration" }`.
2. Add `history` entries for `500k` and `30 minutes`, files `["docs/meta/procedures/optimizations.md"]`, why *the opportunity bar's threshold*.
3. Add four `tool-output` entries, files `["docs/meta/procedures/optimizations.md"]`, why *a commit-message format of the applier*, one per span exactly as the lint prints it (the span is matched whole: copy each from the warning line).
4. Rerun the lint on both pages; if a span prints differently from what you entered (`clip` shortens long spans), copy the printed form.

**Files:** `scripts/lib/meta-docs-content.ts`.


## Part 3: move-decl-rough-edges

Smooth the three rough edges of `npm run move-decl` that two runner splits met: a class with a `private` member, a moved method left without `export`, and an import added for a name the target declares.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-switch.md` P1): `npm run move-decl` refuses a move into the file that declares a type the moved code imports (*Import declaration conflicts with local declaration of `NextResult`*, moving `passedOverLines` from `scripts/run-queue.ts` to `scripts/lib/backlog.ts`); `scripts/move-decl.ts` should drop the import of a name the target file declares.
- 2026-12-10 (`backlog-store-parks.md` P1): `npm run move-decl` has three rough edges met moving `QueueRun` methods to `scripts/lib/run-queue-park.ts` and `reloadCheck` to `scripts/lib/run-queue-reload.ts`: it refuses a class with any `private` member even when the moved methods read none (S1 dropped `private` on four members for the move and put it back); it writes a method moved out as a function without `export` though the source file calls it; and it adds an import to the target for a name the target already declares ("Import declaration conflicts with local declaration of 'StoreVersions'"), so M1 fell back to a copy by script.

**The change.**

1. In `scripts/move-decl.ts`, when it adds the imports the moved code needs to the target file, skip each name the target file declares itself (a type, an interface, a function, a class or a const at the top level), so the move gives no *Import declaration conflicts with local declaration* error. Test it with a fixture where the moved code imports a type the target declares.
2. When it moves a method out of a class as a function, export the function whenever the source file still calls it (it always does, since the method's callers stay), and import it in the source.
3. Refuse a class's private member only when a moved method reads it: check the moved methods' bodies for `this.<name>` of each `private` member, and name the member in the refusal. A move whose methods read none goes through.
4. Add each case to `scripts/move-decl.test.ts`, and update `docs/meta/code-layout.md#splitting-a-file` if it names one of these limits.

**Files:** `scripts/move-decl.ts`, `scripts/move-decl.test.ts`, `docs/meta/code-layout.md` if it names a limit.


## Part 4: move-tools-fixes

Let `move-heading` move a page's last taught section in a merge, and let `move-decl` start a new file with a declaration whose doc comment spans lines.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`simplify-numbers-prefix-rule.md` P2): `npm run move-heading` refuses a move that leaves the source page with no taught H3 (`scripts/lib/move-heading.ts`, about line 61), so a page merge cannot move its last section with the tool; the conductor cut it by script and wrote its hash row with `--record-only`. Add a flag (say `--emptying`) for a merge whose next step removes the page, which still rewrites links and writes the hash rows.
- 2026-12-10 (`backlog-store-cloud.md` P2): `npm run move-decl` refuses a move into a new file with no imports when the first moved declaration has a multi-line JSDoc comment: its check seems to take that comment for the file's header (`scripts/move-decl.ts`). Moving a declaration with a one-line comment first gets round it.

**State at the refill (2026-12-11):** both hold. `moveHeadings` (`scripts/lib/move-heading.ts` line 44) throws when the source would have no taught H3 left (line 61); `scripts/move-heading.ts` documents its flags in its header (lines 4 to 12). `scripts/move-decl.ts` reads a file's header with `headerLines` (`scripts/lib/deps.ts` line 426) at line 698, and stops a header scan at a `BANNER` comment at line 77.

**The change.**

1. `scripts/lib/move-heading.ts` `moveHeadings` (line 44): add an `emptying` option that skips the check at line 61 and does everything else (moves the sections, rewrites links, writes the hash rows); `scripts/move-heading.ts`: an `--emptying` flag that sets it, documented in the header beside `--record-only` as *for a merge whose next step removes the source page*. Test in `scripts/lib/move-heading.test.ts`: without the flag the move of a page's last taught H3 is refused as now; with it, the move lands and the hash rows are written.
2. `scripts/move-decl.ts`: reproduce the refusal first, with a test in `scripts/move-decl.test.ts` that moves into a new file a declaration whose JSDoc comment spans several lines; find the check that takes that comment for the new file's header (start from line 698 and `headerLines`, `scripts/lib/deps.ts` line 426, and the header written for a new file), and make a new file's header only the banner `move-decl` writes, so the declaration's comment moves with it. The test then passes, with the comment above the declaration in the new file.

**Item** (added 2026-12-11, `deps`, which `move-decl` and the split procedure lean on):

- 2026-12-11 (`cli-spec-helper.md`): `npm run -s deps -- --importers` lists no importing file for an `.mjs` module that `.ts` files import by its `.mjs` path: `scripts/lib/heavy-lock.mjs` and `src/define-cli.mjs` both print *Not imported anywhere* for every export (`scripts/lib/deps.ts`).

**State (added 2026-12-11):** it holds: `npm run -s deps -- --importers scripts/lib/heavy-lock.mjs` prints *17 exports, 0 importing files*.

3. `scripts/lib/deps.ts`: find where `--importers` resolves an import specifier to a file (it maps `.js` to `.ts`, as `tsx` does) and also resolve a specifier that names an existing `.mjs` (or `.js`) file as itself. Test in `scripts/lib/deps.test.ts`: a `.ts` file importing `./x.mjs` is listed as an importer of `x.mjs`, with each export it names.

**Files:** `scripts/lib/move-heading.ts`, `scripts/move-heading.ts`, `scripts/lib/move-heading.test.ts`, `scripts/move-decl.ts`, `scripts/move-decl.test.ts`, `scripts/lib/deps.ts` and `scripts/lib/deps.test.ts`.


## Part 5: procedure-resolver-ids-and-core

Make `npm run -s procedure` print a heading's pinned `{#id}` in its left-out list, and let a later task call of the same page leave out the core, so the phase owner's staged calls stop printing `conducting.md`'s core five times.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): the left-out list of `npm run -s procedure` prints a slug of the heading where the page pins another id (`#translating-to-english` for `{#translating}` in `read-ageben.md`, `#unique-ids-on-a-page` for `{#unique-ids}` in `grammar-docs.md`, `#running-the-helper` for `{#running}` in `english-helper.md`); print the pinned id, the one other pages link, and check that `NAME#ID` resolves with it.
- 2026-12-09 (`meta-docs-briefs-by-task.md` P2): each task call of `npm run -s procedure` prints its page's core again (about 600 tokens on `docs/meta/procedures/conducting.md`), and `run-wave` brings *Folders and links*, so the conductor's five staged calls print about 15.9k tokens where its old list named about 12.5k. Give the resolver a way to leave out the core on a later call of the same page (`scripts/procedure.ts`, `scripts/lib/procedure-sections.ts`), and use it in `.claude/agents/conductor.md`.

**State at the refill (2026-12-10):** the first item holds: `npm run -s procedure -- docs/meta/grammar-docs.md#nope` lists `#unique-ids-on-a-page`, though `docs/meta/grammar-docs.md` line 40 pins `{#unique-ids}`; `NAME#ID` already resolves the pinned id (`read-ageben#translating` prints its section). The second holds with new names: the conductor is now the phase owner, `.claude/agents/phase-owner.md` lines 19 to 23 run `conducting own-phase`, then `run-leaf`, `commit`, `settle-decision` and `hand-off` or `land-story`, and `conducting.md`'s core is about 650 tokens (`npm run -s procedure -- conducting`).

**The change.**

1. `scripts/lib/procedure-sections.ts` `parsePage` (line 147; the `id` at line 165): when the heading's title ends in `{#id}`, take that id, before the `<a id>` line and the slug. Check `headingText` already strips the suffix from `heading`. Add a case to `scripts/lib/procedure-sections.test.ts`: a page with `## Translating to English {#translating}` gives the section id `translating`, and `leftOut` lists `#translating`.
2. `scripts/procedure.ts` `readArgs` (line 105) and `USAGE` (line 27): add `--no-core`, valid only with `PAGE TASK…`, which prints the sections tagged for the tasks without the core; refuse it (exit 1, with the usage) with `PAGE`, `PAGE#ID` or `--edits`/`--runs`. A flag on the call, not state kept between calls, because the resolver keeps none and each call is its own process.
3. `scripts/lib/procedure-sections.ts` `selectTasks` (line 245): take an option `{ core: false }` that skips the lead and the untagged sections (lines 252 to 256), and pass it from `runProcedure` (line 123). The left-out list then names the core's sections, so a reader who needs one can still pull it by id. Add cases to `scripts/procedure.test.ts`: `PAGE TASK --no-core` prints no core line and lists the core sections as left out; `PAGE#ID --no-core` exits 1.
4. `.claude/agents/phase-owner.md` lines 20 to 23: add `--no-core` to every call after the first (`run-leaf`, `commit`, `settle-decision`, `hand-off`, `land-story`); keep `own-phase` and `own-phase resume` as they are, since they bring the core. Check `npm run -s lint:meta-docs -- .claude/agents/phase-owner.md` still passes (its `procedure-calls` rule skips a call with a flag).

**Files:** `scripts/lib/procedure-sections.ts`, `scripts/lib/procedure-sections.test.ts`, `scripts/procedure.ts`, `scripts/procedure.test.ts`, `.claude/agents/phase-owner.md`.


## Part 6: procedure-pages-and-hooks

Make procedure pages agree with themselves and with the tools' help, keep the `refine` task and the checkpoint writer's call to the sections they need, and make the two long-read hooks treat the phase owner alike.

**Items** (`docs/backlog/follow-ups.md`, added 2026-12-11):

- 2026-12-09 (`meta-docs-procedures-by-task.md` P1): `docs/meta/procedures/lexicon.md` has two pairs of sentences that pull against each other: *Compound heads* says a retitle keeps the row's spelling while *Onset* says a retitle may move the root, and *Root length* says a row that gains its first overlay keeps its five-letter root while step 2 of *Moving an overlay* has `convert-word` respell it when it now needs a three-letter root. Make each pair say one thing.
- 2026-12-09 (`meta-docs-always-loaded.md` P3): the sentence on a continuation's `engine-diff -- --save --reuse` (moved unchanged from the old `conductor.md` line 42 into `docs/meta/procedures/conducting.md#commits`) may lag `npm run engine-diff -- --help`; check it against the help and bring it in line.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): `scripts/hooks/guard-long-read.mjs` (lines 7-8) cites *step 2 of running with subagents* of `conducting.md` for workers reading whole procedure pages, which nobody checked against the page as tagged; and `MARKDOWN_EXEMPT` in `scripts/hooks/guard-long-output.mjs` (line 42) lacks `conductor`, which the Read hook's `EXEMPT` has, so the two hooks treat a conductor's long Markdown read differently.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): `refine` loads 67% of `docs/meta/procedures/backlog.md` (`npm run -s lint:meta-docs -- --tasks`), over the 60% the other tagged pages keep to; cut it by stage, as the tagging of the other procedures did. *Limits* of `docs/meta/code-layout.md` also holds a *Realizer families* bullet that no task of the page names.
- 2026-12-09 (`meta-docs-briefs-by-task.md` P2): `.claude/agents/checkpoint-writer.md` runs `npm run -s procedure -- drill-generation write-checkpoint` (about 7,400 tokens) where its old line named `#execute` (about 2,800): the task brings *Recycle*, *Settings*, *Leak index*, *Review* and *Example root bank*, which the *Execute* steps link to. Check which of the five every sitting needs, and pull the rest by id at the step that uses them.

**State at the refill (2026-12-11):** all hold, two in a new form. `lexicon.md`'s sections are *Root length* (line 110: *a row that gains its first overlay keeps its five-letter root*), *Onset* (line 152), *Moving an overlay to another row* (line 191) and *Compound heads* (line 223). The `--save --reuse` sentence is `docs/meta/procedures/conducting.md` line 306; the help's text on it is `npm run -s engine-diff -- --help`, lines 36 to 49. `guard-long-read.mjs` now cites `docs/meta/meta-docs.md#sections-by-task` (lines 5-7), so the first half of the hook item is gone; the conductor is now `phase-owner`, which the Read hook's `EXEMPT` (line 28) has and `MARKDOWN_EXEMPT` (`guard-long-output.mjs` line 42) lacks (the output hook exempts it only from its chain check, `CHAIN_EXEMPT`, line 170). `refine` now loads 61% of `backlog.md` (`--tasks`), still over 60%. `code-layout.md` line 20 holds the *Realizer families* bullet. `.claude/agents/checkpoint-writer.md` line 14 runs `drill-generation write-checkpoint`.

**The change.**

1. `docs/meta/procedures/lexicon.md`: run `npm run convert-word -- --help` and read what `convert-word` does on a retitle and on a row that gains its first overlay (`scripts/convert-word.ts` or its lib), then make each pair state what the tool does: one sentence owns the rule, and the other links to it. Change no behaviour.
2. `docs/meta/procedures/conducting.md` line 306: compare each claim about `--save --reuse` (when it reuses, the clean tree, what a leaf reads, the wait) with `npm run -s engine-diff -- --help`, and say only what the help says the tool does, pointing to `--help` for the rest.
3. `scripts/hooks/guard-long-output.mjs` line 42: add `phase-owner` to `MARKDOWN_EXEMPT`, so both hooks let it read a long page whole, as `guard-long-read.mjs`'s `EXEMPT` (line 28) does; add a case to `scripts/hooks/guard-long-output.test.ts`.
4. `docs/meta/procedures/backlog.md`, `refine`: tag its sections by stage so no single call loads more than 60% (`npm run -s lint:meta-docs -- --tasks`), as the other tagged pages do, splitting `refine` into stage tasks only if one task cannot stay under it; any page or agent file that calls `backlog refine` follows (`npm run -s page-refs -- docs/meta/procedures/backlog.md` and a grep of `.claude/` for `backlog refine`). `docs/meta/code-layout.md` line 20: tag the *Realizer families* bullet's section to the task that splits a realizer file, or move the bullet to `docs/meta/realizer.md#code`, which owns the realizer's files, leaving a link.
5. `.claude/agents/checkpoint-writer.md` line 14: read the *Execute* steps of `docs/meta/procedures/drill-generation.md`; keep in the call only the sections every sitting needs, and at each step that uses one of the others, have it pulled by id (`npm run -s procedure -- drill-generation#ID`), retagging the page if the task's `when` tags must change. Report the token counts before and after.

**Files:** `docs/meta/procedures/lexicon.md`, `docs/meta/procedures/conducting.md`, `scripts/hooks/guard-long-output.mjs`, `scripts/hooks/guard-long-output.test.ts`, `docs/meta/procedures/backlog.md`, `docs/meta/code-layout.md` (and `docs/meta/realizer.md` if the bullet moves), `.claude/agents/checkpoint-writer.md`, `docs/meta/procedures/drill-generation.md` (tags only).


## Definition of Done

- Part 1: `npm test -- scripts/lint-forward-links.test.ts scripts/lib/peel-band.test.ts scripts/lint-anchors.test.ts scripts/lib/meta-docs-tasks.test.ts` passes, with the new cases above.
- Part 1: `npm run lint:anchors` and `npm run lint:meta-docs` pass.
- Part 2: `npm run -s lint:meta-docs -- docs/meta/site-redirects.md docs/meta/procedures/optimizations.md` prints `0 warning(s)`
- Part 2: `npm test -- scripts/lib/meta-docs-content.test.ts` passes (its test *keeps the real allowlist to the pages its entries name* covers the new entries)
- Part 3: `npm test -- scripts/move-decl.test.ts`
- Part 4: `npm test -- scripts/lib/move-heading.test.ts scripts/move-decl.test.ts scripts/lib/deps.test.ts` passes, with the new cases above.
- Part 5: `npm test -- scripts/lib/procedure-sections.test.ts scripts/procedure.test.ts` passes
- Part 5: `npm run -s procedure -- docs/meta/grammar-docs.md#nope 2>&1 | grep -c "#unique-ids,"` prints 1
- Part 5: `npm run -s procedure -- conducting commit --no-core` prints fewer tokens than `npm run -s procedure -- conducting commit` (compare `| wc -c`)
- Part 5: `npm run -s lint:meta-docs -- .claude/agents/phase-owner.md` passes
- Part 4: `npm run -s deps -- --importers scripts/lib/heavy-lock.mjs` lists at least one importing file.
- Part 6: `npm run -s lint:meta-docs -- --tasks` shows no task of `backlog.md` over 60%.
- Part 6: `npm test -- scripts/hooks/guard-long-output.test.ts scripts/hooks/guard-long-read.test.ts` passes.
- Part 6: `npm run -s lint:meta-docs -- docs/meta/procedures/lexicon.md docs/meta/procedures/conducting.md docs/meta/procedures/backlog.md docs/meta/code-layout.md .claude/agents/checkpoint-writer.md` passes.
- `npm run verify -- --changed` passes.
