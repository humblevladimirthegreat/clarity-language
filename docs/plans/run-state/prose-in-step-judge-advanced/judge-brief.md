# Leaf brief: judge the Advanced agent summaries of your pages

Story `prose-in-step-judge-advanced` (read `<wt>/docs/backlog/stories/prose-in-step-judge-advanced.md`, whole, about 30 lines). Your launch prompt names your worktree `<wt>`, your pages, the files you may edit, and the file that judges each page. Start every Bash command with `cd <wt> && ` and every path with `<wt>/`; read this brief and every other file from your own worktree, never from the run worktree. Commit nothing: the phase owner commits your work.

## What to read first

- `<wt>/docs/backlog/epics/prose-in-step.md`, lines 77-97 (the verdicts and *Judging*).
- `<wt>/docs/meta/grammar-tables.md`: lines 40-46 (teaching witnesses), 68-100 (cites and verdicts, stamps), 156-191 (changing a family with rows, settling a difference: ten rules).
- Nothing else up front. Read a grammar file by the rows your pages cite (`grep -n '"PAGE.md#' FILE`, then the row), never whole. For a section, read its generated row block and its agent summary on the page, then only the prose you need to decide a cut or a verdict.
- Batch lookups: issue the greps, slices and probes that do not depend on each other in one turn (one chained command or parallel calls), not one per turn. For a page, fetch every section's row block, summary and the rows its cites name in one or two calls before judging any of it. Each turn re-reads your whole context: the Intermediate leaves lost about 0.6M to 1.2M tokens per run to chains of one small lookup per turn, `--help` calls included. Run a tool's `--help` only for a flag this brief does not name.

## The goal

Every sentence of every agent summary on your pages gets a verdict, or is cut, and each page is on its judging file's `summaries.judged`. Work a page at a time in the order your prompt lists them; for each section read its generated row block on the page (beside its summary) before judging its summary.

1. `npm run grammar-rows -- --summaries PAGE.md…` lists each summary sentence, split as the check splits it, with its verdict or none, in `<wt>/tmp/logs/grammar-rows-summaries.txt`. Quote from that list.
2. Judge each sentence against the rows and the engine, never against memory:
   - **backed:** a row that states the rule and whose witnesses prove it gets a cite quoting the sentence (the whole sentence, or a clause of it that holds the rule; the quote must lie in the sentence once whitespace, `*` and `_` are removed). The row needs a witness or a rejection, and the engine must reject each of its reject witnesses. When the engine already follows the rule but the row's witnesses do not prove it, add the witness (a `reject` that fails with the row's rejection, or an `accept`). When no row states the rule, a field can hold it, and the engine already follows it, add a row by `grammar-tables.md#changing` (a construction row states its classification key). Prefer citing an existing row over a new one, and a row that already cites the section over one that does not.
   - **noise:** the sentence states no rule: a pointer, advice on style, a gloss of what something means with no form rule in it, a default another row's sentence already states. Give one clause on why. A sentence that states a rule the engine follows and a field can hold is never noise: back it.
   - **pending:** the engine accepts what the sentence rules out, reads it another way, or no field can state the rule yet. The WHY says what the engine does instead, or which rule no field can state.
   - **Sound and singing (settled, agent decision `prose-in-step-judge-beginner-1`):** a sentence on how a form sounds, is stressed, timed or sung is noise, WHY *a rule of sound: the parser reads written forms, so no written form is ruled out*. Where the rule also fixes a written form (a letter or sequence the parser rejects, a word shape), a row backs that part as for any rule, and it is pending only when the engine differs or no field can hold it.
   - **cut:** a sentence that states something its section's prose does not teach is cut from the summary (read the section's prose to decide; the summary may state no rule the section does not teach). Cut the sentence, or the clause of it, in the page's agent summary comment; a cut sentence needs no verdict, a sentence you cut back is judged on its new text. Never reword a summary otherwise, nor the prose.
3. **The teaching witness rule** (`grammar-tables.md#teaching-witnesses`): a cite on an `allowed` construction row under an anchor none of the row's quoted cites name yet needs a teaching witness of the row in that section (an example block or inline code span there that the row's witness fills: mark that witness `{ text, teach: true }`, or add the section's example as one) or a `noTeaching` reason keyed by the anchor. The row check fails otherwise.
4. **New witnesses** are checked in one batched call for the whole leaf, `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …`, re-probing only what surprised you; a reading in one `node scripts/reading.mjs probe FILE` run.
5. **A difference** (the engine and the sentence disagree) gets a pending entry now. When a rule of `grammar-tables.md#settling` covers it, also write it up in `differences.md` (below): the owner settles it later, changing the row, the page and the engine together. You change no engine code. Where rule 1 offers both sides, say which you recommend: the earlier judging stories took the page side (the form allowed, the page saying so) wherever the form parses, reads naturally and no page gives it a cost. Before you recommend an engine-side change, run `node scripts/find.mjs` over `src` for the forms it touches and name the fixtures and tests that derive them.

