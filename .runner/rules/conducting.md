# Conducting: this project

## Where backlog files are named
<a id="backlog-names-here"></a>
<!-- when: adds=folder-and-links -->

- **Published pages are the grammar pages.** None of them links to the conducting page or mentions `docs/backlog/` or `docs/plans/`.
- **No link to an epic, a story or a handoff** also in grammar, meta, examples and `TODO.md`.
- **What a story lands** is absorbed into grammar or meta. An epic, story or handoff may link out to `docs/grammar/`, `docs/meta/`, `data/` and code.

## Preflight's measurement
<a id="preflight-here"></a>
<!-- when: adds=phases -->

- When a Done item ends the story with no code below a measured gain, the owner starts the baseline without `--harness`, since a later `engine-diff -- --diff` finds or computes its own base.

## Landable ends
<a id="landable-here"></a>
<!-- when: adds=landable-ends -->

- **The check** is `verify` with the full tests.
- **A parser change** lands with the grammar page that teaches it and its `unassigned-reserved.md` entry (`AGENTS.md`'s *Parser changes ship with grammar changes*). A cluster that leaves one out is `not landable (D3's parser change without its page)`.

## Checking a refill's items
<a id="check-items-here"></a>
<!-- when: adds=check-items -->

- The batched calls that answer whether an item still holds are one call of each Ageben tool: `parse.mjs`, `reading`, `realize -- view`.

## The checks and the baseline
<a id="checks-here"></a>
<!-- when: adds=quiet-verification -->

**The baseline.** At the start of each phase the owner starts `npm run verify -- --baseline --reuse --snapshot` with `run_in_background` and a Bash timeout of 3600000 ms, adding `--harness` when the story's Definition of Done names `npm run engine-diff -- --diff` ([the harness diff](#harness-diff)) and no measurement can end the story first ([**Preflight**](../node_modules/story-runner/docs/conducting.md#phases)). The snapshot builds the commit the command started on, not the tree the owner edits, so the owner may edit and commit at once. When the story wants a heavy run on the tree before its first edit (`npm run forms -- --drill --save`), the owner starts that run first, in the background, and the baseline after it: edits wait for a run that reads the working tree, and behind the baseline it waits for the whole build. The owner does not check the baseline's log or task output, since the completion notice says when it ends.

**A phase with one cluster left,** whose next check is the full `verify`, starts no baseline, since nothing would read it. When that `verify` fails on an error outside the lines the story changed, the owner runs `npm run verify -- --baseline --reuse` then and checks again, as in [a docs-only story](#docs-only). A story whose Definition of Done names `npm run engine-diff -- --diff` keeps its start save ([the harness diff](#harness-diff)).

**What waits for it.** The first scoped check waits for the baseline, as does `engine-diff -- --diff` for its save. Nothing else needs it, so the owner runs scripts, generators, `npm run typecheck` and `npm test -- FILE` while it builds. When a scoped check is the next step and another cluster is left, the owner does the next work first, leaving the tracked files as the check needs them: when that cluster's size plus its context stays under the context threshold, it reads for the cluster and drafts it under `tmp/scratch/`; when not, it reads nothing for it and drafts the handoff there from what it already knows. Only with nothing left to read or draft does it run `npm run verify -- --wait` in the foreground, which blocks until the baseline ends and prints its line. `npm run unit-worktree -- add <ID>…` for a leaf waits for nothing, and a leaf's first scoped check reads the baseline from the parent checkout.

**A cluster's check** is `npm run verify -- --changed` (the `quick` check, here also called the scoped check), plus `npm test -- FILE` for code the cluster changed.

- A change that adds or edits a test records it with `npm run test-doc-reads -- --write FILE…`.
- Outside a unit worktree, the scoped check fails on a stale generated block, as the full `verify` does, and ends with a `fix:` line naming each `--write` to run, or for a stale section stamp the `npm run grammar-rows -- --render <pages>` that names its sections. So before the first scoped check of a cluster it edits itself, the owner runs each `--write` its change touches (`grammar-rows -- --render --write` after a row or grammar-page edit, `page-readers --write` after an edit under `src/`), and settles each section whose stamp the rows no longer match (`npm run grammar-rows -- --render <pages>` names them, then `--confirm PAGE#ID` once the prose is right).
- When the full `verify` is the next check, `round-trip` may stand between too, and the cluster takes no `verify --changed`.
- The phase's one full `verify` has no `npm test` before it: its `test` job runs the same suite.

