# Generic UI adapters

<!-- retie: skip -->

How the [generic UI](generic-ui.md) reaches an application: what an adapter does, the one for the Model Context Protocol, the stub servers of the tests, and the filesystem server, the first real application.

## Adapters
<a id="adapters"></a>

An `Adapter` (`src/generic-ui/adapter.ts`) is one protocol's way to one application. `call` makes a tool call. It gives a query's values, or what an action's tool said, which goes on the call's effect as `text`; or a refusal, whose reason the person sees. A refusal is marked `lost` when no answer came: the call may still have happened, so it is no proof that nothing was done. `find` says what the application knows by a name or a noun; it answers from what the adapter already holds and calls no tool, since a lookup passes no gate. `spellings` is there when the application's strings can be paths: it gives a path in every spelling, and every folder the path sits in, which [the gate](generic-ui.md#the-gate) passes on.

An `Application` holds its manifest, its adapters, and in `self` the handle of the thing there that the host acts as, when there is one ([values and handles](generic-ui.md#handles)).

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
| `text` | the string that any application may be given for it; without it, its URI is a [handle](generic-ui.md#handles) of this application |

A server that says none of this still works: its things are named by an opaque span or found by [a query](generic-ui.md#described). A server that cannot list its resources, or that describes one wrongly, is an error and not a turn's answer, since the person would otherwise hear that nothing has that name.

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

A path is a string, absolute or relative to a folder the server was given; the adapter's `spellings` gives both, for the path and for its folders. The server follows a link that stays inside its folders, so the adapter gives where the path really leads as well, which it can since the server runs on the same machine. A path that leads nowhere has only the spellings of its text. The server lists no resources, so nothing in it is found by a noun: a file is named by its path, or [described](generic-ui.md#described) by the folder it is in, as in `z<notes> davonal vovonal. yol davonar vanalayebel.` (*Notes holds a file. Read the file.*).

Reading or listing twice does no more than once, so both bindings have [`repeat`](generic-ui.md#manifests).

The server's other reading tools are left out. Most read or list in another way, and an application has one function for a verb. A search by pattern and a file's details have no role to sit in.

Three things hold it to reads:

- **The manifest** describes no function that changes anything.
- **The policy** (`filesystemPolicy`) bans the host from writing, sending and running, one plain statement for each class (`zezuyon varuyol hwuvul.`, for a host named Ezuyon). It stands in the host's turns, so it holds for every application beside this one too.
- **The server** is started with `--read-only`, and then has no writing tool to call.

The policy grants nothing. A list that the person asks for needs no grant, but one that finds a described file does, as leave to list (`zezuyon vovonal hwuval.`) or to read that folder (`zezuyon d<notes> vanalayebel hwuval.`), as any query the person did not ask for.
