# A knowledge store: one library of facts, rules, tools and methods, in Ageben

**Status:** READY, 2026-12-23. Written from the idea of 2026-11-16 at the user's request. Decided 2026-11-18 in the solver's design (user): the conditions for each widening step stay TypeScript functions that the matcher and the solver's translator both call, so the two agree by construction ([matching](../../meta/interpreter.md#matching), [encoding](../../meta/solver.md#encoding)). Decided 2026-12-02 in `shared-interpretation.md` (user, decision 3): an entry is withdrawn by the same forms as an order or a grant. Added 2026-12-21 (user): identity by a hash of an entry's meaning, after Unison. Decided 2026-12-22 (user): tools are generic-UI manifests, policies are the permissions state, packs are written in the line format of action descriptions and specs, in morph gloss; use counts and solved tests come from run logs, not the sidecar; confirming an entry is a record the user says; the store keeps a root index as a cache; it returns candidates and never chooses among them; mass import is its own idea, `knowledge-import.md`. User decision (2026-12-23), knowledge-store.md, decision 1: (b), and in the wizard world everything passes on the gates alone, as `ageben-agent.md` (question 6) recommends for learned methods there. User decision (2026-12-23), knowledge-store.md, decision 2: (a), with (b) where two roots truly differ. User decision (2026-12-23), knowledge-store.md, decision 3: (a): rehashing is a rebuild like any cache's, and (b) gives a reordered sentence another hash, which loses identity by meaning. User decision (2026-12-23), knowledge-store.md, decision 4: (a): one claim is one entry, and its provenance says everything that supports it; (b) stores the same claim many times.
**Related:** the interpreter's reader, log and matcher ([interpreter.md](../../meta/interpreter.md), `src/interpret/`): `statementKind` in [kinds.ts](../../../src/interpret/kinds.ts), `standingOf` and `commitment` in [standing.ts](../../../src/interpret/standing.ts), `inForce` in [in-force.ts](../../../src/interpret/in-force.ts), `sameReadings` and `canonicalReadings` in [equal.ts](../../../src/interpret/equal.ts) ([equal readings](../../meta/interpreter.md#equal-readings)), `readActions` in [actions.ts](../../../src/interpret/actions.ts) ([action descriptions](../../meta/interpreter.md#action-descriptions)) and its pilot [actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt); knowledge views ([interpreter-hosts.md](../../meta/interpreter-hosts.md#knowledge-views), `src/interpret/view.ts`); the [solver](../../meta/solver.md) and its [jobs](../../meta/solver-jobs.md); [structural search](../../meta/structural-search.md) (`src/search/`); manifests and binding files ([generic-ui.md](../../meta/generic-ui.md#manifests), `src/generic-ui/manifest.ts`); the permissions state and its canonical text ([agent-permissions.md](../../meta/agent-permissions.md#canonical-text)); the spec line format ([ageben-spec.md](../../meta/ageben-spec.md)); the realizer's [meaning view](../../meta/realizer.md#meaning-view); wizard content as morph gloss ([wizard-game.md](../../meta/wizard-game.md), `src/game/`); the WordNet link ([src/wordnet.ts](../../../src/wordnet.ts)) over the roots in [lexicon-published.csv](../../../data/lexicon-published.csv). Ideas that build on it: `ageben-agent.md` (the agent that reads and writes it), `ageben-plan.md` (what a method says), `plan-planner.md` (methods to plans), `plan-executor.md`, `tool-sandbox.md`, `asp-compile.md`, `argument-map.md`, `manifest-to-app.md` (question 4), and the graph store, memory server and calibration blurbs in `various-interpreter-applications.md`.  
**Areas:** `engine`, `tooling`  
**Parallel:** yes  
**Design authority:** *none* (tooling: it adds no form and changes no reading; core rules are written in forms the pages already teach).

## Problem

The agent's sketch names a log, a tool catalogue and a method library, and says only that each is written in Ageben. Nothing says where they are kept, how the agent finds the few entries a goal needs among many, how an entry is added or withdrawn without breaking what rests on it, or where the first entries come from. Without that, each domain would build its own store, and nothing learned in one would serve another.

## Goals

- One store for everything the agent knows and knows how to do, kept as text under git. Every other form of it (indexes, solver rules, hashes) is a cache rebuilt from the text.
- The grammar types each entry. There is no schema language, and the store adds no frame rule of its own.
- A goal reaches the solver as a small slice of the store, never the whole of it.
- An entry is added through a gate, and withdrawn by a later entry, never deleted.
- The first entries come from the wizard engine, so the format is tried on a real domain before anything is imported.

## Non-goals

- **Not a general encyclopedia.** Wikipedia prose is not a first source, and nothing is bulk-loaded before a domain needs it. Mass import is `knowledge-import.md`.
- **No write goes to a cache first.** Indexes, hashes, a graph store and solver rules are always rebuilt from the text.
- **No choosing.** The store returns every candidate with what a chooser needs; which one runs is the agent's (`plan-planner.md`, question 5).
- **No method machinery before methods have a shape.** What a method says is `ageben-plan.md`'s; the parts that need it wait for that ([later parts](#later)).
- **No graph store yet.** Triples with frame annotations are what the matcher needs at scale. It would be a later backend over the same text, found by what was stated; what follows stays with the solver.

## Design

### Entries and packs
<a id="entries"></a>

**An entry** is one sentence or short paragraph, with an `@ id` line and an `= English` line, in the line format that action descriptions and specs already share ([spec documents](../../meta/ageben-spec.md#spec-documents)). The `@ id` is the entry's name. Entries are written in **morph gloss**, as wizard content is, so a respelled root never breaks the store, and every change is a diff a person can review. Spellings, readings and solver rules are generated from it.

**A sidecar** holds only what a person or an import writes: the entries an entry was derived from, and for an import its batch. Whatever the sentence can state stays in the sentence: holder, channel and date are frames. Whether an entry is still in force is read from the text ([updating](#updating)), and how often it was used and how often it worked is read from the run logs ([derived results](#derived)).

**The grammar types the entry.** Its statement kind (`statementKind`) and standing (`standingOf`, `commitment`) say what it is:

| Entry | Read from |
|-------|-----------|
| fact | kind `fact` whose `commitment` is `yes` for the store's speaker; a claim told by a source or held by a holder is kept as that owner's |
| rule | kind `fact` with a `scoped` step: an open universal, or a *usually* claim |
| tool | a function of a generic-UI manifest: its action description, read by `readActions` (the call and the kind each role takes, needs, gives, yields), and its binding, which is the tool's sidecar ([manifests](../../meta/generic-ui.md#manifests)) |
| method | an action description whose cause is a sequence of acts, under a `<task>.how` label (`ageben-plan.md`) |
| policy | a say record of the permissions state, kind `requirement`, or a norm (`yol yal`) ([agent permissions](../../meta/agent-permissions.md)) |

**Packs.** A pack is a folder of entry files. A **core pack** holds domain-free rules (time, place, possession, transfer, containment, telling). A **domain pack** (the wizard world, files, a calendar) declares the roots it gives rules for and whether its world is closed. An **episodic log** holds one run's dated observations. The **proposed layer** holds entries not yet confirmed ([updating](#updating)). Each pack loads as an interpreter log, so the log, matcher, standing, knowledge views and structural search work over it unchanged.

### Finding entries
<a id="finding"></a>

**The matcher finds entries.** *Methods whose task is X* and *tools whose result is Y* are searches by shape, over the readings and over the gives and yields of the records `readActions` returns. A match comes back with its standing, and only a reading whose `commitment` is `yes` is used as a fact. A claim a named source told hands its standing to that source, so it is never used as a fact; unsourced hearsay is no step, so it stays asserted with its channel, and a trust rule is a filter on source and channel. What one party has access to is that party's knowledge view, so the agent can ask what the user was told apart from what it knows itself.

**A root index.** Structural search reads every passage again for each query, and over the grammar's 5,586 examples that takes seconds ([corpus](../../meta/structural-search.md#corpus)). So the store keeps an index from each lexicon row to the entries whose readings use it, built from the readings and rebuilt like any cache. A search asks the matcher only over the entries the index names for the query's roots, or for their heads when `widen` is on.

**Candidates, not a choice.** The matcher does not rank, and neither does the store. Each candidate comes back with how specific its match is (exact, or through a compound's head) and its count of uses and successes, and the caller chooses.

### Slicing by goal
<a id="slice"></a>

At build time the store records which rule's result feeds which rule's condition. A goal's slice starts from the goal's roots and takes the closure over that map and the index, and only the slice goes to the solver. Grounding size is the solver's main cost, so the solver never sees the whole store. A plan is made one method level at a time, so no slice is the flat space of all tool calls (`plan-planner.md`).

**The measure.** How many entries a goal's slice grounds, against the whole store, for each goal of the wizard world, is recorded on the store's meta page. It is the open risk of this epic, so the slice is built before the gate and the hashes.

### Updating
<a id="updating"></a>

- **Append only.** An entry is withdrawn by a later one, never deleted, so the explanation of a past run still resolves. A later entry withdraws an earlier one when it is the opposite of the same act, or the same reading said again under *no longer* (`former` in structural search). The live store is what `inForce` returns.
- **Confirming is said.** A proposed entry is confirmed by a say record of the confirmer's over its `@ id`, as a grant is said, and the confirmation is withdrawn by the forms that withdraw a grant. So the sidecar keeps no status, and who confirmed what, and when, is in the text. The proposed layer is a branch over the confirmed store; a bad import batch is dropped as its branch.
- **Admission gate.** An entry whose reading `sameReadings` finds already stored is refused, and one whose `commitment` is `denial` for a claim already stored is flagged. The solver then checks the entry against its slice: a clash (`clashes`) reports its core and asks, and an entry that already follows (`follows`) is not stored.

### Identity by hash
<a id="hash"></a>

After [Unison](https://www.unison-lang.org/docs/the-big-idea/), which names each definition by a hash of its syntax tree and keeps names as labels on hashes. Here the hash is of meaning, not text: of the canonical form `canonicalReadings` builds from the normal reading ([equal readings](../../meta/interpreter.md#equal-readings)), so a reordered sentence, or a pack written in other words that `normalize` makes the same, gives the same hash. The meaning view keeps a root by its spelling ([meaning view](../../meta/realizer.md#meaning-view)), so the hash first replaces each root's spelling with its row's `concrete` sense, the key morph gloss is written in; a respelled root then keeps every hash. The canonical form stays as it is. The hash is an index over the text, never a second record.

- **Admission is a lookup.** An entry whose hash is stored is the duplicate the gate refuses. A pair `sameReadings` calls `unsettled` has no hash equality to rely on and goes to the full comparison.
- **Names on hashes.** An entry's `@ id` is a label on its hash. A method's task is its name and its steps its body; alternative methods are several hashes under one name, and a repair is a new hash the name moves to, while the old body still resolves.
- **A changed dependency makes a to-do list.** When a tool's description changes, each entry that uses it (a method's step, a plan's hash) is listed, beside the gap ledger once methods exist.

### Derived results
<a id="derived"></a>

Each is a cache keyed by the hashes of its inputs, so one whose inputs have not changed is never computed again: a goal's slice and its solver rules, a tool's capability set (`tool-sandbox.md`), an entry's count of uses and successes, and once methods exist a method's tests. Counts and tests come from the episodic logs: a run that used an entry and reached its goal counts as a success for it, and a goal a method reached joins its tests.

### First entries
<a id="first-entries"></a>

1. **The wizard pack**, generated from the engine: each verb handler becomes a tool, its action description from the pilot and an in-process binding, and the world model becomes facts.
2. **Core rules**, written by hand, a few sentences per root (what it requires, what follows from it), only for the roots the wizard pack uses.
3. **A taxonomy** over published roots, from the WordNet link: a root's hypernym among published roots as a classification sentence, which widening past a compound's head and method inheritance need.

The format is universal from the start; coverage grows from what the agent fails on.

### Worked example
<a id="worked-example"></a>

The goal is *Ana has the report*. The matcher finds no method for *get a report to a person*, widens to the head, and finds *get a document to a person*; it returns that method as a candidate, matched through the head. The closure from that method's steps pulls in three tool entries, the core rules for possession and transfer, and one episodic fact, reported by Lee. The solver grounds about a dozen entries out of thousands. The run succeeds, so the method's count rises and the goal joins its tests. Later a send fails on a file that is too large: the method gains a *not when Y* clause, held in the proposed layer until confirmed.

### Later parts
<a id="later"></a>

These wait on `ageben-plan.md` becoming an epic, and get their story then:

- **Methods carry their tests.** An entry that makes a method's test goal unsolvable is refused.
- **Repair by exception.** A method that fails gains a *not when Y* clause; it is not dropped.
- **Gap ledger.** Each *I have no method for this* is logged by root, and says what to write next.
- **Late binding in a method, early binding in a plan.** A method names its steps by shape, and the matcher finds every fit when it is used, so a new, more specific method serves old callers unedited. The instantiated plan (`ageben-plan.md`) records the hash of each tool and method its planner picked, so a run does what was approved, the run log says which pick a later solve would change, and a grant approved for a plan covers those hashes, not whatever a description says by the time the step runs.
- **Methods first written:** by hand, or generalised from successful wizard runs.
- **Whether a method may pin a step**, a question for the story that builds methods. Late binding lets a new, more specific tool or method take a step over unasked, which a person who tested one exact chain may not want. (a) Never: pinning is the plan's alone. (b) A method may name a step by hash where its author says so; such a method breaks when its tool changes, and the store has two kinds of step reference. The risk is small, since an approved plan keeps the hashes it recorded and the store only offers a new candidate, which the next plan's approval shows. **Recommendation (low):** (a), until a stored method fails because a new candidate took over a step.

A store meta page, `docs/meta/knowledge-store.md`, owns the design above once it is built, with its row in `AGENTS.md`'s editor notes table.

## Stories

| Story | Part | After |
|-------|------|-------|
| `store-packs` | `knowledge-store.md#entries`, the root index of `#finding`, the wizard pack of `#first-entries`; the meta page | none |
| `store-slice` | `#slice`, candidates of `#finding`, core rules of `#first-entries`, the `#worked-example` without methods | `store-packs` |
| `store-admission` | `#updating` | `store-slice` |
| `store-taxonomy` | the taxonomy of `#first-entries` | `store-packs` |
| `store-hash` | `#hash`, `#derived` | `store-slice`, `store-admission` |

## Open decisions

1. **Who confirms a proposed entry.** A wrong rule changes what the solver infers everywhere; a wrong fact is one reported claim.
   - (a) The user, always.
   - (b) The user for rules, tools and policies; facts pass on the gates alone.
   - (c) Per pack, as its declaration says.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (b), and in the wizard world everything passes on the gates alone, as `ageben-agent.md` (question 6) recommends for learned methods there.

   **User decision (2026-12-23):** (b), and in the wizard world everything passes on the gates alone, as `ageben-agent.md` (question 6) recommends for learned methods there.

2. **Bridging vocabularies.** Two packs that use different roots for one idea do not find each other's entries.
   - (a) Review each pack against the core pack's roots.
   - (b) Stated bridging rules.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a), with (b) where two roots truly differ.

   **User decision (2026-12-23):** (a), with (b) where two roots truly differ.

3. **When the canonical form changes.** A new rewrite in `normalize`, a new comparison in `sameReadings`, or a lexicon row's `concrete` sense renamed (the hash keys each root by it) changes many hashes at once. Names, caches, and later the hashes a plan records and the grants approved for them are keyed by hash, so a silent change would leave an approved plan matching no tool.
   - (a) Store a version beside each hash, covering the canonical form and the `concrete` senses, and rehash the store when it changes, keeping a map from each old hash to its new one so plan records and grants carry over; two entries a new rewrite makes equal show as duplicates for review. A test pins sample hashes, so a change to the canonical form fails until the version is raised.
   - (b) Hash the gloss text and the parse only, and compare meaning in full at admission, over the candidates the root index names.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a): rehashing is a rebuild like any cache's, and (b) gives a reordered sentence another hash, which loses identity by meaning.

   **User decision (2026-12-23):** (a): rehashing is a rebuild like any cache's, and (b) gives a reordered sentence another hash, which loses identity by meaning.

4. **What a hash covers.** A source is a frame in the sentence, so *Lee says X* and *Kim says X* already hash apart; the question is provenance. The same bare claim can arrive from two import batches, or be derived from two sets of entries.
   - (a) The reading alone. A duplicate is not stored again: its batch and derived-from join the stored entry's provenance, and the entry stays while any of them still supports it, so dropping one bad batch never deletes a claim another batch gave too.
   - (b) The reading and the sidecar's derived-from and batch, so each batch keeps its own copy of the claim.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a): one claim is one entry, and its provenance says everything that supports it; (b) stores the same claim many times.

   **User decision (2026-12-23):** (a): one claim is one entry, and its provenance says everything that supports it; (b) stores the same claim many times.

## Not checked

- Whether Clingo's WASM build lets facts be switched without grounding again, which belief revision over a large slice would want (`asp-compile.md`, multi-shot).
- Whether ConceptNet or SUMO is usable as a checklist for core rules (*used for*, *has prerequisite*, *causes*), and how noisy each is.
