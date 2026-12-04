# Grammar tables

**Status:** rows for the hooks, joins, knowing and residue families and for three files of the pilot (hinges, numeric prefixes, every-program rules). The parser runs rows at five positions and one scope; the scope stage, the reader and the solver read some rows; the rest are checked and rendered, not run.  
**Design authority:** the grammar pages under `docs/grammar/`. A row records what the engines do today, and where a page and an engine differ, the row follows the engine until the difference is ruled on.

The grammar tables are typed rows under `src/grammar/` that state, for one family of forms, what the parser accepts and rejects, how words combine, and what a combination means. Each row cites the page sentence it rests on and carries example sentences the build runs, so a page cannot reword a rule away and an engine cannot drift from its rows without a failure. This note owns what a row holds, the families that have rows, statuses, cites and verdicts, positions and scopes, the tools, and how a change to a family with rows is made. How each engine works stays in its own note: [interpreter](interpreter.md), [solver](solver.md), [realizer](realizer.md).

## What a row holds
<a id="rows"></a>

A grammar file holds literals only: `export const grammar = { … } satisfies GrammarFile;`, with no function, no call and no computed value. The type is `GrammarFile` in `src/grammar/types.ts`, and every file is listed in `GRAMMAR_FILES` (`src/grammar/index.ts`). Where no field can state a rule, the row names a function by id (a parser predicate, a solver translator), and the code stays with its engine. A rule no field holds is reported as a missing field, never worked around with code in the file.

