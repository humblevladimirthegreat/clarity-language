# Agent permissions

<!-- retie: skip -->

**Status:** the check, with exact payloads and grants over sets, is shipped in `src/agent/permissions/` and exported from the agent bundle ([ageben.ts](../../src/agent/ageben.ts)); the question to ask, reading the state back and the CLI are not built yet  
**Design authority:** none. Every reading comes from the [interpreter](interpreter.md), and which say word holds is the solver's [say precedence](solver.md#holders-and-say-words) ([say words](../grammar/intermediate/permission-consent.md#say-words)). This note says how a tool call becomes an act and how the check maps the solver's verdict; it teaches no form and decides no reading.

The permissions check reads an Ageben log, a policy and a conversation, as an AI agent's permission state, and answers one tool call with allow, deny or ask, and the say records that decided it. Each say word in the log is one record: its answer vowel says allow, forbid, require or *their call*; its reach vowel says this act or standing; its ending says the rules, a person, or nobody. The same turns always give the same verdict. The check is no security boundary: the caller enforces what it is told.

## The call

`checkPermission(turns, call, options)` in `src/agent/permissions/check.ts`; the agent bundle's `checkPermission(turns, call, options)` is the same with the bundle's lexicon.

- **`turns`**: the log, in order, each `{ speaker, at, text }` as the interpreter's `Turn`. A policy is turns like any other, its sentences on the rule ending, said by a speaker the caller names.
- **`call`**: `{ action, payload, agent, kind?, folders? }`. `action` is one of the action classes below. `payload` is the exact command or path. `agent` is the agent's name as a name word (`azozon`). `kind` is `file`, `folder` or `command`, and `folders` lists every folder the payload sits in, at any depth: the facts a grant over a set needs ([sets](#sets)). A policy names the agent in a role (`zazozon d<src/a.ts> varuyol hwuval.`), and a person names it, or calls it and says *you* (`yazozon zawan d<src/a.ts> varuyol hwuvam.`). A name that does not read as a name throws.
- **`options`**: `silence`, `ask` or `deny` ([silence](#silence)); the library form also takes the parser's `tables`.

The result:

| Field | Holds |
|-------|-------|
| `verdict` | `allow`, `deny` or `ask` |
| `basis` | why: `allowed`, `required`, `choice` (*their call*), `forbidden`, `silence`, `beyond` (the act cannot be asked), `refused` (the solver gave no standing), `payload` (the payload or a folder cannot be written as a span) |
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

A call's `kind` is a noun by the same rule, the concrete sense of a published root ([sets](#sets)):

| Kind | Root | Sense |
|------|------|-------|
| file | `avona` | *file-box* |
| folder | `ovona` | *folder* |
| command | `ebuyo` | *program*: no root has *command* as its sense, so it takes the nearest |

## Sets
<a id="sets"></a>

A grant can name a set of resources instead of one payload, and it fits every act whose payload is in the set. Each set is the solver's reading of a form a grammar section owns:

| Set | Form | Owning section |
|-----|------|----------------|
| *every K* | `dual` with the kind on `/g/` (`zazozon dual gavonal varuyol hwuval.`, every file) | [every kind](../grammar/intermediate/universals-domains.md#universals-domains-generics) |
| *everything but X* | X before the join, in the same role (`zazozon d<src/a.ts> dual varuyol hwuval.`) | [everything](../grammar/beginner/joins.md#everything-ua) |
| *everything* | `dual` with no kind | [everything](../grammar/beginner/joins.md#everything-ua) |
| *everything F holds* | `dual gwedovonal bl<F>`: the undergoer role compound of the folder verb, with pair reach, and the folder in the `bl-` word (`zazozon dual gwedovonal bl<src> varuyol hwuval.`) | [every and none, by set](../grammar/intermediate/universals-domains.md#kind-domains) |

A ban over any of these sets is the same form on a ban (`zazozon dual gavonal varuyol hwuvul.`), and it beats a grant for one member from another source; a later say from the same source with the opposite answer withdraws the earlier one instead ([how far the say reaches](../grammar/intermediate/permission-consent.md#say-reach)).

Whether a payload is in a set is a fact of the situation, which only the caller knows. The call's `kind` gives one fact and each of its `folders` another, each spelled from its morph gloss as the act is:

- *«payload» is a K*: `z<src/a.ts> gavonal.` (`z-OPAQUE["src/a.ts"] | g-file-box`), the kind's noun on `/g/`.
- *«F» holds «payload»*: `z<src> d<src/a.ts> vovonal.` (`z-OPAQUE["src"] | d-OPAQUE["src/a.ts"] | v-contain`), the folder root's verb.

The check adds the facts' readings to the log it hands the solver, after the caller's turns. A fact holds no say word, so it is never a record, never under `unread`, and never counts as a say. A fact that does not spell or read back exactly throws, since it is the library's bug; a folder no span can hold denies with the basis `payload`, as a payload does.

What the facts cover:

- *Every K* and *everything* reach only what the facts put in a kind. A call with no `kind` is reached only by a grant for its exact payload or by a folder grant.
- A folder grant reaches any depth, because the caller lists every folder the payload sits in: a file two folders down lists both.
- An extra-noun hook after the kind places the act and narrows nothing: `zazozon dual gavonal el bl<src> varuyol hwuval.` does not fit the plain act, so the check gives the silence setting.
- *Every K but X* with a common noun as X is not read.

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
