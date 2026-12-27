# Plan planner

<!-- retie: skip -->

**Status:** looking ahead is in `src/plan/` (`look-ahead.ts`, `first-copy.ts`, `trial-copy.ts`, `sayings.ts`), and is tested on the wizard's world; the search for the steps is there too (`relevance.ts`, `search.ts`), and nothing writes a plan from them yet  
**Design authority:** none. What an act needs, brings about and ends is said by its [description](interpreter.md#action-descriptions); this page teaches no form and decides no reading.

The planner will work out a [plan](ageben-plan.md#plans) from a goal. What is here is how it finds the steps, and what that stands on: trying a step on a copy of the facts, with nothing called and nothing changed outside the copy.

## Looking ahead
<a id="looking-ahead"></a>

A **step** (`Step`) is an act's description and what stands for each of its tags. Two functions take a copy and a step:

- **`needsOf`** says of each need whether it is so in the copy, isn't, or can't be told. The [solver](solver.md) answers, one question for each thing the need says, from what the copy holds of the things it names and from what else the caller gives it (`log`, such as a store's rules). Its *refused*, *beyond* and *both* are *can't be told*.
- **`played`** gives the copy as it is after the step. It doesn't ask whether the needs hold. A result that no fact can hold is in `beyond`, and the copy says nothing of it.

**Which one is it?** *A pays E money* doesn't say which money. It is what meets the need in the same words (*A holds money*). When several things do, each of them may have changed hands, and none is known to have.

**Who acts has to exist.** No description says so, and no need asks it. Whoever picks the steps has to see to it.

**A thing to be made** is put in the copy first, by `revise`: what it is like, and that it doesn't exist.

## The trial copy
<a id="trial-copy"></a>

`revise` is the only thing that changes a copy, and it returns a new one. News comes in, and the [rule lines](interpreter.md#action-descriptions) say what follows from it and what it ends:

- **In the rules' order, from what is new.** After each change it starts again from the first rule. So the order counts: where things are comes before who sees them.
- **What a rule made stays when its cause ends,** as what an act made does, until a rule or an act says it is over. So the rules have to say both ways (*if A holds O*, *if A does not hold O*). Only within one change is a result taken back when its cause goes, unless the result is what ended it.
- **A doubt spreads.** When a cause can't be told, what the rule would end can't be told from then on. Something known for certain is never weakened by a doubt. Two facts that only make each other so (*in the hall*, *at the hall*) don't make each other certain.
- **A clash** is a rule that denies what is news. The step can't be played, and `clashes` names the fact, the rule and the news on both sides.

### Facts
<a id="facts"></a>

A fact is what is said, of which things, and whether it is so (`src/plan/sayings.ts`). A claim that says several things is several facts. One with a detail that belongs to all of it, such as *walks in the hall*, is no fact of a copy.

A thing is named by its [value](generic-ui.md#handles), never by its noun or its label, so two bells stay two.

What a copy doesn't hold can't be told. A `closed` copy is made from a source that gave everything, so there it is not so.

## The first copy
<a id="first-copy"></a>

`firstCopy` (`src/plan/first-copy.ts`) makes the copy that a plan starts from, out of what the applications answer now and what a log says. It is one state and not a change, so everything goes in by one `revise`.

- **It asks about the things it is given,** those the log names, and each place that an answer names. Every query whose inputs those things can fill is called through the host's `look`, which runs a query only when [the gate](generic-ui.md#the-gate) says *allow* and asks nobody. A thing is asked about by each noun it is known by, so a ban over bells holds. `untold` names each query that gave no answer, with why.
- **What an answer says** is its yields line with the values put in. A list that leaves a known thing out denies it, as it does for [a question](generic-ui.md#kinds). A place that isn't named is not denied.
- **What the log says** is each plain statement that stands and is about things the applications know. One with *if*, *I heard* or *no longer* on it, or about every bell, is in `beyond`.
- **Where they differ, the application is right.** The log's fact is in `overruled`, and nothing follows from it. When several of the log's facts can't all be so, or an answer may have ended one, nothing says which is wrong: each is in `doubted`, and the copy can't tell it. A fact that no act or rule changes (*the hall is a room*) is never the one at fault.
- **An old word stands where no query can check it.** The pack says that the door is shut, and the copy says so after someone opened it. So the log has to hold what was done since.
- **`closed`** is for a log that says all there is, as [a closed pack](knowledge-store.md#packs) does. Without it, much can't be told: nothing says that the player isn't a door, which alone is in two rooms.

## The search
<a id="search"></a>

`search` (`src/plan/search.ts`) takes a first copy and a goal, and gives the ways to it, or why there is none. When several work, [it chooses](#which-way).

- **It works back from the goal** (`src/plan/relevance.ts`). A tool is taken in only when one of its results says something that is wanted and not so, directly or through a rule. A need that isn't so and that no tool brings about ends the step at once, before anything else of it is worked back from.
- **A need can be met from either side.** *If A is in O, A goes to E only if the door between them is open* is met by opening the door, and by not being in O.
- **One need at a time.** Nothing is asked about a step's next need before the one at hand is known to have a way.
- **It plays forward, one call more at a time.** Each state is a trial copy. What is missing there is worked back from too, since a step may have ended what held at the start. A way that can't fit in the calls left is not looked into, so the first way found is a shortest one.
- **What keeps a step harmless is wanted too.** When a step ends something through a rule, and a way that could still follow needs that, what would stop the rule is worked back from as well: shut the door, and then sleep.
- **A tool may take only a word.** Where the binding says [`word`](generic-ui.md#manifests), a call can be about any thing of the kind: say *book* to somebody. What a tool makes from a word alone is a new thing, so a thing that is there already is never made again.
- **A tool counts as looked at** (`looked`) when a step of it could be part of a way of the length that was reached. `turned` has the others whose results say something wanted, each with the need that ended a step.
- **A plan has 8 calls at most** (`MOST_CALLS`) unless the caller gives another limit. In the sandbox, the longest shortest plan is one of seven, and takes about 6 s to find; most goals take well under a second, and one that nothing brings about under a third of one.
- **Needs are read off the copy.** The solver is asked about each need of a plan that was found, and a plan it doesn't say yes to is not given.

| The answer (`kind`) | Means |
|---------------------|-------|
| `plans` | every way that [the choice](#which-way) leaves, each once whatever its order; one with no steps where the goal is so already |
| `untold` | there would be a way if the needs it names were known to hold |
| `banned` | there would be a way without the bans it names |
| `none` | no way of any length, or with `within` none of so many calls or fewer; `unmet` names the needs in the way |

## Which way when several work
<a id="which-way"></a>

Only ways that reach the goal are compared, in this order:

1. **The most specific tool wins.** A way is out when one of its steps does something that a more specific tool can do instead, in a way of at most as many calls as a plan may have. That way may be longer: a tool for boxes that needs a key comes before a tool for anything that needs nothing.
2. **Then the fewest calls.**
3. **Every way that is still level is given,** and the person picks. Each choice of steps counts once, whatever its order.

**More specific** (`comparing` in `src/plan/specific.ts`) means that whatever the tool takes, the other one takes too, but not the other way round. Kinds, needs and things all count:

- **It is tried on a copy that holds nothing but the needs of the first tool.** The other tool takes as much when all of its needs hold there. So the rules count: whoever holds a thing sees it, and a tool that needs it held asks for more than one that needs it in sight.
- **The kinds of a [taxonomy](knowledge-store.md#taxonomy) are rules like the others.** `rulesOf` takes its entries, and what is a penguin is then a bird.
- **When each asks something that the other doesn't,** neither is more specific, and the fewest calls decide.

**How the search does it.** When a plan takes a step that a more specific one could take the place of, `search` looks again without that step. If one of the more specific steps can be taken then, the first one is out, and `outdone` names it. Otherwise it stays, so the next most specific tool is used where the first can't be. Two such choices may exclude each other; then each is made without the other, and both ways are given. None of the wizard's tools is more specific than another that does the same.

## The order of the steps
<a id="order"></a>

`orderOf` (`src/plan/order.ts`) takes a plan in one order that works, and says which of its steps have an order at all. It plays the others on trial copies, with the solver asked about each need.

- **A step comes before another only when every order that works has it so:** the second needs what the first brings about, or the first would be undone by the second. All others are joined in either order, and each order that this leaves was played.
- **Ageben joins clauses from the left** ([clause sequence](/clause-sequence#clause-sequence)), so one sentence can hold *A and then B, and C, in either order*, but not two such rows side by side. There the plan is a little stricter than it needs to be: first all that waits for nothing, and then the rest.

## The plan's text
<a id="written"></a>

`writePlan` (`src/plan/write-plan.ts`) puts a way into Ageben, and gives it only once it has come back as the same plan.

- **A thing is called by its name word,** or by its noun when no other thing has that noun. Otherwise its adjectives tell it apart, as few as will do. Only what no act changes counts, so a bell is called red and never hidden.
- **When nothing said of a thing tells it from another,** the answer is `alike`, with the others, and there is no plan. What can't be told of the other one doesn't tell them apart. Where a thing is, or who holds it, is not used.
- **A tool that takes a word** gets the English word of the thing's kind, as a span: `yol d<book> vezuyol balazun.` (*say book to Alazun*).
- **It is read back.** The text goes through the [plan reader](ageben-plan.md#plans) and the [rehearsal](plan-executor.md#rehearsal). Its steps must have the same order, and each must come to the call that was meant, with the same things. Otherwise the answer is `misread`, with why. A thing that can be found only after an earlier step can't be looked up yet, so there the facts of the copy alone say that its words fit nothing else.

**The gate** is asked about each step once, when the search first could take it (`bansIn`, over the host's [`rulingOn`](generic-ui.md#foresee)). The step is put as the command it would be in the plan, so a ban over one kind of thing holds too.

## The wizard's world
<a id="world"></a>

`src/game/test-copy.ts` compares a copy with the world for every kind of fact that the game's host can answer. It takes the kinds from the tables of [`live.ts`](../../src/game/live.ts), so a row added there is compared too.

- **One act,** in every small world: [`descriptions.test.ts`](../../src/game/descriptions.test.ts). It also asks the solver each need, where it holds and where it fails; with `TEST_EVERY_CASE=1`, in every case.
- **Sequences of acts,** written out and drawn, and copies with half of the facts left out, which may say less than the world but never deny it: [`trial-copy.test.ts`](../../src/game/trial-copy.test.ts). What an act changes that no line can say is in its `NO_LINE`, each with why.
- **Plans,** in small worlds: `walk` (`src/game/test-walk.ts`) tries every sequence of the player's calls in the game itself, and [`planner-search.test.ts`](../../src/game/planner-search.test.ts) holds the search to it. It finds a plan exactly where the walk does, and none shorter. The same test holds the number of tools looked at to 4 for each kind of result that a tool states, and to 8 where the other room has to be reached, since *go*, *walk* and *run* are three tools there.
- **The first copy,** at the start and after acts, with the pack's facts as the log: [`first-copy.test.ts`](../../src/plan/first-copy.test.ts).
