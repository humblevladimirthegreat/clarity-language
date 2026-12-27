# Plan planner

<!-- retie: skip -->

**Status:** looking ahead is in `src/plan/` (`look-ahead.ts`, `first-copy.ts`, `trial-copy.ts`, `sayings.ts`), and is tested on the wizard's world; nothing searches for a plan yet  
**Design authority:** none. What an act needs, brings about and ends is said by its [description](interpreter.md#action-descriptions); this page teaches no form and decides no reading.

The planner will work out a [plan](ageben-plan.md#plans) from a goal. What is here is the part it stands on: trying a step on a copy of the facts, with nothing called and nothing changed outside the copy.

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

## The wizard's world
<a id="world"></a>

`src/game/test-copy.ts` compares a copy with the world for every kind of fact that the game's host can answer. It takes the kinds from the tables of [`live.ts`](../../src/game/live.ts), so a row added there is compared too.

- **One act,** in every small world: [`descriptions.test.ts`](../../src/game/descriptions.test.ts). It also asks the solver each need, where it holds and where it fails; with `TEST_EVERY_CASE=1`, in every case.
- **Sequences of acts,** written out and drawn, and copies with half of the facts left out, which may say less than the world but never deny it: [`trial-copy.test.ts`](../../src/game/trial-copy.test.ts). What an act changes that no line can say is in its `NO_LINE`, each with why.
- **The first copy,** at the start and after acts, with the pack's facts as the log: [`first-copy.test.ts`](../../src/plan/first-copy.test.ts).