| Part of `GrammarFile` | What its rows state |
|---|---|
| `wordRules` | What one word may carry: the part-of-speech letters and endings a feature goes on, with the rejection id for the rest |
| `constructions` | How words combine: id, shape (`word`, `partner`, `placement`, `reach`, `predicate`), slots, partner, reach, positions, the reading (`reads`), how two readings compare, status, cite and witnesses |
| `families` | What a frame family does: how it wraps what is under it, which families it composes with, its forms, its boundary cells |
| `pairExceptions`, `frameRefs` | A pair of frames that does not compose by the wraps, with its own solver templates; how a frame is named in a pair |
| `everyProgram` | The solver rules that belong to no construction (`every-program.ts`) |
| `memberEnglish` | English for the parser-set members the rows name |
| `prose` | The [verdicts](#verdicts) on the file's pages |

- **Sets.** A slot names a set from `src/grammar/sets.generated.ts`: `closed.<kind>` (closed words), `overlay.<kind>` (overlay rows) and `parser.<EXPORT_NAME>` (an exported parser inventory). A set, member or job the inventories lack fails `tsc`.
- **Set rows.** One row over a set, with a `memberId` template such as `overlay.{member}.g`, stands for one row per member. `expandRows` (`src/grammar/expand.ts`) writes them out for the check and the loaders.
- **Witnesses** (the example sentences that prove a row): `accept`, `reject`, and the pairs `same` and `differ`, which must read alike or differently. A plain reject must fail with the row's `rejection`, else with its `id` when that is a rejection id, else with any error. In a set row's pair, `{other}` stands for each member after the row's own.

## Families with rows
<a id="families"></a>

A family is a folder under `src/grammar/`, its files named by rule group, or one file; its name is the folder's or the file's (`familyOf`, `src/grammar/render-reserved.ts`). A family's rules go in one file until it passes the [file size limit](code-layout.md), and then in a folder. Each file judges the pages in its `prose.judged`.

| Family | Files | Judged pages |
|---|---|---|
| hooks | `hooks/discourse.ts`, `core.ts`, `in-clause.ts`, `joined.ts` | discourse-hooks, hooks, extra-noun-hooks, here-there, in-clause-hooks, abstract-landmarks, ranges, hook-compounds, hooked-joins |
| joins | `joins/relations.ts`, `lists.ts`, `clauses.ts`, `structure.ts`, `universals.ts`, `verbs.ts`, `list-verbs.ts` | join-relations, joins, clause-sequence, list-structure, rank-joins, set-joins, universals-domains, join-limits, named-phrases, verb-and-stance-joins, list-verbs |
| knowing | `knowing/holder.ts`, `say.ts`, `may.ts`, `core.ts`, `channels.ts`, `moods.ts` | knowing, evidentiality, holder, dated-channel, universality, usually-vs-must |
| residue | `residue/core.ts`, `contrary.ts`, `phase.ts` | residue-and-former, notional, contrary-to, mirative, already-still-yet |
| hinge | `hinge.ts` | none |
| numeric-prefixes | `numeric-prefixes.ts` | numeric-derivation, more-numeric-prefixes |
| every-program | `every-program.ts` | none (cited on [what stands](solver.md#what-stands) and the solver's rules) |

A row cited only on a meta page, such as the solver's, has no block on a grammar page; the check reads its cite on the meta page.

## Statuses
<a id="statuses"></a>

Every construction row, word rule and exception has a `status`:

| Status | Row | Needs |
|---|---|---|
| `allowed` | Something accepted, with a real reading | A cite |
| `unruled` | Something accepted with no real reading: a bare gloss, no job, or an `unsettled` reading | A cite |
| `open` | A rejection with no reading yet | A `note` saying what is missing |
| `closed` | A rejection ruled out | A `decision`: a D-id or an anchor on [design decisions](design-decisions.md) |

A cited `allowed` row (or a cited word rule) that enforces a rejection states a taught rule, so its rejection is **ruled**: `--statuses` counts it apart from the rejections with no status, and it gets no entry on the unassigned page, since it is not a spelling waiting for a reading.

A row with status `open` or `closed` is a **reservation row**. It needs a rejected witness, or `noSpelling` when the rule rejects a shape and has no form to write down. `noWord` stands in place of `rejection` when the word grammar gives no word for the spelling and so raises no rejection id. `advice` is one sentence on what to write instead, and `site` (`page.md#id`) places a row that has a note and no cite.

The reservation rows are the generated entries of [unassigned and reserved forms](unassigned-reserved.md): each family's rows render as a block under the page's section that `PLACEMENT` (`src/grammar/render-reserved.ts`) names for the family and the row's first cite. A row no key places fails the tool, so a new reservation row on a new cite needs its `PLACEMENT` key.

## Cites and verdicts
<a id="verdicts"></a>

A cite is `{ anchor: "page.md#id", quote }`. The quote must stand in the anchor's section, compared with whitespace, `*` and `_` removed, so the check fails when a page loses the sentence. A row may have several cites; the first is where the row sits, and its generated block goes beside the agent summary of that section.

Every sentence with an absolute (*always*, *never*, *only*, *every*, *no*) on a judged page has a verdict:

- **backed:** a row's cite quotes the sentence. Nothing else is recorded.
- **noise:** an entry in the file's `prose.noise`, with the anchor, the quote and one clause on why the sentence states no rule.
- **pending:** an entry in `prose.pending`: the engine accepts what the sentence rules out, or no field can state the rule yet.

A missing row is not a verdict: write the row, and the sentence is backed. A noise or pending quote is checked like a cite, so a reworded sentence loses its verdict and fails until someone judges it again. A reject witness counts against a sentence only when the parser rejects it with every word in the lexicon; one the engine accepts gets the label `accepted`.

## Positions and scopes
<a id="positions"></a>

A position is a site in the parse tree where a rule runs, the same for the parser and the hook-job pass. `POSITIONS` (`types.ts`, which gives each site) holds 16: `turn`, `sentenceStart`, `leftEdge`, `afterJoin`, `afterLinker`, `afterTopic`, `clauseStart`, `beforeVerb`, `afterVerb`, `beforeJoin`, `clauseEnd`, `listFirst`, `listLast`, `afterListJoin`, `hosted`, and the default `anywhere`. A position says nothing of a hook's job; a slot's `job` does. `PREFER_SLOTS`, where a form prefers to sit, is a separate list.

- `at` names the positions a `placement` or `partner` row runs at; the check refuses it on other shapes. `notAt` excepts positions from an `anywhere` row, `atOnly` adds a run length or a condition at one position, and `count` bounds how many of a slot a scope holds (`perLetter`, `perRole`, `distinctRoles`).
- A scope is what a partner or a count reads, from `SCOPES`: `unitList`, `clause`, `mainClause`, `listPart`, `island`, `sentence`, `talk`.

The parser reads them through one dispatcher in `src/parse/enforce-rows.ts` (`enforceAt`, `enforceScope`). Live today: a row with a `rejection` whose `at` names one of `SITED_POSITIONS` (`leftEdge`, `afterJoin`, `afterLinker`, `beforeJoin`, `clauseEnd`), and a partner whose scope is in `SITED_SCOPES` (`clause`). The opening hooks after a join or a linker are placed by the `at` and `atOnly` of `sentence.hookUnit.Hook`. A row with no `at` is not run by position, since there is no `anywhere` site yet, and the parser does not read `notAt` or `count`. A live row with a field the parser cannot read fails every parse with an error naming the row.

## Tools
<a id="tools"></a>

| Command | What it does |
|---|---|
| `npm run grammar-rows -- --check [FILE…]` | Runs every row's witnesses, pairs, cites and solver placeholders (or only the files named, by path such as `hooks/discourse.ts` or by a page their rows cite) |
| `npm run grammar-rows -- --page PAGE` | Coverage: each construction id, rejection id, class row and pair row anchored on the page, and whether a row names it. A family row's `textCites` name its text-order pairs: each `with` family, or with no `with` every family outside `except` |
| `npm run grammar-rows -- --lint [FILE…]` | Checks that the files hold literals only |
| `npm run grammar-rows -- --statuses` | Counts the rejection ids no row gives a status, apart from the ruled ones; the list goes to `tmp/logs/grammar-rows-statuses.txt` |
| `npm run grammar-rows -- --rulings` | Checks the agent rulings ledger, `src/grammar/agent-rulings.tsv` ([audited proposals](procedures/conducting.md#audited-runs)): fails on a malformed line or a target that is no row id and no `page.md#id`. Counts the unreviewed rulings by rule and mark; the list, in the audit's reading order, goes to `tmp/logs/grammar-rows-rulings.txt` |
| `npm run grammar-rows -- --prose [PAGE…]` | Each sentence with an absolute and its verdict; with no page, the judged pages. Fails on a judged page's sentence with no verdict, or a noise or pending quote the page no longer holds |
| `npm run grammar-rows -- --render [PAGE…] [--write]` | Each section's generated block beside its agent summary; fails when a block is stale, and writes them with `--write` |
| `npm run unassigned-rows -- --render`, `--write`, `--check` | The generated entries of the unassigned page: to a log, onto the page, or a check that fails when they are stale |
| `npm run unassigned-rows -- --taken FORM` | The reservation rows whose reject witnesses spell FORM (a word or a sentence) |
| `npm run grammar-sets -- --write` | Writes `src/grammar/sets.generated.ts` from the inventories; without `--write`, fails when it is stale |
| `npm run engine-diff -- --save`, `--save --reuse`, `--diff [--save] [--only parse,sub,read,solve] [--jobs N]` | Records what the parser, reader and solver give for the doc examples and their substituted sentences, then compares a later run; `--diff` exits 1 on any difference. `--jobs N` splits the substitutions and the solver over N processes (6 by default, 2 while a phase's units run); `--save --reuse` keeps a record made on HEAD with a clean tree when the tree is still clean; `--diff --save` saves the run after a zero diff. Inside a unit worktree `--diff` refuses a record not made on the worktree's fork commit; elsewhere it ends with a line naming the record's commit and how far behind HEAD it is |

The build's `grammar rows` job runs `--rulings --check --render --prose`, so a judged page's sentence with no verdict fails the build, and its `unassigned rows` job runs `--check`. The scoped `npm run verify -- --changed` runs the same three, and counts a stale block as expected when the change touches `src/grammar/` or an inventory CSV and not the page.

## Changing a family with rows
<a id="changing"></a>

For a family in the table above, a change to what the parser accepts, rejects or how a form reads is a row change, with its regenerated views in the same change:

1. Change the row: its fields, its status, its witnesses, and the cite to the page sentence that teaches the rule. The grammar-page edit lands with it, and so does the engine change when the rule is not yet read from the row.
2. Run `npm run grammar-rows -- --check FILE`, then `npm run engine-diff -- --diff` against a record saved before the change. A difference you did not mean is a bug; one you meant is the change.
3. Regenerate the views: `npm run grammar-rows -- --render --write` for the page blocks, and `npm run unassigned-rows -- --write` when a reservation row changed.

A rejected spelling's entry on the unassigned page is its reservation row. Assigning a reading removes the row or makes it `allowed` with its cite; closing one gives it `closed` and a `decision`; reopening one gives it `open` and a `note`. Each is followed by `npm run unassigned-rows -- --write`.
