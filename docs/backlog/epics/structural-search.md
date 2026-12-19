# Search by what was claimed

**Status:** READY, 2026-12-19. Written from the idea of 2026-11-13 at the user's request. Decided 2026-11-13: the search is a surface over the shared interpreter; its record is the interpreter's reading and its matching is the interpreter's matcher (`ask`), so this epic keeps only what a person sees and chooses. Decided 2026-12-02 in `shared-interpretation.md` (user, decisions 6 and 7): a heading names a standing, read by the shared standing table, so the search adds no frame rule of its own; the condition of *only if* is `supposed` and its outcome `conditional`, *no longer* is the `former` mode, and a command is `directed`, each its own heading. User decision (2026-12-19), structural-search.md, decision 2: (b), and `infer` on as well (a query term matches one member of a stated *and* list, and a closed *every K* holds of each K), each widened or inferred match labelled. User decision (2026-12-19), structural-search.md, decision 3: (a) Ageben queries only. User decision (2026-12-19), structural-search.md, decision 1: (a). Every result stays explainable by two readings; (b) can follow as its own epic once real searches show the need. User decision (2026-12-19), structural-search.md, decision 4: (c). Learners are on the site, and the grammar's examples give the grouped view a real corpus on day one; the command line comes with the core either way, as the CLI's `ask`.
**Related:** the matcher [ask.ts](../../../src/interpret/ask.ts) and [match.ts](../../../src/interpret/match.ts), with its `widen` and `infer` switches ([matching](../../meta/interpreter.md#matching)); `standingOf` and `commitment` in [standing.ts](../../../src/interpret/standing.ts) ([standing](../../meta/interpreter.md#standing)); `evidenceOf` in [evidence.ts](../../../src/interpret/evidence.ts); `inForce` in [in-force.ts](../../../src/interpret/in-force.ts); the interpreter CLI [cli.ts](../../../src/interpret/cli.ts) and its `ask` command; the browser entry [browser.ts](../../../src/interpret/browser.ts) ([browser entries](../../meta/code-layout.md#browser-entries)); the doc example reader [examples.ts](../../../src/find/examples.ts); the Inspect page [inspect.md](../../grammar/inspect.md) and its `GlossViewer`; grammar pages [questions](/questions), [fill-ask roles](/fill-ask-roles), [knowing](/knowing), [evidentiality](/evidentiality), [holder](/holder), [pronouns](/pronouns), [topic](/topic), [comparatives](/comparatives), [measures and percent](/measures-and-percent), [compounds](/compounds).  
**Areas:** `engine`, `tooling`  
**Parallel:** yes  
**Design authority:** *none* (tooling: it adds no form and changes no reading; the one matcher rule it adds, in `structural-search.md#numbers`, follows what [comparatives](/comparatives) already says).

## Problem

Word search matches words. It cannot tell a claim from a denial, a question, a supposition, or a quote that uses the same words. A search for *the drug causes harm* also returns *the drug does not cause harm*, *does it cause harm?*, *if it caused harm…*, and *critics say it causes harm*. The reader sorts them by hand.

Word search also misses sentences that are about a thing without naming it (*it bit him*), and it cannot answer *who paid whom*, because it has no idea of roles.

Ageben marks all of this in its grammar, and each sentence has one parse. The construction search (`find.mjs`) uses that to find doc examples by the rules they use. Nothing yet searches a text by **what it says**.

## Goals

- A person types an Ageben question or statement and gets back every clause of a text whose reading the query's fits, **grouped by how the clause is put forward**: asserted, denied, asked, supposed, told by a source, held by a holder, and so on.
- Every result can be explained by pointing at two readings: no AI takes part in matching, nothing is ranked, and a field the sentence does not state is shown as *not stated*, never guessed.
- It runs in two places on the site: over the passage pasted on the Inspect page, and over every Ageben example in the grammar.

## Non-goals

- **Ranking by relevance.** A sentence matches or it does not. Results are grouped and ordered by place in the text.
- **Paraphrase.** The same idea in other roots is another tree. WordNet near-synonyms are left out (decision 2).
- **English, as text or as query.** The search reads Ageben and is asked in Ageben (decisions 1 and 3): no translation at index time, no English helper turning English into a query, and no form for picking roots.
- **Absence queries** (*every plan with no stated sake*). `ask` filters on frames a path carries; a filter on a frame a path lacks is a matcher change this epic does not make.
- **A new command-line tool.** The interpreter CLI's `ask` is the command line (decision 4); it gains the grouped view, and no parallel script is written.

## Design

### What a result is
<a id="result"></a>

The search is a function over the interpreter, in a new browser-safe module (`src/search/`, reached through a browser entry, no Node API): a query text and one or more **passages** in, a grouped result out. A passage is one log: the query is read against it with `readQuestion`, so its pronouns bind to the passage's terms, and asked with `ask` with **`widen` and `infer` on** (decision 2). The search adds no matching rule and no frame rule of its own; every heading, filter and count below is read from what `ask`, `standingOf`, `commitment`, `evidenceOf` and `inForce` return.

Each match is shown with:

- the clause it matched, with its place in the passage (sentence and turn);
- the **answer**: for a fill question, the term each blank binds; for a yes/no question, whether any match exists and under which headings;
- the **steps** of its standing, outermost first, in the words of the heading;
- its **evidence**, from `evidenceOf`: each item's channel, strength, source and hand, or *not stated*;
- whether it is **in force** or `former`, from `inForce`;
- each **switch** it went through (`Match.switches`), shown as a label on the match (*matched on the compound's head*, *matched one member of the list*, *from every K*), never silently.

A sentence of the passage that the interpreter does not read (its `parse` or `beyond` outcome) is listed under **Not read**, with what was not read, so a silent miss never looks like *no match*.

### Headings
<a id="headings"></a>

A heading is a standing ([standing](../../meta/interpreter.md#standing)). For each match:

- **Asserted** when `commitment` gives the speaker `yes`; **Denied** when it gives `denial`.
- Otherwise the steps that hold it back, outermost first: an owner step reads *told by X* (a sourced report, a quote) or *held by X* (a holder's view), and a mode step names its mode (asked, directed, supposed, conditional, possible, aimed, former, ruled, scoped). *Denied, told by Ana* is an owner step then a `denied` step.
- **Not settled** for a path with an unsettled pair, or a frame no standing row holds. Such a match is never filed under *Asserted*.

Headings come in this order: Asserted, Denied, then the rest in the order of `Mode` in `standing.ts` (an owner heading before the mode headings beneath it), and Not settled last. Within a heading, matches follow their place in the passage. Evidence is a label on the match, not a heading of its own: an unsourced hearsay channel is no step, so *I heard that Sam paid her twice* is Asserted, labelled *by hearsay*.

### Filters and counts
<a id="filters"></a>

- **Source and holder.** *Only what someone saw first-hand* keeps the matches whose `evidenceOf` gives that channel and hand; *only what Ana believes* asks `commitment` with Ana's holder as the owner. Both are exact.
- **Shape.** A query that carries a frame (*if ?, X*; a plan; a list) keeps only paths that carry that frame, as `ask`'s question filters already do. The search exposes this; it builds no filter of its own.
- **Counts.** Each heading shows its number of matches; below the results, a tally by owner (who holds the claim), by hand (first-hand against by report), and in force against `former`.

### The worked example
<a id="worked-example"></a>

Query *who paid Ana?* over this passage (shown in English; the test is in Ageben, built from the cues by [read-ageben.md](../../meta/procedures/read-ageben.md)):

1. *Sam paid Ana yesterday.*
2. *Ana says Lee never paid her.*
3. *If Kim pays her, Ana will leave.*
4. *I heard that Sam paid her twice.*
5. *Ana paid Sam.*

| Heading | Steps | Answer | From |
|---------|-------|--------|------|
| Asserted | none | Sam | 1 |
| Asserted, by hearsay (a label from `evidenceOf`) | none | Sam | 4 (*her* resolved to Ana) |
| Denied, told by Ana | owner Ana, then `denied` | Lee | 2 |
| Supposed | `supposed` | Kim | 3 |

Sentence 5 does not appear: the roles are reversed. This table, from the Ageben passage, is the search's acceptance test.

### Numbers as values
<a id="numbers"></a>

The matcher compares a number with a number of the same value and kind today. A query that compares (*more than 5 km*, *at most 3*, *between 2 and 4*) does not fit a stated value (*7 km*). Under `infer`, `ask` gains one rule: a query term whose degree or measure is a comparison against a value fits a target term whose stated value, in the same unit and kind, meets it, and the match names `infer`. The comparison means what [comparatives](/comparatives) and [vague amounts](/vague-amounts) say it means; a vague amount (*a few*, *many*) fits nothing by this rule, since it states no value. The rule is the matcher's, so every host with `infer` on gets it, and [matching](../../meta/interpreter.md#matching) states it.

### Where it runs
<a id="surfaces"></a>

- **The interpreter CLI.** `ask` gains a flag that prints the grouped view of a log (headings, answers, labels, counts) in place of the flat match list. It is how a phase owner proves the core before any page exists.
- **The Inspect page.** A search box under the `GlossViewer`, over the pasted passage: the query is typed in Ageben, and the results show under their headings, each with its clause highlighted in the passage.
- **The grammar's examples.** The same box can search every Ageben sentence example in the grammar instead of the pasted passage. A build-time data loader collects them with the doc example reader, each example span one passage, with its page and section anchor; a match links to the example's section. Whether the loader ships text the browser reads on the first search or ships readings is chosen by measured payload and load time, recorded in the handoff. It adds no page and no sidebar entry: the box lives on the Inspect page.

A meta page, `docs/meta/structural-search.md`, owns the design above once it is built (headings, labels, filters, the corpus), with its row in `AGENTS.md`'s editor notes table; [matching](../../meta/interpreter.md#matching) keeps owning the matcher.

## Stories

| Story | Part | After |
|-------|------|-------|
| `search-core` | `structural-search.md#result`, `#headings`, `#filters`, `#worked-example`; the CLI flag; the meta page | none |
| `search-numbers` | `structural-search.md#numbers` | none |
| `search-inspect` | the Inspect page box over the pasted passage | `search-core` |
| `search-examples` | the grammar's examples as a second corpus | `search-inspect` |

## Open decisions

1. **Which text it searches.** English often leaves the source, holder and scope unsaid, so a translated record has many empty fields, and a translation error becomes a wrong match that looks exact.
   - (a) Ageben only.
   - (b) Also English, translated to Ageben by an AI at index time, each such record labelled as translated, with unstated fields kept empty.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). Every result stays explainable by two readings; (b) can follow as its own epic once real searches show the need.

   **User decision (2026-12-19):** (a). Every result stays explainable by two readings; (b) can follow as its own epic once real searches show the need.

2. **How far a match stretches past identical roots.** Each step finds more and brings back some of word search's fuzziness.
   - (a) Exact roots only.
   - (b) Also through compound families (`widen`: a compound matches a query on its head), each widened match labelled.
   - (c) As (b), and also through the WordNet link for near-synonyms.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). A compound's head is in the text itself, and the label keeps the match explainable; leave (c) until real searches show what (b) misses.

   **User decision (2026-12-19):** (b), and `infer` on as well (a query term matches one member of a stated *and* list, and a closed *every K* holds of each K), each widened or inferred match labelled.

3. **How a person who can't yet write Ageben asks.**
   - (a) Ageben queries only.
   - (b) English in, turned into an Ageben query by the English helper, shown for the person to confirm.
   - (c) A form beside (a): pick a root for each role, tick the headings wanted.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (c). The form needs no fluency and can't produce a wrong query; (b) can, without the person seeing why.

   **User decision (2026-12-19):** (a) Ageben queries only.

4. **Where a person uses it.**
   - (a) The command line only, as the interpreter CLI's `ask`.
   - (b) A search box on the Inspect page, over the pasted passage.
   - (c) Both (b) and site-wide, over every example in the grammar.

   **Class:** blocking, Public surface.
   **Recommendation (high):** (c). Learners are on the site, and the grammar's examples give the grouped view a real corpus on day one; the command line comes with the core either way, as the CLI's `ask`.

   **User decision (2026-12-19):** (c). Learners are on the site, and the grammar's examples give the grouped view a real corpus on day one; the command line comes with the core either way, as the CLI's `ask`.
