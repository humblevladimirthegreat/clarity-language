# Idea rulings: settle the agent-written language ideas on their rows

**Status:** READY, 2026-12-15. Written at the user's request of 2026-12-15 from the thirteen language ideas under `docs/backlog/ideas/agent-created/`, each now held by a story of this epic and deleted as an idea. User decisions, 2026-12-15: the epic is audited; one story per idea, with `knowing-frames-rulings.md` split by grammar page; each ruling lands on its grammar row with the page and the engine changed to match; each story adopts its idea's recommendation where one is given; only the `oem` range reading, where the restrictive-relative lesson moves, and what the audited-runs blocking list keeps are left to the user, as open decisions on `rulings-user-decisions`. *User decision*, 2026-12-15: the 22 stories first written are consolidated into five, grouped where they share files. *User decision*, 2026-12-15: `checkpoint-path-order.md` moves out of `rulings-pages-and-data` into a story of its own at effort `high`, `rulings-checkpoint-order`, since its ruling is settled and the rest of that story needs `xhigh`. *User decision*, 2026-12-17: `rulings-realizer` is split into seven stories, so the stories waiting on its page rulings start once `rulings-realizer-places`, `rulings-realizer-gaps` and `rulings-realizer-doc-residue` land; the four `rulings-realizer-variants-*` stories, one per set of round-trip keys, come after `forms-by-id` and `engine-follow-ups-2026-12-16`. *User decision*, 2026-12-17: the variant round trip's failures are worked by cause, in three stories of this epic (`rulings-realizer-labels`, `rulings-realizer-unread-forms`, `rulings-realizer-placement`) and two of `engine-gap-classes.md`, and the four `rulings-realizer-variants-*` stories keep only the failures no cause story takes ([realizer failures by cause](#realizer-causes)).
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

