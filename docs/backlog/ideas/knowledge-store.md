# A knowledge store: one library of facts, rules, tools and methods, in Ageben

**Status:** IDEA, 2026-11-16. Decided 2026-12-02 in `shared-interpretation.md` (user, decision 3): an entry is withdrawn by the same forms as an order or a grant (question 2). Added 2026-12-21 (user): identity by a hash of an entry's meaning, after Unison (*Identity by hash*, questions 8 to 10).  
**Related:** the agent that reads and writes it (`ageben-agent.md`); the solver that reasons over it (`clingo-solver.md`); the search surface over the same readings (`structural-search.md`); the graph store, memory server and calibration blurbs in `various-interpreter-applications.md`; the interpreter's reader, log and matcher ([interpreter.md](../../meta/interpreter.md), `src/interpret/`); the shared readers it types and withdraws entries by ([kinds.ts](../../../src/interpret/kinds.ts), [standing.ts](../../../src/interpret/standing.ts), [in-force.ts](../../../src/interpret/in-force.ts)) and the action descriptions of `shared-interpretation.md` (`readActions`, its pilot in [actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt)); wizard content as morph gloss ([wizard-game.md](../../meta/wizard-game.md)); the English helper ([english-helper.md](../../meta/procedures/english-helper.md)); the WordNet link ([src/wordnet.ts](../../../src/wordnet.ts)) over the roots in [lexicon-published.csv](../../../data/lexicon-published.csv).

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

The agent's sketch names a log, a tool catalogue and a method library, and says only that each is written in Ageben. Nothing says where they are kept, how the agent finds the few entries a goal needs among many, how an entry is added or withdrawn without breaking what rests on it, or where the first entries come from. Without that, each domain would build its own store, and nothing learned in one would serve another.

## Sketch

One store for everything the agent knows and knows how to do. The text is the only authority; whatever the agent runs on is rebuilt from it.

**An entry** is one sentence or short paragraph, plus a sidecar: status (proposed or confirmed), the entries it was derived from, a count of uses and successes, and for an import its batch. What the sentence can state stays in the sentence: holder, channel and date are frames, not sidecar fields, and whether an entry is still in force is read from the text (*Updating*).

**The grammar types the entry.** There is no schema language. The entry's statement kind (`statementKind`) and its standing (`standingOf`, `commitment`) say what it is:

| Entry | Read from |
|-------|-----------|
| fact | kind `fact` whose `commitment` is `yes` for the store's speaker; a claim told by a source or held by a holder is kept as that owner's |
| rule | kind `fact` with a `scoped` step: an open universal, or a *usually* claim |
| tool | an action description, read by `readActions`: the call and the kind each role takes, needs (the *only if* hinge `thebem`), gives (CAUSE) and yields (a fill question) |
| method | a sake over a clause sequence (open in `ageben-agent.md`, question 2) |
| policy | kind `requirement` (a say word, as a permission) or `norm` (`yol yal`) |

**Stored as morph gloss**, as wizard content is, in plain files under git. A respelled root never breaks the store, and every change is a diff a person can review. Spellings, readings and solver rules are generated.

**Packs.** A core pack holds domain-free rules (time, place, possession, transfer, containment, telling). A domain pack (the wizard world, files, a calendar) declares the roots it gives rules for and whether its world is closed. An episodic log holds one run's dated observations. A proposed layer holds learned and imported entries until confirmed.

**Finding entries is the interpreter's matcher.** The store is a set of interpreter logs, so it has no index of its own, and `structural-search.md` works over it unchanged:

- *Methods whose sake is X* is a search by shape. *Tools whose result is Y* searches the gives and yields of the records `readActions` returns, each a reading.
- A match comes back with its standing, and only a reading whose `commitment` is `yes` is used as a fact. A claim a named source told hands its standing to that source, so it is never used as a fact; unsourced hearsay is no step, so it stays asserted with its channel, and a trust rule is a filter on source and channel.
- A method for a compound's head serves the compound, by the matcher's compound-to-head switch. The most specific match wins.

**What the store adds to the matcher:**

