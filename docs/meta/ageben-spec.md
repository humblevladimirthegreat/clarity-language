# Ageben Spec

<!-- retie: skip -->

**Status:** the file format, the IR, the checks and the `npm run spec` CLI are shipped in `src/spec/`; the form for SHOULD is open  
**Design authority:** the grammar pages, through the [interpreter](interpreter.md), the [solver](solver.md) and the [realizer](realizer.md). This note says which existing form does each job a software spec needs and how the tooling reads a spec; it teaches no form and decides no reading.

**Ageben Spec** writes a software specification in Ageben. Each requirement, assumption and decision is one sentence, so the reader's readings make it exact: who requires it and on what authority, how a fact is known, which cases are closed, what is left to the implementer. The tooling reads a spec into the shared interpreter's log, checks it, hands an implementer a prompt built from it, and holds the implementer's own Ageben summary against it. The pilot is `src/spec/fixtures/lending.spec.ab`, with its English source `lending.en.md` and its workarounds and counts in `lending.findings.md` beside it.

## The mapping

Every row uses a form the grammar teaches; the owning section is the authority for the form and its reading. *Spec job* is what an English spec tries to say.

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
| Fact or assumption about the world, with its source | statement + channel: `thugem` measured live, `thebam` reported, `thubom` from the pattern, `theyom` inferred from clues, `thanam` deduced | [evidentiality](/evidentiality#evidentiality), [strength](/evidentiality#evidence-strength), [deduction](/evidentiality#deduction) |
| Whose claim it is | holder | [holder](/holder#naming-a-holder) |
| A guess to verify before building / one that may stay open | `thomal` / `thomar` | [MAY follow-ups](/knowing#follow-up-endings-may) |
| Working assumption, for now | `theyur` | [notional](/notional#follow-up-endings-notional) |
| Test scenario, rehearsed | `theyul` | [notional](/notional#follow-up-endings-notional) |
| Open question the implementer must ask, not answer | fill-ask question | [fill ask](/questions#question), [which blank](/fill-ask-jobs#what-kind) |
| Guard: if / only if / if and only if | `thohem`, `thebem`, `thewum` | [if](/causation#if), [only if](/causation#only-if), [choosing a hinge](/because-and-iff#choosing-a-hinge) |
| Guard: unless / even if | `thohem blurl`, `thezem thohem blarl` | [unless and even if](/because-and-iff#unless-and-even-if) |
| Rationale | because `thahum`; whose need it serves: a sake | [because](/because-and-iff#choosing-a-hinge), [for a sake](/for-a-sake#whose-stake) |
| Invariant over every member, no exceptions / with exceptions | `zual` / `zuam` fence, bound tag for *each one* | [universals](/universals-domains#universals-domains-generics), [bound tags](/universals-domains#bound-tags) |
| Never / none | `zul`, `hal` | [universals](/universals-domains#universals-domains-generics), [never](/restrictors#only-when-never-hal) |
| How the invariant is known (proved, tested, observed) | channel on the generalization | [usually vs must](/usually-vs-must#general-claims) |
| Trigger cases, exhaustive or not | occasions + restrictor, `-l` closed / `-m` open | [restrictors](/restrictors#only-when-never-hal), [more occasions](/more-occasions#more-occasions) |
| Preference order, last resort | `hol`, `huol` | [ranked](/more-occasions#ranked-with-listed-occasions) |
| State guards (*while not yet shipped*) | `thelom` not yet (a `/th/` stance), `hawum` still, `havem` already, `huvum` no longer | [phasal](/already-still-yet#stage-of-change) |
| Ordered steps | clause sequence | [clause sequence](/clause-sequence#clause-sequence) |
| Fallback chain | try + `xen` | [fallback](/try#fallback) |
| How much design is left to the implementer | plan resolution: `thagor` sketch, `thagom` itinerary, `thagol` with backups | [plan](/intention#plan) |
| Decision record: final / revisable / for now | `thogel` / `thogem` / `thoger` | [decision](/want-and-decide#decision-revisability) |
| Nice to have | want: `thalom` | [want](/want-and-decide#want) |
| Spike or prototype | try, trial run: `howar` | [try](/try#trying) |
| Scope by release: can / not yet / blocked for now / never | ability inside the verb: `vowuroxal` / `vowuroxel` / `vowuroxol` / `vowuroxul` | [ability](/can-and-cant#ability) |
| Measured against a rule (*up to code*, *over the limit*) | a say word as the bar, before the rank word and the scale: `hwuvol zoel gabobem`, `hwuval zol gral` | [stance bars](/stance-bars#limits-and-hopes), [bars](/bars#bars) |
| Quantities, ranges (*at most N*), percentages, times | numerals, ranges, measures | [number ranges](/ranges#number-ranges), [measures](/measures-and-percent#measure-phrases), [percent](/measures-and-percent#percent-and-percentage-points), [time](/digit-strings#time) |
| Includes / excludes / prioritizes | list verbs | [list verbs](/list-verbs#list-verbs) |
| Exclusive choice, whole-list denial | set joins | [set joins](/set-joins#and-or-and-denying-a-whole-list) |
| Effective from a version or date | as-of | [as-of](/as-of#as-of) |
| Legacy behaviour still in effect after a change / a former pattern no longer claimed | RESIDUE `haram` / FORMER `helam` | [residue and former](/residue-and-former#residue) |
| Definitions and glossary | identity and classification | [identity](/predication#identity), [classification](/predication#classification) |
| Project entities (a service, a screen) | proper names, `-n` | [proper names](/proper-names#proper-name--n) |
| Code identifiers, paths, regexes | opaque span `<…>` | [loans](/spans#loans) |
| Module or section scope | topic | [topic](/topic#topic) |

For example, a standing ban from a named stakeholder:

> `zazozon vowurol hwovum blalazun.`
>
> z-Azozon | v-walk | [h-role-event-FORBID-said | bl-Alazun]
>
> "Azozon may not walk, as a standing rule; Alazun says so."

When a spec needs a job no row covers, the pilot's findings file records the sentence, its English, the nearest form and a reproduction line. The form itself is a grammar change, made on the grammar page, never here.

## Spec documents

A spec is a `*.spec.ab` file in the solver fixture's line format, so `parseProbe` (`src/interpret/probe.ts`) reads it as one case, and `readSpec` (`src/spec/file.ts`) builds its log:

- **A sentence:** an optional `@ id` line, then one Ageben sentence on its own line, then an optional `= English` line. A sentence with no `@ id` is named by its line number (`L12`). `#` starts a comment. `---` and `?` lines are not used in a spec.
- **The English line** is the author's own, shown beside the morph gloss, so a reviewer who doesn't speak Ageben can check one against the other. It never feeds the meaning.
- **Sections** are topics (`x…`), one per module or feature. A topic change resets what it governs, so section scope is visible to the reader.
- **Glossary first:** each project entity is introduced once as an `-n` name with an identity or classification sentence, before any sentence that uses it. Identifiers that must survive verbatim go in `<…>`.

## Statement kinds

Each sentence's kinds are what `statementKind` (`src/interpret/kinds.ts`) gives for its readings, one or more; its `KIND_ROWS` and the [statement kinds](interpreter.md#statement-kinds) section are the authority for which frames make which kind. The spec tooling adds no kind of its own.

A requirement can be stated two ways, and they are two kinds, shown side by side: a say word makes a *requirement*, and a stacked act (`yol yal`) makes a *norm*. A reading with both gets both (`yol yal … hwovol` is a norm and a requirement). Both are allowed. The say word is house style in examples because it carries a source and a reach that the stacked act does not.

How to write SHOULD is open: the pilot has a recommendation, which awaits a decision.

## The IR

The IR is a view over the shared interpreter's readings, one record per sentence (`specRecords` in `src/spec/ir.ts`; the type is `SpecRecord` in `src/spec/types.ts`): its id and line, the topic it is said under, its kinds, the English line, the morph gloss, the [meaning view](realizer.md#meaning-view) of each reading (`project` in `src/realize/meaning.ts`), and its [round trip](realizer.md#round-trip) (`tripEntry`).

`src/spec/` reads every field from a reading or a shared answer (`evidenceOf`, `standingOf`, `statementKind`, the solver's jobs) and never walks the parse tree ([parse or reading](interpreter.md#parse-or-reading)). The frame family that carries each thing a spec needs is in [frame families](interpreter.md#frame-families). A field a spec needs that no reading carries is a fix for the interpreter's classification table, so that every tool gets it at once.

## Checks

Every check is a query over the spec's log of readings or a solver job on it, named in `CHECKS` (`src/spec/check.ts`). A spec is **ready to implement** when no check fails. A check that needs an inference neither the reader nor the solver makes reports *cannot tell*, never a pass.

| Check | Finds | Level |
|-------|-------|-------|
| `unparsed` | A sentence the log rejects; an `unread` construction; a reading whose `unordered` holds a pair of frames (two meanings on one tree) | fail |
| `incomplete` | Round trip `different` or `gap:missingValue`: the reading may not hold the sentence's whole meaning | warn; other gaps and skips are a note |
| `question` | An open fill-ask or `thomal`: answer it before building | fail |
| `clash` | The solver's `clashes` over the log, or `sayStands` giving `unsettled` for an act (say words that hold and disagree, with no test of the precedence rule to order them) | fail, every id in it; `giveUp`'s smallest set as a note |
| `tension` | Say words that fit one act and disagree, where the precedence rule sets some aside ([holders and say words](solver.md#holders-and-say-words)) | warn, naming the one that holds and the test that set each other aside |
| `left` | A reading the solver leaves: the contradiction check did not cover it | note |
| `thinEvidence` | A closed universal or `hual` backed by only a weak channel | warn |
| `openList` | An open list (`-m`) on occasions or a fence: the cases are not exhaustive | note |
| `noChannel` | A fact with no channel: source unknown | warn |
| `revisable` | A `thoger` decision: isolate it behind an interface | note |
| `sketch` | A `thagor` plan: the implementer designs the details and reports them | note |
| `assumedConsent` | Consent assumed (`-r`) | warn |
| `nameBeforeGlossary` | A name used before its glossary sentence, in log order | fail |

## Implementation and read-back

`npm run spec` has four subcommands, each on one spec file:

| Command | Does |
|---------|------|
| `npm run spec -- check [--json] FILE` | Builds the log and the IR and runs every check. Prints the findings counted by check and level and whether the spec is ready to implement, and writes every finding to `tmp/logs/spec-check-<file name>.txt`. Exits 1 when a check fails. `--json` prints the IR records and the findings instead |
| `npm run spec -- prompt FILE` | Writes the implementation prompt under `tmp/out/` and prints its path: the IR as JSON (kinds, English, glosses and meaning views, nothing of the readings), the check notes and warnings by sentence id, and the rule that every test name and a trace table cite the sentence ids |
| `npm run spec -- readback [--json] FILE SUMMARY` | Holds the implementer's own Ageben summary of what it built (a file in the same format) against the spec, and writes the result to `tmp/logs/spec-readback-<file name>.txt`. Exits 1 when the solver refuses. `--json` prints the read-back instead |
| `npm run spec -- render FILE` | Writes glossed HTML for reviewers under `tmp/out/` and prints its path: each sentence with its id, morph gloss, the author's English and its findings inline, grouped by topic |

The read-back (`src/spec/readback.ts`) pairs the summary's claims with the spec's using the matcher's `match` ([matching](interpreter.md#matching)). For each pair, `diffCanonical` (`src/interpret/equal.ts`) names the frames missing, extra or changed and the fields outside the frames that differ, under the rules of [equal readings](interpreter.md#equal-readings). A spec claim with no pair is *missing*, and a summary claim with no pair is *extra*. Then the solver's `clashes` runs over the two logs together: a clash that joins a spec id and a summary line is a conflict between what was asked and what was built.

## Vocabulary

Specs need words like *request*, *account*, *error* and *retry*. Three layers, in order of preference:

1. **Lexicon roots and compounds** where the gloss matches ([lexicon](procedures/lexicon.md)).
2. **Project `-n` names**, defined in the glossary, for entities specific to one system.
3. **Opaque spans** (`<…>`) for code identifiers that must be copied exactly.

Vocabulary grows per concept: a general concept with no root that specs need repeatedly becomes a proposed lexicon row with a concrete seed (an envelope for a request, a broken chain for an error), from the pilot's counts of each layer. The user approves the list before the rows are added.
