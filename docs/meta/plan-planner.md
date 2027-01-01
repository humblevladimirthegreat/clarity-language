# Plan planner

<!-- retie: skip -->

**Status:** in `src/plan/` (`planner.ts` puts it together), with the command `npm run plan -- make` (`scripts/plan.ts`) for the wizard's world and for [a folder of files](#files)  
**Design authority:** none. What an act needs, brings about and ends is said by its [description](interpreter.md#action-descriptions); this page teaches no form and decides no reading.

The planner works out a [plan](ageben-plan.md#plans) from a goal in Ageben, for the [plan executor](plan-executor.md) to rehearse and run. It tries each step on a copy of the facts. While it plans, it calls no tool that acts, and only the queries that [the gate](generic-ui.md#the-gate) allows.

It doesn't guess. A plan is given only when the descriptions say that each step can be done in its turn and that the goal holds at the end. So a plan is only as right as the descriptions are.

## The command
<a id="command"></a>

`npm run plan -- make "GOAL" --app wizard` prints a plan for the goal, from the start of a new game. For *Alazun holds a magnifier*:

```
yol dumewel velobal. yol xan dumewel vewal balazun.

  1  Ezuyon carries the magnifier.
       for step 2: Ezuyon gives the magnifier to Alazun only if Ezuyon holds the magnifier.
  2  Ezuyon gives the magnifier to Alazun.
       for the goal: Alazun holds the magnifier.
Order: 1, then 2.
At most 2 calls.
```

- **The goal** is one plain statement that is to be so (or not so), in Ageben or morph gloss. *I* and *you* both mean whoever acts, unless the application knows the person. A goal that may be about several things is refused, and so is one about something that nothing here is known as.
- **It uses the methods** of the pack `data/packs/methods/` [beside the tools](#methods). A line names each method that the plan follows, with its steps. A backup is *If that can't be done*, and a step not to take is *Not after that*; both are numbered as `check` numbers them.
- **Why a step is there:** what would no longer hold if that step alone were left out, or the method, when that is all that asks for it. The English is the descriptions' own, with the things in place of the tags (`src/plan/telling.ts`).
- **What isn't known** is named below the steps, each with [what the plan does about it](#unknown): it looks, tries, asks, or works either way. A step under a condition is told as *If Alazun does not hold the magnifier: Ezuyon carries the magnifier*. A question comes before the steps, and so does [a look for a thing](#written). Where the goal may not be reached, the answer says so.
- **What a standing instruction asks for** is a step like any other, and its line quotes [the instruction](#standing) and names the step at which it comes true.
- **When several ways are level,** one is written out and each has a line of its own. `--way N` gives another.
- **`--out FILE`** writes the plan for `check` and `run`, which take the file as it is. It names [the goal](plan-executor.md#goal), which the run looks for at its end, and [each tool and method the plan was made from](plan-executor.md#made-from), and they refuse the plan once one of those has changed. While several ways are level, it takes `--way`: the planner doesn't choose for the person.
- **`--why`** adds the tools that were looked at, with what each was for, the need that turned each other tool away, and each method that can't be used.
- **`--limit N`** sets the most calls, and `--policy FILE` the rules in force.
- **`--cases FILE`** tries several goals, one to a line with the rules for it (`GOAL :: RULE :: RULE`), each in a program of its own that is cut after `--seconds N`. It prints the time, the states and the answer of each, so one that hangs hides no other.

### No plan
<a id="no-plan"></a>

The exit code is 3, and the answer says what stands in the way:

| The answer | Means |
|------------|-------|
| no plan of any length | every way back from the goal ends in a need that no tool can meet; those needs are named. More calls would not help |
| no plan of N calls or fewer | the calls ran out first. It names what the last steps to the goal still lacked. A longer plan may exist |
| every way takes a banned step | there would be a plan without the rules it names |
| every way breaks a standing instruction | there would be a plan without [the instructions](#standing) it names, each with the step it goes with and what is against its act |
| nobody can tell | there would be a plan if the needs it names were known to hold, and [nothing here finds that out](#unknown). What isn't known is named after them, with whether it was only heard or only may be so. It is never taken as *no plan* |
| no text can say it | there is a way, but [its text](#written) would not come back as the same plan, as with two bells that [nothing tells apart](#written) |

Below that, *Methods that can't be used* names each method that would bring something wanted about and [was left out](#methods), with the reason.

A goal that holds already is no failure: there are no steps, and the answer says so.

## Looking ahead
<a id="looking-ahead"></a>

A **step** (`Step`) is an act's description and what stands for each of its tags. Two functions take a copy and a step:

- **`needsOf`** says of each need whether it is so in the copy, isn't, or can't be told. The [solver](solver.md) answers, one question for each thing the need says, from what the copy holds of the things it names and from what else the caller gives it (`log`, such as a store's rules). Its *refused*, *beyond* and *both* are *can't be told*, and never a yes or a no.
- **`played`** gives the copy as it is after the step. It doesn't ask whether the needs hold. A result that no fact can hold is in `beyond`, and the copy says nothing of it.

**Which one is it?** *A pays E money* doesn't say which money. It is what meets the need in the same words (*A holds money*). When several things do, each of them may have changed hands, and none is known to have.

**Who acts has to exist.** No description says so, and no need asks it. Whoever picks the steps has to see to it.

**A thing to be made** is put in the copy first, by `revise`: what it is like, and that it doesn't exist. The planner puts in one of each kind that a need or the goal names by a noun, when some tool makes things from a word. Its kind is all that is known of it. Whether it can be made or carried can't be told, so a way that needs it ends in *nobody can tell*, and never in *no plan of any length*.

## The trial copy
<a id="trial-copy"></a>

`revise` is the only thing that changes a copy, and it returns a new one. News comes in, and the [rule lines](interpreter.md#action-descriptions) say what follows from it and what it ends:

- **In the rules' order, from what is new.** After each change it starts again from the first rule. So the order counts: where things are comes before who sees them.
- **What a rule made stays when its cause ends,** as what an act made does, until a rule or an act says it is over. So the rules have to say both ways (*if A holds O*, *if A does not hold O*). Only within one change is a result taken back when its cause goes, unless the result is what ended it.
- **A doubt spreads.** When a cause can't be told, what the rule would end can't be told from then on. Something known for certain is never weakened by a doubt. Two facts that only make each other so (*in the hall*, *at the hall*) don't make each other certain. The copy keeps what each doubt rests on (`doubts`), and `learned` takes the doubt back once that is known. When an act changes it instead, the doubt stays: *I had the bell unless the guard did* isn't settled by the guard letting go of it.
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
- **A thing that no application finds yet** may still be in the log, such as a book in the other room. The caller's `unseen` gives a value to stand for it. No query is asked about it, and an answer that leaves it out doesn't deny it. The planner has one for each noun or name that its store uses, so a store has to call each thing by one word.
- **What the log says** is each plain statement that stands and is about things the applications know. One with *if* or *no longer* on it, or about every bell, is in `beyond`.
- **What only may be so, or was only heard,** is no fact: the copy can't tell it, also where the log is `closed`. The same goes for all that is said with how one knows it, such as *I worked it out*. It is in `unsure`, with which of the two it is. An application's answer or a plain statement of the log settles it, and since the thing is named, each query that the gate allows is asked about it.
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
- **A plan has 8 calls at most** (`MOST_CALLS`) unless the caller gives another limit. In the sandbox, the longest shortest plan is one of seven, and is the slowest to find; most goals are quick, and so is the answer that nothing brings a goal about.
- **Needs are read off the copy.** The solver is asked about each need of a plan that was found, and a plan it doesn't say yes to is not given.

| The answer (`kind`) | Means |
|---------------------|-------|
| `plans` | every way that [the choice](#which-way) leaves, each once whatever its order; one with no steps where the goal is so already |
| `untold` | there would be a way if the needs it names were known to hold. `ways` has the shortest of those, which [what isn't known](#unknown) starts from |
| `banned` | there would be a way without the bans it names |
| `held` | there would be a way without the [standing instructions](#standing) in `by` |
| `none` | no way of any length, or with `within` none of so many calls or fewer; `unmet` names the needs in the way, and with `within`, what the last steps to the goal lack in the state nearest to it |

## Which way when several work
<a id="which-way"></a>

Only ways that reach the goal are compared, in this order:

1. **The most specific tool or [method](#methods) wins.** A way is out when one of its steps does something that a more specific one can do instead, in a way of at most as many calls as a plan may have. That way may be longer: a tool for boxes that needs a key comes before a tool for anything that needs nothing.
2. **Then the fewest calls.**
3. **Every way that is still level is given,** and the person picks. Each choice of steps counts once, whatever its order.

**More specific** (`comparing` in `src/plan/specific.ts`) means that whatever the tool takes, the other one takes too, but not the other way round. Kinds, needs and things all count:

- **It is tried on a copy that holds nothing but the needs of the first tool.** The other tool takes as much when all of its needs hold there. So the rules count: whoever holds a thing sees it, and a tool that needs it held asks for more than one that needs it in sight.
- **The kinds of a [taxonomy](knowledge-store.md#taxonomy) are rules like the others.** `rulesOf` takes its entries, and what is a penguin is then a bird.
- **When each asks something that the other doesn't,** neither is more specific, and the fewest calls decide.

**How the search does it.** When a plan takes a step that a more specific one could take the place of, `search` looks again without that step. If one of the more specific steps can be taken then, the first one is out, and `outdone` names it. Otherwise it stays, so the next most specific tool is used where the first can't be. Two such choices may exclude each other; then each is made without the other, and both ways are given. None of the wizard's tools is more specific than another that does the same.

## Methods
<a id="methods"></a>

A [method](ageben-plan.md#methods) is one more thing that brings a result about. The search puts its steps in the place of the task, and goes on until every step is a call. `methodsFor` (`src/plan/methods.ts`) makes the methods ready for some tools, and `search` takes them as `methods`.

- **A step is done by the call that says just the same act,** or by another method for that act. *Opens O with a key* is not *opens O*. A verb made from another one is another act, so nothing that sees does *reads a page*.
- **What a method says comes about once its steps are done,** as with a tool's *gives* line. So a method can reach a goal that no tool speaks of, and it is only as right as whoever wrote it.
- **Its steps are played like any others.** One whose need doesn't hold gets the calls that make it hold, at any place before it.
- **Its order is kept,** and each plan says which methods it follows (`followed`, worked out in `src/plan/follow.ts`). One method may be followed twice, and two may share a thing, but no call is a step of two.
- **A backup is one call for one call.** It has to do as well as the call it stands in for: its needs hold at the same turn, and the plan still works with it in that place.
- **A step not to take** is taken nowhere in the plan after the steps that it comes after.
- **The same calls are one way.** When the tools alone come to the calls of a method, the plan is given as the method has it.

**A method that can't be used** is in `leftOut`, with the reason: the step that no tool does, the step that somebody else does, a step under a condition, or the need that ends a step.

**Which way.** A method is compared with a single call, and with another method, by [the same rule](#which-way). What it takes is the kinds of its things and what its steps need, less what its own steps before them bring about. So a method for boxes comes before one for things, though it has more steps. A tool that does in one call what a method does in three wins, unless the method is the more specific.

## What isn't known
<a id="unknown"></a>

`searchForked` (`src/plan/unknowns.ts`) runs the search, and where every way it finds rests on something that can't be told, looks for a plan that deals with that. It takes the first of these that can be:

| The plan | Where |
|----------|-------|
| works either way (`anyway`) | the same steps reach the goal whether it is so or not |
| finds out first (`looks`) | a query can tell. Each way then stands under its condition: *carry the bell if it isn't big*. What both ways begin with or end in is said once, with no condition |
| tries (`tries`) | nothing can tell, the step's binding says that [a refusal does no harm](generic-ui.md#manifests), and there is a way that works where it is refused. That way is its backup |
| asks (`asks`) | only the person can say, and the plan works with every thing that the answer may name: *who knows of the bell?*, then the step that uses the answer |

Where none can be, the answer stays `untold` and names what isn't known. It is never *no plan*, which says that no way there is would do.

- **A plan that reaches the goal either way comes before one that may not.** A look may show that there is no way. Then no step that rests on it is taken, `full` is false, and the run ends [*not done*](plan-executor.md#goal).
- **Every plan is played in every world** that its unknown facts leave open (`endsOf`), by the rules of [looking ahead](#looking-ahead). In each one, every step's needs are known to hold at its turn, unless the step is on trial. A condition is known at its turn, and only one of two opposite ways is taken. A world that the rules deny is left out.
- **A doubt that a rule spread goes with its cause.** *Somebody holds the bell* can't be told while the guard may hold it. In the world where he doesn't, nobody does. When it is said of its own that somebody may hold it, that stays open.
- **Which query can tell** is read off its yields line and the gate (`tellsOf`, `src/plan/tells.ts`), and no query is called for it. One that the gate held back for want of leave can tell `now`, since the run of an approved plan may ask it. A banned one can tell nothing.
- **A query that was asked and could not tell** is asked `later`, after at least one step. It may tell more from another room. So is one about a thing that no application finds yet.
- **What a tool does may turn on something unknown too.** Then no way is known to reach the goal at all, and the same is tried with each case of a result or a rule that can't be told.
- **A condition is said of one step** ([clause joins](/verb-and-stance-joins)), so each step of a way asks it again. Once a step has ended it, the next ones get a need of their own that a query can tell: *carry the bell if nobody holds it*, and then *give it to Alazun if you hold it*. A way for which there is none is left out, and so is a step under a condition that has a backup (`isSayable`).
- **A query may tell only the one or the other:** where a thing is gets a *yes* and never a *no*. Then only the way for that one is taken. In the other world the run can't tell, and leaves the step undone.
- **The search is kept small:** a plan turns on at most two unknown facts, one inside the other, at each point three ways and five facts are gone into, and in no world does the plan take more than two calls more than the shortest way that rests on what isn't known. A plan that deals with what isn't known is looked for before a sure one that is longer than that, since trying every way of eight calls takes minutes in a world of many things. The search for the sure one goes on from there (`searching`, `src/plan/search.ts`). A fact that nothing can tell ends the look at a way at once when there is no way without it. So `untold` doesn't say that no longer plan would do.

A fact that only may be so and one that was only heard are both unknown, [in the first copy](#first-copy).

## Standing instructions
<a id="standing"></a>

*Whenever you give something, talk to Alazun* holds for every plan while it stands. `make` takes such instructions from the policy and the conversation (`instructedBy`, `src/plan/instructed.ts`), as far as they are [in force](interpreter.md#in-force) there. Planning changes neither the policy nor a method, so an instruction that is taken back is gone from the next plan.

### Sentences that work
<a id="standing-sentences"></a>

An instruction is a [say word](/permission-consent#say-words) over the whole thought: the act, then what it goes with as the next sentence.

| Sentence | English | In the plan |
|----------|---------|-------------|
| `hwuvol zezuyon vezuyol balazun thohem blarl zezuyon dar vewal.` | *Talk to Alazun if you give anything.* | the act, after each such step |
| the same with `halam` for `thohem` | *… after you give anything* | the same |
| the same with `habam` | *… before you give anything* | the act, before each such step |
| `… thohem blarl zalazun dar vohurol.` | *… if Alazun holds anything* | the act, after whatever step brings that about |
| `… thohem blarl zezuyon var.` | *… if you do anything* | the act, after each step |
| `… thohem blarl zezuyon dar vewal balazun xam zalazun danal vanam.` | *… if you give Alazun anything and he knows the book* | the act, where all of it is so |
| `hwuvol zezuyon dar varuyol thohem blarl …` | *Write on something if …* | one such act, on any thing that will do |
| `hwuvul zezuyon dar vohel halam blarl zezuyon dar velobal.` | *Don't open anything after you carry anything.* | no such step from then on |
| `hwuvul zezuyon vezuvel thohem blarl zalazun dar vohurol.` | *Don't sleep if Alazun holds anything.* | no such step while that is so; what ends it comes first |
| `yol vezuyol balazun hual thohem blarl …` | *Each time, talk to Alazun if …* | as a requirement |
| `huvum hwuvol …` | *It is no longer so that …* | nothing |

- **`hwovol` and `hwovul`** (*it is a rule*) do as well as `hwuvol` and `hwuvul`.
- **Any thing** is `dar`, `zar`, `bar`, or a role left out. A noun is any one of its kind, and `dual` is everything together.
- **Whose act it is:** *Ezuyon*, *you*, or nobody named.

### How a plan keeps them
<a id="standing-kept"></a>

What is owed is part of the trial copy (`src/plan/owed.ts`), so the search, the order and every world of [what isn't known](#unknown) carry it.

- **Each time asks for an act of its own.** One act does for two instructions that ask for the same.
- **An act that is there for an instruction sets off no other,** so two that would set each other off end. The answer names each one that it left alone. It may still start a ban.
- **The solver is asked whether the condition came true** at the step. Where it doesn't say yes, the act is planned all the same, and the answer says that only the run can tell.
- **Where the act is banned, has a need that nothing meets, or is done by no tool,** the step that it goes with is in no plan. The search goes round it, and where nothing does, the answer names the instruction.
- **Of all acts that would do as well,** the search tries one, also where the goal takes such an act too. It tries another where that one is banned, undoes something that is needed, or leads to no way of so few calls.
- **A method whose backup would set off something else than its step** is not used, since nothing in the plan's text tells which was taken.

**An instruction to log** (`hwuvol zezuyon varuyol thohem blarl zezuyon var.`) adds nothing, and the answer says that [the run's record](plan-executor.md#record) has each step already. One that names what to write on (`hwuvol dumewel varuyol …`) is an act like any other.

### What isn't covered
<a id="standing-not"></a>

The answer names each instruction that the plan can't be held to, with why, and each one whose condition nothing here can make come true. No plan can keep:

- one that asks somebody else for the act, or is about somebody nobody knows
- one for an actor who is somebody else in each application
- one about *anything* with only a quality (`zar gowobam`), which the grammar reads as one noun phrase and no statement
- one about more than four things, since there are four tags

And there is no word on these:

- **What was done before the plan** sets nothing off and forbids nothing. What is so already may forbid.
- **An act that only a query does** is never planned.
- **Time.** An act that a far-off thing is needed for may take half a minute to plan for, most of all where no way is short enough.

## The order of the steps
<a id="order"></a>

`orderOf` (`src/plan/order.ts`) takes a plan in one order that works, and says which of its steps have an order at all. It plays the others on trial copies, with the solver asked about each need.

- **A step comes before another only when every order that works has it so:** the second needs what the first brings about, or the first would be undone by the second. All others are joined in either order, and each order that this leaves was played.
- **Ageben joins clauses from the left** ([clause sequence](/clause-sequence#clause-sequence)), so one sentence can hold *A and then B, and C, in either order*, but not two such rows side by side. There the plan is a little stricter than it needs to be: first all that waits for nothing, and then the rest.

- **A step with a backup is a joining of its own** (*A, or else B*), so the same rule holds for it. Of two such steps in either order, the plan does one first.
- **A step not to take is said once,** at the end of the sentence in which the last step before it is done.

## The plan's text
<a id="written"></a>

`writePlan` (`src/plan/write-plan.ts`) puts a way into Ageben, and gives it only once it has come back as the same plan.

- **A thing is called by its name word,** or by its noun when no other thing has that noun. Otherwise its adjectives tell it apart, as few as will do. Only what no act changes counts, so a bell is called red and never hidden.
- **Whoever acts is *you*** where a step is about them.
- **A thing with a name has a word for its kind** only where one thing said of it fits it alone. Without one, no tool that takes a word is given it.
- **Where no adjective tells a thing from another,** or the host finds another by the same words, the plan starts with a question that a query answers with that thing alone, such as what somebody holds: `yel zalazun dar dwel vohurol. yol dwer verewul.` (*What does Alazun hold? Unmake it.*)
  - **It has to be so before the first step,** when the question is asked. Each step points back to the answer, so it is the same thing still when a step has taken it out of the hand.
  - **A query that a rule bans is not used.** One that nobody gave leave for is, since an approved plan's run may ask it.
  - **The run asks *may I?*** before each step with the answer, where nothing tells the gate what kind of thing it is. It asks *which one?* when the query gives several things by then, or none.
  - **A plan has one question.** So it can't find two things this way, nor one beside a question about what isn't known.
- **When that can't be done either,** the answer is `alike`, with the others, and there is no plan. What can't be told of the other one doesn't tell them apart.
- **No thing gets a tag,** so a plan may have more things than there are tags, one method may be used twice, and two may share a thing. A plan has only the things of its steps, and nothing of a method's own tags.
- **A tool that takes a word** gets the English word of the thing's kind, as a span: `yol d<book> vezuyol balazun.` (*say book to Alazun*).
- **Where [something isn't known](#unknown),** each step of a way has its condition after it, two of them joined by *and*. A trial and its backup are one sentence, with a scope around a backup of several steps, and what follows both is the next one. A question comes first, and a later step points back to its answer: `yel zar zwel danal vanam. yol d<book> vezuyol bwer.` (*Who knows of the book? Say book to them.*) Such a plan (`writeForked`) keeps the order that it was found in, since every world was played in that one.
- **It is read back.** The text goes through the [plan reader](ageben-plan.md#plans) and the [rehearsal](plan-executor.md#rehearsal). Its steps must have the same order, each backup and each step not to take in its place, and each must come to the call that was meant, with the same things, under the conditions that were meant. Otherwise the answer is `misread`, with why. A thing that can be found only after an earlier step can't be looked up yet, so there the facts of the copy alone say that its words fit nothing else.

**The gate** is asked about each step once, when the search first could take it (`bansIn`, over the host's [`rulingOn`](generic-ui.md#foresee)). The step is put as the command it would be in the plan, so a ban over one kind of thing holds too.

## Every one of a set
<a id="sets"></a>

A goal may be about every one of a set, when it says [what holds them](generic-ui.md#held-sets): `zezuyon havem dual gavonal gwedovonal bl<drafts> vanalayebel.` (*Ezuyon has read every file that drafts holds*). The plan has one step for the set and not one for each member:

```
yol dual gavonal gwedovonal bl<drafts> vanalayebel.

  1  Ezuyon reads every file that ovonan list (drafts) gives.
       for the goal: Ezuyon has read every file that ovonan list (drafts) gives.
At most 1 call for each of «dual gavonal gwedovonal bl<drafts>» (2 now).
ovonan list (drafts) gives 2 now: drafts/one.txt and drafts/two.txt. The run looks again.
If it gives none then, nothing is done for it, and the goal holds.
```

- **One thing stands for any of them** (`src/plan/each.ts`). Only what the goal's words say of it is known: it is a file, and drafts holds it. So what works for it works for each, and the plan doesn't rest on how many there are.
- **It is played with none and with two of them.** With none, the other steps have to work. With two, neither one's step may undo what the other needs. Where that isn't known to hold, no text can say the plan.
- **What is in the set now** is looked up when a rule allows it, to find a member that a rule bans: then there is no plan for every one. Without that rule the plan is given all the same, and says that the run needs it.
- **A set that the run finds empty** is no failure: nothing is done for it.
- **A [standing instruction](#standing) about one thing that may be in the set** can't be kept by a step for all of them, so the answer names it.
- **Not planned for:** a goal about two sets, a set that doesn't say what holds its things, more than one step with each member, and one where what isn't known may differ from one member to the next.

## A folder of files
<a id="files"></a>

`npm run plan -- make "GOAL" --app files --folder DIR` makes a plan for the [filesystem server](generic-ui-adapters.md#filesystem), started without its writing tools. For *Ezuyon has read a file that notes holds*, with a rule that lets it list (`zezuyon vovonal hwuval.`):

```
yol d<notes/today.txt> vanalayebel.

  1  Ezuyon reads notes/today.txt.
       for the goal: Ezuyon has read notes/today.txt.
At most 1 call.
```

| The goal says | Ageben |
|---------------|--------|
| a file by its path | `zezuyon havem d<notes/today.txt> vanalayebel.` |
| the one file that a folder holds | `zezuyon havem davonal gwedovonal bl<notes> vanalayebel.` |
| [every file](#sets) that a folder holds | `zezuyon havem dual gavonal gwedovonal bl<drafts> vanalayebel.` |

- **A goal may say *already*** (`havem`), since a tool's result does (*that makes A have read O*). An act of whoever acts that no log tells of is still to be done.
- **What a path is** is told by the list of the folder that it is in, whose lines the [binding](generic-ui.md#manifests) reads. One that the list leaves out is not there, so there is no plan to read it. A path is said in the plan as the goal says it.
- **What a folder holds** is looked up while planning. When it holds several files, the goal is refused and they are named, since the planner doesn't choose.
- **A list needs a rule that allows it.** Without one, nobody can tell whether the path is a file, and the answer names the list that was not asked for.
- **A ban** on a file or on a folder over it holds in [each spelling of its path](generic-ui.md#the-gate).
- **Nothing here changes a file,** so a goal such as *Ezuyon has written on notes/today.txt* has no plan of any length.

[`plan-make-files.test.ts`](../../scripts/plan-make-files.test.ts) makes a plan for each kind of goal and runs it.

## The wizard's world
<a id="world"></a>

`src/game/test-copy.ts` compares a copy with the world for every kind of fact that the game's host can answer. It takes the kinds from the tables of [`live.ts`](../../src/game/live.ts), so a row added there is compared too.

- **One act,** in every small world: [`descriptions.test.ts`](../../src/game/descriptions.test.ts). It also asks the solver each need, where it holds and where it fails. `npm test` makes the copy for some of the cases, which show each doer, thing and receiver, and [the full check](full-check.md#checks) for all of them (`act-descriptions`).
- **Sequences of acts,** written out and drawn, and copies with half of the facts left out, which may say less than the world but never deny it: [`trial-copy.test.ts`](../../src/game/trial-copy.test.ts). `npm test` draws a few, enough for each verb, and [the full check](full-check.md#checks)'s `trial-copies` every one. What an act changes that no line can say is in its `NO_LINE`, each with why.
- **Plans,** in small worlds: `walk` (`src/game/test-walk.ts`) tries every sequence of the player's calls in the game itself, and [`planner-search.test.ts`](../../src/game/planner-search.test.ts) holds the search to it. It finds a plan exactly where the walk does, and none shorter. The same test holds the number of tools looked at to 4 for each kind of result that a tool states, and to 8 where the other room has to be reached, since *go*, *walk* and *run* are three tools there.
- **Runs of plans:** [`planner-run.test.ts`](../../src/game/planner-run.test.ts) runs every plan found for the same goals in a new game through the executor. The goal holds then, by the game's own queries. The test lists each goal that they can't tell from where the player ends up, and the game itself is asked about those. What burns is ash by the next act, which is the game's clock and no line of a description.
- **Methods:** [`planner-methods.test.ts`](../../src/game/planner-methods.test.ts) has a goal for each method of the pack that the world can do, and lists the others, each with the reason. Its plans run in the game too.
- **What isn't known:** [`planner-unknowns.test.ts`](../../src/game/planner-unknowns.test.ts) makes a plan once for each kind above, from a store that leaves something open. It runs the plan in a game where that is so and in one where it isn't, with leave to look things up and in silence. The goal is reached, or the run ends *not done* and [says why](plan-executor.md#goal). The test names each act, so no step runs once its need is known not to hold.
- **Standing instructions:** [`planner-standing.test.ts`](../../src/game/planner-standing.test.ts) holds the search to a walk that keeps an instruction by a count of its own, and runs plans that have such acts in the game.
- **The first copy,** at the start and after acts, with the pack's facts as the log: [`first-copy.test.ts`](../../src/plan/first-copy.test.ts).
