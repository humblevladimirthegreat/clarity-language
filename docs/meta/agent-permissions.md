# Agent permissions

<!-- retie: skip -->

**Status:** shipped in `src/agent/permissions/` and exported from the agent bundle ([ageben.ts](../../src/agent/ageben.ts)): the check of a tool call or of a command's own claim, with exact payloads and grants over sets, the question an ask verdict carries, reading the state back, the canonical text and the CLI  
**Design authority:** none. Every reading comes from the [interpreter](interpreter.md), and which say word holds is the solver's [say precedence](solver.md#holders-and-say-words) ([say words](../grammar/intermediate/permission-consent.md#say-words)). This note says how a tool call or a command becomes an act and how the check maps the solver's verdict; it teaches no form and decides no reading.

The permissions check reads an Ageben log, a policy and a conversation, as an AI agent's permission state, and answers one tool call, or one command, with allow, deny or ask, and the say records that decided it. Each say word in the log is one record: its answer vowel says allow, forbid, require or *their call*; its reach vowel says this act or standing; its ending says the rules, a person, or nobody. The same turns always give the same verdict. The check is no security boundary: the caller enforces what it is told.

## The call

`checkPermission(turns, call, options)` in `src/agent/permissions/check.ts`; the agent bundle's `checkPermission(turns, call, options)` is the same with the bundle's lexicon.

