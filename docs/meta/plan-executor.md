# Plan executor

<!-- retie: skip -->

**Status:** the rehearsal and its command are in `src/plan/` and `scripts/plan.ts`; nothing runs a plan yet  
**Design authority:** none. What a plan means is [Ageben Plan](ageben-plan.md)'s, and what a step calls is the [generic UI](generic-ui.md)'s; this page teaches no form and decides no reading.

The plan executor takes a [plan](ageben-plan.md#plans) to the applications that can do it. It says first what the plan would do, so that a person can approve it before anything happens.

## Rehearsal
<a id="rehearsal"></a>

`rehearse` (`src/plan/rehearse.ts`) goes over the states of the plan's [machine](ageben-plan.md#machine) in text order. It refers each step's words as the evaluator does, and asks the host to [foresee the step](generic-ui.md#foresee). `formatRehearsal` (`src/plan/format-rehearsal.ts`) writes it as lines. For *Carry the magnifier, and then give it to Alazun*, with leave to look up who holds what:

```
  1  eguyen carry (what: a magnifier)
       allowed if you approve
       result can be checked
  2  eguyen give (what: a magnifier, to: alazun)
       allowed if you approve
       result can be checked
Nothing will be asked.
At most 2 calls.
Approval code: 1235ca2ad9258a74
```

| Line | Says |
|------|------|
| the call | the application, the function and its values, or the step's own words when there is no call to show |
| allowed | *allowed* needs no approval, *allowed if you approve* does, and *banned* names the rule and holds for an approved plan too |
| the result | whether a query can look it up afterwards, which query needs leave first, or that none can |
| when | the member of a set, the condition, or the steps that must fail first |
| waits, questions | what the plan waits for and asks, in its own words |
| most calls | the [bound](ageben-plan.md#bound), with a count for each member of a set whose size may still change |

- **Nothing that acts is called.** The one tool it may call is a query that finds a thing the talk described, and only when a rule allows that query. A line then names it.
- **A thing nobody can find yet** waits for the step, the wait or the question before it, which the line names. The step gets no ruling, since a rule may hold for the thing it turns out to be. A word that points back waits for the step that has its thing. Any other word waits for the last step before it.
- **A step that can't be done, or is banned, makes nothing known.** What waits for it alone is not found.
- **A step not to take** calls nothing, though the bound counts it as the machine does.

### What it can't know
<a id="unknown"></a>

- **It shows the world as it is now.** An earlier step may move a thing that a later one uses, or put a second one beside it, and the rules may change before the run. So each call goes through [the gate](generic-ui.md#the-gate) again when it is made.
- **It never says that a step will succeed.** The tool may refuse, and nothing compares the tool's needs with the world.
- **It doesn't tell a condition.** The step under one is shown as if it held.
- **It doesn't work out clock times.** A wait's end is given in the plan's words.

## Approval code
<a id="approval"></a>

A person approves one exact text, by the code that the rehearsal ends with. `approvalCode` (`src/plan/approval.ts`) makes it from the plan's Ageben alone, so the application and the rules don't change it. Morph gloss is spelled first, so it gives the same code as its Ageben. Spacing and capitals say nothing outside a span and are left out. Any other change gives another code.

- **It isn't the knowledge store's [hash](knowledge-store.md#hash),** which two texts that say the same share.
- **It has 16 digits,** so that trying texts until one has the same code would take years.

## Driver
<a id="driver"></a>

The plan's [machine](ageben-plan.md#machine) says where a run can go. XState 5 walks it by its pure functions, `initialTransition` and `transition`: a position and an event give the next position, and nothing runs. So the same events always lead to the same place. `startPlan` (`src/plan/xstate.ts`) gives the first position, with the states that wait for an event, in text order. It is the one module that knows XState, and it changes three things in the machine's data:

- **An id's dots are written another way,** since XState takes a dot for a step in a path.
- **A timer is an event,** since whoever drives the machine keeps the time.
- **A set waits for an event that says how many members it has.** XState would ask for the first member as it enters the set, before anything could look the members up.

What a step, a condition or a set does is the evaluator's: `runStep`, `askInTurn` and `fixMembers` (`src/interpret/evaluate.ts`) are what the conversation loop itself calls, so a command can't mean one thing in a conversation and another in a plan.

## The command
<a id="command"></a>

`npm run plan -- check FILE --app wizard` prints the rehearsal of the plan in `FILE`, in Ageben or morph gloss, on a new game of the [wizard's world](wizard-game.md#application). `--policy` gives a file of rules, one turn to a line. A text that is no plan prints each of the plan reader's [refusals](ageben-plan.md#refusals) and exits with an error.