- **Slice by goal.** Record at build time which rule's result feeds which rule's condition. Start from the goal's roots, take the closure, and hand the solver only that slice. Grounding size is the main cost, so the solver never sees the whole store.
- **Choose.** The matcher does not rank. Preferring the most specific, then the most proven, method is the store's job.
- **Plan one level at a time.** Methods break a task down, so the solver never searches the flat space of tool calls.

**The graph store is a later backend, not a second store.** Triples with frame annotations are what the matcher needs at scale, and the closure, *derived from* walks and same-shape lookups become graph queries. It is rebuilt from the text like every other cache, and it finds what was stated; what follows stays with the solver. A method's steps are ordered and share roles, so they need explicit next-step edges.

**Updating:**

- **Append only.** An entry is withdrawn by a later one, never deleted, so the explanation of a past run still resolves. The live store is what `inForce` returns.
- **Admission gate.** An entry whose reading `sameReadings` finds already stored is refused, and one whose `commitment` is `denial` for a claim already stored is flagged. The solver then checks the entry against the store: a clash reports its core and asks; an entry that already follows is not stored.
- **Methods carry their tests.** Each keeps the goals it has solved. An entry that makes one unsolvable is refused.
- **Repair by exception.** A method that fails gains a *not when Y* clause; it is not dropped.
- **Gap ledger.** Each *I have no method for this* is logged by root. The ledger says what to write next.

