# Generic UI

<!-- retie: skip -->

**Status:** `src/generic-ui/`: the host, with an in-process adapter and one for the [Model Context Protocol](#mcp). It has run in tests, over stub applications, and [plans](plan-executor.md) run on it, on the wizard's world and on one real application, a [filesystem server](#filesystem) held to reads  
**Design authority:** none. Every reading comes from the [interpreter](interpreter.md), and every permission from the [permissions check](agent-permissions.md); this page says what the host does with them and teaches no form.

The generic UI turns Ageben sentences into calls to applications. It is an interpreter [host](interpreter-hosts.md#the-host) with no verbs of its own: each application describes its functions in a **manifest**, and the host's handlers and queries come from those descriptions. The same words in the same conversation make the same calls, and no language model is in the path.

It never plans: a step that is missing is named and not added, but for the one query that finds [a described role](#described) or [a set's members](#held-sets). It never trusts what a manifest claims: a query goes through the gate as an action does.

## Manifests and the binding file
<a id="manifests"></a>

An application gives two files, which `loadManifest` (`src/generic-ui/manifest.ts`) reads together:

- **The manifest**, an Ageben text of [action descriptions](interpreter.md#action-descriptions), one per function: its call shape, needs, gives and yields.
- **The binding file**, JSON, which says how each function is called. It is a file of its own so that the manifest stays plain Ageben.

A function with a yields line and no gives line is a **query**: it answers, and changes nothing by its own account. Any other is an **action**.

A question goes to a query by the yields line, whose verb need not be the call's. So a query can say where a thing is: its call has a verb of its own, and its yields line has none.

> `theyul zwal dwol voyol.`
>
> "Suppose A points at O."

> `yel zwol el blar.`
>
> "Where is O?"

- **The place is part of the line**, as the blank or as an input (*what is in E?*, `yel zar al blwel.`). Its hook must be the question's: *in what?* is not *where at?*.
- **The blank asks for the whole list.** *What?* and *where?* do, and so do *anything?* and *anywhere?* (`der`), which any value answers. *What else?* (`dur`) asks for what is left beside things already said, and *which is first?* (`dor`) for a rank ([how many you ask for](../grammar/intermediate/fill-ask-roles.md#fill-ask-arity)). A query knows neither, so the log answers those.
- **The verb stays on the call**, since [the gate](#the-gate) asks about an act: a ban on pointing holds *where is the book?* back.
- **An input sits in a role of the call**, never in its place, which the gate is not told.

| Binding key | Holds |
|-------------|-------|
| `application` | the application's name word |
| `functions` | one binding for each function, keyed by the name in the manifest's labels |
| `protocol` | which of the application's [adapters](#adapters) makes the call; `pure` for a tool with no effect on the world, run in process |
| `tool` | the tool's own name |
| `params` | for each parameter of the tool, `from`, where its value sits in the call (`z`, `d`, `b`, or `place` for the landmark of the call's place detail); `as`, how it is written (`handle`, `string` or `number`); `optional`; `word`, that the string is a word for a kind of thing (*book*), which [the planner](plan-planner.md#search) needs to know; `resource`, what the value is to [the gate](#the-gate) (`file`, `folder` or `command`); and on a query's input `act`, a second act that the gate asks about, as its `class` (one of [the check's](agent-permissions.md#the-act)) and the `role` the value has in it (`d` or `b`) |
| `returns` | on a query only, what its values are: `handle`, `string` or `number` |
| `lines` | on a query whose tool lists its values in one text, a line each: `kinds`, what a line starts with and the kind of resource that says the rest of it is; and `under`, the parameter that gave the folder each line's path is relative to. A line that starts with none of them refuses the call. [The planner](plan-planner.md#files) learns from such a list what a path is |
| `repeat` | `true` when making a call twice does no more than making it once; otherwise left out |
| `try` | on an act only, `true` when a call that the application refuses does no harm; otherwise left out, which counts as one that may do harm |

**What `repeat` and `try` rest on.** Whoever writes the binding file vouches for them. An MCP server can give a hint of its own (`readOnlyHint`, `idempotentHint`), but that is the server's claim about itself, and a wrong one would let an act be done twice, so the host doesn't read it. `mayRepeat` says of a call whether it may be made again: when its binding has `repeat`, or its protocol is `pure`. `try` says nothing of a call that got no answer, since such a call may have been done: it lets [the planner](plan-planner.md#search) take a step without knowing that the application will.

Loading refuses the application, listing every problem by function name, when a binding has no action description or a description has no binding, when a description has a part the convention does not read, when a parameter takes a role no call gives or a role of the call has no parameter (but for the one a query is asked for), when two functions have one verb, or when one question fits the yields lines of two queries. *Is the book at the house?* fits both *where is O?* and *what is at E?*, and the host could not ask which of one application's functions was meant. A value that would be dropped in silence is a problem at load, not at the call.

The host does not evaluate a function's needs: the tool refuses what it cannot do, and its reason is the turn's.

## Values and handles
<a id="handles"></a>

A value is **portable** (a string or a number) or one application's own **handle**, an id that only that application understands. A handle passes to its own application alone. When a tool cannot take a value, the turn is `beyond`, and the part names the step a planner would add (*a step that turns it into a string for send is missing*). The host finds this by a dry run before anything runs, so no earlier step of a sequence is left done.

A role finds its value so:

- An opaque span is a string, and a number is a number.
- *You* is the host, and *I* is the person, when the host was given the person's name word. Where a function takes no name, *you* is the thing that the host [acts as](#adapters) in its application, such as a game's player, and so is *I* when the host was given no person. A person's name stays that person. To [the gate](#the-gate), *you* is still the host's name.
- A word that resumes a noun which an earlier sentence describes is found by a query ([a described role](#described)).
- Any other name, or noun with plain adjectives, is looked up in every application, or only in the one that the word [names](#two-applications). What the command's own tool can take, or the query of a question or a description, comes first; several give *which one?*, and none refuses the turn.

Anything else on the command that no parameter takes is `beyond`, by name: another role, a place with another hook, an adverb, a description the lookup cannot use. So are a command whose doer, or whose call, is someone other than the host.

## A described role
<a id="described"></a>

A person often says which thing they mean in a sentence of its own: *Azozon gave me a file. Send the file to Alazun.* The command's word [resumes](../grammar/beginner/pronouns.md#resume-r) a noun first said in the sentence before, so that sentence is the **description**, and the noun's role in it is the unknown (`describedBy`, `src/generic-ui/described.ts`).

- **What describes.** A sentence that states a fact and holds the first mention of an unnamed noun. A command, a question, a wish, a decision or a scenario describes nothing, so its noun is looked up by itself.
- **It wins over the noun.** The host never falls back on a lookup by the noun, even when one thing would be found: that thing may not be the one described.
- **One query finds it.** The description is held to the yields line of each query, by verb root, role letter and place, as a question is (`queryFit`, `src/generic-ui/query.ts`). *Exists at a place* counts as *is at a place*, which has no verb. A tag on that line takes the description's term as an input, the blank must sit in the unknown's role, and a noun must be of the kind that the query's call names, if it names one.
- **Inputs are looked up, never queried.** An input that is itself described would need a second query, so the turn is `beyond`.

The query runs once in a command, after [the gate](#the-gate), and its values are the candidates. A value that its binding's `lines` says is of another kind than the noun names is none: *the folder holds a file* passes over a folder in it.

| The host finds | The turn |
|----------------|----------|
| one candidate | runs the command with it; the query's call is an effect before the act's |
| several candidates | asks *which one?*, and a [short reply](interpreter-hosts.md#the-host) picks one by the text it is shown by |
| no candidate | `refused`, naming the description |
| an input that several values fit, or none | `refused`, naming the input |
| no query that fits | `beyond`, naming what nothing yields; nothing is called |
| several queries that fit | narrows them, then asks [*which application?*](#two-applications) |
| a query whose values the command's tool cannot take | `beyond`, naming the missing step; nothing is called |

Only roles pass to the query. The date of an event narrows nothing, since a yields line has no way to take one, so two files given on two days give *which one?*. Anything else that would be lost makes the turn `beyond`: an adjective on the noun, a place, a denial or another frame that keeps the sentence from being plain.

A scenario shows the query as a step before its act, and calls neither.

## Two applications
<a id="two-applications"></a>

Applications share roots, so two of them can have the act of one command, or a query for one question or one [described role](#described). The host narrows them, and when more than one is left it asks. It never runs both: an act would happen twice, and nothing yet says when two applications' values are the same thing.

These narrow, in this order (`actsFor` and `queriesFor`, `src/generic-ui/host.ts`; `src/generic-ui/narrow.ts`):

1. **The person names one** in the sentence, as what holds a thing in it, the way a grant [names a folder](agent-permissions.md#sets): `yol danal gwedovonal blobohan vobohal balazun.` (*send Alazun the book that Obohan holds*). The word can sit on any role or on a question's blank, and for a described role on the description or on the command's word. The thing is then looked up only there.
2. **The records rule one out:** its call lacks a role or takes another kind, it cannot take the value, or the log says that a need of it does not hold. A need that nobody spoke of rules nothing out.
3. **For a described role,** a query in the application of the act that uses its result comes first.
4. **The person said which one they want:** their latest wish or decision about the same act, with the application as its doer (`thalom zobohan vobohal.`, *I want Obohan to send*) or as what holds a thing in it. A denied one takes back what they said before of that application. Someone else's wish counts for nothing.

The person's own word comes first because it is about this command, where a ranking is a guess and a wish may be old. A named application that the records would rule out is still the one called, and its own refusal is the turn's. In the same way, records that would rule out every application rule out none: they only tell applications apart, as the host evaluates no needs when there is one application.

**The ask.** *Which application: obohan or ovonan?* (`yel gwedovonal blobohan blovonan blel.`) names each by its name word, and neither is called before the answer. The answer is the same form as a [short reply](interpreter-hosts.md#the-host) (`gwedovonal blobohan.`), and it serves every step of that command and no later command.

- **The act's application is asked for first,** before a query for a described role runs and before *which one?*, since either may follow from it.
- **Earlier steps of a sequence have run** by then, as with any question a step asks.
- **A question** is asked again in short, with its act word (`yel gwedovonal blobohan.`), as after *which one?*.
- **A scenario** shows the step with the applications it would ask about, under `tied`, and asks nothing.
- **A standing order's firing** is refused, since nobody can answer.

## A set that its holder says
<a id="held-sets"></a>

*Every* may say its things by [what holds them](../grammar/intermediate/universals-domains.md#kind-domains), as a permission rule does:

> `yol dual gavonal gwedovonal bl<notes> vanalayebel.`
>
> "Read every file that notes holds."

The bound says of each member that notes holds it, so one query finds them, by the yields line that a question has to fit (`heldSet`, `src/generic-ui/held.ts`). Any verb may bound a set so, not only *hold*. The query goes through [the gate](#the-gate) as the one for [a described role](#described) does, and runs only on *allow*.

- **A noun beside the bound keeps the members of its kind.** *Every file* passes over a folder. *Everything* with no noun takes both.
- **The query says how deep the set goes.** The filesystem's list gives what is right in the folder. A ban over what the folder holds reaches [any depth](agent-permissions.md#sets).
- **A rule about a kind or a folder** is held to each member, as to a thing that the person names.
- **With no member** nothing is done, and nothing is refused.
- **Beyond the host** are an adjective on the set, a bound that no query fits, and a scene with such a set, since a scene calls nothing.

## What each kind does
<a id="kinds"></a>

The reading's [statement kind](interpreter.md#statement-kinds) picks what the host does:

| Kind | Does |
|------|------|
| task | runs the action, through the evaluator when it composes; a prohibition calls nothing. A query is not run by a command: an action that claims no effect would report as done what it only looked up |
| question with a blank | runs the query whose yields line fits by verb root, role letter, [place](#manifests) and kind of blank; its values are the answer. No values answer a role with *nothing* (`dal`), when the log holds no answer either; a place with no values is *can't say* |
| yes / no question | runs the query that lists one of the question's roles, or its place: *yes* when that value is among the values, else *no*. Where nothing is found by the asked noun, a plain *a file* is held to the kinds of the values (a binding's `lines`): *yes* when one is a file, *no* when each is something else or there are none, and refused when a value's kind is not told. A question with a place never gets *no* from a query, since a book on the table is in the room too. There, and with no such query, the log answers, or *can't say*. A question that denies (*does Alazun not hold it?*) gets the other answer: *no* where the plain one is *yes* |
| norm, requirement | is logged; [the gate](#the-gate) reads it. A norm is never run, and never stands as an order |
| fact, decision, wish | is logged |
| scenario | on the host's own act, answers with the steps the act would take, by the evaluator's `plan`, and runs none; any other scene is logged |

A question that no query fits, or that carries a frame, a detail or [a described role](#described), is the log's alone, since the query would drop it. An input that several values fit asks *which one?*, and the person [asks again in short](interpreter-hosts.md#the-host). An act or a question that [two applications](#two-applications) have is narrowed, then asked about.

## The gate
<a id="the-gate"></a>

Every call goes through `checkPermission`, over the standing policy's turns and then the conversation's. The host has a name word, which the check takes as its agent, so a grant or a ban names the host as it would any agent.

- **A command the person gave**, and the body of a standing order, run unless the check's basis is `forbidden`. Silence does not hold them back: the person's own command is their say.
- **Each of a set is asked about as itself.** *Carry every bell* is asked about once for each, as a bell, and an item of a list as what the item says. So a ban over a kind holds for them too.
- **A place is asked about under each name it has:** as it was said, as the one of a set that it is, and by its own name word. *Go to a person* is refused when the person is Alazun and going to Alazun is banned.
- **A question the person asked** is held to the same rule. The act checked is the query's own call, since the host is who calls it, with each input under the noun the question gave it. So a ban over every book holds back *where is the book?*, though the question has no verb.
- **What a query amounts to.** The host is on `/z/` in the act checked, so an input that the query's call has there has no place in it: *Ezuyon holds* does not say which folder is listed. The input's binding may then name a second act, its `act`, and the gate asks about both. The filesystem's list reads the folder, so `zezuyon d<notes> vanalayebel hwuvul.` (*Ezuyon may not read notes*) holds `yel dar z<notes> vovonal.` back. A ban on either act holds the query back, and leave for either is enough for a query the person did not ask for. With no `act`, a query is allowed or banned by its own verb alone, as the wizard's *what does the guard hold?* is.
- **A query the person did not ask for**, here the one that finds [a described role](#described) or [a set's members](#held-sets), runs only on *allow*. Under the *deny* silence setting, the default, silence refuses the command. Under *ask*, the turn ends with the check's *may I?*: *yes* runs the query, with `agreed` as the basis on its effect, and *no* refuses the step. In a standing order's firing nobody can answer, so the firing is refused.
- **A rule the check cannot read** changes no verdict, so the call's effect names it under `unreadRules`, with its text and why: a ban that was missed is never silent. A command or a prohibition is one of these, with a say word (`yul yal … hwovul`) or as a norm without one, since [it states no say](agent-permissions.md#turns-it-cannot-read). The same ban as a plain statement is read.

- **A value that no span can hold,** such as a path with `>` or `"` in it, is left out of the act that is asked about. A ban over the whole verb, or over the verb and another role, still holds the call back. No other rule is held to such a value, a ban over *every file* included: the person's own command runs, and its effect has the basis `payload`.
- **What the check knows of a value** is its kind, from the parameter's `resource` or the query's `lines`, so a rule over *every file* is held to a path. Of a string that is a file's or a folder's path it is told every folder the path sits in, at any depth, so a rule over what a folder holds is held to it too.
- **A path has several spellings,** and a rule may use any: relative to a folder the server was given, or absolute, and either of these with every link in the path followed. The function's [adapter](#adapters) says them, or every adapter that knows paths when its own does not. The check is given each folder in every spelling, and is asked about the call once for each spelling of the path. *Forbidden* for one spelling holds the call back, and *allow* for one is enough for a query the person did not ask for. The call itself keeps the path as the person wrote it.
- **What the spellings leave out.** A rule that names a link is held to a path written with that link, and not to the file's real path: the adapter follows links and does not search for them. A path in a rule has no `./` in front, and the exact path of one file or folder no slash at its end. A later leave for one file takes back a ban over its folder, whichever spelling each uses; between two rules on one exact path, the leave takes the ban back only in the ban's own spelling.

### Calls that nobody asked for
<a id="unasked"></a>

A plan that no person approved is nobody's command. Its session says so (`unasked`, `src/interpret/host.ts`), and then the host makes each call only on *allow*, a step's and a question's alike:

- **On silence it asks** *may I?*, since the *deny* default would leave the person no say. A host that was told what silence means keeps to that.
- **A yes is for that one call,** and the effect's basis is `agreed`. The gate reads the rules again after the answer, so a ban said meanwhile still holds.
- **A question that needs leave** comes back from `holds` with `may`, and `holds` is called again with the answer. In any other session a question is never held back to ask the person.

## Foreseeing a step
<a id="foresee"></a>

The host can say what one step of a command would do without doing it (`foresee`, `src/generic-ui/foresee.ts`). [The rehearsal of a plan](plan-executor.md#rehearsal) is made of these. It uses the functions the handler uses, so a step is foreseen as it would run:

- **A call,** with its values and the gate's ruling on it: allowed, allowed only with the person's approval, or banned, with the turns that hold the ban. A rule the check can't read is named as well.
- **Each result** that the tool's gives lines claim, with the query that could look it up and whether the host may call that query unasked. A query fits a result as it fits a yes / no question. A result with a word such as *already* on it has none, since the query would drop the word.
- **Or why there is no call:** no application has the act or takes the value, two of them do, several things fit, or nothing is found now.

The only tool it calls is the query that finds [a described role](#described) or [a set's members](#held-sets), and only on *allow*. Where the gate would ask *may I?*, it asks nobody and the thing stays unknown.

`rulingOn` gives the gate's ruling alone, on a call whose function and values the caller names. [The planner](plan-planner.md#written) asks it about a step before any plan holds that step.

### What a step brought about
<a id="results"></a>

`resultsOf` looks up each result of a call that was made, by the queries that `foresee` names. It takes only what the applications answer. The log doesn't count, since it holds what was said, by the plan too.

| The query | The result is |
|-----------|---------------|
| gives the thing | *seen*, or *contradicted* when the gives line says that it no longer holds |
| doesn't give it | *contradicted*, or *seen* for such a line; for a place, *not confirmed*, since a thing on the table is in the room as well |
| may not run unasked, fails, or isn't there | *not confirmed*, with why |

`look` calls one query that nobody asked for, only on *allow*. [The planner's first copy](plan-planner.md#first-copy) learns the facts with it.

`stepBeyond` says what of a step no application takes. [The loop](interpreter-hosts.md#the-host) asks this of a whole turn before it runs, and a plan's step is asked when it comes.

### The watch on a call
<a id="watch"></a>

A session may have a `watch` (`CallWatch`, `src/interpret/host.ts`). The host tells it of each call, a lookup's included, and waits for it both times, so a record can hold a call before the call is made:

- **`before`** hears of a call once [the gate](#the-gate) lets it through and before it is made. It may give an answer, such as one from a record. The host then uses that answer and makes no call.
- **`answered`** hears what the application answered: a query's values as the application gave them, before the binding's `lines` split them, so the same answer given back leads to the same result. It hears a refusal's reason, and `lost` when [no answer came](#adapters). It hears nothing of an answer that `before` gave.

A record outlives the program that wrote it, so the host can take up what an earlier program did:

- **`remember`** gives this host's own object for a value read from a record, since the host tells values apart by object.
- **`retake`** takes a recorded call and its step's claim, and gives a call that `resultsOf` can [look up](#results). It finds the call's values by its arguments. A value that the host already knows keeps its name and label, so the record's values are remembered first. It throws when no application here has the function, or when the binding lacks a parameter of the call.

## Adapters
<a id="adapters"></a>

An `Adapter` (`src/generic-ui/adapter.ts`) is one protocol's way to one application. `call` makes a tool call. It gives a query's values, or what an action's tool said, which goes on the call's effect as `text`; or a refusal, whose reason the person sees. A refusal is marked `lost` when no answer came: the call may still have happened, so it is no proof that nothing was done. `find` says what the application knows by a name or a noun; it answers from what the adapter already holds and calls no tool, since a lookup passes no gate. `spellings` is there when the application's strings can be paths: it gives a path in every spelling, and every folder the path sits in, which [the gate](#the-gate) passes on.

An `Application` holds its manifest, its adapters, and in `self` the handle of the thing there that the host acts as, when there is one ([values and handles](#handles)).

`inProcessAdapter` calls plain functions. It serves the `pure` protocol, [the wizard's world](wizard-game.md#application) and the two in-process stub applications of the tests (`src/generic-ui/test-apps.ts`).

### The MCP adapter
<a id="mcp"></a>

`connectMcp` (`src/generic-ui/mcp.ts`) gives the adapter of one [Model Context Protocol](https://modelcontextprotocol.io/) server, which it starts as a program or reaches over a transport already made. A binding names it by the protocol `mcp`. It is the only code that imports the MCP SDK, which a lint rule holds, and it is for Node only: no [browser entry](code-layout.md#browser-entries) and not the agent bundle reaches it.

- **A call.** The tool gets the binding's parameters by name. For a query, each text and each linked resource in the result is a value; a link's value is its URI. A result that the tool marks as an error is a refusal, with the tool's text as its reason.
- **Time.** Each request has a time limit, `MCP_TIMEOUT_MS` unless the caller sets one. A call with no answer in time is `refused`, and the turn's reason names the application and the tool. It says that the act may still have happened, since the server may have done it and only answered late. A call that ends in any other error, such as a server that has stopped, is `refused` too.
- **A lost call.** The adapter marks a refusal `lost` when the request went out and nothing that came back says how it went: no answer in time, a connection that closed or broke during the call, or a result that the SDK can't read or that doesn't fit the tool's output schema. An error that the server sent is a plain refusal, and so is a call made after the connection closed, which never went out. Where the two can't be told apart, as when a server's own error has the code of a timeout, the call counts as lost: a wrong *lost* only stops a run for a person, while a wrong refusal could start a backup after an act that was done.
- **A lookup.** `find` reads the server's list of resources, which is how the protocol says what exists, and calls no tool. The adapter keeps the list until the server says that it changed. A resource says what it is under `ageben` in its `_meta`:

| Key | Holds |
|-----|-------|
| `noun` | the root of its noun |
| `traits` | the roots of adjectives that hold of it |
| `name` | its name word |
| `text` | the string that any application may be given for it; without it, its URI is a [handle](#handles) of this application |

A server that says none of this still works: its things are named by an opaque span or found by [a query](#described). A server that cannot list its resources, or that describes one wrongly, is an error and not a turn's answer, since the person would otherwise hear that nothing has that name.

### The stub servers
<a id="stubs"></a>

Two applications behind stub MCP servers show the whole path from a sentence to a call with nothing real at stake (`src/generic-ui/stub-apps.ts`, tests in `mcp-apps.test.ts`):

- **The wizard**, `eguyen`: a wrapper over [the world's own application](wizard-game.md#application), which owns its manifest, its binding file and what each tool does. The server hands each call to that application's in-process adapter and runs nothing itself; its manifest differs only in naming the protocol `mcp`. The host acts as the player. The server's resources are what the player may name, so opening a box adds what is in it.
- **The file store**, `avonan`: the in-process files stub over the protocol. It shares the root of *burn* with the wizard, and its *give* is the one query.

`stubServer` (`src/generic-ui/stub-server.ts`) writes the protocol's messages by hand, because only the adapter may import the SDK. The SDK's client checks each of its answers.

### The filesystem server
<a id="filesystem"></a>

The first real application is the MCP project's reference [filesystem server](https://github.com/modelcontextprotocol/servers), `@modelcontextprotocol/server-filesystem`, a development dependency (`src/generic-ui/filesystem.ts`; its tests, in `filesystem.test.ts`, run it over a temporary folder). Its name word is `ovonan`, and its manifest (`src/generic-ui/fixtures/filesystem.txt`) has two functions, in words that the [permissions check](agent-permissions.md#the-act) uses already:

| Function | Word | Tool | Said as |
|----------|------|------|---------|
| read, an action | *read*, the class *read* | `read_text_file` | `yol d<notes/today.txt> vanalayebel.` (*read notes/today.txt*); the file's text is the effect's `text` |
| list, a query | *folder*, the verb for what a folder holds | `list_directory` | `yel dar z<notes> vovonal.` (*what does notes hold?*) |

A path is a string, absolute or relative to a folder the server was given; the adapter's `spellings` gives both, for the path and for its folders. The server follows a link that stays inside its folders, so the adapter gives where the path really leads as well, which it can since the server runs on the same machine. A path that leads nowhere has only the spellings of its text. The server lists no resources, so nothing in it is found by a noun: a file is named by its path, or [described](#described) by the folder it is in, as in `z<notes> davonal vovonal. yol davonar vanalayebel.` (*Notes holds a file. Read the file.*).

Reading or listing twice does no more than once, so both bindings have [`repeat`](#manifests).

The server's other reading tools are left out. Most read or list in another way, and an application has one function for a verb. A search by pattern and a file's details have no role to sit in.

Three things hold it to reads:

- **The manifest** describes no function that changes anything.
- **The policy** (`filesystemPolicy`) bans the host from writing, sending and running, one plain statement for each class (`zezuyon varuyol hwuvul.`, for a host named Ezuyon). It stands in the host's turns, so it holds for every application beside this one too.
- **The server** is started with `--read-only`, and then has no writing tool to call.

The policy grants nothing. A list that the person asks for needs no grant, but one that finds a described file does, as leave to list (`zezuyon vovonal hwuval.`) or to read that folder (`zezuyon d<notes> vanalayebel hwuval.`), as any query the person did not ask for.
