---
{
  "epic": null,
  "after": [],
  "related": [
    "simplify-joins-front-joins",
    "design-search-dossier",
    "trait-tables-impact"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
A report of everything a change to some grammar rows reaches, run before the change is made: `npm run grammar-rows -- --impact NAME…`.

**Design authority:** none. Tooling only: the mode reads the rows and the docs, writes nothing tracked, and changes no form and no reading.

## Problem

A story that changes a grammar row has to list everything else the change reaches: the sections that teach the row, the doc examples that use it, other families whose witnesses use it, the links into those sections, the reservation rows and design decisions near it, and the generated views to refresh. Today the story's author writes that list by hand. The *Pages:* and *Code:* paragraphs of `simplify-joins-front-joins` are such a list, and nothing checks it.

All the facts are already in the rows and in existing tools: each row's cites, its witnesses and construction ids, `find.mjs --construction`, `page-refs`, and the rejection rows with their `decision`. No tool gathers them into one list.

## Goals

1. `npm run grammar-rows -- --impact NAME…` prints what a change to the named rows reaches, before any edit is made.
2. A story that changes a row builds its page and code list from that report.

## Design

**Input.** Each NAME is one of three things:

- a construction id;
- an id prefix ending in `*`, as `find.mjs --construction` takes it;
- a grammar file, named as `--check` names one (`joins/…ts`), which selects every row in that file.

The **rows in view** are the rows of `expandRows` over `GRAMMAR_FILES` that some NAME matches, member rows included. The mode reads the expanded rows and never the hand-written field layout, so the changes the epic `trait-tables.md` makes inside `src/grammar/` leave it working. A NAME that matches no row is an error that names it. Comparing a draft branch's rows against `main` is outside this story.

**The report.** It is a report and never fails. A list past about 30 lines goes to `tmp/logs/grammar-rows-impact.txt`, as the other modes' long lists do. Its sections, in order:

1. **Rows in view:** each row's id, file, status and first cite.
2. **Teaching sections:** every anchor a row in view cites, from each of its cite fields, grouped by page. A section whose generated block shows a row in view is marked: after the change, that section needs `--confirm` (`grammar-tables.md`, *Section stamps*).
3. **Doc examples:** for each page and section, the number of examples whose parse uses a construction id of a row in view. The count comes from `find.mjs --construction` over the grammar pages and `src/spec/fixtures/`. The section also prints the exact `find.mjs` command that lists those examples, and its `--from REV` form for rewriting them after the change. Ageben text the search does not walk (such as the wizard game's fixed lines) is named as *not searched*, so a short list never reads as a full one.
4. **Rows with no example:** each `allowed` construction row in view whose id no doc example uses.
5. **Other rows reached:** each row outside the view that has a witness whose parse uses a construction id in view, grouped by file and first cite. These are the families a change reaches through their witnesses, as a join change reaches the restrictor and comparative rows.
6. **Links in:** for each teaching section, the number of references `page-refs` finds, grouped as grammar page, cheat sheet, recipe page and other, with the `page-refs` command that lists them.
7. **Rejections and decisions:** each rejection row in view, or in a file of a row in view, with its status. A `closed` row shows its `decision` anchor.
8. **Generated views:** each regeneration step that applies (the steps of *Changing a family with rows* in `grammar-tables.md`, plus `realizer-tables`, `cheat-sheet-blocks` and `grammar-exceptions`). Each step shows the row and field that make it apply. The owner finds which fields each generator reads from that generator's own source, and states that rule in the mode's help.
9. **Engine tables:** each hand-written engine table (`src/parse/scope-profiles.ts`, `src/parse/boundaries.ts`, `src/parse/discourse-slots.ts`) that has an entry for a family in view. These are named by file and family only, and marked *hand-written*. Story `trait-tables-impact` of the epic `trait-tables.md` names the exact cells once those tables are derived.

**Where it lives.** The logic goes in a module of its own under `scripts/lib/`, which `scripts/grammar-rows.ts` calls, following the size limits of `code-layout.md`.

**Checking it against hand-written lists.** Before stories rely on the report, compare it with two lists a person wrote, and sort every difference.

- **The join rows.** Run `--impact` on the files under `src/grammar/joins/` and compare the result with the *Pages:* and *Code:* paragraphs of `simplify-joins-front-joins`. Sort each item the paragraphs name and the report lacks as one of:
  - *new form*: the page or file is there because of something today's rows do not hold yet: a new construction, a new spelling, or a spelling rule (as `-l-` on standalone joins brings in `phonotactics.md`). No report on today's rows can find these.
  - *miss*: today's rows reach it, and the report should have named it.

  An item the report names and the paragraphs lack is either *noise*, which the report should not have named, or a *possible omission* from that story's list. Write each possible omission down as a follow-up naming `simplify-joins-front-joins` (`backlog.md`, *Follow-ups*).
- **One landed story.** Pick a story from `docs/backlog/done/` whose merge changed grammar rows. Run `--impact` on the rows it changed, as they stand today, and compare the result with the grammar pages its merge commit changed. Sort each difference as one of:
  - *drift*: the row was renamed, moved or changed after the merge, so today's rows are not the ones the story changed. Check with `git log` on the row's grammar file since the merge.
  - *unrelated edit*: the merge changed the page for a reason other than the row change, such as a wording pass, a link, or another Done item. Judge it from that page's diff in the merge.
  - *new form*, as above.
  - *miss*, as above.

  Only a *miss* or *noise* calls for a change.

The handoff lists each difference with its sort and a one-line reason.

- **Fix a miss or noise** in the report when the rows hold what the fix needs.
- **Name a miss the rows cannot reveal** in the mode's help, as a kind of thing the report does not see.
- **New forms** are always outside the report. The mode's help says so in one sentence: the report lists what today's rows reach, and the pages and code a new construction, a new spelling or a spelling rule brings in are still the author's to list.

**What `planning.md` says depends on the result.** After the fixes, a miss can be left that the owner could neither fix nor name as a kind of thing the report does not see.

- **If no such miss is left,** `planning.md` says a story that changes a row starts its page and code list from `--impact`, and adds what the new forms bring in by hand.
- **If one is left,** `planning.md` names `--impact` only as a cross-check on a hand-written list, and the handoff says which misses keep it there.

Either way, `planning.md` carries the same sentence as the help about new forms.

## Definition of Done

- `npm run grammar-rows -- --impact NAME…` takes a construction id, an id prefix ending in `*`, or a grammar file. It selects the matching rows of `expandRows` over `GRAMMAR_FILES`, and fails on a NAME that matches no row.
- The report prints the rows in view, with id, file, status and first cite.
- The report prints the teaching sections by page, marking each section whose generated block shows a row in view.
- The report prints the doc example counts by page and section, from the grammar pages and `src/spec/fixtures/`. It also prints the `find.mjs` command that lists those examples, its `--from REV` form, and each kind of Ageben text it does not search.
- The report prints the `allowed` construction rows in view that no doc example uses.
- The report prints the rows outside the view whose witnesses use a construction id in view.
- The report prints the links into each teaching section, grouped as grammar page, cheat sheet, recipe page and other, with the `page-refs` command.
- The report prints the rejection rows in view or in their files, with each status, and each `closed` row's `decision` anchor.
- The report prints each regeneration step that applies, with the row and field that make it apply. The mode's help states which fields trigger each step.
- The report names each hand-written engine table that has an entry for a family in view, marked *hand-written*.
- The report never fails, and a list past about 30 lines goes to `tmp/logs/grammar-rows-impact.txt`.
- A test holds each report section on the rows of one grammar file.
- The comparison with `simplify-joins-front-joins`' *Pages:* and *Code:* paragraphs is in the handoff, each difference sorted as *new form*, *miss*, *noise* or *possible omission*, with a one-line reason.
- Each *possible omission* from `simplify-joins-front-joins`' list is written down as a follow-up naming that story.
- The comparison with one landed story's merge is in the handoff, each difference sorted as *drift*, *unrelated edit*, *new form*, *miss* or *noise*, with a one-line reason.
- Each *miss* and *noise* the rows hold enough to fix is fixed, and each *miss* they cannot reveal is named in the mode's help as a kind of thing the report does not see.
- The mode's help says that the report lists what today's rows reach, and that the pages and code a new construction, a new spelling or a spelling rule brings in are the author's to list.
- `grammar-tables.md` *Tools* has a bullet for `--impact`.
- `grammar-tables.md` *Changing a family with rows* begins with running `--impact` on the rows to be changed.
- `planning.md` *How a story is built*, beside *Measured breakage*, says what the comparisons support, by the rule of *What `planning.md` says depends on the result* above: either that a story which changes a row starts its page and code list from `--impact`, or that `--impact` is only a cross-check on a hand-written list, with the handoff naming the misses that keep it there. Either way it carries the help's sentence on new forms.
- `npm run verify -- --changed` passes.