**Heavy runs** are a full `verify`, `npm run build` and a full `npm test`. A scoped check started during one waits. A scoped check takes no heavy slot, but its test step waits for the same memory, saying so, and gives up the same way, so scoped checks run side by side only while the machine has room. The test step then takes one of [the machine's test slots](../node_modules/story-runner/docs/slots.md#one-machine), which every `npm test -- FILE` on it shares, and waits for one, saying so ([the leaf cap](../node_modules/story-runner/docs/planning.md#the-unit-cap)). A heavy run refuses to start inside a unit worktree.

**Reading a failure.** When verify reports a new error, read only that line of `tmp/logs/verify-last.log`. Fix every test file a failed verify's `rerun:` line names and check with that rerun before the next verify. `npm run verify -- --last` prints the last run's new errors again, so never start another verify to see them. A job under *baseline only* failed before the phase began and has no new error. Read a raw `npm run build` or `npm test` by its failure footer, not the full log.

## A docs-only story
<a id="docs-only"></a>
<!-- when: adds=quiet-verification; task=own-phase -->

A story is **docs-only** when every file it changes is Markdown outside `docs/grammar/`. Nothing it changes reaches the site build, and `npm run verify -- --since main` runs every check that reads it (`lint meta docs` and the tests that read a changed doc). When the branch changes only files under `docs/backlog/` and `docs/plans/`, it runs only the lints that read these folders, and its result line says how many it left out. So its owner starts no baseline and edits at once:

- **Fixed on `main` already.** When the map shows that `main` already holds the story's fix and its test, the story is docs-only too: the owner proves each Done item about behavior with its own command, and `npm run verify -- --since main` stands for its `npm test` and full `verify` items.
- **No full verify.** Wherever a step calls for the `full` check (the full `npm run verify`: a phase's end, a landing, after a rebase onto `main`), it runs `npm run verify -- --since main`.
- **A FAIL.** With no baseline, every error counts as new. When one is outside the lines the story changed, the owner runs `npm run verify -- --baseline --reuse` then and checks again, so an error already on `main` drops out.
- **Leaving it.** Before its first other edit (code, data, a grammar page), the owner commits the checked docs work and runs the baseline, and the rules above hold from then on.

## The harness diff
<a id="harness-diff"></a>
<!-- when: adds=quiet-verification -->

When the story's Definition of Done names `npm run engine-diff -- --diff`, the owner needs a start record. The start save is `--harness` on the start baseline ([quiet verification](#checks-here)), not a separate run, and the owner edits meanwhile. Its record is of the branch's fork from `main`, not of HEAD, so every phase's diff covers the whole story, also after the runner rebases the branch; a record that no longer matches the fork's engine inputs is saved again. `npm run sweep -- --diff` needs no start record: it compares against the counts of the fork from `main` (or `--base REF`), which it takes from the clone's shared store or computes once on a miss, outside the heavy slot. The owner runs the diff before the phase's full verify and reads it after. A leaf in a worktree needs no save either: its `engine-diff --diff` compares with its fork commit, taking the record the parent checkout holds when it serves that commit, else the clone's store's, else computing it once, and its last line says which. When the owner forks a leaf whose brief names the diff, it starts `npm run engine-diff -- --diff --base-only` in that leaf's worktree with `run_in_background`, once per fork commit, so the record is ready before the leaf's diff and no leaf turn outlives the prompt cache computing it. To block until a background diff ends, run `npm run engine-diff -- --wait` (or `npm run sweep -- --wait`) in the foreground, never a loop.

## Waiting for a long check
<a id="long-checks-here"></a>
<!-- when: adds=long-checks -->

- **A leaf's long checks** are `verify`, `grammar-check`, `round-trip` and `npm test`, each in its own Bash call.
- **An owner under the driver session** runs only the start baseline, and a heavy run on a tree nobody edits meanwhile (`npm run engine-diff -- --forms`), in the background while other work is left. `npm run verify -- --wait` blocks on the baseline alone: it returns at once for a scoped check, so a scoped check never goes to the background. When a check passes its timeout and moves to the background, the owner runs that check's `--wait` in the foreground until it prints its line, then `npm run verify -- --last` for a verify's result.

## Bulk edits
<a id="bulk-edits-here"></a>
<!-- when: adds=script-bulk-work -->

- **The type check** is `npm run -s typecheck`.
- **Moves, peels and `movedFrom` entries** go through `npm run move-heading` and `npm run peel-headings`, which cut the clusters, rewrite every `page.md#id` link, and write the `movedFrom` entries.

## The check at a park
<a id="park-here"></a>
<!-- when: adds=stop-and-alert -->

- **In a run** a phase that parks shows its tree green with `npm run verify -- --since main`, or with the full `verify` when it changed `src/` or `data/`, and never runs both. The phase that lands the story runs the full one.

## Probing sentences
<a id="probes-here"></a>
<!-- when: adds=probe-in-batches -->

- **What is probed** is sentences: a triage of solver or parser gaps, a survey of what a construction reads as.
- **The probe file** is one for `node scripts/reading.mjs probe`. A case is a `--- <label>` line, then its turn lines (an optional `Name:` sets the speaker), then `? <text>` for each question (`?~ <text>` asks with couldBe). For one conversation's turns, glosses and readings, run `node scripts/reading.mjs log <file>`. Run `--help` only for a flag not named here. Never add `--program` to a batch: the program is for debugging one case or confirming a new row's terms, with `--case N` and `--terms a,b`. Ask `find.mjs` for `--all` only when the work needs every example.
- **Before a leaf** whose rows or code must agree with engine code (spelling, parsing, a reader field, a solver or realizer site), the owner's probe for the realizer is `npm run realize -- spell` or `view`.

## Leaves and specialists
<a id="leaves-here"></a>
<!-- when: adds=running-with-subagents -->

- **Registry files that count as shared,** beside `AGENTS.md` and `.claude/`: level reviews, cheat sheets and the round-trip ratchet. The sidebar and the lexicon CSVs merge row by row, and a page's redirects and allowlist entry sit in its own front matter, so the cluster that edits the page owns them.
- **The specialists** are `checkpoint-writer`, for a `### Practice` checkpoint ([drill generation](../../docs/meta/procedures/drill-generation.md)), and `style-editor`, for the style pass and the style tail of a story that touched grammar prose. Style reviews are batched into the story's [style tail](#style-tail).
- **Test slots.** The leaves' test runs share the machine's test slots, so a leaf's `npm test -- FILE` or scoped check waits for one when they are taken.
- **The user's `TODO.md`** is the file `unit-worktree -- add` lets through uncommitted. No leaf reads or changes it.
- **A prompt that writes grammar prose** names the [checklist](../../docs/meta/doc-style.md#checklist).
- **A leaf that makes only a change one tool writes and checks,** such as fragment tags by `npm run forms -- --tag-fragments --apply`: its prompt says *no `verify -- --changed`*, and the check in its place for tags is that the diff is empty once they are stripped. The owner's next check after the merge covers such leaves: the full `verify` when it comes next, else one `npm run verify -- --since <the commit before the merge>`.
- **Several leaves at once that edit only test files:** each prompt says *no `verify -- --changed`* too, and the leaf ends with `npm run -s typecheck` and `npm test -- FILE`. The owner's next check covers them the same way.
- **The strongest model** takes grammar judgment, teaching prose, Practice, placement and audits.

## After the last merge
<a id="after-merge-here"></a>
<!-- when: adds=commits -->

Two steps come between the registry edits the leaves reported and the rebase, in this order:

1. `npm run round-trip -- --lower` (or `--check` first, when the only question is whether anything rose). When it names a key that rose, sort the rise now, from its log or `npm run round-trip -- --texts KEY`. A failing text on a page this story changed and new in its diff is coverage: record it with `npm run round-trip -- --lower --accept KEY … --reason "coverage: PAGE"`, which refuses a key that is new or at 0. A text that was there before and now fails is a regression: fix it, or send it back to the leaf that caused it. `npm run round-trip` names its saved log on its last line: grep that log, and never rerun round-trip with no edit to see another part of its output.
2. A [style tail](#style-tail), if the phase has one.

When the phase's full `verify` fails, whatever it failed on, fix it (run the generators for a stale block), run its `rerun: npm test -- …` line, commit everything, and run the full `verify` again, never `--changed` in its place. The gate takes over a full run that passed, and so does a Done item that names `verify -- --since`, with `--reuse` added; with none, each runs whole, which takes longer. In a [session build](../node_modules/story-runner/docs/session-builds.md#landing) `--land` runs the second one.

## Rebasing
<a id="rebasing-here"></a>
<!-- when: adds=rebasing-onto-main -->

- **In a run,** each phase's start baseline already holds `main` as it stood, so the phase's full `verify` shows only the phase's own errors. After a phase owner's own rebase the baseline predates the rebase, which is why it can show an error that came from `main`.
- **A session's own branch** runs `npm test -- FILE` for the files it changed and `npm run verify -- --changed` while it works. `npm run land` runs `npm run verify -- --since main`.
- **Files a tool writes:** `scripts/lib/test-doc-reads.json`, a file under `src/generated/`, a `*.generated.ts` realizer table, the round-trip ratchet.
- **Blocks a tool writes:** a grammar page's generated block (`read-by`, `grammar-rows`, a generated table's `<!-- generated: … -->` block on a cheat sheet or a stage page, less the hand-written cells of a mixed table's `hand=` columns, which are settled as hand-written), and a [generated block of the word grammar](../../docs/meta/form-tables.md#word-grammar) (`// generated: forms …` in `src/forms/word.peggy`).
- **A [stamp line](../../docs/meta/grammar-tables.md#stamps):** confirm its section again after the rebase, never pick a side.
- **The tools to rerun after the rebase:** `grammar-sets --write` and then `generate:word`, `cheat-sheet-blocks --write`, `page-readers --write`, `grammar-rows --render --write`, `realizer-tables --write`, `test-doc-reads --write FILE…`, the baseline's `--write-baseline`, `round-trip -- --lower`, and `--variants --lower` only when the branch lowered the variants' ratchet, with `--accept` again for any rise the branch had accepted.
- **A hand-written conflict over a reading or a teaching,** where keeping both sides means choosing between them, aborts the rebase as one over a rule does.

## Large rewrites
<a id="large-rewrites-here"></a>
<!-- when: adds=fence-automated-rewrites -->

- The tools whose output is committed alone: `retie-docs --write`, `rename-language --write`, a `find.mjs … --write` edit, `convert-word --all`, `peel-band --write`, `cheat-sheet-blocks --write`, a codemod.

## Ending the phase
<a id="phase-end-here"></a>
<!-- when: adds=phase-end -->

- **In step 1,** run `npm run test-doc-reads -- --write` on each test file the branch changed and commit the record alone: `npm run verify -- --since main` fails on a changed test with no current record.
- **The gate** in step 6 is the full `npm test` and `npm run verify -- --since main`.

## Same fix again here
<a id="same-fix-here"></a>
<!-- when: adds=same-fix-again -->

- Another entry in a list of allowed frames counts as one in a list of allowed keys does.

## The style tail
<a id="style-tail"></a>
<!-- when: adds=a-plan-that-lands -->

A grammar edit made mid-story, such as the sentence that settles an open decision, joins the story's style tail, one `style-editor` pass over every changed section (`npm run changed-sections -- <rev>`). When the story's grammar edits total a few sentences and add no section, whoever wrote them checks them against the [checklist](../../docs/meta/doc-style.md#checklist) in `doc-style.md`, and no `style-editor` runs.

## Resuming
<a id="resuming-here"></a>
<!-- when: adds=resuming -->

- The owner saves a fresh baseline before its first edit, unless the phase has one cluster left ([the checks and the baseline](#checks-here)).