- **`turns`**: the log, in order, each `{ speaker, at, text }` as the interpreter's `Turn`. A policy is turns like any other, its sentences on the rule ending, said by a speaker the caller names.
- **`call`**: a tool call, `{ action, payload, agent, kind?, folders? }`, or a command by its own claim, `{ claim, agent, roles? }` ([the command](#the-command)). In a tool call, `action` is one of the action classes below. `payload` is the exact command or path. `agent` is the agent's name as a name word (`azozon`). `kind` is `file`, `folder` or `command`, and `folders` lists every folder the payload sits in, at any depth: the facts a grant over a set needs ([sets](#sets)). A policy names the agent in a role (`zazozon d<src/a.ts> varuyol hwuval.`), and a person names it, or calls it and says *you* (`yazozon zawan d<src/a.ts> varuyol hwuvam.`). A name that does not read as a name throws. The bundle takes the tool call alone, since it gives out no claim.
- **`options`**: `silence`, `ask` or `deny` ([silence](#silence)); the library form also takes the parser's `tables`.

The result:

| Field | Holds |
|-------|-------|
| `verdict` | `allow`, `deny` or `ask` |
| `basis` | why: `allowed`, `required`, `choice` (*their call*), `forbidden`, `silence`, `beyond` (the act cannot be asked, or a role of the command names no one thing), `refused` (the solver gave no standing), `payload` (the payload or a folder cannot be written as a span, and no ban holds without it) |
| `act` | the act as Ageben, when it could be written; on a ban over a payload no span can hold, the act without it |
| `question` | on `ask` only, the question to put to the person, as `{ gloss, ageben }`, or the realizer's `{ gap }` ([the question](#the-question)) |
| `say`, `test` | the solver's verdict and the last test that set a say word aside (a withdrawal, a ban, the rules over a person, stated over tacit) |
| `records` | the turns behind the verdict, in log order: each say word that holds (`say`), and each turn that withdrew one (`withdrew`) |
| `unread` | each turn the check could not read, with `outcome` `parse` or `beyond` and what was not read |
| `reason` | for `refused`, `beyond` and `payload`, what went wrong |

## The act

The check reads the call as the claim *AGENT PAYLOAD ACTION*: the agent's name on `/z/`, the payload as an opaque [span](../grammar/beginner/spans.md#loans) on `/d/`, and the action's verb. It spells the act from its morph gloss, so no word is spelled by hand, and checks that the span reads back as the payload byte for byte. A payload no span can hold (one with `>`, or with a space at either edge) does not read back, so the check asks about the act with the payload left out (`zazozon varuyol.`), and in a [command](#the-command) with that role left out:

- A ban that holds on the shorter act forbids the call, since it holds whatever the payload is: one over the whole verb, or in a command one on the verb and another role.
- Any other standing denies with the basis `payload`. A ban over a set of payloads (*every file*) is not asked about, since the act names no payload to be in it.

| Class | Word | Verb |
|-------|------|------|
| read | *read* (`analayebe`, *book* on *eye*) | *read* |
| write | *write* (`aruyo`) | *write* |
| run | *run-program* (`ebuyoluyugo`, *program* on *play-button*) | *run a program* |
| send | *post-box* (`oboha`) | *send* |

Each class is found by the concrete sense of a published root or a [dictionary compound](../grammar/beginner/compounds.md#dictionary-compounds). Another verb names no class, however near: a grant to *see* a file (`vayebel`) does not cover reading it. A grant fits the act when its own act is the same claim: the same agent, the same verb and the same payload.

**A name is the file it names.** For the solver `d@<README>`, something called *README*, is not `d<README>`, the foreign word ([a span's role](../grammar/beginner/spans.md#pos)). Here a span is an exact path or command, so a rule covers the call in either spelling: `plainLog` (`src/interpret/plain-names.ts`) reads each `@` name of the turns as the plain span, and the check does the same for a span that a command itself holds. So an `@` cannot weaken a ban, an exception (*everything but X*) or a folder's rule, and a later say in the other spelling still withdraws the earlier one. One bearer of a name (`d^@<README>`) is another thing, and no rule over it covers the call.

A call's `kind` is a noun by the same rule, the concrete sense of a published root or a dictionary compound ([sets](#sets)):

| Kind | Word | Sense |
|------|------|-------|
| file | `avona` | *file-box* |
| folder | `ovona` | *folder* |
| command | `uloweludaho` | *computer-command*: *laptop* on *traffic-light*, read as *directive* |

## The command
<a id="the-command"></a>

A command is checked by the claim the reader gave it (`src/agent/permissions/command.ts`), so a grant can name roles: `zazozon dual gavonal vobohal balazun hwoval.` (*Azozon may send any file to Alazun*) allows `yol davonar vobohal balazun.` (*send the file to Alazun*) and not the same command with `bahelan`. The verb is the command's own, one of the four classes or any other.

- **`claim`** is `Reading.claim`: a host's step has it on `Action.reading`.
- **`agent`** goes on `/z/`, in place of the listener or of nobody. A command whose `/z/` is someone else is `beyond`.
- **`roles`** gives what `object` (`/d/`) and `extraNoun` (`/b/`) refer to, as the host resolved them: `{ name }`, a name word with no role letter (`alazun`), or `{ payload, kind?, folders? }`, as in a tool call. A role the command names itself, by a name or a span, needs none.

The role's own noun is a fact of its value, beside those `kind` and `folders` give ([sets](#sets)): with `davonar` resolved to the payload of `d<src/a.ts>`, *that payload is a file*, and with `beyel` resolved to Alazun, *Alazun is a person*. So a grant over a kind needs no `kind`. The `/g/` form of some nouns is a function word (*door*'s, `gohel`, says *enough*), so no line can say that kind. The fact is then left out, and a rule over the kind, which reads as the function word too, comes back under `unread`.

A role that names no one thing and has no value (a common noun, a pronoun, a list) denies with the basis `beyond`, and `reason` names the role. It is not silence: whether a ban over a set holds on *some file* depends on which file.

A grant or a ban fits an act that says at least what it says. One with fewer roles fits every recipient (`zazozon dual gavonal vobohal hwovul.`, no file to anyone), and one with a recipient does not fit a send that names none. The solver fits a set's say word to each member the same way ([how far the say reaches](../grammar/intermediate/permission-consent.md#say-reach)).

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

The check adds the facts' readings to the log it hands the solver, after the caller's turns. It reads each fact alone, in a log of its own, so a fact never answers a question that the last turn asks, nor binds to a word of the turns. A fact holds no say word, so it is never a record, never under `unread`, and never counts as a say. A fact that does not spell or read back exactly throws, since it is the library's bug; a folder no span can hold is left out, and the check then forbids or gives the basis `payload`, as with [such a payload](#the-act).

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

The table is the same for a tool call and for a command. A command also gives `beyond` before the solver is asked, when a role names no one thing ([the command](#the-command)). A host that runs a person's command unless the check forbids it reads `basis`, not `verdict`: silence, `beyond` and `payload` deny too. A ban that holds without the payload comes before `payload`, so such a host never misses it.

A solver that gives no standing (a program too large, a Clingo failure) denies, basis `refused`. Nothing about a tool being installed enters the verdict: what an agent can do is not what it may do ([ability](../grammar/beginner/can-and-cant.md#ability)).

## Silence
<a id="silence"></a>

`silence` is what the check gives when no say word settles the act: `deny` by default, or `ask`. It takes no `allow`. A library cannot tell whether a person is there to answer, so the caller turns on `ask`.

## The question
<a id="the-question"></a>

When the verdict is `ask`, the result carries the question to put to the person: the act under a soft ask, in the agent's own voice, with the say word that asks the listener's leave for this act, as [say words](../grammar/intermediate/permission-consent.md#say-words) teaches asking permission (`yem zuwen vehohel hwuvam.`). For the call above it is `yem zuwen varuyol d<src/a.ts> hwuvam.` (*may I write src/a.ts?*).

`questionFor` in `src/agent/permissions/question.ts` builds it from the act's [meaning view](realizer.md#meaning-view): the agent's `/z/` becomes the speaker, and the view gains the ask and the say word. The [realizer](realizer.md) writes the line, so no word is spelled by hand, and the word order is the realizer's (the verb before the span). A view the realizer cannot write comes back as its gap, `{ gap: { kind, key, detail } }`, and the caller shows the person the act instead. The person answers in Ageben, with a polar particle (`yael`) or a say-word sentence, and the caller adds the answer to the turns.

## Reading the state back
<a id="reading-back"></a>

`askState(turns, question, options)` in `src/agent/permissions/readback.ts` answers a question about the state, asked in Ageben. The question is a yes / no or fill question ([questions](../grammar/beginner/questions.md#question)) about one act, with a say word; the say word's answer vowel says what is asked: `a` *may*, `u` *may not*, `o` *must*, `e` *their call*, and its reach and ending ask nothing. `options` are the check's, plus `kind` and `folders`, the facts of the act's resource as a call gives them ([sets](#sets)).

| Question | Example | Answer |
|----------|---------|--------|
| yes / no | `yel zazozon varuyol d<src/a.ts> hwuval.` (*may Azozon write src/a.ts?*) | the act is checked as a tool call: *yes* when the verdict is what the answer vowel asks, *no* when the say words settle it otherwise, *cannot say* when silence gives it |
| fill | `yel zar vebuyoluyugol d<ls> hwuval.` (*who may run ls?*), `yel zazozon varuyol dar hwuval.` (*what may Azozon write?*) | the interpreter's `ask`, with the say word left out of the question, finds each say record whose act fits; each act it binds is checked as a tool call, and the answer lists those that stand as asked, a name for `zar`, a span for `dar` |
| why | `yel thahum blar zazozon varuyol d<src/a.ts> hwuval.` (*why may Azozon write src/a.ts?*) | the act is checked as a tool call, and the answer is its `records` and `test` ([the verdict](#the-verdict)) |

The answer is `{ kind, reply, … }`: `kind` is `yesNo` (with `answer`, `yes`, `no` or `cannotSay`, and the check's `result`), `fill` (with `at`, the blank's letter, and `answers`, each a `call` and its `result`), or `why` (with the check's `result`). `reply` is the interpreter's shared reply, its Ageben and gloss spelled from a morph gloss as every interpreter line is: *yes*, *no* or *can't say*, a fill answer as one fragment, and *why* as the deciding records by reading id. A fill answer names only what a record names exactly: a grant over a set binds no one payload, so it adds nothing to a fill answer. A question the library cannot ask (no say word, a verb that is no action class, a role that is no name or span) is `{ kind: "unasked", why }`.

## The canonical text
<a id="canonical-text"></a>

`canonicalText(turns, options)` in `src/agent/permissions/canonical.ts` prints the whole state as one text, so two states diff line by line. Each line is one say record that is [in force](interpreter.md#in-force), a reading with a say word that no later reading withdraws, in the solver fixture's line format: `Speaker: text`, the text written by the realizer from the reading's meaning view, so two spellings of one record print as one. The lines are in this order:

1. by the say word's ending: the rules (`-l`), then a person (`-m`), then nobody (`-r`);
2. then by speaker;
3. then by the line's text.

A record the realizer cannot write prints as written, after a `# gap KEY` comment line. The text holds which records are in force, not which one holds on an act: precedence is the check's. Two logs whose turns leave the same records in force print the same text, whatever their order and whatever was said and withdrawn on the way. A call rides on a record, since it names who is addressed and not the act: a later say withdraws a record whatever its call, and a line keeps the call only when the record says *you*, which the call names.

## The CLI
<a id="cli"></a>

`npm run permissions -- LOG --action ACTION --payload PAYLOAD --agent NAME` reads the log file and prints the check's verdict and basis, its records and unread turns, and on `ask` the question (`src/agent/permissions/cli.ts`). The log file is in the solver fixture's line format, as a [spec](ageben-spec.md) is: one turn per line, `Name:` setting the speaker, `#` and `=` lines skipped. `--kind` and `--folder` (repeated) give the call's facts, and `--silence ask` the silence setting. Flags:

- **`--state`** prints the canonical text instead.
- **`--why`** prints the why reply too: each deciding record with its speaker and text, and the test.
- **`--ask TEXT`** asks a question about the state instead of checking the call, and prints its answer; it takes no `--action`, `--payload` or `--agent`.

## Turns it cannot read

The check fails closed: a turn it cannot read changes no verdict and is reported under `unread` by name.

- **`parse`**: the turn does not parse, or holds no sentence; the log rejects it, with the parser's error.
- **`beyond`**: the reader leaves a part unread or unordered, and the check leaves the turn out of the log; or the solver leaves out a reading (a frame with no row) or [a part of one](solver.md#dropped-parts), and the standing is from the rest. A command or a prohibition is left out whole, a say word in it included (`yul yal zazozon davonal vobohal hwovul.`), with the reason *a command or prohibition states no say*: the act word covers the say word ([say words](../grammar/intermediate/permission-consent.md#say-words)), and with no say word a command is the speaker telling the listener now, with no source and no reach for a rule to have. To write a rule, make the plain statement with its say word (`zazozon dual gavonal vobohal hwovul.`).

Some say sentences are read and can still miss an act they are about. The check reports each under `unread`, outcome `beyond`, and it changes no verdict:

- **Two lists in one clause** that no *respectively* pairs (`zazozon danal davonal dal vobohal balazun bahelan bal hwovul.`): no member gets its own say. One sentence for each recipient is read, and so is a set beside one list or beside another set (`zazozon dual gavonal vobohal balazun bahelan bal hwovul.`).
- **A condition or ground after the say word** (`zazozon d<src/a.ts> vobohal hwovul thohem blerulal.`): the say word covers the *if*, *because* or *only if*, so the sentence bans no act by itself ([say words](../grammar/intermediate/permission-consent.md#say-words)). To ban the act when it rains, put the *if* before the say word: `zazozon d<src/a.ts> vobohal thohem blerulal hwovul.` MAY or a contrary zone after the say word is reported the same way.
- ***Us* in a role**, when a command is checked (`yazozon zawan dual gavonal vobohal bayan hwubum.`): the pair is kept apart from each name the command gives. *Me* is read as the speaker, when the turn's label spells a name word ([encoding](solver-encoding.md#words-times-and-people)).

## In the agent bundle

The bundle's `askState(turns, question, options)` and `canonicalText(turns)` are the library's with the bundle's lexicon, as its `checkPermission` is. The bundle leaves `clingo-wasm` out, and the solver imports it on its first run, so the parser in the bundle needs nothing installed. The check runs where `clingo-wasm` is installed beside the bundle; where it is not, the check denies with the basis `refused`, its reason naming the missing package.
