# Argument map: a disagreement between two people, drawn from its grammar

**Status:** READY, 2026-12-23. Written from the idea of 2026-11-16 at the user's request. Decided 2026-12-23 (user): an exchange lives in a link or a file the two people pass back and forth, with no server; they write in Ageben, with the free English helper beside the box; the epic covers the whole idea, but only the smallest version gets a priority, and the rest waits until the user has tried it.  
**Related:** the [interpreter](../../meta/interpreter.md): what a frame does to a claim in [standing.ts](../../../src/interpret/standing.ts) ([standing](../../meta/interpreter.md#standing)), matching in [match.ts](../../../src/interpret/match.ts) ([matching](../../meta/interpreter.md#matching)), turn persons in [log.ts](../../../src/interpret/log.ts) ([the log](../../meta/interpreter.md#the-log)), evidence in [evidence.ts](../../../src/interpret/evidence.ts); the [mind map](../../meta/mind-map.md) (`src/mind-map/`, `MindMap.vue`); the [solver](../../meta/solver.md) and its [jobs](../../meta/solver-jobs.md); [structural search](../../meta/structural-search.md), which reads the same standing table; grammar pages [stand-in words](/stand-in-roles#speech-act-verbs), [stand-in vowels](/stand-in-vowels), [evidentiality](/evidentiality#source), [holder](/holder), [stance joins](/verb-and-stance-joins#stance-join-before-barl), [ought for a sake](/ought-for-a-sake), [the polar words](/polar-inventory#the-six-polar-words).  
**Areas:** `engine`, `learner`  
**Design authority:** *none*. No spelling and no reading changes. `argument-told-claims` corrects what tools take a reading to claim, where they differ from the grammar pages and the solver.

## Problem

Two people who disagree in writing rarely find out where they disagree. A reply answers a whole message, so nobody can tell whether it denies a fact, doubts the evidence, rejects the reasoning, or wants something different. Long exchanges end when people tire, not when anything is settled, and what both sides accept is never stated.

Ageben already marks the pieces: each claim carries how the speaker knows it and whose claim it is, hinges name how one claim supports another, and a sake names what a position is for. Nothing uses that to show an exchange's structure or to say where two people differ.

## Goals

- A reply is attached to one part of what the other person wrote, and the page shows which.
- After each reply, the page lists what both people accept and what one of them denies, taken from the readings alone.
- The lists are never wrong in a way that hides itself. A shared claim the page misses costs little; one it invents would tell a person they agreed to something they did not.
- The smallest version is enough for two people to find out whether replying to a part changes how they argue.

## Non-goals

- Judging who is right. The page reports structure and stated evidence, and verifies neither.
- Showing one person's contradictions to anyone else. That would punish changing one's mind.
- More than two people. The lists compare a pair.
- A server, accounts or live updates, and English turned into Ageben by a model.
- A second walk of the parse tree. Whatever the page needs that a reading does not carry is a finding for the interpreter's table.
- Ranking the parts of a passage. The map keeps its rule: it shows structure, never importance.

## The exchange
<a id="exchange"></a>

An exchange is two people's names and their turns in order. Each turn is an Ageben passage, and may name the part of an earlier turn it replies to.

- **Its text** is the conversation file that `npm run reading -- ask` already reads (`parseConversation`, `src/interpret/cli.ts`): one turn a line, `Name:` for the speaker. A line of its own before a turn, starting with `>`, gives its target. The two names stand at the top, since the first turn is written before the second person has spoken.
- **A link** holds the whole exchange, compressed, in the part of the address after `#`, which a browser does not send to the site. When the text is too long for a link, the page saves and opens a file.
- **Whoever has the link can read the exchange and can change it.** Nothing proves who wrote a turn. The page says so where it makes the link.
- **One screen works too:** the page lets either person write the next turn.
- **A turn that does not parse is not sent.** The page shows the parser's reason, as the [Inspect](/inspect) page does. The English helper (`EnglishHelper.vue`) opens beside the box.
- **Both people are known from the first turn.** Today a *we* or *you* in the first turn names nobody, because the log learns of the second speaker only when they speak, so *we* in turn 1 and *we* in turn 2 never match (`we-plain` in [the trial](#trial)). The log is given both names at the start.

## Replying to a part
<a id="targets"></a>

**The person clicks the part they are replying to.** Ageben's own pointing words can't pick it out: after *X because Y*, both `darth` and a bare `yuol` point to the whole sentence, never to Y alone. The click is kept with the turn and changes no reading: the reply means what its words say.

Each passage stays a map of its own, drawn by the existing builder, and a reply is a marker on its target, as a pronoun's link is. A part is a clause or a badge:

| Move | Part | Such as |
|------|------|---------|
| Deny a claim or a reason | a clause | *That didn't happen.* |
| Question the evidence | an evidence badge | *Who told you?* |
| Deny the link | a hinge badge | *True, but that isn't why.* |
| Give a counter-case | a condition or a whole-kind claim | *Here is one where it fails.* |
| Want something else | a sake badge | *Agreed on the facts; I want something else.* |
| Ask | any | *What kind? Why?* |

The writer picks no move from a list: the part and the reply's own grammar say which it is.

- **A target is stored as its turn and its word positions in that turn,** so it survives a change to how readings are numbered.
- **A one-word reply to a part.** `yaol`, `yuol` and a reply with `darth` answer the whole sentence. When the target is only a part of it, the page says so before the turn is sent, and offers the words that answer the part: `zuwen vaorn` or `zuwen vuorn`, then the part's own claim.
- **A reply with no target** is allowed, and is shown beside the exchange.
- **The map opens on its reasons here.** The Inspect page folds what a hinge holds. This page starts with those clauses open, by a fold rule of its own over the same tree.

## What each person holds
<a id="sides"></a>

For each claim in a turn, nested ones included, one of these:

| How it is said | What the writer does with it |
|----------------|------------------------------|
| Said as their own, with any channel (`thugem`, `thebam` with no source) | holds it |
| Said with `vul`, or after `zuwen vuorn` | denies it |
| Said after `zuwen varn` or `zuwen vaorn` | holds it |
| `yaol`, or `zuwen vaorn darth` | holds the sentence it answers, and each claim that sentence makes |
| `yuol`, or `zuwen vuorn darth` | says no to the sentence as a whole, and to no one claim in it |
| From a source (`thebam blalazun`) or in a quote | passes it on |
| Someone else's view (a holder), or what anyone is said to say, know, see or deny | nothing |
| Asked, supposed, guessed, planned, or the outcome of a condition | nothing |
| That an act ought to happen, for a sake, or a command | calls for the act, or against it; never that it happens |
| With a frame no rule holds, or words the reader could not place | *not checked* |

The interpreter owns this, not the page: `standingOf` and `commitment` give most of the table, and [`argument-told-claims`](#stories) corrects the rows they get wrong today. What a reply adds, `yaol` and its like, is read from the reply's link to the sentence it answers.

## The lists
<a id="lists"></a>

**Two claims are the same** when each fits the other as a claim (`match`, both ways, with no switch), each side's *I*, *you* and *we* read as that person, and with a denial taken off both. The idea's first test, whole sentences with equal readings (`sameReadings`), finds almost nothing: a claim and its denial, a claim heard and the same claim seen, and a claim inside a reason all count as different.

| List | A claim is on it when |
|------|-----------------------|
| **You both accept** | both hold it |
| **One of you denies** | one holds it and the other denies it |
| **Passed on, and denied** | one passes it on from a source and the other denies it. Its own list, since the first person never vouched for it |
| **You disagree on why** | both hold the two ends of a hinge, and one denies the link (`thahum thul blarl`) |
| **You both want it / You want opposite things** | both call for the same act, or one calls against it; each person's sake is shown beside it |
| **Might be the same** | the claims fit, but the second person brought in a noun as new (`zodozel` *a dog*) where they could have pointed back (`zodozer` *the dog*) |
| **Not checked** | either side of a pair that fits is *not checked* |

- Each line shows both people's own words, with how each of them knows it (`evidenceOf`).
- **A smaller denial is not a denial of the whole.** *It didn't break at night* does not deny *it broke*, so the claims must match with everything but the denial kept.
- **A no to a whole sentence** is shown as that, with the question which part is meant.
- **What the lists miss** in this version: a counter-case to an *every* or an *if*, half of an *and*, and a claim said with more detail. The page says the lists hold only claims that match, so an empty list never reads as *you agree on nothing*.

## The worked example
<a id="worked-example"></a>

A: *We should close the bridge, for safety, because Alazun told me it broke.*

```
zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum.
z-interlocutors | v-shut | d-bridge | th-physical-ought-unasked | [th-because | bl-that-clause] | z-←bridge | [th-REPORTED | bl-Alazun] | v-severance
```

B clicks *it broke* and writes: *I saw the bridge, I remember. It did not break.*

```
zuwen thevum vayebel dohor. zohor thevum vagowum vul.
z-speaker | th-MEMORY | v-see | d-←bridge . z-←←bridge | th-MEMORY | [v-severance | v-not]
```

The page lists one line under *Passed on, and denied*: that the bridge broke, from Alazun by A, from memory by B. A never said they saw it, so the next useful turn is a question to Alazun or a second look, and not another argument about closing the bridge.

## After the first version
<a id="later"></a>

These wait for a priority until the user has tried the first version. What the trial of it should show: whether people click a part or write whole answers, whether the lists match what the two people think they agree on, and which sentences come back *not checked*. If nobody clicks a part, the rest is not worth building.

**What takes more than one step** (`argument-crux`), with the solver in the page:

- **The crux:** the smallest sets of claims, taken from both people, that can't all hold. The solver's `clashes` already gives them, with a counter-case to an *every* or an *if* among them. A set with claims of one person only is never shown to the other. A claim on *One of you denies* is a crux too, found by the lists alone, since the solver leaves out some sentences (`premise`).
- **Open steps:** a reason nobody has supported or challenged.
- **A note to the writer alone,** before a turn is sent, when it contradicts what they said earlier. They can take the earlier claim back, say it held then and not now, narrow the new one, or send it as it is. The solver is given that person's turns alone: over the whole exchange it named the other person's *yes* in place of the writer's own first claim (`self`).

The solver leaves out commands, some sentences with an ought, and a *because* whose reason carries a channel (`left`, `noRow`). The page marks what it left out as *not checked*, so silence never reads as *no contradiction*.

**What each person wants, and how it ends** (`argument-sakes-endings`):

- **The sake question:** when two people want opposite things and deny none of each other's claims, each is asked what theirs is for, if they have not said.
- **How an exchange ends:** *converged*, *crux agreed* (both confirm where they differ), *different sakes*, or *open* (waiting on a named piece of evidence). Both people confirm an ending; the page only suggests one.

## The trial
<a id="trial"></a>

Run on 2026-12-23 with the shipped reader and solver and a prototype of the two tables above: about 50 short exchanges, a few to each move, covering [what each person holds](#sides) but for a quote and a plan. Those the epic relies on, each with what the page should list:

```
# premise
A zohol gugobum thahum blarl zohor thebam vagowum.
B zohor thugem vagowum vul.
= One denies: the bridge broke (A heard it, B sees it).

# link
A zazozon guzemel thahum blarl zodozel vodozel.
B zazozor guzemel. zodozer vodozel. zazozor guzemel thahum thul blarl zodozer vodozel.
= Both accept: Azozon is sleepy, the dog barks. They disagree on why.

# deny-reason
A zohol gugobum thahum blarl zohor vagowum.
B zuwen vuorn zohor vagowum.
= One denies: the bridge broke.

# no-to-reason
A zohol gugobum thahum blarl zohor vagowum.
B yuol.
= B says no to the whole sentence. Which part?

# yes
A zohol galayom.
B yaol.
= Both accept: the bridge is old.

# says
A zodozel vodozel.
B zazozon vezuyol darl zodozer vodozel.
= Nothing: B only says what Azozon says.

# channel
A zohol thebam vagowum.
B zohor thugem vagowum.
= Both accept: the bridge broke (A heard it, B sees it).

# holder
A zohol gugobum theyomahelan.
B zohor gugobum.
= Nothing: A only gives Ahelan's view.

# persons
A zuwen thevum vayebel dohol.
B zawan thevum vayebel dohor.
= Both accept: A saw the bridge.

# we-plain
A zayan valewul dohol.
B zayan valewul dohor.
= Both accept: we close the bridge.

# another-dog
A zodozel vodozel.
B zodozel vodozel.
= Might be the same: a dog barks.

# narrower
A zohol vagowum.
B zohor vagowum vul hanurul.
= Nothing: B denies only that it broke at night.

# sakes
A zohol gugobum. zayan valewul dohor thobathem.
B zohor gugobum. zayan valewul vul dohor thawethem.
= Both accept: the bridge is dangerous. They want opposite things: A for the body's safety, B for relatedness.

# whole-kind
A zual godozel vodozel.
B zazozon godozel. zazozor vodozel vul.
= Nothing in the first version. The crux later: all three can't hold.

# condition
A zohol gugobum thohem blarl verulal.
B verulal. zohor gugobum gul.
= Nothing in the first version. The crux later: all three can't hold.

# self
A zohol galayom.
B yaol.
A zohor galayom gul.
= Both accepted that the bridge is old, and A now denies it. Later: A alone is told, before sending.
```

**What the prototype got right:** `premise`, `deny-reason`, `no-to-reason`, `yes`, `says`, `channel`, `holder`, `persons` and the worked example, with the two tables' rules added to today's reader.

**What it did not, and why:**

- `we-plain` and the *ought* part of `sakes` found no pair, since *we* in the first turn names nobody.
- `another-dog` came out as agreement, and `narrower` as a denial. The rules for both in [the lists](#lists) come from this.
- `link` gave both claims and missed the denied link, which the prototype did not look for. The solver found it.
- Today's `commitment` takes the content of any say verb as the writer's own claim, `zuwen vuorn` *I deny that* included, and an *ought* as a claim that the act happens. The live search on the Inspect page files all of these under *Asserted*, where the solver answers *no* or *unknown*.

**The solver** found the crux in `link`, `whole-kind` and `condition`, each in well under a second on the command line. It misses `premise`: it leaves out a *because* whose reason carries a channel, so it never sees that A holds the reason.

## Stories
<a id="stories"></a>

| Story | Part | After | Priority |
|-------|------|-------|----------|
| `argument-told-claims` | `#sides`: the standing table's rows for what is said, denied and ought to happen | none | 1 |
| `argument-sides` | `#exchange`, `#sides`, `#lists`: `src/argument/`, the exchange's text, what each person holds, the lists, a command that prints them | `argument-told-claims` | 2 |
| `argument-page` | `#exchange`, `#targets`: the page, its maps and targets, the link and the file | `argument-sides` | 3 |
| `argument-crux` | `#later`: the crux, open steps, the note to the writer | `argument-page` | none until the first version is tried |
| `argument-sakes-endings` | `#later`: the sake question and the endings | `argument-crux` | none until the first version is tried |

The first story stands alone: it also corrects the live search.

## Open decisions
<a id="open-decisions"></a>

None.

## Not checked

- Whether the lists make sense to two people who did not design them. That is what the first version is for.
- How long an exchange a link can hold.
- The solver in a browser page. No page loads it yet; each release builds it on its own ([what stops a deploy](../../meta/releases.md#what-stops-a-deploy)).
- A quote, a plan, and an exchange of more than a few turns.
