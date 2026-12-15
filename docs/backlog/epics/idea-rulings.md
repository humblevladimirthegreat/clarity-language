# Idea rulings: settle the agent-written language ideas on their rows

**Status:** READY, 2026-12-15. Written at the user's request of 2026-12-15 from the thirteen language ideas under `docs/backlog/ideas/agent-created/`, each now a story of this epic and deleted as an idea. User decisions, 2026-12-15: the epic is audited; one story per idea, with `knowing-frames-rulings.md` split by grammar page; each ruling lands on its grammar row with the page and the engine changed to match; each story adopts its idea's recommendation where one is given; only the `oem` range reading (`rulings-newcomer-leftovers`), where the restrictive-relative lesson moves (`rulings-restrictive-relative`), and what the audited-runs blocking list keeps are left to the user, as open decisions on those stories.
**Related:** [settling a difference](../../meta/grammar-tables.md#settling), [changing a family with rows](../../meta/grammar-tables.md#changing), [audited epics](../../meta/procedures/conducting.md#audited-runs), [`src/grammar/agent-rulings.tsv`](../../../src/grammar/agent-rulings.tsv), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [solver.md](../../meta/solver.md#adding-a-row), [realizer.md](../../meta/realizer.md), [rewriting examples](../../meta/procedures/read-ageben.md#rewrite-examples).
**Design authority:** the forms and readings each story names under its items, and only those: what the parser accepts or rejects, what the reader and the solver read, the realizer's canonical choices, and the twelve *walk* hook compounds' spellings. No other form or reading changes.
**Decisions:** audited

## Problem
<a id="problem"></a>

Agents running other stories logged differences between a grammar page and an engine, and questions a page leaves open, as ideas, each with options and most with a recommendation. While they stay ideas, a learner who copies a page's form can be refused by the parser, or accepted with a reading the page denies, and the solver leaves taught sentences with no reading.

## Goals
<a id="goals"></a>

- Every item of every story is settled on its grammar row ([settling a difference](../../meta/grammar-tables.md#settling), rules 1 to 10), with the grammar page and the engine changed in the same change.
- Each ruling the phase owner makes is logged for the user's audit of the grammar ([the rulings ledger](../../meta/procedures/conducting.md#audited-runs)).
- The solver reads each taught sentence a story names, so `npm run sweep` lists none of them as `noRow`.

## Non-goals
<a id="non-goals"></a>

- Moving `reply.ts`, the solver or the wizard onto the realizer, a non-goal of the plan that built the realizer and still the user's call; no story here plans it.
- The two absolutes of `usually-vs-must.md#how-things-work` a knowing-frames audit judged noise: *a definition needs no channel*, and *write it on a closed fence with `thewum`* (`'zuam geyel gwozeduyol thewum blarl zeyer veduyol.'` is accepted). A difference only if the page means it as a rule; no story takes it up.
- Ideas that are not language rulings: `helper-summaries-effect.md` stays an idea (it needs a paid run), and the four tooling ideas moved to `lean-tests.md` and `hygiene.md`.

## Design
<a id="design"></a>

### How a ruling lands
<a id="how-a-ruling-lands"></a>

Each story's items are settled by the ruling rules of [audited epics](../../meta/procedures/conducting.md#audited-runs) (`page-wins`, `rule-covers`, `no-reading`, `loosen-page`, `precedent`, and the four review-later kinds), each applying the settling rules of [settling a difference](../../meta/grammar-tables.md#settling) it names. Each item below names the rule its idea expected and the settling rules it applies; the phase owner confirms the rule or changes it, and a changed rule is logged as the ruling.

- **On the row.** A ruling changes the row (its fields, status, witnesses and cite), the grammar page that teaches it, and the engine where the rule is not yet read from the row, with the regenerated views, by the five steps of [changing a family with rows](../../meta/grammar-tables.md#changing). A new rejection with a reason beyond *no reading yet* also gets a `design-decisions.md` entry; a newly reserved spelling gets its reservation row and `npm run unassigned-rows -- --write`.
- **A solver row** is written per [adding a row](../../meta/solver.md#adding-a-row): its anchor, its fixture with a question for each taught sentence, its table line, and `npm run sweep -- --diff` showing only its own `noRow` cleared. A row that adds a predicate or an inference is review-later, so its ruling is a ledger line.
- **The ledger.** Each ruling that is not autonomous is one line of `src/grammar/agent-rulings.tsv`, in the commit of the cluster that carries it out, marked *flagged*, *load-bearing* or *tentative* by the audited-runs rules; a tentative line's note names its tripwire.
- **A recommendation is adopted.** Where an item gives a recommendation, the story adopts it; the phase owner departs from it only when a tripwire fires or a probe shows the premise is false, and then takes the other option by the audited-runs rules and logs why.
- **Measured breakage.** Each item that rejects or respells a form gives the count of doc examples it breaks, measured on 2026-12-15 with the `find.mjs` query it names. The owner measures again before the change and rewrites more than 5 broken examples with `find.mjs`, per [rewriting examples](../../meta/procedures/read-ageben.md#rewrite-examples).

### What stays the user's
<a id="blocking"></a>

The audited-runs blocking list holds in every story: weaker checks (changing or deleting a row's witness so it passes, loosening a test, an allowlist entry), scope, spending, public surface, process, maintainability (a dependency, or a format change that removes or changes what other code reads), language identity (phonology, orthography, singability, or what a feature of [purpose.md](../../grammar/purpose.md) does, or a test of [feature-criteria.md](../../meta/feature-criteria.md)), and overriding the user (against a `design-decisions.md` entry or a design goal). None of the items as written meets one; an owner who finds one does parks the story with it as an open decision. The two items left to the user now are open decisions on their stories, `rulings-newcomer-leftovers` (the `oem` range reading) and `rulings-restrictive-relative` (where the lesson moves), which keeps each of those stories from being ready until the user settles it, and holds no other story back.

### Checks for every story
<a id="checks"></a>

Every story's Definition of Done ends with these, besides its own items:

- `npm run engine-diff -- --diff` against a record saved at the story's start (`--save`) shows only the differences its rulings name.
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads the story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, each section whose stamp a ruling broke confirmed (`grammar-rows -- --confirm`).
- `npm run verify -- --changed` passes.

### The stories
<a id="stories"></a>

| Story | From the idea | Pages |
|-------|---------------|-------|
| `rulings-knowing` | `knowing-frames-rulings.md` items 1 to 3 | knowing.md, evidentiality.md (anchor) |
| `rulings-dated-channel` | items 8 to 10 | dated-channel.md |
| `rulings-evidentiality` | items 4 and 5 | evidentiality.md |
| `rulings-holder` | items 6 and 7 | holder.md |
| `rulings-notional` | item 25 | notional.md |
| `rulings-residue-former` | items 11 to 13 | residue-and-former.md |
| `rulings-mirative` | items 20 to 24 | mirative.md |
| `rulings-contrary-to` | items 14 to 19 | contrary-to.md |
| `rulings-already-still-yet` | items 26 and 27 | already-still-yet.md |
| `rulings-permission-consent` | items 28 and 29 | permission-consent.md |
| `rulings-ability-quality` | `ability-quality-solver-row.md` | can-and-cant.md |
| `rulings-clause-lists` | `clause-list-gaps.md` | joins.md, scope-islands.md, set-joins.md |
| `rulings-time-landmarks` | `time-landmarks-and-as-of-hosting.md` | hooks.md, hooked-joins.md, as-of.md |
| `rulings-between-pair` | `between-pair-a-rule.md` | hooks.md, in-clause-hooks.md, same-role-words.md, hooked-joins.md |
| `rulings-linker-start` | `linker-no-sentence-before.md` | sentence-linkers.md, word-reach.md |
| `rulings-bl-span` | `bl-span-body.md` | clause.md, spans.md, predication.md |
| `rulings-realizer-places` | `realizer-reads-rows-rulings.md` | locative-relations.md, spans.md, questions.md, topic.md |
| `rulings-walk-hooks` | `walk-hook-compounds-and-english-labels.md` | hook-compounds.md, english.md, joins-hooks.md |
| `rulings-restrictive-relative` | `dependents-restrictive-relative.md` | dependents.md, pronouns.md |
| `rulings-newcomer-leftovers` | `newcomer-rewrite-leftovers.md` | ranges.md, open-ranges.md, and the side findings' pages |
| `rulings-round-trip-residue` | `reading-realizer.md` | the pages its failures cite |
| `rulings-checkpoint-order` | `checkpoint-path-order.md` | stage pages' front matter, drill-generation.md, learning-levels.md |

The `knowing-frames-rulings.md` items keep their numbers (1 to 29) in their stories. They were gathered from the run-state files of the batch that wrote the knowing and residue rows (`git show 6b298cbf:docs/proposals/run-state/grammar-tables-knowing-frames/FILE`), whose rows follow the engine wherever page and engine differ. Its counts: 29 items, 16 of them solver gaps (the parser accepts a taught sentence and the solver has no row for it, kept as `noRow` pair rows until a ruling builds the row). Repro lines run `node scripts/parse.mjs --check-lexicon` (a form and its gloss or error) or `node scripts/reading.mjs probe` (a verdict line).

Stories that share an engine rule run in order (`after`): the offset rule of `rulings-dated-channel` before the forecast of `rulings-evidentiality`, the holder seam of `rulings-holder` before `rulings-notional`, MIRATIVE's solver row in `rulings-mirative` before the contrary-to pair with it, the time landmarks of `rulings-time-landmarks` before the one landmark store of `rulings-between-pair`, and the canonical places of `rulings-realizer-places` before `rulings-round-trip-residue`.

## Open decisions

None.
