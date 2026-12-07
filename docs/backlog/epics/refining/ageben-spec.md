# Ageben Spec: software specifications written in Ageben

**Status:** READY, 2026-11-11. Decided 2026-11-11 (user): requirements may be say words or stacked acts, and the IR normalizes both; software vocabulary is added per concept from the pilot's counts; conventions stay in a meta note, not a published page; tooling lives in `src/spec/`, with spec files named `*.spec.ab`. Decided 2026-11-13 (user): the IR is a view over the shared interpreter's readings, and the contradiction check and read-back use its log and matcher; `src/spec/` never walks the parse tree itself. Reversed 2026-12-02 (user), by decision 2 of `shared-interpretation.md`: a say word and `yol yal` are two statement kinds, shown side by side, so the IR no longer normalizes them (the 2026-11-11 clause above; [decision 1](#decisions)). Settled 2026-12-02 by decisions 1 and 8 of `shared-interpretation.md`: say words from different sources are ranked by one precedence rule, so the cross-source tension question is no longer a gap. Deferred to the pilot: the form for SHOULD. When carried out, the conventions live in `docs/meta/ageben-spec.md` and this proposal is deleted. Plan `ageben-spec.md` landed 2026-12-07: the pilot (`src/spec/fixtures/lending.spec.ab`, its English, its summary and `lending.findings.md` with the gap audit and the pilot run), the spec reader, IR and every check, read-back and `npm run spec` (`check`, `prompt`, `readback`, `render`) in `src/spec/`, and the conventions note [ageben-spec.md](../../../meta/ageben-spec.md). The rest is the carryover `ageben-spec-decisions.md`, which starts by moving `lending.findings.md`'s proposed decisions into this epic's Open decisions.

**Priority:** 3

**Related:** [parse.mjs](../../../../scripts/parse.mjs) (`--json`, `--llm-prompt`, `--check-ambiguity`, `--check-lexicon`), [interpreter.md](../../../meta/interpreter.md) ([frame families](../../../meta/interpreter.md#frame-families), [the log](../../../meta/interpreter.md#the-log), [matching](../../../meta/interpreter.md#matching), [parse or reading](../../../meta/interpreter.md#parse-or-reading)), [solver.md](../../../meta/solver.md) ([jobs](../../../meta/solver.md#jobs), [holders and say words](../../../meta/solver.md#holders-and-say-words), [CLI](../../../meta/solver.md#cli)), [realizer.md](../../../meta/realizer.md) ([meaning view](../../../meta/realizer.md#meaning-view), [round trip](../../../meta/realizer.md#round-trip)), [probe.ts](../../../../src/interpret/probe.ts) (`parseProbe`), [meaning.ts](../../../../src/realize/meaning.ts) (`project`), [round-trip.ts](../../../../src/round-trip/round-trip.ts) (`tripEntry`), [solve.ts](../../../../src/interpret/solve.ts), [match.ts](../../../../src/interpret/match.ts), the agent parser bundle [ageben.ts](../../../../src/agent/ageben.ts), [read-ageben.md](../../../meta/procedures/read-ageben.md), [lexicon.md](../../../meta/procedures/lexicon.md), [feature-criteria.md](../../../meta/feature-criteria.md). Neighbouring ideas: `syntax-highlighting.md` (fence underlines matter most in a spec), `speed-reading-view.md`.

**Depends on:** `reading-realizer.md` (in progress). The meaning view and the round trip already exist, but the reader fields its later phases add are what make a passing trip mean the IR is complete. The interpreter (log, matcher) and the solver (`clashes`, `follows`) have landed.

**Design authority:** *none* for the genre, its conventions, and tooling built on the current grammar. A grammar change made for this proposal is only a form the user accepted under [Open decisions](#open-decisions), made through its owning grammar page; a lexicon addition is only the rows the user approved.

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
- **No grammar added for software's sake.** Any gap the pilot finds goes to Open decisions and must pass [feature-criteria.md](../../../meta/feature-criteria.md) as a general feature of the language, or be resolved by a convention.
- **No learner-facing pages.** Spec conventions live in the meta note `docs/meta/ageben-spec.md`. A published page teaches no new form, so it can be added later if the genre proves out.
- **No English-host hybrid.** This is full Ageben, not Claritish.
- **No solver rows.** A sentence the solver leaves (`left`) is reported as *cannot tell* by the contradiction check. A new row is its own change, confirmed by the user per [adding a row](../../../meta/solver.md#adding-a-row).

## Why Ageben fits

Three properties do the work:

- **One parse.** Fences close lists explicitly ([joins](/joins#join-type-vowel-series)). [SHARED](/list-structure#a-word-for-the-whole-list) says when an adjective covers every item. [Scope islands](/scope-islands#scope-islands) limit a binder. The parser reports any reading no rule picks between (`--check-ambiguity`).
- **Ending and vowel scales carry meaning a spec needs.** On a list, a restrictor, or a universal fence, closed **-l** vs open **-m** is exhaustive vs non-exhaustive. On a say word it is the source: **-l** a rule, **-m** a person, **-r** nobody, i.e. custom. On a stance it is how settled the thing is.
- **The tools that read meaning already exist.** The interpreter gives one reading per clause (the bare claim and the frames around it) and a log with a matcher. The solver finds clashes over a log, including a universal ban against one stated instance. The realizer's meaning view strips the form from a reading, and its round trip shows whether a reading holds the sentence's whole meaning. [ageben.ts](../../../../src/agent/ageben.ts) bundles the parser for an agent with no repo.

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
| Open question the implementer must ask, not answer | fill-ask question | [fill ask](/questions#question), [which blank](/fill-ask-jobs#what-kind) |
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
| Exclusive choice, whole-list denial | set joins | [set joins](/set-joins#and-or-and-denying-a-whole-list) |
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
- **Statement kinds** (from `statementKind` in `src/interpret/kinds.ts`, which reads the act words and frames of each reading): *requirement* (a say word), *norm* (`yol yal`, a stacked act), *task* (`yol`), *fact or assumption* (statement + channel), *decision* (decision stance), *wish* (want), *question* (fill-ask or polar), *scenario* (notional rehearsal), or *other*. A say word and `yol yal` are two kinds, shown side by side: a reading with both gets both (`yol yal … hwovol` is a norm and a requirement). Both are allowed; the say word is house style in examples because it carries a source and a reach the stacked act does not.

### The IR

The interpreter reads each clause into a **reading**: a claim (verb, roles, predicate, details) and the frames around it. `src/spec/ir.ts` adds only what is specific to a spec, and emits one record per sentence:

| Field | From |
|-------|------|
| `id`, `topic` | the `@ id` line (or the line number); the reader's topic link |
| `kind` | the statement kinds `statementKind` gives for the reading (above); one or more |
| `english` | the `= English` line |
| `gloss` | the morph gloss line |
| `meaning` | the realizer's meaning view of each reading (`project` in `src/realize/meaning.ts`): the reading with every parsed word, construction id and position taken out |
| `trip` | the round-trip verdict of the sentence (`tripEntry` in `src/round-trip/round-trip.ts`) |

The readings themselves stay inside `src/spec/` for the checks; the prompt and the JSON output carry only the meaning view. What a spec needs is found by frame family ([frame families](../../../meta/interpreter.md#frame-families) is the authority):

| Spec needs | In the reading |
|------------|----------------|
| act word(s), firmness | `force` frame |
| reach, whose say, answer, source ending, `bl-` holder | `say` frame: its `values` and `party` |
| channel and strength, source, hand number, whose channel | `evidenceOf` (`src/interpret/evidence.ts`) on the reading's frame path |
| MAY | `stance` frame |
| whose claim | the `owner` step of `standingOf` (`src/interpret/standing.ts`) on the claim's path; `commitment(steps, owner)` says whether that owner holds it |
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

The IR never re-derives a reading, and `src/spec/` never walks the parse tree ([parse or reading](../../../meta/interpreter.md#parse-or-reading)). A field a spec needs that no reading carries is a [stop-and-alert](../../../meta/procedures/conducting.md#stop-and-alert) finding for the interpreter's classification table, so the fix reaches every tool at once.

### Checks

| Check | Fails / warns |
|-------|---------------|
| Unparsed sentence; an `unread` construction; or a reading whose `unordered` holds a pair of frames (two meanings on one tree) | fail |
| Round trip `different` or `gap:missingValue`: the reading may not hold the sentence's whole meaning, so the IR may miss a distinction | warn; other gap kinds are a note |
| Open fill-ask or `thomal` | fail for *ready to implement*; listed as questions |
| A clash: the solver's `clashes` over the spec's log, such as a universal ban against one stated instance; and, for each act a say word fits, `sayStands` (`src/interpret/solve-say.ts`) giving `unsettled`, say words that hold and disagree with no test of the precedence rule to order them | fail, every id in the clash or behind the verdict; `giveUp`'s smallest set as a note |
| A tension: `sayStands` on an act finds say words that fit it and disagree (a rule and a stakeholder, or two stakeholders), and the precedence rule sets some aside ([which say words clash](../../../meta/solver.md#holders-and-say-words)) | warn, every id, naming the say word that holds and the test that set each other one aside |
| A reading the solver leaves (`left`) | note: *cannot tell*; the contradiction check did not cover it |
| Closed universal or `hual` backed by only a weak channel (the strength `evidenceOf` gives) | warn: no exceptions claimed on thin evidence ([usually vs must](/usually-vs-must#general-claims)) |
| Open list (**-m**) on occasions or a fence | note to the implementer: cases are not exhaustive; handle the rest |
| Fact with no channel (`evidenceOf` gives none) | warn: source unknown |
| `thoger` decision | note: isolate behind an interface |
| `thagor` plan | note: implementer designs the details and reports them |
| Assumed consent (`-r`) | warn: assumed consent |
| Name used before its glossary sentence (log order) | fail |

Every check is a query over the spec's log of readings, or a solver job on it. A check that needs an inference neither makes reports *cannot tell*, never a pass.

### Implementation and read-back

1. `npm run spec -- check FILE` builds the log, the IR, and runs the checks.
2. `npm run spec -- prompt FILE` writes an implementation prompt: the IR as JSON (meaning views, kinds, English, glosses), the notes from the checks, and a rule to cite sentence ids in every test name and in a trace table.
3. `npm run spec -- readback FILE SUMMARY` takes the implementer's own Ageben summary of what it built (a file in the same format, written with the agent parser bundle) and builds its log. The matcher's `match` pairs the summary's claims with the spec's. For each pair, `diffCanonical` (`src/interpret/equal.ts`) compares their canonical forms (`canonicalReadings`) under the rules `compareCanonical` uses: the frames missing, extra, or changed (family, key, `values`, `party`), such as a say word, a condition, or a binder, and the fields of the reading outside its frames that differ. A spec claim with no pair is *missing*, and a summary claim with no pair is *extra*. Then the solver's `clashes` runs over the two logs together: a clash that joins a spec id and a summary line is a conflict between what was asked and what was built.
4. `npm run spec -- render FILE` writes glossed HTML for reviewers: sentence, morph gloss, the author's English, and check notes inline.

### Vocabulary

Specs need words like *request*, *account*, *error*, and *retry*. The lexicon already has concrete roots for several nearby things (laptop, keyboard, folder, envelope, email, inbox, key, receipt, ledger, calendar, clock, link, ID, wastebasket, credit card, cloud). Three layers, in order of preference:

1. **Lexicon roots and compounds** where the gloss matches ([lexicon.md](../../../meta/procedures/lexicon.md)).
2. **Project -n names** defined in the glossary, for entities specific to one system.
3. **Opaque spans** for code identifiers that must be copied exactly.

The pilot counts how often each layer is needed. Vocabulary grows per concept from those counts: a general concept with no root that the pilot needs repeatedly becomes a proposed lexicon row with a concrete seed (most software concepts have a picture: an envelope for a request, a broken chain for an error). The user approves the list before the rows are added.

### Gaps the pilot should test

Each is a guess, to confirm or rule out. None is a decision yet.

- **Data shape and cardinality** (*an order has one to five items*): of-relations + number ranges. Is that natural?
- **Defaults** (*by default, X; the user may change it*): a requirement plus `hwozem`, or a missing form.
- **Event triggers** (*when payment fails, notify*): a hinge, an occasion, or a restrictor's occasion clause (`huxal blarl …`). Which one does the grammar intend?
- **Rationale that is not a human need** (cost, latency): `thahum` with an ordinary clause should cover it. Confirm.
- **SHOULD**: candidates are a prescription stance for a named sake ([ought for a sake](/ought-for-a-sake)), a soft act (`yom yal`), and an open restrictor (`huam`, *as a rule*). The pilot records which one each SHOULD sentence reached for. The expected outcome is the prescription where a human need is the reason and the soft act otherwise.

## Decisions

Decided by the user:

1. **Two ways to state a requirement** (2026-11-11; revised 2026-12-02). A requirement may be a say word or a stacked act. Decision 2 of `shared-interpretation.md` (user, 2026-12-02) reverses the 2026-11-11 clause that the IR normalizes both: they are two kinds, *requirement* and *norm*, shown side by side, since the say word carries a source and a reach the stacked act does not ([spec documents](#spec-documents)).
2. **Vocabulary per concept** (2026-11-11). Software vocabulary is added per concept from the pilot's counts ([vocabulary](#vocabulary)).
3. **Conventions in a meta note** (2026-11-11). The conventions stay in a meta note, not a published page.
4. **Where the tooling lives** (2026-11-11). Tooling lives in `src/spec/`, with spec files named `*.spec.ab`.
5. **The IR is a view over the shared interpreter** (2026-11-13). The IR is a view over the shared interpreter's readings, and the contradiction check and read-back use its log and matcher; `src/spec/` never walks the parse tree itself ([the IR](#the-ir)).

Deferred to the pilot: the form for SHOULD ([gaps the pilot should test](#gaps-the-pilot-should-test)).

## Open decisions

Moved here from the pilot's audit, [lending.findings.md § Proposed decisions](../../../../src/spec/fixtures/lending.findings.md#proposed-decisions), by the planner of `ageben-spec-decisions.md` (2026-12-07). Every form below was checked with `node scripts/parse.mjs --check-lexicon` that day. Conventions the grammar already settles (event triggers, defaults, the resume of a name, the due date) are in the findings and need no decision.

**D1. A span after a `bl-` host** (pilot G3, G4). *Anaxageran is the table `<loans>`* is an identity, whose second label goes on `bl-` after `gorel` (`zalazun gorel blazozon.`). The parser rejects a span there: `zanaxageran gorel bl<loans>.` fails with *a bl- word completes the /ɡ/ /h/ or /th/ word right before it*, a message that misleads, since `gorel` is right before it. No page teaches the form. The pilot wrote `g<loans>`, a loan adjective (*is loans-ish*), which says a quality, not *the same thing*.
- (a) Let a span stand wherever a `bl-` word does (`zanaxageran gorel bl<loans>.`), as the spans page already says a span fills any role a word can. A spec names code objects in nearly every glossary line, and the learner's guess becomes right. Cost: a parser change and a row on the spans page, with the parser's message fixed in the same change.
- (b) Convention, no change: the code name as a named `/ɡ/` label, `zanaxageran g@<loans>.` (`g-NAME.OPAQUE`), *goes by the name `loans`*. Parses today, but it says *named*, not *is the same one*, so a check that compares identities misses it.
- (c) Keep the loan adjective `g<loans>`. Wrong meaning: a precise claim reads as a vague one.

**Recommendation:** (a) (medium), with (b) as the convention until it lands: one rule the learner already expects, and the meaning a glossary needs.

**D2. A failed act as a trigger** (pilot R7, *when a member's payment fails*). No page teaches *X fails to V*: `zegayaxeyer varal voguvom` is two verbs, and `zaram om begayaxeyer voguvom` reads *the member's debt fails*.
- (a) The ability gap, `… thohem blarl zegayaxeyer varaxol.` (*the member can't pay right now*). Taught, but it says inability, not a failed try.
- (b) The try with its fallback, `zegayaxeyel howam varal xen zunoxemunan begayaxeyer demunal voboham.` (*a member tries to pay; failing that, Unoxemunan emails them*). Taught on `try.md`; keeps the attempt apart from its outcome, which the rationality goal favors.
- (c) The tool fails, `… thohem blarl zegayaxeyer aol bageral voguvom.` (*the member fails with the card*), right when the instrument is what fails.
- (d) A new form: `voguvom` taking the failed act as its object. New learning for a meaning (b) and (c) already cover.

**Recommendation:** (b) for a failed act and (c) when the tool fails, as the house convention in `docs/meta/ageben-spec.md`; (a) stays for a known inability; no new form (medium). Only (d) changes the grammar.

**D3. The form for SHOULD** (pilot R11, R12; deferred to the pilot by the 2026-11-11 decisions). R11 reached for the prescription for a named sake (`thowethem blegayaxeyel`, members' understanding), R12 for the soft act (`yom yal`, no reason given); nothing reached for the open restrictor `huam`, which the pilot's D1 reads as *usually*. Two sentences are a small sample.
- (a) The expected split: a prescription when a human need is the reason, the soft act otherwise; a reason that is not a human need (cost, latency) goes on the soft act as `thahum blarl …`, as the pilot's F1 confirms. The prescription names whose good the advice serves, the compassion nudge where it belongs. Cost: the writer picks the prescription's ending (`-l` invited, `-m` unasked, `-r` tryout), one more choice per SHOULD.
- (b) The soft act always, the reason as a sake motive: `yom yal zunoxemunan demunal gamezem varuyol thowethom blegayaxeyel.` One form for every SHOULD, which the IR already files as `norm`, but it loses the *advice, not yet done* reading the prescription gives.
- (c) The open restrictor `huam`: a generalization (*as a rule, it is so*), not a norm; it states a wish as a pattern.

**Recommendation:** (a) (medium). It needs the reader gap behind R11 fixed first ([Classes](../../../../src/spec/fixtures/lending.findings.md#classes): a prescription's sentence is filed as `fact`), or the checks take every prescribed SHOULD as a stated fact; that fix and the IR kind it files under (`norm`, or a kind of its own for advice) follow the grammar and are the plan's to settle.

**D4. Lexicon rows** the pilot needed more than once and had no published root for ([Vocabulary](../../../../src/spec/fixtures/lending.findings.md#vocabulary): layer 1, 35 content stems with 3 unpublished x-compounds and 2 stand-ins; layer 2, 5 names; layer 3, 3 spans).

| English concept | Concrete seed | Uses in the pilot | Now written |
|-----------------|---------------|-------------------|-------------|
| member (of a club or service) | a membership card on a lanyard | 38 words in 35 sentences | `egayaxeye` (group-x-person); the published phrase `zeyel gobom blanaxohahan danal vageral.` (*part of*) works but is a phrase |
| late fee | a stamped overdue slip tucked in a book | 14 words in 13 sentences | `aruxudere` (deadline-x-cost); the published `ebayomara` is a fine for breaking a rule |
| lost (no longer found) | an empty hook where a key hung | 3 (L8, D4, F6) | `goguvom` (*failure*); *lost* is only an alias on `oguvo` |

Not rows: *library* is published (`analohaha`) and *compute* is published (`aboro`), which the pilot should use; *loan*, *payment* and *deadline* are aliases or senses that read right; *service*, *librarian* and *charge* came up once each.
- (a) All three: *member* and *lost* as roots from their seeds, *late fee* as a dictionary compound.
- (b) *Member* as a root and *late fee* as a dictionary compound; *lost* waits for a second pilot.
- (c) None yet: keep the x-compounds and stand-ins until a second pilot counts again.

**Recommendation:** (b) (medium). A spec about people uses *member* in almost every rule, and the compound is two concepts where readers expect one; *late fee* is one concept a dictionary compound names; three uses of *lost* in one pilot is thin (low for *lost* either way). Spellings come from `npm run convert-word` through the lexicon procedure.

**Not for the user** (the plan settles these per their owning procedures once the above are settled): the missed published forms (`analohaha`, `aboro`), the reader gap behind R11, the realizer gaps A to I and solver rows J of [Gaps found](../../../../src/spec/fixtures/lending.findings.md#gaps-found), `clashes` reading the spec line format (K), and how read-back pairs identical claims and counts a carried evidential ([Pilot run](../../../../src/spec/fixtures/lending.findings.md#pilot-run)).
