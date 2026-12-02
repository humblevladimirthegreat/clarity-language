# Ageben Spec: software specifications written in Ageben

**Status:** READY, 2026-11-11. No phase started. Decided 2026-11-11: requirements may be say words or stacked acts, and the IR normalizes both; software vocabulary is added per concept from the pilot's counts; conventions stay in a meta note, not a published page; tooling lives in `src/spec/`, with spec files named `*.spec.ab`. Decided 2026-11-13: the IR is a view over the shared interpreter's readings, and the contradiction check and read-back use its log and matcher; `src/spec/` never walks the parse tree itself. Deferred to the pilot: the form for SHOULD. Revised 2026-12-02: the plan runs in parallel waves; forms, anchors and tools rechecked against the landed interpreter, solver and realizer.

**Decided by agent:** 2026-12-02, in the recheck (each follows from tools that landed after 2026-11-13; none changes a form):
- The contradiction check runs the solver's `clashes` over the spec's log, since multi-step clashes are the solver's ([switches](../../meta/interpreter.md#switches)). The other option: a pairwise matcher query, which misses a universal ban against one stated instance.
- The IR carries the realizer's meaning view, and a round-trip check warns where a sentence's reading may not hold its whole meaning. The other option: the raw reading, which carries word pointers into the prompt.
- Spec files use the solver fixture's line format (`@ id`, Ageben, `= English`), read by `parseProbe`. The free English is the author's own line, not a model's output: `--llm-prompt` builds a prompt and does not translate.