## The writer

`npm run grammar-rows -- --add-verdicts YOUR_FILES… --from TSV`, one line each, tab-separated:

- `judge<TAB>PAGE`, or `judge<TAB>PAGE<TAB>FILE` when your prompt names a judging file that does not list the page in its `prose.judged`. Put the judge lines first: entries need the page judged.
- `cite<TAB>ROW<TAB>ANCHOR<TAB>QUOTE`: a cite on the literal row id; a member of a set row (`<id>.<member>`) has none, so cite the set row.
- `noise<TAB>ANCHOR<TAB>QUOTE<TAB>WHY` and `pending<TAB>ANCHOR<TAB>QUOTE<TAB>WHY`.

ANCHOR is `page.md#id`, the sentence's section. A row whose `cite` is one object, or which has no `cite`, takes the cite too: the writer makes the array, so never convert cites by hand. It skips what a file already holds, so rerun a grown TSV freely. Naming your files, a line routed to another file fails before any write, and a cite on a row no named file holds is listed as unfound (exit 1) while the rest is written. Those cites, on rows outside your files, go in `judge/cross.tsv` (below), not in your files.

## Checks, in your worktree

- `npm run grammar-rows -- --summaries YOUR_PAGES…`: no sentence without a verdict, except those waiting on a `cross.tsv` line. To see those pass too, run the writer once more on `cross.tsv` naming no files: it writes the other files in your worktree, which the owner does not commit. Say in your report that you did.
- `npm run grammar-rows -- --check` and `npm run -s lint:agent-summaries`.
- `npm run verify -- --changed --allow-generate`, once, at the end, in its own Bash call with the Bash tool's `timeout` parameter at 175000 ms, and **never piped to `tail` or `head`**: it prints its verdict line first and then at most about 22 key lines, so a tail drops the verdict (the Intermediate leaves each lost 4 to 8 calls hunting for it). These failures are expected and the owner clears them: `no verdict on a judged page` for a sentence waiting on a `cross.tsv` line you did not apply, a stale row block or stamp (`the rows changed since the stamp`, with its detail lines: `no field the block shows differs`, the quoted sentences, `confirm:`) where you added or removed a witness or a row, and a stale read-by block. Any other key line is a new error of yours to fix; after a fix, check again with `verify --changed`, never by searching `<wt>/tmp/logs/verify-last.log`. When the list ends in `... N more new`, run `npm run -s verify -- --last | grep -v -i -E 'no verdict|stamp|stale|read-by|generated|no field the block|confirm:'` exactly once to see the rest.
- Never run a `--write`, `--render --write`, `--confirm`, `npm run build` or a full `npm test`; never edit engine code (`src/parse/`, `src/interpret/`, `src/realize/`), generated blocks, or files outside your list (the uncommitted `cross.tsv` run aside).

## What you hand back

Write these under `<wt>/tmp/scratch/judge/` (create it):

- `cross.tsv`: writer lines for rows outside your files (empty if none).
- `cross-hand.md`: any other edit a file outside your list needs (a witness, a teaching mark, a `noTeaching` reason, a new row), with the file, the row id and the exact edit; omit it when there is none.
- `confirm.txt`: one `PAGE#ID` per line, each section with a generated row block whose rows gained or lost a witness or a row (yours or in `cross-hand.md`), and each section whose summary you cut.
- `pending.md`: one line per pending entry you added, `ANCHOR: what differs`.
- `differences.md`: each pending sentence a rule of settling covers: the anchor and quote, the rule's number, the forms (checked with `parse.mjs`), what the engine does now, the fixtures and tests that derive those forms, and the change to the row, the page and the engine. Omit it when there is none.

Your final message, at most 150 words: counts backed, noise, pending and cut (sentences) over your pages; whether every sentence has a verdict (with the cross lines applied); the files you edited, and any edit beyond your list; your `verify --changed` line; and any finding that changes the story (a premise that no longer holds, a design the later work needs to differ): report it and stop rather than work around it. If the context hook warns you, finish the page you are on (on a page of more than 40 sentences, the section you are on), write the hand-back files for what is done, and report `left:` (the pages and sentences not judged) and `read:` (what you read).
