# Ageben Spec

<!-- retie: skip -->

**Status:** the file format, the IR, the checks and the `npm run spec` CLI are shipped in `src/spec/`; the form for SHOULD is open  
**Design authority:** the grammar pages, through the [interpreter](interpreter.md), the [solver](solver.md) and the [realizer](realizer.md). This note says which existing form does each job a software spec needs and how the tooling reads a spec; it teaches no form and decides no reading.

**Ageben Spec** writes a software specification in Ageben. Each requirement, assumption and decision is one sentence, so the reader's readings make it exact: who requires it and on what authority, how a fact is known, which cases are closed, what is left to the implementer. The tooling reads a spec into the shared interpreter's log, checks it, hands an implementer a prompt built from it, and holds the implementer's own Ageben summary against it.

## The mapping

Every row uses a form the grammar teaches; the owning section is the authority for the form and its reading. *Spec job* is what an English spec tries to say. A spec job no row covers needs a new form, made on the grammar page, never here.

### Requirements and norms

| Spec job | Ageben | Owning section |
|----------|--------|----------------|
| Standing requirement, from a rule (law, policy) | say word, standing reach, `-l`: `hwovol` | [say words](/permission-consent#say-words), [reach](/permission-consent#say-reach) |
| Standing requirement, from a named stakeholder | `-m`, who has the say as a `bl-` word: `hwovom blalazun` | [someone over the act](/permission-consent#permission) |
| Convention, nobody's word | `-r`: `hwovor` | [say words](/permission-consent#say-words) |
| Forbidden / allowed, by the same three sources | `hwovul` …, `hwoval` … | [say words](/permission-consent#say-words) |
| User's choice, configurable | the doer's call: `hwozem` | [say words](/permission-consent#say-words) |
| Consent of the affected person: per act, standing, or assumed | `hwudam`, `hwodam`, `hwudar` | [consent](/permission-consent#consent) |
| A norm phrased as a description (*passengers remain seated*) | `yol yal`; a soft norm with a softer first act word | [stacked acts](/more-turn-words#stacked-acts) |
| A norm only for now | `yor yal` | [stacked acts](/more-turn-words#stacked-acts) |
| A one-off task for the implementer | command `yol` | [speech acts](/speech-moves#act-word-order), [firm and soft](/firm-soft#firm-or-soft-act) |

### Facts and what is known

| Spec job | Ageben | Owning section |
|----------|--------|----------------|
| Fact or assumption about the world, with its source | statement + channel: `thugem` measured live, `thebam` reported, `thubom` from the pattern, `theyom` inferred from clues, `thanam` deduced | [evidentiality](/evidentiality#evidentiality), [strength](/evidentiality#evidence-strength), [deduction](/evidentiality#deduction) |
| Whose claim it is | holder | [holder](/holder#naming-a-holder) |
| A guess to verify before building / one that may stay open | `thomal` / `thomar` | [MAY follow-ups](/knowing#follow-up-endings-may) |
| Working assumption, for now | `theyur` | [notional](/notional#follow-up-endings-notional) |
| Test scenario, rehearsed | `theyul` | [notional](/notional#follow-up-endings-notional) |
| Open question the implementer must ask, not answer | fill-ask question | [fill ask](/questions#question), [which blank](/fill-ask-jobs#what-kind) |

### Conditions and logic

| Spec job | Ageben | Owning section |
|----------|--------|----------------|
| Guard: if / only if / if and only if | `thohem`, `thebem`, `thewum` | [if](/causation#if), [only if](/causation#only-if), [choosing a hinge](/because-and-iff#choosing-a-hinge) |
| Guard: unless / even if | `thohem blurl`, `thezem thohem blarl` | [unless and even if](/because-and-iff#unless-and-even-if) |
| Rationale | because `thahum`; whose need it serves: a sake | [because](/because-and-iff#choosing-a-hinge), [for a sake](/for-a-sake#whose-stake) |
| Invariant over every member, no exceptions / with exceptions | `zual` / `zuam` fence, bound tag for *each one* | [universals](/universals-domains#universals-domains-generics), [bound tags](/universals-domains#bound-tags) |
| Never / none | `zul`, `hal` | [universals](/universals-domains#universals-domains-generics), [never](/restrictors#only-when-never-hal) |
| How the invariant is known (proved, tested, observed) | channel on the generalization | [usually vs must](/usually-vs-must#general-claims) |
| Trigger cases, exhaustive or not | occasions + restrictor, `-l` closed / `-m` open | [restrictors](/restrictors#only-when-never-hal), [more occasions](/more-occasions#more-occasions) |
| Preference order, last resort | `hol`, `huol` | [ranked](/more-occasions#ranked-with-listed-occasions) |
| State guards (*while not yet shipped*) | `thelom` not yet, `hawum` still, `havem` already, `huvum` no longer | [phasal](/already-still-yet#stage-of-change) |
| Ordered steps | clause sequence | [clause sequence](/clause-sequence#clause-sequence) |
| Fallback chain | try + `xen` | [fallback](/try#fallback) |

### Design, decisions and scope

| Spec job | Ageben | Owning section |
|----------|--------|----------------|
| How much design is left to the implementer | plan resolution: `thagor` sketch, `thagom` itinerary, `thagol` with backups | [plan](/intention#plan) |
| Decision record: final / revisable / for now | `thogel` / `thogem` / `thoger` | [decision](/want-and-decide#decision-revisability) |
| Nice to have | want: `thalom` | [want](/want-and-decide#want) |
| Spike or prototype | try, trial run: `howar` | [try](/try#trying) |
| Scope by release: can / not yet / blocked for now / never | ability inside the verb: `vowuroxal` / `vowuroxel` / `vowuroxol` / `vowuroxul` | [ability](/can-and-cant#ability) |
| Measured against a rule (*up to code*, *over the limit*) | a say word as the bar, before rank word and scale: `hwuvol zoel gabobem`, `hwuval zol gral` | [stance bars](/stance-bars#limits-and-hopes), [bars](/bars#bars) |

### Data, names and scope of text

| Spec job | Ageben | Owning section |
|----------|--------|----------------|
| Quantities, ranges (*at most N*), percentages, times | numerals, ranges, measures | [number ranges](/ranges#number-ranges), [measures](/measures-and-percent#measure-phrases), [percent](/measures-and-percent#percent-and-percentage-points), [time](/digit-strings#time) |
| Includes / excludes / prioritizes | list verbs | [list verbs](/list-verbs#list-verbs) |
| Exclusive choice, whole-list denial | set joins | [set joins](/set-joins#and-or-and-denying-a-whole-list) |
| Effective from a version or date | as-of | [as-of](/as-of#as-of) |
| Legacy behaviour still in effect / a former pattern no longer claimed | RESIDUE `haram` / FORMER `helam` | [residue and former](/residue-and-former#residue) |
| Definitions and glossary | identity and classification | [identity](/predication#identity), [classification](/predication#classification) |
| Project entities (a service, a screen) | proper names, `-n` | [proper names](/proper-names#proper-name--n) |
| Code identifiers, paths, regexes | opaque span `<…>` | [loans](/spans#loans) |
| Module or section scope | topic | [topic](/topic#topic) |

## Spec documents

A spec is a `*.spec.ab` file in the solver fixture's line format, so `parseProbe` (`src/interpret/probe.ts`) reads it as one case, and `readSpec` (`src/spec/file.ts`) builds its log:

- **A sentence:** an optional `@ id` line, then one Ageben sentence on its own line, then an optional `= English` line. A sentence with no `@ id` is named by its line number (`L12`). `#` starts a comment. A `---` or `?` line is an error.
- **The English line** is the author's own, shown beside the morph gloss, so a reviewer who doesn't speak Ageben can check one against the other. It never feeds the meaning.
- **Sections** are topics (`x…`), one per module or feature. A topic change resets what it governs, so section scope is visible to the reader.
- **Glossary first:** each project entity is introduced once as an `-n` name with an identity or classification sentence, before any sentence that uses it. Identifiers that must survive verbatim go in `<…>`.

## Statement kinds

Each sentence's kinds are what `statementKind` (`src/interpret/kinds.ts`) gives for its readings, one or more; its `KIND_ROWS` is the authority for which frames make which kind ([statement kinds](interpreter.md#statement-kinds)). The spec tooling adds no kind of its own.

A requirement can be stated two ways, and they are two kinds, shown side by side: a say word makes a *requirement*, and a stacked act (`yol yal`) makes a *norm*. A reading with both gets both (`yol yal … hwovol` is a norm and a requirement). Both are allowed. The say word is house style in examples because it carries a source and a reach that the stacked act does not.

How to write SHOULD is open.

## The IR

The IR is a view over the shared interpreter's readings, one record per sentence (`specRecords` in `src/spec/ir.ts`).

`src/spec/` reads every field from a reading or a shared answer (`evidenceOf`, `standingOf`, `statementKind`, the solver's jobs) and never walks the parse tree ([parse or reading](interpreter.md#parse-or-reading)). A field a spec needs that no reading carries is a fix for the interpreter's classification table, so that every tool gets it at once.

## Checks

Every check is a query over the spec's log of readings or a solver job on it, named in `CHECKS` (`src/spec/check.ts`). A spec is **ready to implement** when no check fails. A check that needs an inference neither the reader nor the solver makes reports *cannot tell*, never a pass.

## Implementation and read-back

`npm run spec` checks a spec, writes the implementation prompt from it, renders it as glossed HTML for reviewers, and holds the implementer's own Ageben summary of what it built (a file in the same format) against it.

The read-back (`src/spec/readback.ts`) pairs the summary's sentences with the spec's by their claims, using the matcher's `match` ([matching](interpreter.md#matching)). For each pair, `diffCanonical` (`src/interpret/equal.ts`) names the frames missing, extra or changed and the fields outside the frames that differ, under the rules of [equal readings](interpreter.md#equal-readings). A spec sentence with no pair is *missing*, and a summary sentence with no pair is *extra*. Then the solver's `clashes` runs over the two logs together: a clash with readings from both sides is a conflict between what was asked and what was built.

## Vocabulary

Specs need words like *request*, *account*, *error* and *retry*. Three layers, in order of preference:

1. **Lexicon roots and compounds** where the gloss matches ([lexicon](procedures/lexicon.md)).
2. **Project `-n` names**, defined in the glossary, for entities specific to one system.
3. **Opaque spans** (`<…>`) for code identifiers that must be copied exactly.

Vocabulary grows per concept: a general concept with no root that specs need repeatedly becomes a proposed lexicon row with a concrete seed (an envelope for a request, a broken chain for an error). The user approves the list before the rows are added.