The audited-runs blocking list holds in every story: weaker checks (changing or deleting a row's witness so it passes, loosening a test, an allowlist entry), scope, spending, public surface, process, maintainability (a dependency, or a format change that removes or changes what other code reads), language identity (phonology, orthography, singability, or what a feature of [purpose.md](../../grammar/purpose.md) does, or a test of [feature-criteria.md](../../meta/feature-criteria.md)), and overriding the user (against a `design-decisions.md` entry or a design goal). None of the items as written meets one; an owner who finds one does parks the story with it as an open decision. The two items left to the user now are the open decisions of one story, `rulings-user-decisions` (the `oem` range reading, and where the restrictive-relative lesson moves), which keeps that story from being ready until the user settles both, and holds no other story back.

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

Fifteen stories, each grouping ideas whose work shares files, so no two stories read the same pages and engine code twice. Each story's body holds its ideas' content, a section per idea, and names the order its sections are worked in.

| Story | From the ideas | Pages and code |
|-------|----------------|----------------|
| `rulings-knowing-frames` | `knowing-frames-rulings.md` (all 29 items, a section per page), `ability-quality-solver-row.md` | knowing.md, evidentiality.md, holder.md, dated-channel.md, residue-and-former.md, contrary-to.md, mirative.md, notional.md, already-still-yet.md, permission-consent.md, can-and-cant.md; the stance rows, `scope-profiles.ts`, the solver's frame translation |
| `rulings-hooks-and-joins` | `time-landmarks-and-as-of-hosting.md`, `between-pair-a-rule.md`, `bl-span-body.md`, `clause-list-gaps.md`, `linker-no-sentence-before.md` | hooks.md, in-clause-hooks.md, same-role-words.md, hooked-joins.md, as-of.md, clause.md, spans.md, predication.md, joins.md, sentence-linkers.md, word-reach.md; `src/parse/resolve.ts`, `mark-context.ts`, the clause-list solver rows |
| `rulings-realizer-places` | `realizer-reads-rows-rulings.md` | the six places' pages (locative-relations.md, spans.md, questions.md, topic.md); the rows' `prefer`, `OPENING_ORDER` |
| `rulings-realizer-gaps` | `reading-realizer.md` (the open entries of `realizer.md#gaps`) | role-parts.md, special-values.md, dated-channel.md, can-and-cant.md; the reader, `equal.ts` |
| `rulings-realizer-doc-residue` | `reading-realizer.md` (the doc examples' round trip) | the pages the doc trips' failures cite; `src/realize/`, `src/round-trip/`, `equal.ts` |
| `rulings-realizer-labels` | `reading-realizer.md` (the variants' failures from the realizer's own leaf labels) | number-markers.md, special-values.md, proper-names.md; `src/realize/numbers.ts`, `frames-number.ts`, `details.ts`, the glosser's labels |
| `rulings-realizer-unread-forms` | `reading-realizer.md` (the variants' forms no page reads) | questions.md, pronouns.md, speech-moves.md and their pages; the parser's rejections, the reader |
| `rulings-realizer-placement` | `reading-realizer.md` (the variants' placement failures) | extra-noun-hooks.md, ranges.md, joins.md; `src/realize/details-place.ts`, `body-order.ts`, `claim.ts` |
| `rulings-realizer-variants-speech` | `reading-realizer.md` (the variants' speech and discourse keys) | speech-moves.md and its pages, discourse-hooks.md, sentence-linkers.md; `src/realize/`, `equal.ts` |
| `rulings-realizer-variants-hooks-spans` | `reading-realizer.md` (the variants' hook and span keys) | spans.md, hooks.md, relations.md and their pages; `src/realize/`, `equal.ts` |
| `rulings-realizer-variants-members-numbers` | `reading-realizer.md` (the variants' list-member, number and stand-in keys) | plurality.md, numbers.md, stand-in-vowels.md, restrictors.md and their pages; `src/realize/`, `equal.ts` |
| `rulings-realizer-variants-claims-frames` | `reading-realizer.md` (the variants' claim, frame and shared keys, and every other key) | clause.md, knowing.md, intention.md, causation.md, joins.md, comparatives.md and their pages; `src/realize/`, `equal.ts` |
| `rulings-pages-and-data` | `newcomer-rewrite-leftovers.md` (its side findings), `walk-hook-compounds-and-english-labels.md` | the side findings' pages, hook-compounds.md, english.md, `data/lexicon-compounds.csv` |
| `rulings-checkpoint-order` | `checkpoint-path-order.md` | drill-generation.md, learning-levels.md, stage pages' front matter, the readers of `checkpoint.path` |
| `rulings-user-decisions` | `newcomer-rewrite-leftovers.md` (its `oem` question), `dependents-restrictive-relative.md` | ranges.md, open-ranges.md, dependents.md, pronouns.md |

The `knowing-frames-rulings.md` items keep their numbers (1 to 29) in `rulings-knowing-frames`. They were gathered from the run-state files of the batch that wrote the knowing and residue rows (`git show 6b298cbf:docs/proposals/run-state/grammar-tables-knowing-frames/FILE`), whose rows follow the engine wherever page and engine differ. Its counts: 29 items, 16 of them solver gaps (the parser accepts a taught sentence and the solver has no row for it, kept as `noRow` pair rows until a ruling builds the row). Repro lines run `node scripts/parse.mjs --check-lexicon` (a form and its gloss or error) or `node scripts/reading.mjs probe` (a verdict line).

### Realizer failures by cause
<a id="realizer-causes"></a>

A round-trip failure is filed under its reading's first part key, so one key gathers failures of several causes (`edge:force` holds every question's), and a story per key settles one cause trip by trip. So the variants' failures are worked by cause first. On 2026-12-17 (`npm run round-trip -- --variants --detail gap:noRule gap:noSpell different gap:noParse`), the 295 failed variant trips fell under these causes, counted by each trip's reason:

| Cause | Trips | Story |
|-------|-------|-------|
| **The realizer's own leaf labels.** It writes number leaves (`leafOf`, `stanceLabel`, `numberStanceGloss`) and titled phrases (`taking-turns.named`, `NAME[z-and \| …]`) from tables of its own, beside the glosser's (`src/parse/morph-gloss-labels.ts`, `src/parse/gloss-leaf-number-label.ts`). A shape the glosser labels and its table lacks is `noRule`, and a label the two write differently does not spell. | about 119 | `rulings-realizer-labels` |
| **Forms no page reads.** The parser accepts a fill-ask blank under an act that is not a question, a resume pronoun with nothing to resume, and an act word with no claim, and the realizer has nothing to write. | about 61 | `rulings-realizer-unread-forms` |
| **Placement.** `extraNounDetail` writes an extra-noun hook only after a host part, and the realizer places some words where the parser attaches them to something else (an `/h/` word right after a rank-join list, a `/ɡ/` adjective after the verb). | about 67 | `rulings-realizer-placement` |
| **Nested content with no writer.** A clause, a clause join or a span inside another part. | about 27 | `gap-classes-realizer-writers` (`engine-gap-classes.md`) |
| **An act word's scope.** An act word written before a clause join is read into the join's first member. | 12 | `gap-classes-short-replies` (`engine-gap-classes.md`) |
| **The rest.** | about 10 | the four `rulings-realizer-variants-*` stories, by key |

The 11 variants that read the same as their original are the role-pointer entries of `realizer.md#gaps`, which `rulings-realizer-gaps` rules. The four `rulings-realizer-variants-*` stories run after this epic's three cause stories, and each takes only the failures under its keys whose cause no other story takes. `rulings-realizer-doc-residue` is unchanged: the 20 doc trips it settles fall under the same causes, but it gates other work and runs first.

## Open decisions

None.
