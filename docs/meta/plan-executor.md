# Plan executor

<!-- retie: skip -->

**Status:** the rehearsal, the driver and the record are in `src/plan/`, and the command is `scripts/plan.ts`, for the wizard's world and for a [folder of files](#files)  
**Design authority:** none. What a plan means is [Ageben Plan](ageben-plan.md)'s, and what a step calls is the [generic UI](generic-ui.md)'s; this page teaches no form and decides no reading.

The plan executor takes a [plan](ageben-plan.md#plans) to the applications that can do it. It says first what the plan would do, so that a person can approve it before anything happens. Then it runs the plan one step at a time, checks what each step really brought about, and keeps a record. From that record a run that stopped can go on later.

## Rehearsal
<a id="rehearsal"></a>

`rehearse` (`src/plan/rehearse.ts`) goes over the states of the plan's [machine](ageben-plan.md#machine) in text order. It refers each step's words as the evaluator does, and asks the host to [foresee the step](generic-ui.md#foresee). `formatRehearsal` (`src/plan/format-rehearsal.ts`) writes it as lines. For *Carry a magnifier, and then give it to Alazun*, with leave to look up who holds what:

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
| waits, questions | what the plan waits for and asks, in its own words, and the [clock time](#wait-times) that each wait or its deadline ends |
| most calls | the [bound](ageben-plan.md#bound), with a count for each member of a set whose size may still change |
| the goal | what the run [looks for at its end](#goal), when the plan's file says it |

- **Nothing that acts is called.** The one tool it may call is a query that finds a thing the talk described or [a set's members](generic-ui.md#held-sets), and only when a rule allows that query. A line then names it. Without that leave, the set's step is not known until the run.
- **A thing nobody can find yet** waits for the step, the wait or the question before it, which the line names. The step gets no ruling, since a rule may hold for the thing it turns out to be. A word that points back waits for the step that has its thing. Any other word waits for the last step before it.
- **A step that can't be done, or is banned, makes nothing known.** What waits for it alone is not found.
- **A step not to take** calls nothing, though the bound counts it as the machine does.

### What it can't know
<a id="unknown"></a>

- **It shows the world as it is now.** An earlier step may move a thing that a later one uses, or put a second one beside it, and the rules may change before the run. So each call goes through [the gate](generic-ui.md#the-gate) again when it is made.
- **It never says that a step will succeed.** The tool may refuse, and nothing compares the tool's needs with the world.
- **It doesn't tell a condition.** The step under one is shown as if it held.
- **It counts waits from the moment of the check.** A later start moves each time that is counted from now. The steps and the person's answers take time too, and none is counted.
- **It doesn't know when an event comes.** The line for a wait for one gives only its deadline.

## Approval code
<a id="approval"></a>

A person approves one exact text, by the code that the rehearsal ends with. `approvalCode` (`src/plan/approval.ts`) makes it from the plan's Ageben alone, so the application and the rules don't change it. Morph gloss is spelled first, so it gives the same code as its Ageben. Spacing and capitals say nothing outside a span and are left out. Any other change gives another code.

- **It isn't the knowledge store's [hash](knowledge-store.md#hash),** which two texts that say the same share.
- **It has 16 digits,** so that trying texts until one has the same code would take years.

## What a plan was made from
<a id="made-from"></a>

A plan that [`make --out`](plan-planner.md#command) wrote was worked out from what its tools and methods said then. So its file names each of them, with its [hash](knowledge-store.md#hash), above the plan and under [its goal](#goal):

```
# made for zalazun dumewel vohurol.
# made from tool give 3.<64 digits>
# made from method bring.how 3.<64 digits>
```

`check` and `run` refuse the plan when one of them says something else now or is gone, and name which (`src/plan/made-from.ts`). The plan then has to be made anew.

- **Only what a description says counts.** Its English, its order of lines and the tool's binding can change, and so can a root's spelling.
- **A backup, a step not to take, and a method inside another** are named too.
- **A plan written by hand names none,** and nothing is compared.
- **The lines are no part of the approved text,** so the approval code is the same without them.
- **`resume` compares nothing.** A run that has begun goes on with the text in its record.
- **A hash of an earlier version** is [followed](knowledge-store.md#hash-version) to what it is now, so a new version refuses no plan.

## Wait times
<a id="wait-times"></a>

`waitEnds` (`src/plan/clock.ts`) turns the time words of a wait into clock times, in the person's time zone. Its choices are settings of this tool, and no reading of the words. `check` prints every time they give, with its zone, so a person sees them before approving.

| The plan says | The wait ends |
|---------------|---------------|
| seconds, minutes or hours from now | exactly that long after it starts |
| days from now | when that day begins, at 00:00: *until tomorrow* is 00:00 tomorrow |
| weeks, months or years from now | at 00:00 of the day that is that far on from today. A month too short for that day ends it on its last day, so a month from 31 January is the last day of February |
| a clock time | the next time the clock shows it, after the wait starts |
| a date | at 00:00 of that day. With no year, or no month, it is the next such day, today included |
| a month or a year alone | at 00:00 of its first day, for a month the next one |
| a time of day | the next time the clock shows its hour, from the table below |

| Time of day | Hour (`TIMES_OF_DAY`) |
|-------------|------|
| sunrise | 06:00 |
| morning | 08:00 |
| sunset | 18:00 |
| nightfall | 19:00 |
| night | 21:00 |

- **A time already past is over.** *Until yesterday* or a date in a past year ends the wait at once, and the line says that it is past.
- **When the clocks change,** a time that they skip is the moment right after the gap. One that comes twice is the first, or the second once the first is past.
- **An amount with a mark for *about*** counts as its number.
- **A wait after another wait** is counted from the time that the earlier one ends at the latest, and its line says so. For an event that is the deadline. Two waits in either order start together, and in a set each member's wait starts when the one before is over.

The plan reader asks the same module whether a phrase is a time, so each time it accepts has a clock time. What it takes for no time is [Ageben Plan](ageben-plan.md#termination)'s to say.

## Driver
<a id="driver"></a>

The plan's [machine](ageben-plan.md#machine) says where a run can go. XState 5 walks it by its pure functions, `initialTransition` and `transition`: a position and an event give the next position, and nothing runs. So the same events always lead to the same place. `startPlan` (`src/plan/xstate.ts`) gives the first position, with the states that wait for an event, in text order. It is the one module that knows XState, and it changes three things in the machine's data:

- **An id's dots are written another way,** since XState takes a dot for a step in a path.
- **A timer is an event,** since whoever drives the machine keeps the time.
- **A set waits for an event that says how many members it has.** XState would ask for the first member as it enters the set, before anything could look the members up.

What a step, a condition or a set does is the evaluator's: `runStep`, `askInTurn` and `fixMembers` (`src/interpret/evaluate.ts`) are what the conversation loop itself calls, so a command can't mean one thing in a conversation and another in a plan.

`runPlan` (`src/plan/driver.ts`) starts a plan on the host of a session, and `drive` goes on with one from where its record stands. Each takes the first state that something can be done about, does it, writes what happened to [the record](#record), and takes that line in to know where it is. So there is one call at a time, and steps in either order are done in text order, except that one which has to [wait](#stops) lets the others go first.

- **It starts nothing** with a code for another text, and says why.
- **A step that no application takes** is refused when the run comes to it, with the reason that the rehearsal gives. Its backup then runs.
- **A question of the plan** goes to the host first. Its one answer counts. With no answer, or several, the person is asked.
- **The person answers** with the number of a choice, or in Ageben as in a conversation: `yaol.`, or a short reply such as `balazun.` A reply that answers nothing is asked for again.

## Permission
<a id="permission"></a>

Every call goes through [the gate](generic-ui.md#the-gate) when it is made. So a ban or a permission given or taken back during a run holds from the next call on.

| The plan | A step runs | On silence |
|----------|-------------|------------|
| approved | unless a ban holds, as the person's own command does | it runs |
| not approved | only on *allow* | the run asks *may I?* |

- **An approval is for one run of one text.** It stands in the first line of that run's record, and counts for no other run.
- **An approval doesn't cover looking up a result.** Nobody asked for that query, so it runs only on *allow*, and is never asked for.
- **An answer that nobody knew at the approval** may be a thing that a rule about its kind would ban, and the gate can't tell the kind of a thing that has neither a name word nor a `resource`. A call on one asks *may I?* in an approved run too, and says why.

## What really happened
<a id="results"></a>

After a step's call, the driver has the host look up each result that the tool's description claims ([what a call brought about](generic-ui.md#results)).

| The applications' own state says | The record says | The run |
|----------------------------------|-----------------|---------|
| yes | *seen* | goes on |
| nothing, or the lookup isn't allowed | *not confirmed* | goes on |
| no | *contradicted* | stops for the person |

- **What was said never counts,** neither the plan's own sentences nor an earlier turn.
- **A tool whose description says no result** gives one that is not confirmed.
- **At a contradiction the person chooses:** go on as if the step was done, go on as if it was not, so that its backup runs, or end the run.
- **A lookup with no answer** leaves the result not confirmed.

`endOf` (`src/plan/record.ts`) says how the run ended: *done*, *not done* or *ended* early, each sentence left undone with why, how many results were not confirmed or were contradicted, and what became of [the goal](#goal).

### The goal
<a id="goal"></a>

A plan's text says what to do and not what for, so a run could do all of it and reach nothing. A step under an *if* that isn't so leaves nothing undone, for example. So the plan's file may say its goal, in a `# made for` line that [`make --out`](plan-planner.md#command) writes. When nothing of the plan is left, the run asks the applications whether the goal is so (`goalNow`, `src/plan/goal.ts`).

| The applications say of the goal | The run ends |
|----------------------------------|--------------|
| yes | as its steps left it |
| no | *not done* |
| nothing, or no rule allows the lookup | as its steps left it, or *not done* when the plan had no way to go |

- **A plan had no way to go** when one of its conditions was not so and no sentence of it has the opposite condition (`src/plan/no-way.ts`). *Open the box if Alazun holds the key* says nothing of what to do when he doesn't. The end names each such condition. One that denies the goal is no such condition: where it isn't so, the goal is so already.
- **The goal never makes a run done** that left a sentence undone.
- **It is asked about as a result is:** what was said never counts, only a query that a rule allows is called, and one with no answer tells nothing. An approval doesn't cover these lookups, since the approved text doesn't name them.
- **It is no part of the approved text,** and changes no step.
- **A plan with no such line** ends as its steps left it, and so does a run that the person ended.

## Stopping and going on
<a id="stops"></a>

A run may have to wait for a time or a person, and its program may die in the middle of a call. It goes on from its [record](#record) in each case, in the same program or in a later one.

| What happens | The run |
|--------------|---------|
| a call is refused, by the tool or by the gate | goes on as the machine says: to the backup, or with the step left undone |
| *which one?*, *may I?*, or a question of the plan | that step waits for the person, and steps beside it go on |
| a wait for a time or an event | that step waits, and steps beside it go on |
| a result is [contradicted](#results) | stops for the person |
| a call has no answer | stops for the person, unless the call may be repeated |

A step that points back to a thing which a waiting step has yet to find waits too. While the run is stopped for the person, nothing else is done, not even a step whose time has come.

**The program stays** while the person is there to answer, or while a wait ends within a minute. After that it ends, and says what the run waits for and how to go on.

### A call with no answer
<a id="lost"></a>

A call has no answer when the tool takes too long, when the connection is lost, or when the program dies before the answer is in the record. The act may still have happened. So it is no refusal, and never starts a backup.

- **A call that may be repeated** is made once more, and the run stops only when that has no answer either. `mayRepeat` says [which calls those are](generic-ui.md#manifests).
- **The person says what is so:** it happened, and the run goes on with the step done and looks up its results; it did not happen, and the call is made again; or the run ends.
- **A lookup that a step or a condition needs** may be made again, or the run ended. Its answer is lost whether it was made or not.

### Waits
<a id="waits"></a>

- **A time** is fixed when its wait starts and stands in the record. So a resume two days later doesn't count *until tomorrow* anew.
- **An event** is asked about at the start of its wait, each minute while the program runs, and at each resume. Once its deadline is past the step has failed, even when the event has happened by then, since nobody can say when it did.
- **An event that no clause says,** as in *until the storm*, is one that no host can tell, so it fails at its deadline.

### Going on later
<a id="resume"></a>

A later program has the record and what the application kept, and nothing else. It works out where the run is, and goes on by the same rules.

- **What the first line says still holds:** the plan's text, its goal, its approval, the application and its folder, the file of rules and the time zone. The plan's own file is not read again, so changing it changes nothing.
- **The rules are read again,** so a ban added since then holds. Without its file of rules the run doesn't go on, since a ban may be missing.
- **An answer given with the command** counts for the question that the run stopped at. When that question has changed or is no longer asked, the answer is not used, and the command says so.
- **Too early,** or with no answer to its question, it says so and changes nothing.
- **One program at a time** may hold a record. A second one is refused while the first still runs. A program that died holds nothing.

`src/plan/driver.test.ts` ends each fixture plan after every line of its record and goes on from there. The calls and the end are the same as without the break, except at a call with no answer.

## A folder of files
<a id="files"></a>

`--app files --folder DIR` runs a plan on the [filesystem server](generic-ui-adapters.md#filesystem), the first real application. The server gets that one folder and is started without its writing tools, and the policy that bans writing, sending and running holds before any rule of the person's. A path in a plan is absolute or relative to the folder.

| The plan says | Ageben |
|---------------|--------|
| read a file that is looked up | `yel dar dwol z<notes> vovonal. yol xan dwor vanalayebel.` |
| read one file, or failing that another | `yol d<notes/tomorrow.txt> vanalayebel xen d<notes/today.txt> vanalayebel.` |
| read every file that a folder holds | `yol dual gavonal gwedovonal bl<notes> vanalayebel.` |

- **A look the plan asks for** in a question is approved with the plan. The list for [a set](generic-ui.md#held-sets) needs a rule that allows it (`zezuyon vovonal hwuval.`), in an approved plan too.
- **A ban holds** in [each spelling of a path](generic-ui.md#the-gate), for a file that was looked up as for one that the plan names.
- **No result is confirmed.** The one result of a read is *you have read it*, and the server has no tool that says so. The text it gave is in the record, as what the tool said.
- **Both tools may be repeated,** since their binding says so. A read or a list with no answer is made once more before anybody is asked.
- **What is special to files** is in the manifest, the binding and the server's adapter. Nothing in `src/plan/` names an application.

The second plan, rehearsed on a folder with no `notes/tomorrow.txt`:

```
  1  ovonan read (path: notes/tomorrow.txt)
       allowed if you approve
       result can't be checked: no query looks it up
  2  ovonan read (path: notes/today.txt)
       only when step 1 can't be done
       allowed if you approve
       result can't be checked: no query looks it up
Nothing will be asked.
At most 2 calls.
Approval code: ac61f5186167b3f1
```

The record of its run, with the lines that only say what a word was found to be (`found`) left out:

```
{"kind":"run","plan":"yol d<notes/tomorrow.txt> vanalayebel xen d<notes/today.txt> vanalayebel.","zone":"America/New_York","setup":{"app":"files","folder":"/home/ezudan/work"},"approval":"ac61f5186167b3f1"}
{"kind":"call","at":"plan:0.0/m0","call":{"application":"ovonan","name":"read","tool":"read_text_file","args":{"path":"notes/tomorrow.txt"},"basis":"silence"}}
{"kind":"answer","at":"plan:0.0/m0","ok":false,"text":"ENOENT: no such file or directory, lstat '/home/ezudan/work/notes/tomorrow.txt'"}
{"kind":"went","at":"plan:0.0/m0","way":"refused","why":"ovonan read_text_file: ENOENT: no such file or directory, lstat '/home/ezudan/work/notes/tomorrow.txt'"}
{"kind":"call","at":"plan:0.0/m1","call":{"application":"ovonan","name":"read","tool":"read_text_file","args":{"path":"notes/today.txt"},"basis":"silence"}}
{"kind":"answer","at":"plan:0.0/m1","ok":true,"text":"Walk the dog."}
{"kind":"result","at":"plan:0.0/m1","result":"If A reads O, that makes A have read O.","found":"not confirmed","why":"no query looks it up"}
{"kind":"went","at":"plan:0.0/m1","way":"done"}
```

## Record
<a id="record"></a>

A run's record is a list of lines, each added when it happens and never changed (`RecordLine`, `src/plan/record.ts`). A file holds one line of JSON for each.

| Line | Says |
|------|------|
| `run` | the plan's Ageben, its goal when its file says one, the code it was approved by, the person's time zone, and in `setup` what a later program needs to go on |
| `found` | which things the plan's words turned out to be, for the steps after |
| `call` | a call about to be made, with its arguments; `query` when it only answers |
| `answer` | what the tool said, with the values of a query, or why it refused; `lost` when no answer came |
| `result` | what one result came to, with its gloss when it was seen |
| `question`, `reply` | what the person was asked, and the reply that answered it |
| `wait` | that a wait began, with the clock times of its end and its deadline |
| `went` | how a state was left: a step done or refused, a condition's verdict, a set's members, a question's answers, a wait's end |
| `goal` | whether [the goal](#goal) is so, once the plan is over; its lookups stand before it |
| `ended` | that the run ended early, and why |

- **The line for a call is written before the call.** So a record that ends there says that the act may have happened.
- **The position is in no line.** `readRecord` works it out by taking the lines through the machine again, which calls nothing. The driver does the same with each line that it writes, so a run and its record can't disagree.
- **A step that is not over is begun again,** by the program that began it as by a later one. What its lines hold is used in place of asking or looking twice. So a run that goes on and one that is resumed do the same.
- **The file belongs to one program at a time** (`scripts/lib/plan-record-file.ts`), by a lock beside it. Each line is on the disk before the run goes on. A last line that was cut off is dropped, since nothing was done on the strength of it.
- **The wizard's world** is kept in another file beside the record (`src/game/kept-world.ts`), as the acts done in it and the world they gave. A later program does the acts again on a new game, and stops when they give another world, as after a change to the game.

## Run log
<a id="run-log"></a>

`runLog` (`src/plan/run-log.ts`) makes a [run's log](knowledge-store.md#runs) in Ageben from the record, which `readRun` reads. It says, in the order things happened:

- **the goal,** only when the caller gives one;
- **each tool the run called,** once, a query's too, by the [hash](knowledge-store.md#names) that a store knows it by;
- **each result that was seen,** with the host as *I*. A thing goes by its name word, or else by the plan's own noun, or else by the text the application shows for it.

A result that was not confirmed or was contradicted is not in the log. One that was seen but that no Ageben says is a `#` comment, which `readRun` skips.

## The command
<a id="command"></a>

[`npm run plan -- make`](plan-planner.md#command) works out a plan for a goal, and `--out` writes it as a file for the two commands below, with [its goal](#goal) and [what it was made from](#made-from).

`npm run plan -- check FILE --app wizard` prints the rehearsal of the plan in `FILE`, in Ageben or morph gloss, on a new game of the [wizard's world](wizard-game.md#application), or with `--app files --folder DIR` on [a folder of files](#files). `--policy` gives a file of rules, one turn to a line. A text that is no plan prints each of the plan reader's [refusals](ageben-plan.md#refusals) and exits with an error. So does a plan that [a tool or a method has changed under](#made-from), and one whose `# made for` line is no plain statement.

`npm run plan -- run FILE --app wizard --approve CODE` runs the plan on a new game, by the code that `check` printed. For the plan above, with leave to look up who holds what:

```
Record: tmp/state/plan-runs/2026-12-26T18-22-40-174Z.jsonl
Approved by the code 1235ca2ad9258a74.
eguyen carry (what: wizard:magnifier)
  seen: If A carries O, that makes A hold O.
eguyen give (what: wizard:magnifier, to: wizard:guard)
  seen: If A gives O to E, that makes E hold O.
Done, with 2 calls that act.
Results not confirmed: 0.
Log in Ageben: tmp/state/plan-runs/2026-12-26T18-22-40-174Z.log.gloss
```

- **Without `--approve`** it asks on the terminal before each call that no rule allows. A reply is one line, and at the end of the input nobody is there to answer.
- **When a question is taken back** because another has come up, the next line is dropped, and the command says so. The person may have been typing it for the first question, and a number means something else to the second.
- **An agent approves nothing.** In a Claude Code session (`CLAUDECODE` is set), `--approve` and `--answer` are refused and no question is answered. So a plan that nobody approved runs there only as far as the rules allow.
- **The end** says whether [the goal](#goal) is so when the file names one, names each sentence left undone with why, and counts the results that were not confirmed. The exit code is 0 when the plan is done, 3 when it is over and not done, 4 when the run is not over, and 1 when nothing was run.
- **The record** goes to a new file in `tmp/state/plan-runs/`, or to the one that `--record` names. The world and [the run's log](#run-log) go beside it. A file that is there already is refused, since a record is for one run.
- **When an application fails in the middle of a call,** the command says that the act may still have happened.

`npm run plan -- resume RECORD` [goes on with a run](#stops), on the application and the folder that its record says. It takes `--app` and `--folder` too, and refuses the run when they are not the record's. A run that is not over ends with the command to use. For the plan above with no approval, when nobody answers its second question:

```
The run is not over.
  it waits for an answer: May I use give of eguyen?
    1  yes
    2  no
To answer, with a number or in Ageben: npm run plan -- resume tmp/state/plan-runs/2026-12-26T18-22-40-174Z.jsonl --answer "…"
```

For a wait, that line gives the clock time to go on from.
