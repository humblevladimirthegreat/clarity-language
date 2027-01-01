# Knowledge store

<!-- retie: skip -->

**Status:** `src/knowledge/`: the entry format, the types, the pack loader, the core pack, the taxonomy, hashes and names, the root index, candidates, the rule map, slices, run logs, derived results, the proposed layer and admission  
**Design authority:** none. Every reading comes from the [interpreter](interpreter.md), and every tool from its [manifest](generic-ui.md#manifests); this page says how entries are kept and teaches no form.

The knowledge store keeps facts, rules, tools, methods, policies and plans as text under git, in Ageben. Everything else made from them is rebuilt from the text. The store has no schema language: the grammar says what each entry is.

## Entries
<a id="entries"></a>

An **entry** is one sentence or short paragraph in an entry file (`*.gloss`):

```
@ guard
z-{lion} | g-guard
= Lion is a guard.
```

- **The `@ id` line** names the entry. An id is used once in a pack.
- **The gloss line** is [morph gloss](glosses.md), so a respelled root changes no entry. A name is a `{concrete}` slot, as in [wizard content](wizard-game.md#writing-game-content). `spellGloss` (`src/knowledge/spell.ts`) spells it.
- **The `=` line** is the author's English, and optional. It never feeds the meaning.
- `#` starts a comment, and a blank line ends an entry.

**An entry is read alone**, so what it says never depends on its neighbours. A pronoun or a tag must find what it names inside its own entry.

## Types
<a id="types"></a>

`src/knowledge/entry-type.ts` reads the type of each clause of an entry from `statementKind`, `standingOf` and `commitment` ([standing](interpreter.md#standing)). The clauses a chain joins (`xam`, `xan`) each count, not the chain around them:

| Type | Read from |
|------|-----------|
| fact | kind `fact`, with no `scoped` or `conditional` step |
| rule | kind `fact` with a `scoped` step (an open universal, a *usually* claim) or a `conditional` one (an *if* claim) |
| tool | a line of an entry file that has a binding file, unless its id is `<name>.rule`, which is read as any other entry |
| method | an entry whose id is `<task>.how`: a result, with an act as its cause, or acts joined as [a method](ageben-plan.md#methods) joins them. Its task's `<task>.call` line, when the pack has one, is of this type too |
| policy | kind `requirement` or `norm` |
| plan | an entry whose id is `<name>.plan`, which the [plan reader](ageben-plan.md) takes |

An entry of any other kind is refused, as is one whose clauses are of two types. So a command is refused under any label but a plan's, and a plan is refused with the [plan reader's reasons](ageben-plan.md#refusals).

**A stored plan is never an order.** It says what could be done. Its turn in the log is marked `plan`, so `inForce` lists none of its commands, and the solver and the [rule map](#rule-map) leave it out.

**A type is not a claim that holds.** *Lion can talk*, *Lion doesn't walk* and *Lee says Lion walks* are facts too. Each entry carries its `commitment`, and its `owner` when a source or a holder has the claim, or when the claim is [the content of a telling](interpreter.md#standing). Use a bare claim as true only when the commitment is `yes`. An entry of several clauses has the commitment they share, and `no` when they differ; one clause that a source told makes the whole entry told.

## Packs
<a id="packs"></a>

A **pack** is a folder, `data/packs/<name>/`. `loadPack` (`src/knowledge/pack.ts`) takes its files' texts and is browser-safe; `readPack` (`src/knowledge/read-pack.ts`) reads the folder in Node.

| File | Holds |
|------|-------|
| `pack.json` | `name`; `layer`, `core` (domain-free rules) or `domain`; `roots`, the concrete senses of the roots it gives rules for; and `closed`, whether what the pack does not say is false |
| `<file>.gloss` | entries |
| `<file>.binding.json` | the [binding file](generic-ui.md#manifests) of the entry file beside it, which makes that file a manifest: its entries are tool lines, and each tool is a function `loadManifest` returns |
| `sidecar.json` | optional, by entry id: `from`, the ids an entry was derived from, and `batch`, the import it came in |

- **One log.** A pack loads as one interpreter log, one turn for each entry, all said by `store`. So the matcher, standing and structural search take it as any other log.
- **The sidecar holds no more than that.** Whatever a sentence can say stays in the sentence, and any other field is refused.
- **Loading refuses a pack whole**, with every problem at once: a line that does not spell, parse or read, an entry with no type, a tool with no binding, methods that [use themselves](ageben-plan.md#method-cycles).
- **The first pack** is the [wizard game](wizard-game.md#pack), written from its engine.
- **Nothing is deleted.** `liveEntries` gives the entries that [`inForce`](interpreter.md#in-force) says stand. `entryById` finds a withdrawn one too. A new entry comes in through the [gate](#admission).

## Hash
<a id="hash"></a>

An entry's **hash** (`hashOf`, `src/knowledge/hash.ts`) is a digest of what the entry says, not of its words. It digests the canonical form that [equal readings](equal-readings.md#the-comparison) are compared by, so two entries have one hash exactly when `sameReadings` calls them `same`.

- **A respelled root changes no hash.** The hash names each root by its row's `concrete` sense, as morph gloss does. Nor does a respelled hook or join, which it names by its job.
- **A quoted Ageben word keeps its spelling**, since the sentence is about that spelling. Its gloss holds the spelling too.
- **An `unsettled` pair has two hashes.** The hash covers the order of two frames that no rule orders.
- **It covers the reading alone**: not the `@ id`, the English, the sidecar or a tool's binding.
- **It is made when asked for**, and is a promise, since Web Crypto makes the digest.

### When a hash changes
<a id="hash-version"></a>

A hash also changes when what it is made from changes: the canonical form, or the name of a `concrete` sense. So each hash starts with a version, `HASH_VERSION`, and `data/packs/hashes.json` keeps the hash of every entry and every [tool](#names) of every pack. The file lets an old hash be followed to its new one: `currentHash` (`src/knowledge/stored-hashes.ts`) says what a hash recorded earlier is now.

`npm run pack-hashes -- --write` writes the file, and `npm test` fails while it is stale.

| What changed | What to do |
|--------------|------------|
| an entry's text | write the file. The old hash is not followed, since the entry says something else |
| the canonical form | raise `HASH_VERSION` by one, then write the file. The command refuses until then |
| the name of a sense | the same, with `--renamed OLD=NEW` |

- **An old hash is followed only when the entry still says the same**: its gloss line is as it was, or a renamed sense is all that differs. For a tool, that goes for all its lines.
- **Two entries that a change makes equal** are printed, for a person to review.
- **The samples** in the file are glosses with constructions that the packs lack, so that a change to the canonical form shows there too. To add one, add its gloss with an empty hash and write the file.

## Names
<a id="names"></a>

An `@ id` is a name for a hash, and a tool's name is a name for all its lines together (`src/knowledge/names.ts`).

- **A name can move** to another entry, as when a tool's description is corrected. The caller lists the names a batch may move in the batch's `moves`, so an import that happens to use a stored id is refused. A move [waits for the confirmer](#admission), whatever the entry's type.
- **The old entry is kept.** It leaves the entries and the log, so nothing searches it or concludes from it, and `byHash` still finds it.
- **One claim is one entry.** When a second batch gives a claim that is stored, its id, its batch and its `from` join the stored entry as another **source** (`joined`). `entryById` finds the entry by either id.
- **An entry stands while one of its sources holds**, and a source holds while everything in its `from` stands. `liveEntries` works this out, so what was derived from a withdrawn entry goes with it.
- **A tool has a hash of its own**, made from the hashes of all its lines, since two tools may share a line.

### What uses an entry
<a id="users"></a>

When a tool's description changes, what was written with the old one in mind may be wrong. `usersOf(store, name, tables)` (`src/knowledge/users.ts`) lists the entries to look at again:

- a method with a step that fits the tool's act. The two are compared by their roots, as claims are in the [rule map](#rule-map), so the list may name a method that needs no change.
- an entry with a line of the tool in its `from`. This works for any entry's name, not only a tool's.

The [gate](#admission) gives the list as `usedBy` when a name moves, so the confirmer sees it first. `npm run pack-hashes` prints it for each tool that was edited in a pack's files. The old text is gone by then, so the command finds methods by the tool's act as it reads now.

## Core pack
<a id="core-pack"></a>

The `core` pack, `data/packs/core/`, holds rules that belong to no one domain. They cover holding, giving and paying, going, boxes, and telling. The rules are written by hand, a few for each root.

- **A rule is an *if* or *only if* sentence about every one of a kind**: `[z-everything | g-animal] | v-hold | [th-if | bl-that-clause] | z-←animal | v-carry`, *every animal holds something if it carries something*. The solver has a row for this form, and `npm test` fails on a rule that it has none for.
- **A rule follows one participant, or two.** Two take a [bound tag](/universals-domains#bound-tags) each: *every animal A holds everything O if someone gives A O* (`given.holds-gift`). The solver takes the pairs from the claims of the log, and only things that the log puts in a kind. So `given.holds` stays beside it: whoever is given something holds something, whatever the gift is. `carry.holds` and `find.knows` stay beside `carry.holds-load` and `find.knows-found` for the same reason. A rule over three has no row.
- **The kinds are the ones that packs state.** Each actor of the wizard world is said to be an animal, so the rules are about animals.

### Shared roots
<a id="shared-roots"></a>

Two packs that use different roots for one idea do not find each other's entries. So each pack is reviewed against the core. `reviewRoots` (`src/knowledge/root-review.ts`) sorts the roots a pack declares into three groups:

| Group | Meaning | What to do |
|-------|---------|------------|
| `core` | the core declares the root too | nothing |
| `bridge` | only a **bridging rule** of `data/packs/core/bridges.gloss` uses the root: *every animal goes somewhere if it walks* | nothing |
| `own` | the core never uses the root | check whether the core has another root for the idea |

When the core has another root for the idea, use that root in the pack. When the two roots really mean different things, as *walk* and *go* do, write a bridging rule. `src/knowledge/core-pack.test.ts` lists each root of the wizard pack by its group, so a new root fails the test until someone has reviewed it.

## Taxonomy
<a id="taxonomy"></a>

The `taxonomy` pack, `data/packs/taxonomy/`, says which published root is a kind of which other one, as one [classification](/predication#classification) fact for a root: `z-penguin | g-bird`. `taxonomy` (`src/knowledge/taxonomy.ts`) finds the kinds in WordNet, and `npm run taxonomy-pack -- --write` writes the files. Never edit them by hand.

- **A root's senses** are the ones the English helper's index gives its sense word (`broaderSenses` in `src/english-helper/wordnet-index.ts`). The taxonomy has no mapping of its own.
- **The root above** is the nearest hypernym that is the first sense of another root's word.
- **The root's `kind` in the lexicon rules senses out.** A sense whose root above is of another `kind` is dropped: *dog* is also a word for a person, but the root is a creature, so only the animal is left. For a creature, a sense that reaches no root is dropped too, since its `kind` already says that it is an animal.
- **A root gets a sentence only when every sense left reaches the same root above.** For any other root than a creature, a sense that reaches no root counts as a different answer.
- **Both roots must have the same `kind` in the lexicon.** Otherwise WordNet means another sense of one of the words: its *factory* is a *plant*, but the root *plant* grows.
- **The report**, `tmp/logs/taxonomy-pack.log`, lists each root with no sentence, by reason.
- **`WRONG_KINDS` lists the pairs the rule gets wrong**, which the pack leaves out. WordNet reads *police* and *deaf* only as groups of people, where the root names one person. The script fails on a listed pair that the rule no longer finds.
- **After a change to a root's concrete sense or `kind`**, or a new root, write the pack again. `npm test` fails until then, and needs no WordNet to tell.

## Index
<a id="index"></a>

The matcher reads every entry for each query, so a search over a large pack is slow. The **root index** (`src/knowledge/index-roots.ts`) maps each root to the entries whose readings use it. A search then asks the matcher only about the entries that hold every root its query names.

- **`rootIndex(pack, tables)`** builds the index from the pack's readings. It is a cache: it is never written to a file, and never edited.
- **`narrowLog(pack, index, query, { tables, widen, generalize })`** gives the pack's log with only those entries. The matcher and structural search take it as any other log.
- **The index drops no match.** A search finds the same matches in the narrowed log as in the whole one. An entry that withdraws one of the entries kept comes along, so a withdrawn match is still marked *former*.
- **`widen` must be on when the search widens**, as [structural search](structural-search.md) always does. An entry then also counts by the heads of its compounds: a query about a bell keeps the doorbell's entries. `generalize` must be on in the same way when the search [generalizes](interpreter.md#matching).
- **A query may name fewer roots than it has words.** A number, a quoted text, an adjective beside a noun and a blank narrow nothing. A query with no root at all keeps every entry.
- **Compare matches by turn.** A turn keeps its place in the pack (`at`), but a match's sentence number counts the log it was found in.

## Candidates
<a id="candidates"></a>

`candidates(store, { index, counts }, query, tables)` (`src/knowledge/candidates.ts`) finds every entry that fits a query, such as *who holds a textbook?* The store never ranks them and never picks one. Whoever asked does that.

- **`fit` says how specific the match is.** It is `exact` when the words match as said, and `head` when a compound matched by its head. A question about a book finds a textbook, and a question about a textbook finds the tools for books.
- **`standing` says who stands behind the claim**, as an entry's own [commitment and owner](#types) do. Use the claim as a fact only when the commitment is `yes` and the fit is `exact`: what is true of a book may not be true of a textbook.
- **`counts` says how it did so far**: `uses`, how many [runs](#runs) used the entry, and `successes`, how many of those reached their goal. Each line of a tool has the tool's counts. An entry that says something new starts at zero, since its hash is new.
- **The order is the store's.** A withdrawn entry is still a candidate, with `live` false.
- **A match can sit inside an entry**, in a rule's condition or in the act of a tool's line. `match.path` says where.
- **To find a tool by its result, ask with a blank in place of each name.** A tool's roles are tags, and a tag matches no name. So *who holds a textbook?* finds the tools that make someone hold a book, and *does Hibiscus hold a textbook?* finds none.

`src/knowledge/worked-example.test.ts` takes one goal through its candidates and its slice.

## Slice
<a id="slice"></a>

The solver never gets the whole store, since its cost grows with every entry it grounds. It gets a goal's **slice**: the entries that could bear on the goal.

- **`joinPacks(packs)`** (`src/knowledge/store.ts`) puts several packs in one log. It refuses an id that two of them use.
- **`ruleMap(store, tables)`** (`src/knowledge/rule-map.ts`) builds the [rule map](#rule-map).
- **`sliceFor(store, map, goal, tables)`** (`src/knowledge/slice.ts`) returns the slice's `entries`, and the `log` to give a [solver job](solver-jobs.md).
- **A source's claims are in the entries and not in the log.** The solver takes *Lion holds a book, Hibiscus says* as a plain claim, so in its log the claim would become the store's own.

### The rule map
<a id="rule-map"></a>

The rule map records which rule's result feeds which rule's condition. It is a cache, rebuilt from the readings like the [index](#index).

| Unit | Gives | Needs |
|------|-------|-------|
| a fact | its claim, and that each noun in it is of its kind | nothing |
| a rule | each of its claims | each of its claims, and its kinds |
| a tool, all its lines together | its act and its results | its conditions and its roles' kinds |

- **A rule works both ways** because the solver runs it both ways: *every animal goes somewhere if it walks* also says that an animal that goes nowhere doesn't walk.
- **A tool works one way.** Its roles are tags, which name no one in the store, so the solver concludes nothing about the world from a tool's line. The tools are in the slice for whoever plans with them. The [rules](interpreter.md#action-descriptions) of a tools file are about such tags too, so they are no unit.
- **Claims are compared by their roots**, with no sign and no details, and a compound counts as its heads too. So the map may link two claims that the matcher keeps apart, and it never misses two that the matcher fits.

A slice starts from the goal's claims. It takes each unit that gives one of them, then looks for what that unit needs, and so on. Each step keeps who and what the goal names: a goal about money leads to who was paid money, and not to who carries a bell.

### What a slice saves
<a id="slice-measure"></a>

`src/knowledge/slice.test.ts` asks the goals of `src/knowledge/fixtures/wizard-goals.txt` over the core pack, the wizard pack and a short log of events: one goal for each verdict in `npm test`, and all of them in the [full check](full-check.md)'s `goal-slices`. `follows` and `clashes` answer the same on each slice as on the whole store. Of the store's 229 entries, these slices hold:

| Goals about | Entries in the slice |
|-------------|----------------------|
| whether the door is open | 15 |
| holding and carrying | 62 |
| going, and being in a room | 161 |

The large slices are the usual case. Over 119 goals, each an actor or a thing with one of 17 claims, every slice gave the store's answer, and the median slice held 161 entries. They are large because their rules lead on to the tools for seeing, finding and telling, and those tools need one another's results.

## Runs
<a id="runs"></a>

A **run's log** is what the agent said during one run: what it wanted, what it used and what it saw. It has the lines of an [entry file](#entries):

```
@ goal
z-door | th-WANT-these-days | g-openness
= I want the door to be open.

@ used
z-speaker | d-OPAQUE["1.0fd6…"] | v-have-in-use
= I use the entry with this hash.

@ seen
z-door | g-openness
= The door is open.
```

`readRun(text, tables)` (`src/knowledge/runs.ts`) reads which hashes the run used, and whether it reached its goal. The caller keeps the logs and passes their texts. The plan executor makes the log of a plan's run [from its record](plan-executor.md#run-log).

- **A run uses a [hash](#hash), not a name**, so its log still tells which entry it was after the name moves. It uses a tool by the tool's own hash. `usedGloss(hash)` writes the line.
- **A goal is a line that says the agent wants something, and nothing more.** A line that says what Hibiscus told of Lion's wants is no goal.
- **The run reached its goal when a later line states it**, with the goal's own roots: *I hold a textbook* does not reach *I want to hold a book*. A run that wanted several things must state each.
- **A run's log is no pack**, and `loadPack` refuses a want. What a run saw comes into the store as a [batch](#proposed-layer).

## Derived results
<a id="derived"></a>

`derivedResults(tables)` (`src/knowledge/derived.ts`) keeps what is worked out from the store. Each result's key is made from the hashes of its inputs. While they stay the same, the result is not worked out again. When one changes, so does the key, so nothing is ever marked stale.

| Result | Its inputs |
|--------|------------|
| `slice`, a goal's [slice](#slice) | the goal, and each entry of the store in order: its hash, its id and whether it stands |
| `rules`, the solver's program for the goal | the goal, and the hash and id of each entry the solver gets |
| `counts`, each entry's [uses and successes](#candidates) | each run's log, which is read once |

- **A change outside a goal's slice keeps the goal's rules.** The rules are the slow part, and a slice is quick.
- **`follows(slice, goal)`** asks the solver with the rules that are kept. The [gate](#admission) asks this way. Pass `admit` the same `derived` each time, and a second call uses what the first one kept.
- **Nothing is written to a file.** A kept program spells its roots, so one `derivedResults` is for one set of lexicon tables.
- **A run may have recorded a hash of an [earlier version](#hash-version).** Pass what `data/packs/hashes.json` holds as the second argument, and the run counts for the entry's hash now.

## Proposed layer
<a id="proposed-layer"></a>

New entries are not written into the store. They wait in a **proposed layer** over it (`src/knowledge/layer.ts`), and the store underneath never changes.

- **A batch** is entries proposed together: a loaded [pack](#packs), a name, the time, and `into`, the pack the entries are meant for. The caller gives `into`, so a batch can't choose its own rules for being confirmed.
- **`propose(layer, batch)`** refuses a batch whole when its name is taken, when one of its [names](#names) is taken and not in `moves`, or when its sidecar names another batch.
- **`say(layer, ...turns)`** adds what people said of the entries.
- **`dropBatch(layer, name)`** takes a bad import out whole, along with what was confirmed of it. A claim that another batch gave too stays, and so does what was confirmed of that claim.
- **`admit(layer, options)`** (`src/knowledge/admission.ts`) gives the store with the admitted entries in it, and each entry's outcome. It works everything out again from the text each time. So a claim that two batches gave is still stored after one of them is dropped.

## Confirming
<a id="confirming"></a>

To confirm an entry is to say that the agent may use it. It is a grant like any other, over the entry's `@ id`:

```
d-OPAQUE["guards-walk"] | v-have-in-use | h-episode-event-ALLOW-said
```

The [permissions check](agent-permissions.md#the-command) reads it, so a confirmation is taken back as a grant is: by a ban (`h-episode-event-FORBID-said`), or by the same words under *no longer* (`h-no-longer`). No file holds a status. The turns say who confirmed what, and when.

- **Only the confirmer's turns count.** `options.confirmer` names the speaker.
- **A turn counts only for a batch proposed before it.** Otherwise an old confirmation could let in a new entry that reuses a dropped entry's id.
- **A confirmation is of the claim**, so it also counts for a batch that gave the same claim under another id. A ban does too, and a ban under any id wins.
- **A ban keeps out any entry**, a fact too.
- **Turns nobody could read come back in `unread`.** One of them may be a ban, so show them.

| Entry | Who confirms it |
|-------|-----------------|
| fact | nobody: it passes on the gate alone |
| rule, tool, method, policy | the confirmer |
| any entry for the `wizard` pack | nobody: it passes on the gate alone |

A wrong rule changes what the solver concludes everywhere, and a wrong fact is only one claim. A tool's lines are stored together, so each of them needs confirming.

## Admission
<a id="admission"></a>

The **gate** compares each proposed entry with the store as it stands, including what was admitted before it.

| Check | Finds | Then |
|-------|-------|------|
| the [hash](#hash) is stored | an entry that says this already | `duplicate`: not stored, and its [source](#names) joins that entry |
| [`sameReadings`](equal-readings.md#the-comparison) is `unsettled` | an entry that may say this already | reported, and nothing else |
| the entry's [name](#names) moves | the entries it labels now, and [what uses them](#users) | `waits` for the confirmer |
| it is a method that [would use itself](ageben-plan.md#method-cycles) through the store's methods | each cycle | `refused`: not stored, and no one can confirm it |
| something in its `from` does not stand | the ids | `waits` for the confirmer |
| the entry denies a stored claim | the entry with that claim | `waits` for the confirmer |
| [`clashes`](solver-jobs.md) on the entry's [slice](#slice) | the other entries in the clash's core | `waits` for the confirmer |
| `follows` on the slice | the entries it follows from | `follows`: not stored |

- **The hash comes first.** When it is stored, nothing is compared or solved.
- **An entry that waits here waits whatever its type**, in the wizard world too, since it has not passed the gate. The confirmer can still let it in. An entry also waits when the solver refuses to answer (`unchecked`).
- **A denial is read where the claims match**, not from the entry's own `commitment`. *Lion isn't a guard* has its denial on one word, so its own commitment is `yes`.
- **The solver never sees what a source told**, for the reason a [slice](#slice) leaves it out. *Lion is an animal, Hibiscus says* would otherwise follow from *Lion is an animal*.
- **The solver never sees a tool**, since it concludes nothing from one.