**Related:** [parse.mjs](../../../scripts/parse.mjs) (`--json`, `--llm-prompt`, `--check-ambiguity`, `--check-lexicon`), [interpreter.md](../../meta/interpreter.md) ([frame families](../../meta/interpreter.md#frame-families), [the log](../../meta/interpreter.md#the-log), [matching](../../meta/interpreter.md#matching), [parse or reading](../../meta/interpreter.md#parse-or-reading)), [solver.md](../../meta/solver.md) ([jobs](../../meta/solver.md#jobs), [holders and say words](../../meta/solver.md#holders-and-say-words), [CLI](../../meta/solver.md#cli)), [realizer.md](../../meta/realizer.md) ([meaning view](../../meta/realizer.md#meaning-view), [round trip](../../meta/realizer.md#round-trip)), [probe.ts](../../../src/interpret/probe.ts) (`parseProbe`), [meaning.ts](../../../src/realize/meaning.ts) (`project`), [round-trip.ts](../../../src/round-trip/round-trip.ts) (`tripEntry`), [solve.ts](../../../src/interpret/solve.ts), [match.ts](../../../src/interpret/match.ts), the agent parser bundle [ageben.ts](../../../src/agent/ageben.ts), [read-ageben.md](../../meta/procedures/read-ageben.md), [lexicon.md](../../meta/procedures/lexicon.md), [feature-criteria.md](../../meta/feature-criteria.md). Neighbouring ideas: `syntax-highlighting.md` (fence underlines matter most in a spec), `speed-reading-view.md`.

**Depends on:** `reading-realizer.md` (in progress; it lands before phase 1). The meaning view and the round trip already exist, but the reader fields its later phases add are what make a passing trip mean the IR is complete. The interpreter (log, matcher) and the solver (`clashes`, `follows`) have landed.

**Design authority:** *none* for every unit except G and L (a genre, its conventions, and tooling built on the current grammar). Each G unit changes only the form the user accepted under [Open decisions](#open-decisions), through its owning grammar page; L adds only the lexicon rows the user approved.

## Problem

AI coding agents now write most of the code from a written request. The request is the weak link. English specs fail in the same places every time, and most of those places are the thinking traps Ageben was built to expose:

- **A guess reads like a fact.** *Currency is USD* may be a measurement, a stakeholder's say-so, or a placeholder. The implementer can't tell, so it builds on all three equally.
- **A rumour reads like data.** *Peak load is 2k rps* hides whether someone measured it, read it in a ticket, or inferred it.
- **Strength and source blur.** *must* / *should* / *can* don't say whether a rule comes from law, from one stakeholder, or from habit. So the implementer can't tell which rules it may question.
- **Consent is assumed.** *Users can share their location* doesn't say whether the user agreed, agreed once, or was assumed fine with it.
- **A temporary choice reads as permanent**, and a permanent one as revisable. *Use Postgres* says nothing about how settled that is.
- **Scope is ambiguous.** In *admins and users with 2FA*, does *with 2FA* cover the admins too? *Every order has an owner* doesn't say whether exceptions are allowed. *Notify on failure or timeout* doesn't say whether the list is closed. *Retry if the call fails* doesn't say whether failure is the only trigger.
- **How much is left to the implementer goes unstated.** *Add retries* may be a full design or a direction.

Ageben already has grammar for each of these, and its parser gives one reading per sentence. A spec written in Ageben can therefore be checked as a structure before any AI reads it, and the implementing AI reads that structure, not a guess at the author's intent.

## Goals

1. **A spec genre**: conventions for writing a software spec in ordinary Ageben, using only forms the grammar already teaches. One sentence per requirement, fact, assumption, decision, or task.
2. **A spec structure (IR)** built from the interpreter's readings. Each sentence becomes a record of its statement kind and its meaning view: speech act, say word, stances, conditions, quantifiers, occasions, comparisons, and literal identifiers, each read off a frame or a term.
3. **Static checks** that run on the structure before implementation: open questions, contradictions, unbounded guesses, non-exhaustive lists, missing sources, and sentences whose reading may be incomplete.
4. **An implementation prompt** that hands the structure plus glosses to an AI. Each generated test traces back to a sentence id.
5. **Read-back**: the AI describes what it built, in Ageben. Comparing that description's readings with the spec's surfaces drift.
6. **Readability for people who don't speak Ageben**: every sentence is shown with its morph gloss and the author's English, so a reviewer can check the spec without fluency.
7. **A pilot spec** that finds the real gaps, so grammar decisions rest on evidence.

## Non-goals

- **No programming language.** Ageben Spec says *what* and *why*; the AI writes the *how* in an ordinary language. No control flow, no types, no execution.
- **No grammar added for software's sake.** Any gap the pilot finds goes to Open decisions and must pass [feature-criteria.md](../../meta/feature-criteria.md) as a general feature of the language, or be resolved by a convention.
- **No learner-facing pages.** Spec conventions live in the meta note `docs/meta/ageben-spec.md`. A published page teaches no new form, so it can be added later if the genre proves out.
- **No English-host hybrid.** This is full Ageben, not Claritish.
- **No solver rows.** A sentence the solver leaves (`left`) is reported as *cannot tell* by the contradiction check. A new row is its own change, confirmed by the user per [adding a row](../../meta/solver.md#adding-a-row).

## Why Ageben fits

Three properties do the work:

- **One parse.** Fences close lists explicitly ([joins](/joins#join-type-vowel-series)). [SHARED](/list-structure#shared-after-the-join) says when an adjective covers every item. [Scope islands](/scope-islands#scope-islands) limit a binder. The parser reports any reading no rule picks between (`--check-ambiguity`).
- **Ending and vowel scales carry meaning a spec needs.** On a list, a restrictor, or a universal fence, closed **-l** vs open **-m** is exhaustive vs non-exhaustive. On a say word it is the source: **-l** a rule, **-m** a person, **-r** nobody, i.e. custom. On a stance it is how settled the thing is.
- **The tools that read meaning already exist.** The interpreter gives one reading per clause (the bare claim and the frames around it) and a log with a matcher. The solver finds clashes over a log, including a universal ban against one stated instance. The realizer's meaning view strips the form from a reading, and its round trip shows whether a reading holds the sentence's whole meaning. [ageben.ts](../../../src/agent/ageben.ts) bundles the parser for an agent with no repo.

## Design

### The mapping

Every row uses forms the grammar teaches today, rechecked with `parse.mjs` on 2026-12-02. *Spec job* is what an English spec tries to say.

| Spec job | Ageben | Owning section |
|----------|--------|----------------|
| Standing requirement, from a rule (law, policy) | say word, standing reach, **-l**: `hwovol` | [say words](/permission-consent#say-words), [reach](/permission-consent#say-reach) |
| Standing requirement, from a named stakeholder | **-m**, who has the say as a `bl-` word: `hwovom blalazun` | [someone over the act](/permission-consent#permission) |
| Convention, nobody's word | **-r**: `hwovor` | [say words](/permission-consent#say-words) |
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
| Open question the implementer must ask, not answer | fill-ask question | [fill ask](/questions#fill-ask), [which blank](/fill-ask-jobs#what-kind) |
| Guard: if / only if / if and only if | `thohem`, `thebem`, `thewum` | [if](/causation#if), [only if](/causation#only-if), [choosing a hinge](/because-and-iff#choosing-a-hinge) |
| Guard: unless / even if | `thohem blurl`, `thezem thohem blarl` | [unless and even if](/because-and-iff#unless-and-even-if) |
| Rationale | because `thahum`; whose need it serves: a sake | [because](/because-and-iff#choosing-a-hinge), [for a sake](/for-a-sake#whose-stake) |
| Invariant over every member, no exceptions / with exceptions | `zual` / `zuam` fence, bound tag for *each one* | [universals](/universals-domains#universals-domains-generics), [bound tags](/universals-domains#bound-tags) |
| Never / none | `zul`, `hal` | [universals](/universals-domains#universals-domains-generics), [never](/restrictors#only-when-never-hal) |
| How the invariant is known (proved, tested, observed) | channel on the generalization | [usually vs must](/usually-vs-must#general-claims) |
| Trigger cases, exhaustive or not | occasions + restrictor, **-l** closed / **-m** open | [restrictors](/restrictors#only-when-never-hal), [more occasions](/more-occasions#more-occasions) |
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
| Exclusive choice, whole-list denial | set joins | [set joins](/set-joins#exclusivity-and-denying-a-whole-list) |
| Effective from a version or date | as-of | [as-of](/as-of#as-of) |
| Legacy behaviour still in effect after a change / a former pattern no longer claimed | RESIDUE `haram` / FORMER `helam` | [residue and former](/residue-and-former#residue) |
| Definitions and glossary | identity and classification | [identity](/predication#identity), [classification](/predication#classification) |
| Project entities (a service, a screen) | proper names, **-n** | [proper names](/proper-names#proper-name--n) |
| Code identifiers, paths, regexes | opaque span `<…>` | [loans](/spans#loans) |
| Module or section scope | topic | [topic](/topic#topic) |

Shape check: each of these parses today and round-trips through the realizer. They use house-cast stand-ins, not software vocabulary.

> `zazozon vowurol hwovum blalazun.`
>
> z-Azozon | v-walk | [h-role-event-FORBID-said | bl-Alazun]
>
> "Azozon may not walk, as a standing rule; Alazun says so."

> `zual gogozel zwal vezuvel hual thubor.`
>
> [[z-everything | g-cat] | z-tag.A] | v-sleep | h-always | th-PATTERN.weak
>
> "Every cat always sleeps, from the few cases I have seen."

> `zazozon howar vowurol xen zazozor vozuyel.`
>
> [z-Azozon | h-ATTEMPT-trial | v-walk | x-or-else | z-←Azozon | v-sing]
>
> "Azozon gives walking a try; failing that, Azozon sings."

### Spec documents

- **File:** `*.spec.ab`, in the solver fixture's line format, so `parseProbe` (`src/interpret/probe.ts`) reads it as one case: an optional `@ id` line, then one Ageben sentence on its own line, then an optional `= English` line. `#` starts a comment. A sentence with no `@ id` is named by its line number. `---` and `?` lines are not used in a spec.
- **The English line** is the author's own, shown beside the morph gloss, so a reviewer who doesn't speak Ageben can check one against the other. It never feeds the IR's meaning.
- **Sections** are topics (`x…`), one per module or feature. A topic change resets what it governs, so section scope is visible to the reader.
- **Glossary first:** each project entity is introduced once as an **-n** name with an identity or classification sentence. Identifiers that must survive verbatim go in `<…>`.
- **Statement kinds** (from the act word and say word in the IR): *requirement* (say word or `yol yal`; both are allowed and the IR gives them one record, with the say word as house style in examples because it carries source and holder), *task* (`yol`), *fact or assumption* (statement + channel), *decision* (decision stance), *wish* (want), *question* (fill-ask or polar), *scenario* (notional rehearsal).

### The IR

The interpreter reads each clause into a **reading**: a claim (verb, roles, predicate, details) and the frames around it. `src/spec/ir.ts` adds only what is specific to a spec, and emits one record per sentence:

| Field | From |
|-------|------|
| `id`, `topic` | the `@ id` line (or the line number); the reader's topic link |
| `kind` | the statement kind, from the reading's `force`, `say`, `stance` and `intention` frames (above) |
| `english` | the `= English` line |
| `gloss` | the morph gloss line |
| `meaning` | the realizer's meaning view of each reading (`project` in `src/realize/meaning.ts`): the reading with every parsed word, construction id and position taken out |
| `trip` | the round-trip verdict of the sentence (`tripEntry` in `src/round-trip/round-trip.ts`) |

The readings themselves stay inside `src/spec/` for the checks; the prompt and the JSON output carry only the meaning view. What a spec needs is found by frame family ([frame families](../../meta/interpreter.md#frame-families) is the authority):

| Spec needs | In the reading |
|------------|----------------|
| act word(s), firmness | `force` frame |
| reach, whose say, answer, source ending, `bl-` holder | `say` frame: its `values` and `party` |
| channel and strength, MAY | `stance` frame |
| whose claim | `holder` frame |
| plan, decision, want, attempt | `intention` frame |
| can / can't | `ability` frame |
| working assumption, test scenario | `notional` frame |
| hinge type, condition clause, *unless* | `hinge` frame and its `content` |
| rationale's sake | `sake` frame |
| universal fences and bound tags, closed / open | `binder` frames; list terms' `values` |
| occasion list, restrictor vowel, closed / open / unspecified | `occasion` frames and their `occasions` |
| phasal word | `phase` frame |
| legacy behaviour | `residue` frame |
| bar stance, numeric value | `bar` frame; number terms |
| opaque spans, names, numerals | `literal`, named `thing`, and `number` terms |

The IR never re-derives a reading, and `src/spec/` never walks the parse tree ([parse or reading](../../meta/interpreter.md#parse-or-reading)). A field a spec needs that no reading carries is a [stop-and-alert](../../meta/procedures/proposals.md#stop-and-alert) finding for the interpreter's classification table, so the fix reaches every tool at once.

### Checks

| Check | Fails / warns |
|-------|---------------|
| Unparsed sentence; an `unread` construction; or a reading whose `unordered` holds a pair of frames (two meanings on one tree) | fail |
| Round trip `different` or `gap:missingValue`: the reading may not hold the sentence's whole meaning, so the IR may miss a distinction | warn; other gap kinds are a note |
| Open fill-ask or `thomal` | fail for *ready to implement*; listed as questions |
| A clash: the solver's `clashes` over the spec's log, such as a requirement and a ban from the same source on matching acts, or a universal ban against one stated instance | fail, every id in the clash; `giveUp`'s smallest set as a note |
| A tension: two say words from different sources (a rule and a stakeholder, or two stakeholders) with opposite answers on claims the matcher pairs. The solver never counts these as a clash ([which say words clash](../../meta/solver.md#holders-and-say-words)), but the implementer must know which one wins | warn, both ids |
| A reading the solver leaves (`left`) | note: *cannot tell*; the contradiction check did not cover it |
| Closed universal or `hual` backed by only a weak channel | warn: no exceptions claimed on thin evidence ([usually vs must](/usually-vs-must#general-claims)) |
| Open list (**-m**) on occasions or a fence | note to the implementer: cases are not exhaustive; handle the rest |
| Fact with no channel | warn: source unknown |
| `thoger` decision | note: isolate behind an interface |
| `thagor` plan | note: implementer designs the details and reports them |
| Assumed consent (`-r`) | warn: assumed consent |
| Name used before its glossary sentence (log order) | fail |

Every check is a query over the spec's log of readings, or a solver job on it. A check that needs an inference neither makes reports *cannot tell*, never a pass.

### Implementation and read-back

1. `npm run spec -- check FILE` builds the log, the IR, and runs the checks.
2. `npm run spec -- prompt FILE` writes an implementation prompt: the IR as JSON (meaning views, kinds, English, glosses), the notes from the checks, and a rule to cite sentence ids in every test name and in a trace table.
3. `npm run spec -- readback FILE SUMMARY` takes the implementer's own Ageben summary of what it built (a file in the same format, written with the agent parser bundle) and builds its log. The matcher's `match` pairs the summary's claims with the spec's. For each pair it compares their meaning views frame by frame (family, key, `values`, `party`): missing, extra, or changed frames, such as a say word, a condition, or a binder. A spec claim with no pair is *missing*, and a summary claim with no pair is *extra*. Then the solver's `clashes` runs over the two logs together: a clash that joins a spec id and a summary line is a conflict between what was asked and what was built.
4. `npm run spec -- render FILE` writes glossed HTML for reviewers: sentence, morph gloss, the author's English, and check notes inline.

### Vocabulary

Specs need words like *request*, *account*, *error*, and *retry*. The lexicon already has concrete roots for several nearby things (laptop, keyboard, folder, envelope, email, inbox, key, receipt, ledger, calendar, clock, link, ID, wastebasket, credit card, cloud). Three layers, in order of preference:

1. **Lexicon roots and compounds** where the gloss matches ([lexicon.md](../../meta/procedures/lexicon.md)).
2. **Project -n names** defined in the glossary, for entities specific to one system.
3. **Opaque spans** for code identifiers that must be copied exactly.

The pilot counts how often each layer is needed. Vocabulary grows per concept from those counts: a general concept with no root that the pilot needs repeatedly becomes a proposed lexicon row with a concrete seed (most software concepts have a picture: an envelope for a request, a broken chain for an error). The user approves the list before unit L adds it.

### Gaps the pilot should test

Each is a guess, to confirm or rule out. None is a decision yet.

- **Data shape and cardinality** (*an order has one to five items*): of-relations + number ranges. Is that natural?
- **Defaults** (*by default, X; the user may change it*): a requirement plus `hwozem`, or a missing form.
- **Event triggers** (*when payment fails, notify*): a hinge, an occasion, or a restrictor's occasion clause (`huxal blarl …`). Which one does the grammar intend?
- **Rationale that is not a human need** (cost, latency): `thahum` with an ordinary clause should cover it. Confirm.
- **SHOULD**: candidates are a prescription stance for a named sake ([ought for a sake](/ought-for-a-sake)), a soft act (`yom yal`), and an open restrictor (`huam`, *as a rule*). The pilot records which one each SHOULD sentence reached for. The expected outcome is the prescription where a human need is the reason and the soft act otherwise.
- **Cross-source tension**: does the solver's rule that two sources never clash leave a real spec conflict unflagged that the tension warning does not catch?

## Implementation plan

Run with subagents, one wave per phase ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9): each wave unit runs at once in its own worktree (`npm run unit-worktree -- add <ID>`), and a dependency between units is always a phase cut. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

### Phases

- **Phase 1, pilot and IR (wave: P1, T1).** P1 writes the pilot from the mapping. T1 builds the file reader and the IR on its own small fixture. They share no file: P1 writes `lending.*` fixtures and this proposal's Findings, and T1 writes code under `src/spec/` and `ir.spec.ab`. Neither reads the other's output. Cut: P2 must audit P1's finished pilot from a fresh context, and T2 and T4 build on T1's types.
- **Phase 2, audit and checks (wave: P2, T2, T4).** P2 audits the pilot. T2 builds the checks, and T4 builds the read-back library, each in its own file with its own fixtures. `src/spec/types.ts` and `ir.ts` stay as T1 left them: T2 and T4 keep any new types in their own files, and neither calls the other. P2 edits only this proposal. Cut: P2's open decisions go to the user, and the next phase's G and L units depend on their answers. **The run stops here for the user's decisions.**
- **Phase 3, CLI and accepted changes (wave: T3, then G and L units).** T3 builds the CLI over T1, T2 and T4. Each accepted grammar decision is a G unit, and the approved lexicon rows are one L unit. The wave holds T3 plus up to three G or L units. T3 touches no grammar, parser or lexicon file. Two G units that both touch the parser list single files, checked against the code per [step 2](../../meta/procedures/proposals.md#running-with-subagents), and any file two of them share moves one to a later phase. L is the only unit in its wave that may edit the lexicon CSVs. G or L units beyond three form further phases of up to four.
- **Last phase, conventions and pilot refresh (wave: C1, F1; tail: style gate when any G unit edited grammar prose).** C1 writes the conventions note from the mapping, the decisions and the commands as built. F1 rewrites the pilot's workaround sentences with the accepted forms and new roots, then runs the tools on it. They share no file, and neither reads the other's output. When P2's decisions give no G or L unit, F1 is dropped and C1 joins phase 3's wave, which becomes the last phase.

### Units

**P1 Pilot spec.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Write a small reference system in English (book lending: members, loans, due dates, fines, consent to reminders, a payment fallback, about 40 statements covering every row of [the mapping](#the-mapping)) in `lending.en.md`. Then write it in Ageben in `lending.spec.ab`, per [spec documents](#spec-documents), with each English statement as its `= English` line. Check every sentence in one batched `node scripts/parse.mjs --check-lexicon` call, re-probe only what failed, and use `--llm-prompt` only where a sentence's meaning is in doubt ([read-ageben.md](../../meta/procedures/read-ageben.md)). Run `npm run realize -- view` once over all sentences, and `node scripts/reading.mjs clashes` once over the file. Log every workaround under [Findings](#findings): sentence id, English, the Ageben used, and the trip verdict. Also log each SHOULD sentence's form and the vocabulary layer of each noun.
**May edit:** `src/spec/fixtures/lending.spec.ab`, `src/spec/fixtures/lending.en.md`, this proposal (Findings only).

**T1 File reader and IR.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/spec/file.ts` reads a spec file with `parseProbe` as one case: ids, English lines, the log. Build the log as `runProbeCase` does, without its questions. `src/spec/types.ts` and `src/spec/ir.ts` build the records of [the IR](#the-ir): id, topic, kind, English, gloss, meaning view (`project`), and trip (`tripEntry`, whose `CorpusEntry` takes `ageben`, `source`, `readings`, `meanings`). They also hold the frame lookups by family. Tests beside the source, on `src/spec/fixtures/ir.spec.ab`: about 12 sentences, one per statement kind, written from the mapping's shapes with house-cast stand-ins and each checked with `--check-lexicon`.
**May edit:** `src/spec/**` except `src/spec/fixtures/lending.*`.

**P2 Gap audit.**
Agent `proposal-worker` (fresh, has not seen P1), `model: opus`, effort `high`.
Read P1's findings and fixture. Classify each workaround as a parser bug, a reader gap (a field the IR needs that no reading carries), a grammar gap, or a convention. Write each grammar gap as an open decision with options and a **Recommendation:**, each tested against [feature-criteria.md](../../meta/feature-criteria.md). Settle SHOULD as a recommendation from P1's sentences. Answer the cross-source tension question from [gaps](#gaps-the-pilot-should-test). List the vocabulary counts by layer, and propose lexicon rows (English concept, concrete seed, uses in the pilot) for concepts needed more than once. Spot-check ten `= English` lines against `--llm-prompt` in one batch; a mismatch is a finding. A parser bug or reader gap is a stop-and-alert finding, not a decision.
**May edit:** this proposal (Findings, Open decisions).

**T2 Checks.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/spec/check.ts`: each row of [checks](#checks) as a query over the spec's log, or a solver job (`clashes`, `giveUp`) imported from `src/interpret/solve.ts`. The tension check uses `match` from `src/interpret/match.ts` and the `say` frames' `values` and `party`. Write tests in `src/spec/check.test.ts`, with one fixture per check (`src/spec/fixtures/check-*.spec.ab`, each sentence checked with `--check-lexicon`). Add a smoke test that runs every check on `lending.spec.ab` without asserting counts, and report the counts it prints. Notes cite no grammar path; if one does, also edit `scripts/page-readers.ts` per [read-by blocks](../../meta/grammar-docs.md#read-by-blocks).
**May edit:** `src/spec/check.ts`, `src/spec/check.test.ts`, `src/spec/fixtures/check-*.spec.ab`, `scripts/page-readers.ts`.

**T4 Read-back library.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
`src/spec/readback.ts`, per step 3 of [implementation and read-back](#implementation-and-read-back). It pairs claims with `match`, diffs the paired meaning views frame by frame, lists missing and extra claims, and runs `clashes` over the two logs together. Tests in `src/spec/readback.test.ts`, with fixtures `src/spec/fixtures/readback-*.spec.ab`: a faithful summary, one that drops a condition, one that turns a ban into a permission, and one with an extra claim.
**May edit:** `src/spec/readback.ts`, `src/spec/readback.test.ts`, `src/spec/fixtures/readback-*.spec.ab`.

**T3 CLI.**
Agent `proposal-worker`, `model: sonnet`, effort `medium`.
`src/spec/cli.ts`, run by a new `scripts/spec.mjs` (`runBundled("spec")`, like `scripts/reading.mjs`) and an npm `spec` script, with the subcommands `check`, `prompt`, `readback` and `render`, per [implementation and read-back](#implementation-and-read-back). `check` exits 1 on a fail. Each subcommand prints a summary and writes long output under `tmp/logs/` through `tmpPath()`. Put `prompt` and `render` in `src/spec/prompt.ts` and `src/spec/render.ts`. Tests for each subcommand on `ir.spec.ab`. Run `check` and `prompt` once on `lending.spec.ab` and report the summary lines.
**May edit:** `src/spec/cli.ts`, `src/spec/cli.test.ts`, `src/spec/prompt.ts`, `src/spec/render.ts` and their tests, `scripts/spec.mjs`, `package.json`.

**G1 … Gn Accepted grammar decisions** (one unit per decision the user accepts).
Agent `proposal-worker`, `model: opus`, effort `high`.
The decision text as accepted, following that change's own procedure (read-ageben, lexicon, retie). The parser change and the grammar edit land together: the owning page, plus `unassigned-reserved.md` and `design-decisions.md` when the decision calls for them. The unit runs `npm run round-trip -- --check` before its report. Registry edits (the classification-table row in `interpreter.md`, `unassigned-reserved.md`, `design-decisions.md`, the drill allowlist) are reported as exact text for the orchestrator to apply after the merge. A unit that edits `say-*.md` or `english.md` adds the recall gate to its phase.
**May edit:** set per decision when the phase is planned: single files under `src/parse/` and `docs/grammar/`, checked with `npm run -s deps -- --importers FILE` and `grep -rl`.

**L Lexicon rows** (only when the user approved rows).
Agent `proposal-worker`, `model: opus`, effort `medium`.
Add the approved rows per [lexicon.md](../../meta/procedures/lexicon.md), spellings from `npm run convert-word`. Settle sense, alias and gloss questions itself and record each choice in its report.
**May edit:** `data/lexicon-published.csv`, `data/lexicon-compounds.csv`, and what `lexicon.md` names for an added row.

**C1 Conventions note.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Write `docs/meta/ageben-spec.md`: the mapping (with the accepted forms), document shape, statement kinds, the SHOULD convention as decided, vocabulary layers, the checks, and the `npm run spec` commands as T3 built them. It points to `interpreter.md`, `solver.md` and `realizer.md` rather than restating them. The brief carries this proposal's Design section and T3's report. Report the `AGENTS.md` row (Editor notes: *owns the spec genre: mapping, document format, statement kinds, checks, `npm run spec`*; code `src/spec/`).
**May edit:** `docs/meta/ageben-spec.md`.

**F1 Pilot refresh** (only when phase 3 ran a G or L unit).
Agent `proposal-worker`, `model: opus`, effort `high`.
Rewrite each pilot sentence whose workaround an accepted form or a new root now replaces, checking all of them in one `--check-lexicon` call. Then run `npm run spec -- check` and `prompt` on the pilot, and `readback` against a hand-written faithful summary. Record the final counts (vocabulary by layer, checks by row, trip verdicts) under Findings. Update the T2 smoke test only if it no longer runs.
**May edit:** `src/spec/fixtures/lending.*`, `src/spec/fixtures/lending-summary.spec.ab`, `src/spec/check.test.ts` (the smoke test only), this proposal (Findings only).

**S Style gate** (tail of the last phase, only when a G unit edited grammar prose).
Agent `style-editor` (fresh, made none of the changes), `model: fable`, effort `high`.
Style review of the `npm run changed-sections -- <rev>` list, `<rev>` being the commit before P1's. Grammar edits of a few sentences that add no section get the writer's self-check against the [checklist](../../meta/doc-style.md#checklist) instead, and no S unit runs.
**May edit:** the listed sections.

After the last phase's gate, the orchestrator applies C1's `AGENTS.md` row and deletes this proposal per [folder and links](../../meta/procedures/proposals.md#folder-and-links).

### Rule digest (pasted into every brief)

```
- Work only on your unit's items and files. Never trust a form from memory: forms come from grammar pages
  and the parser, root spellings from npm run convert-word.
- Wave unit: every Bash command starts `cd <wt> && `; every Read, Edit and Write path starts `<wt>/`.
  Files on your Reserved list are another unit's or the orchestrator's; never edit them.
- Check forms in one batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' … ; use --llm-prompt
  only to work out what a sentence means. Readings: npm run -s reading -- '<text>'. Solver: node
  scripts/reading.mjs clashes FILE (or probe FILE, cases split by ---). Round trip: npm run realize -- view.
- No new grammar outside a G unit. A sentence that needs a form the grammar lacks is logged with the
  sentence, the English, and the nearest workaround; then move on.
- Code: TypeScript, Node >= 24, tests beside the source (*.test.ts), run with npm test -- FILE. Reuse
  src/interpret/ (log, match, solve, probe), src/realize/meaning.ts (project) and src/round-trip/
  (tripEntry). Never walk the parse tree in src/spec/; if a reading lacks a field the spec needs, stop and
  report: the fix is in the interpreter's classification table. Files: about 800 lines soft, 1500 ceiling.
- A unit that touches src/parse/ or adds doc examples runs npm run round-trip -- --check before its report.
- Never link to a file under docs/proposals/; name it in backticks.
- Read slices: grep -n '^#' (or npm run -s outline -- FILE) first, then the line ranges you need.
- Edits that repeat go in a script file under tmp/scratch/, never inline.
- Verify with npm run verify -- --changed --allow-generate; never run a full verify, build or npm test.
  Read only new error lines from tmp/logs/verify-last.log.
- Never edit AGENTS.md or .claude/; report the change as exact old and new text. Do not commit.
- Stop and report instead of working around: a premise no longer holds, later units would need a
  different design, or skipping would leave a broken state.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls.
  If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a
  clean point, leave the tree green, and report: done, left (as steps), files touched.
- Report (about 150 words): done; files touched (count); edited beyond the brief; gaps or findings
  logged (ids); registry edits (exact text); verify line; round-trip --check line if run; skips with
  reasons; AGENTS.md lines to change; left; inefficient.
```

Each brief also states the cap as about 40 tool calls ([step 1](../../meta/procedures/proposals.md#running-with-subagents)).

### Gates

- At the start of each phase, `npm run verify -- --baseline` (in the background), before `unit-worktree add`.
- Each unit: its scoped check, `npm run verify -- --changed --allow-generate`, plus `npm test -- FILE` for code it changed, in its worktree. The orchestrator commits the unit on that result.
- After the merge, in the order of [commits](../../meta/procedures/proposals.md#commits): `cheat-sheet-blocks --write` and `realizer-tables --write` when a G or L unit ran, the registry edits (including `npm run test-doc-reads -- --write FILE…` for each new test file), `round-trip -- --lower` when a G or L unit ran, the tail, the rebase onto `main`, then one full `npm run verify -- --allow-generate` against the phase's baseline.
- Final gate, in the last phase: that full `npm run verify` passes against an empty baseline. It runs the build and the tests, so neither runs again after it.
- No recall gate unless a G unit edits `say-*.md` or `english.md`.

### Commits

One commit per unit after its scoped check, made in its worktree. A unit that changes nothing makes none. After each merge, the generated output and the registry edits are committed alone, then the consolidated proposal. Expected: phase 1 about 4 (P1, T1, test-doc-reads, consolidation); phase 2 about 5 (P2, T2, T4, test-doc-reads, consolidation); phase 3 about 3 plus one per G or L unit and up to two generated commits; the last phase about 4 (C1 with the `AGENTS.md` row, F1, S if run, the deletion). Messages start `ageben-spec <ID>:` (`ageben-spec phase N:` for a consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Open decisions

None open. The decisions of 2026-11-11 and 2026-11-13 are on the Status line. P2 adds the grammar gaps the pilot finds, its SHOULD recommendation, and the proposed lexicon rows here, each with options and a **Recommendation:**.

## Findings

*(P1, P2 and F1 write here: each workaround with its sentence id, English, the Ageben used, its trip verdict, and its class.)*
