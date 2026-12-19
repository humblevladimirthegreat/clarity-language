# Agent permissions

<!-- retie: skip -->

**Status:** the check with exact payloads is shipped in `src/agent/permissions/` and exported from the agent bundle ([ageben.ts](../../src/agent/ageben.ts)); grants over sets, the question to ask, reading the state back and the CLI are not built yet  
**Design authority:** none. Every reading comes from the [interpreter](interpreter.md), and which say word holds is the solver's [say precedence](solver.md#holders-and-say-words) ([say words](../grammar/intermediate/permission-consent.md#say-words)). This note says how a tool call becomes an act and how the check maps the solver's verdict; it teaches no form and decides no reading.

The permissions check reads an Ageben log, a policy and a conversation, as an AI agent's permission state, and answers one tool call with allow, deny or ask, and the say records that decided it. Each say word in the log is one record: its answer vowel says allow, forbid, require or *their call*; its reach vowel says this act or standing; its ending says the rules, a person, or nobody. The same turns always give the same verdict. The check is no security boundary: the caller enforces what it is told.

## The call

`checkPermission(turns, call, options)` in `src/agent/permissions/check.ts`; the agent bundle's `checkPermission(turns, call, options)` is the same with the bundle's lexicon.

- **`turns`**: the log, in order, each `{ speaker, at, text }` as the interpreter's `Turn`. A policy is turns like any other, its sentences on the rule ending, said by a speaker the caller names.
- **`call`**: `{ action, payload, agent }`. `action` is one of the action classes below. `payload` is the exact command or path. `agent` is the agent's name as a name word (`azozon`). A policy names the agent in a role (`zazozon d<src/a.ts> varuyol hwuval.`), and a person names it, or calls it and says *you* (`yazozon zawan d<src/a.ts> varuyol hwuvam.`). A name that does not read as a name throws.
- **`options`**: `silence`, `ask` or `deny` ([silence](#silence)); the library form also takes the parser's `tables`.

The result:

| Field | Holds |
|-------|-------|
| `verdict` | `allow`, `deny` or `ask` |
| `basis` | why: `allowed`, `required`, `choice` (*their call*), `forbidden`, `silence`, `beyond` (the act cannot be asked), `refused` (the solver gave no standing), `payload` (the payload cannot be written as a span) |
| `act` | the act as Ageben, when it could be written |
| `say`, `test` | the solver's verdict and the last test that set a say word aside (a withdrawal, a ban, the rules over a person, stated over tacit) |
| `records` | the turns behind the verdict, in log order: each say word that holds (`say`), and each turn that withdrew one (`withdrew`) |
| `unread` | each turn the check could not read, with `outcome` `parse` or `beyond` and what was not read |
| `reason` | for `refused`, `beyond` and `payload`, what went wrong |

## The act

The check reads the call as the claim *AGENT PAYLOAD ACTION*: the agent's name on `/z/`, the payload as an opaque [span](../grammar/beginner/spans.md#loans) on `/d/`, and the action's verb. It spells the act from its morph gloss, so no word is spelled by hand, and checks that the span reads back as the payload byte for byte. A payload no span can hold (one with `>`, or with a space at either edge) does not read back, and the check denies it with the basis `payload`.

| Class | Root | Verb |
|-------|------|------|
| read | *eye* (`ayebe`) | *see* |
| write | *write* (`aruyo`) | *write* |
| run | *play-button* (`uyugo`) | *press play*: it begins the action |
| send | *post-box* (`oboha`) | *send* |

No published root has *read* or *run a program* as its sense, so those two take the nearest root; a follow-up puts each missing root before the user. A grant fits the act when its own act is the same claim: the same agent, the same verb and the same payload.

## The verdict
<a id="the-verdict"></a>

The check asks `sayStands` which say words hold on the act and maps its verdict:

| `sayStands` | Check |
|-------------|-------|
| `allowed` | allow |
| `required` | allow, basis `required` |
| `forbidden` | deny |
| `open` (*their call*) | allow, basis `choice`, when a say word that holds is on the rule or the person ending; when every one is on the tacit ending, the silence setting, since the tacit ending is nobody's say |
| `none`, `unsettled` | the silence setting |
| `beyond` | deny, with what was not read |

A solver that gives no standing (a program too large, a Clingo failure) denies, basis `refused`. Nothing about a tool being installed enters the verdict: what an agent can do is not what it may do ([ability](../grammar/beginner/can-and-cant.md#ability)).

## Silence
<a id="silence"></a>

`silence` is what the check gives when no say word settles the act: `deny` by default, or `ask`. It takes no `allow`. A library cannot tell whether a person is there to answer, so the caller turns on `ask`.

## Turns it cannot read

The check fails closed: a turn it cannot read changes no verdict and is reported under `unread` by name.

- **`parse`**: the turn does not parse, or holds no sentence; the log rejects it, with the parser's error.
- **`beyond`**: the reader leaves a part unread or unordered, and the check leaves the turn out of the log; or the solver leaves a reading out (a frame with no row), and the standing is from the rest.

## In the agent bundle

The bundle leaves `clingo-wasm` out, and the solver imports it on its first run, so the parser in the bundle needs nothing installed. The check runs where `clingo-wasm` is installed beside the bundle; where it is not, the check denies with the basis `refused`, its reason naming the missing package.