**Identity by hash** (after [Unison](https://www.unison-lang.org/docs/the-big-idea/), which names each definition by a hash of its syntax tree and keeps names as labels on hashes). Here the hash is of meaning, not text: of the canonical form `sameReadings` builds from the normal reading ([equal readings](../../meta/interpreter.md#equal-readings)), keyed on lexicon rows, so a respelled root, a reordered sentence or a pack written in other words gives the same hash. It is an index over the text and never a second record.

- **Admission is a lookup.** An entry whose hash is stored is the duplicate the admission gate refuses. A pair `sameReadings` calls `unsettled` has no hash equality to rely on and goes to the full comparison.
- **Names on hashes.** A method's task is its name and its steps its body. Alternative methods are several hashes under one name; a repair is a new hash the name moves to, and the old body still resolves, so a past run's explanation names exactly what ran.
- **Derived results keyed by their inputs' hashes:** a method's tests, its capability set (`tool-sandbox.md`), the closure a goal's slice takes, the solver rules of a slice. One whose inputs have not changed is never computed again. Each is a cache, rebuilt from the text like every other.
- **A changed dependency makes a to-do list.** When a tool's description or a method changes, every method that uses it runs its tests again, and each that fails is listed beside the gap ledger. The admission gate refuses an entry that breaks a test; this covers an entry that changes under a method that rests on it.
- **The proposed layer as a branch.** Proposed entries sit on a branch over the confirmed store, and confirming one merges it; a bad import batch is dropped as its branch.
- **Late binding in a method, early binding in a plan.** A Unison definition names what it uses by hash; a method names its steps by shape, and the matcher picks the most specific match when it is used, so a new, more specific method serves old callers unedited. The two meet in the instantiated plan (`ageben-plan.md`): it records the hash of each tool and method the planner picked, so a run does what was approved, the run log says which pick a later solve would change, and a grant approved for a plan covers those hashes, not whatever a description says by the time the step runs.

**First entries, in order:**

1. The wizard pack, generated from the engine: each verb handler becomes a tool through its action description (the pilot covers the first ten), the world model becomes facts.
2. A taxonomy over published roots from the WordNet link, which method inheritance needs.
3. Core rules written by hand, a few sentences per root (what it requires, what follows from it), only for roots the first pack uses, then by the gap ledger.
4. Methods, written by hand or generalised from successful wizard runs.

The format is universal from the start; coverage grows from what the agent fails on.

**Mass import (later).** The agent calls no language model; data preparation may. The model is an untrusted drafter with deterministic checks between it and the store.

- **Templates first.** For a structured source such as Wikidata, the model drafts one clause template per property, a person reviews each, and code fills them. A few hundred reviewed templates cover millions of statements.
- **Prose through gates.** The model splits text into single claims, each tied to its source sentence, and translates them using published roots. A claim is kept only if it parses and the interpreter builds a reading; its numbers, dates and names equal the source's as values; and it has no frame the source did not state. Then an English gloss generated from the parse, with no model, is judged against the source by a second model, in both directions. Last, the admission gate.
- **No approximating.** A claim that needs a root the lexicon lacks is refused and tallied by missing concept.
- **Held as reported.** An imported claim is said by its source, never asserted, and sits in its own pack. The sidecar records model, prompt version and batch, so a bad batch is withdrawn whole.
- **Measured.** A hand-checked gold set scored per frame family, a sample audit per batch, and a count against the source each time the agent finds an imported claim wrong.

**Worked example.** The goal is *Ana has the report*. The matcher finds no method for *get a report to a person*, widens to the head, and finds *get a document to a person*. The closure from that method's steps pulls in three tool entries, the core rules for possession and transfer, and one episodic fact, reported by Lee. The solver grounds about a dozen entries out of thousands. The run succeeds, so the method's count rises and the goal joins its tests. Later a send fails on a file that is too large: the method gains an exception, held in the proposed layer until confirmed.

## Open questions

1. **Where the widening switches live.** Settled in `clingo-solver.md` (user, 2026-11-18): the conditions for each step stay TypeScript functions that the matcher and the solver's translator both call, so the two agree by construction; `structural-search.md` keeps them as matcher switches.

2. **Marking an entry withdrawn.** Settled in `shared-interpretation.md` (user, 2026-12-02, decision 3): in Ageben, by the forms that withdraw an order or a grant. A later entry withdraws an earlier one when it is the opposite of the same act, or the same reading said again under *no longer*, which is searchable under its own `former` heading (`structural-search.md`). `inForce` lists the entries no later one withdraws, so the sidecar keeps no withdrawn status.

3. **Saying a claim was translated by a model.** (a) Sidecar only. (b) In Ageben, perhaps through the holder seam. A grammar question for the user. **Recommendation:** none; (a) works meanwhile.

4. **Who confirms a proposed entry.** (a) The user, always. (b) The user for rules and methods; facts pass on the gates alone. (c) Per pack. **Recommendation:** (b). A wrong rule changes what the solver infers everywhere; a wrong fact is one reported claim.

5. **Looking a fact up outside.** The agent's non-goal rules out open-world tasks. Is a Wikidata lookup, as a tool whose result is logged as reported, inside that line? (a) No outside lookups. (b) Facts only, never methods. **Recommendation:** (b), once a real domain needs it.

6. **Imported generalisations.** A model that turns *usually* into *all* changes inference, and no gate catches it reliably. (a) Import facts only. (b) Rules and methods too, each confirmed by a person. **Recommendation:** (a) first.

7. **Bridging vocabularies.** Two packs that use different roots for one idea do not find each other's entries. (a) Review each pack against the core pack's roots. (b) Stated bridging rules. **Recommendation:** (a), with (b) where two roots truly differ.

8. **When the canonical form changes.** A new rewrite in `normalize`, or a new comparison in `sameReadings`, changes many hashes at once. (a) Store a canonical-form version beside each hash and rehash the store when it changes; (b) hash the text and the parse only, and compare meaning as now. **Recommendation:** (a): rehashing is a rebuild like any cache's, and (b) loses the lookup in admission. Confidence **medium**.

9. **What a hash covers.** (a) The reading alone; (b) the reading and the sidecar's status and source. **Recommendation:** (a): the same claim told by two sources is one claim with two owners in the log, and a status change is not a new entry. Confidence **medium**.

10. **Whether a method may pin a step.** Late binding lets a better method take over unasked, which a person who tested one exact chain may not want. (a) Never: pinning is the plan's alone; (b) a method may name a step by hash where its author says so. **Recommendation:** (a) until a stored method fails because a new, more specific one took over a step. Confidence **low**.

## Non-goals

- Not a general encyclopedia. Wikipedia prose is not a first source, and nothing is bulk-loaded before a domain needs it.
- No write goes to a cache first. The graph store and solver rules are always rebuilt from the text.

## Not checked

- Whether Clingo's WASM build lets facts be switched without grounding again, which belief revision over a large slice would want.
- Licences: Wikidata is believed public domain and Wikipedia share-alike; whether share-alike would attach to a derived store.
- Whether ConceptNet or SUMO is usable as a checklist for core rules (*used for*, *has prerequisite*, *causes*), and how noisy each is.
- Cost per admitted claim for a prose import. A small pilot batch would measure it.
