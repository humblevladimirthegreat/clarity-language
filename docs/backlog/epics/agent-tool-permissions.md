# Agent tool permissions in plain Ageben

**Status:** READY, 2026-12-19. Written from the idea of 2026-11-13 at the user's request. Decided 2026-11-13: the tool is a host on the shared interpreter, and keeps only what is specific to permissions. Decided 2026-12-02 and 2026-12-07 in `shared-interpretation.md` (user): one precedence rule for say words across sources, for every tool, shipped as `sayStands(log, act)` in [solve-say.ts](../../../src/interpret/solve-say.ts) and owned by [say precedence](/permission-consent#say-precedence) and [holders and say words](../../meta/solver.md#holders-and-say-words). This epic adds no precedence of its own. User decision (2026-12-19), agent-tool-permissions.md, decision 2: (b) Ageben's own set words (universals and domains, *everything but*). User decision (2026-12-19), agent-tool-permissions.md, decision 5: (c) A setting: an option of the call, `ask` or `deny`, defaulting to `deny`; no `allow` value. User decision (2026-12-19), agent-tool-permissions.md, decision 7: (a) Yes. User decision (2026-12-19), agent-tool-permissions.md, decision 8: (c) A library with no host. User decision (2026-12-19), agent-tool-permissions.md, decision 1: (a). The person reads the verb, and software matches the payload exactly. User decision (2026-12-19), agent-tool-permissions.md, decision 3: (a). A fallback would bring back the config syntax decision 2 turned down. User decision (2026-12-19), agent-tool-permissions.md, decision 4: (a). A library with no host has no world of its own, and facts keep the verdict a function of its input. User decision (2026-12-19), agent-tool-permissions.md, decision 6: (a). It is what the form says, and the tacit ending is nobody's say, so it grants nothing on its own. User decision (2026-12-19), agent-tool-permissions.md, decision 9: (a). The person reads and writes Ageben (decision 7), so the question is part of the answer. User decision (2026-12-19), agent-tool-permissions.md, decision 10: (a). It keeps the design authority *none*, and a follow-up puts the missing roots before the user on their own. User decision (2026-12-19), agent-tool-permissions.md, decision 11: (a). It covers the common grant (*you may edit anything in src*) with taught forms and one lexicon sense; a file-only grant can come later as (b) if one is needed. User decision (2026-12-19), agent-tool-permissions.md, decision 12: (a). It is what *in src* means in English, and a grant that stopped at one level would surprise the person who said it.

**Related:** grammar pages [say words](/permission-consent#say-words), [how far the say reaches](/permission-consent#say-reach), [say precedence](/permission-consent#say-precedence), [every kind](/universals-domains#universals-domains-generics), [every and none, by set](/universals-domains), [questions](/questions#question), [ability](/can-and-cant#ability), [spans](/spans); [the host](../../meta/interpreter-hosts.md#the-host) and [writing a host](../../meta/interpreter-hosts.md#writing-a-host); [matching](../../meta/interpreter.md#matching) (the `infer` switch); [holders and say words](../../meta/solver.md#holders-and-say-words); [the realizer](../../meta/realizer.md); the agent bundle [ageben.ts](../../../src/agent/ageben.ts); [solve-say.ts](../../../src/interpret/solve-say.ts), [match.ts](../../../src/interpret/match.ts), [translate-body.ts](../../../src/interpret/translate-body.ts) (`universalBody`); [ageben-spec.md](../../meta/ageben-spec.md) (the nearest precedent: a meta page, a folder under `src/` and one CLI).

**Areas:** `engine`

**Design authority:** one lexicon sense: the folder root's verb reads *hold, as a folder holds its papers* (decision 11). Otherwise tooling only: no form is added and no other reading changed. Where the engine lacks a reading a grammar row or page already teaches, a story builds it on the row ([settling a difference](../../meta/grammar-tables.md#settling)); where neither settles what the tool needs, the story stops for the user.

## Problem

An AI agent that runs tools (read a file, run a command, send a message) needs a permission state: what it may do, what it may not, what it must ask about. Today that state lives in two places that do not match:

- **Config syntax** (allowlists, glob rules). Software reads it predictably, but a person cannot say it aloud, and it has no words for who granted it, for how long, or whether anyone actually said so.
- **English in the conversation** (*sure, go ahead*, *don't touch that again*). A person says it naturally, but software must guess its scope: this once or always, this file or all files, permission or a passing remark.

Ageben's say words already draw the distinctions a permission system needs, in one closed word, and its syntax parses one way. No tool yet reads an Ageben conversation as permission state.

## Goals

- A library, with no host of its own, that takes an Ageben log (a policy and a conversation) and a tool call, and returns allow, deny or ask, with the records that decided it (decision 8).
- Grants name one resource exactly, by a span payload, or many by Ageben's own set words; no globs (decisions 1 to 4).
- When the answer is ask, the library also returns the Ageben question to put to the person (decision 9).
- The state reads back in Ageben: yes / no, fill and why questions, and one canonical text that can be diffed.

## Non-goals

- Not a security boundary by itself. The caller still enforces; the library decides what the caller is told.
- Not a new permission grammar. A state the say word cannot express is a finding for the user, not a form to invent here.
- No host: no pre-tool hook in a coding agent and no wizard guard (decision 8). Either can wrap the library later.
- No English input: no English helper proposals and no buttons that emit sentences (decision 7).
- No grant bound to a purpose (*you may read this, for the sake of the review*). That stays an idea, `purpose-bound-grants.md`.
- No new lexicon roots (decision 10).

## Design

### The record

The conversation is the log; the state is its replay. The interpreter reads every sentence into a reading and keeps them in its log, each with who said it. A reading with a `say` frame ([say word](/permission-consent#say-words)) is one permission record. The current permissions are the say words `inForce` keeps, ranked by `sayStands`. The same text always gives the same state.

| Field | Comes from | Permission-system meaning |
|-------|-----------|---------------------------|
| doer, act, object | the claim's roles and verb | which agent, which action, which resource |
| answer | answer vowel: allow, forbid, require, their call | allow, deny, must-do, agent decides |
| reach | reach vowel: this act, standing, one party's part | allow once, always allow, *fine by me* (other layers may still object) |
| source | ending: rule, a person said, nobody said | policy, a grant in this session, an assumption |
| grantor | the log's speaker, or the say frame's party (the `bl-` word) | whose grant it is, for audit; precedence is `sayStands`'s |
| affected party | consent letters `d` / `b` | a second, separate yes from someone the act touches |

Asking and answering are the grammar's own moves: the agent puts the clause under ask, and the person answers with a polar particle or a full say-word sentence (the pattern on [say words](/permission-consent#say-words): *may I sit?* answered by *go ahead*). A policy is turns like any other, its sentences on the rule ending, said by a speaker the caller names.

### The library
<a id="library"></a>

The code is in `src/agent/permissions/`, exported from [ageben.ts](../../../src/agent/ageben.ts), and its meta page is `docs/meta/agent-permissions.md`, which owns the call's input and output, the mapping below, the setting and the canonical text, and gets a row in `AGENTS.md`'s editor notes. It is a host on the interpreter in the sense of [writing a host](../../meta/interpreter-hosts.md#writing-a-host): it walks no parse tree, and every reading it needs comes from the reader.

- **Naming (decision 1).** A tool call is an action class and a resource. The action is a lexicon verb named by concrete sense; the resource is the exact command or path as an opaque [span](/spans) payload, matched byte for byte. The classes are read, write, run and send: *write* has the write root and *send* the post-box root (aliases include *send*); no published root has *read* or *run a program* as its sense, so the story takes the nearest root by the lexicon's senses and logs a follow-up for each (decision 10).
- **The act.** The library builds the call as a claim, *agent ACTION «payload»*, the agent's id given by the caller, and asks `sayStands(log, act)`. It never spells a word by hand: forms come from the lexicon and the existing gloss-to-spelling tools.
- **Facts (decision 4).** For a grant over a set, the caller describes the resource: its kind (*file*, *command*) and the folders it sits in. The library gives these to the solver as facts of the situation the set words cover, never adds them to the caller's log and never counts them as a say. It does not look at the disk.
- **The verdict.** `sayStands` gives one of its verdicts; the library maps each:

  | `sayStands` | Library |
  |-------------|---------|
  | `allowed` | allow |
  | `required` | allow, marked required |
  | `forbidden` | deny |
  | `open` (*their call*) | allow, as the agent's own choice, when the deciding record is on the rule or the person ending; on the tacit ending, as `none` (decision 6) |
  | `none`, `unsettled` | the silence setting (decision 5) |
  | `beyond` | deny, with what was not read |

- **Silence (decision 5).** An option of the call, `ask` or `deny`, defaulting to `deny`. A library cannot tell whether a person is present, so the caller turns on `ask`.
- **Failing closed.** A sentence that does not parse, or leaves a role or pronoun unresolved, changes nothing and is reported: the interpreter's `parse` and `beyond` outcomes add nothing to the log and name what was not read.
- **Able is not allowed.** Nothing about a tool being installed enters the verdict ([ability](/can-and-cant#ability)).

### Set words
<a id="set-words"></a>

A grant covers many resources with Ageben's own set words (decision 2), from the forms the pages teach:

- *every K* (`zual` + the kind), *everything but X* (the leftover before the join) and *every K, by set* (a SHARED word after the join that bounds it), on [universals and domains](/universals-domains#universals-domains-generics);
- over a list or an every, the say word applies to each member, a ban included ([how far the say reaches](/permission-consent#say-reach)).

The pages say two things the design must keep: plain *every K* covers the Ks of the situation, which here is the caller's facts; and an extra-noun hook after the kind places the act and leaves the Ks that count unchanged, so a hook does not narrow a grant to one folder.

The engine today infers an instance from a universal only for closed `zual` + a kind with no details and no leftovers (`infer` in [match.ts](../../../src/interpret/match.ts); `universalBody` in [translate-body.ts](../../../src/interpret/translate-body.ts) gives `noRow` otherwise). The story checks each form end to end under a say word through `sayStands`, and builds in the solver, on its grammar row, what a row or page already teaches but the engine lacks. Where neither a row nor a page settles a form the tool needs, it stops and asks the user; it does not fall back to globs (decision 3).

A grant over what one folder holds (decisions 11 and 12) uses the by-set form: `zual` + the undergoer role compound of the folder root's verb with pair reach + the folder's path as an opaque payload in the `bl-` word, *everything «src» holds*. Probed 2026-12-19, it parses:

```
zawan dual gwedovonam bl<src> vayebel hwovam.
  z-listener | [d-everything | [g-pair-patient-folder | bl-OPAQUE["src"]]] | v-see | h-role-event-ALLOW-said
```

The bound word takes the kind's place, so the set is everything the folder holds, files and folders alike; *every file* plus a further `/ɡ/` word would read as a claim about every file, not a narrower set. Holding reaches any depth: the caller lists every folder a resource sits in.

### Asking and reading back
<a id="reading-back"></a>

- **The question (decision 9).** When the answer is ask, the library returns, beside the verdict, the act clause under ask with the speaker's permission word for this act, built by the realizer from the act's meaning. A form the realizer cannot write comes back as its gap, named, never spelled by hand.
- **Reading the state back.** A yes / no question is a permission check; a fill question lists (*who may run this?*, *what may the agent write?*); a why question returns the records that decided and the test that set the others aside (`sayStands`'s `readings` and `test`). These are the interpreter's `ask` and its shared replies, answered in Ageben with a gloss.
- **The canonical text.** The whole state prints as one text, one in-force say record per line in a fixed order, so two states diff line by line; the meta page owns its order.
- **The CLI.** `npm run permissions` takes a log file in the solver fixture's line format (as `*.spec.ab` does) and a tool call, and prints the verdict; flags print the canonical text and the why reply.

### Stories

| Priority | Story | Builds |
|----------|-------|--------|
| 1 | `agent-permissions-core` | [the library](#library) with exact payloads, the meta page and its `AGENTS.md` row |
| 2 | `agent-permissions-sets` | [set words](#set-words), after the core |
| 3 | `agent-permissions-readback` | [asking and reading back](#reading-back) and the CLI, after the core |

The second and third share the library's files and its meta page, so they run one after the other.

## Open decisions

1. **How are the tool and its resource named?**
   - (a) Lexicon verbs for the action class (read, write, run, send), with the exact command or path as an opaque span payload.
   - (b) The whole tool call as one payload.
   - (c) Lexicon words only.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The person reads the verb, and software matches the payload exactly.

   **User decision (2026-12-19):** (a). The person reads the verb, and software matches the payload exactly.

2. **How does one grant cover many resources?**
   - (a) A glob inside the payload, in the host system's syntax.
   - (b) Ageben's own set words (universals and domains, *everything but*).

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a) first, since a payload is opaque and so predictable; (b) is the better end state for a person reading it aloud.

   **User decision (2026-12-19):** (b) Ageben's own set words (universals and domains, *everything but*).

3. **What if a set word the tool needs does not work under a say word?**
   - (a) The story stops and asks the user, since it is a grammar gap.
   - (b) It falls back to a glob in the payload.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). A fallback would bring back the config syntax decision 2 turned down.

   **User decision (2026-12-19):** (a). A fallback would bring back the config syntax decision 2 turned down.

4. **How does the library know what is in a set?**
   - (a) The caller describes each resource as facts (its kind, the folders it sits in), and the solver matches them through the existing universal and location readings; the library never reads the disk.
   - (b) The library reads the file system.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). A library with no host has no world of its own, and facts keep the verdict a function of its input.

   **User decision (2026-12-19):** (a). A library with no host has no world of its own, and facts keep the verdict a function of its input.

5. **What does silence mean?** No matching record (`sayStands` gives `none`):
   - (a) ask;
   - (b) deny;
   - (c) a setting.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a) when a person is present, (b) when none is.

   **User decision (2026-12-19):** (c) A setting: an option of the call, `ask` or `deny`, defaulting to `deny`; no `allow` value.

6. **Is *their call* on the over-the-act letter the agent's auto mode?** The form says *it's up to you*.
   - (a) Yes: the agent may decide without asking, and only on the rule or person ending.
   - (b) No: *their call* asks the person, as silence does.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). It is what the form says, and the tacit ending is nobody's say, so it grants nothing on its own.

   **User decision (2026-12-19):** (a). It is what the form says, and the tacit ending is nobody's say, so it grants nothing on its own.

7. **Must the person write Ageben?**
   - (a) Yes.
   - (b) The English helper proposes a sentence and the person confirms its gloss.
   - (c) Buttons that emit the sentence.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b) and (c) alongside (a). The state stays Ageben in every case; only the keyboard differs.

   **User decision (2026-12-19):** (a) Yes.

8. **Where does it run first?**
   - (a) A pre-tool hook in a real coding agent, reading a policy file plus the session.
   - (b) The wizard sandbox, as a game mechanic.
   - (c) A library with no host.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It is the case with a real stake.

   **User decision (2026-12-19):** (c) A library with no host.

9. **When the answer is ask, what does the library return?**
   - (a) The verdict and the Ageben question for that tool call, built by the realizer.
   - (b) The verdict alone; the caller words the question.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The person reads and writes Ageben (decision 7), so the question is part of the answer.

   **User decision (2026-12-19):** (a). The person reads and writes Ageben (decision 7), so the question is part of the answer.

10. **The library's scope.**
    - (a) Its code in its own folder under `src/`, exported from the agent bundle; a small CLI that takes a log file and a tool call and prints the verdict; reading the state back (yes / no, fill and why questions, and the canonical text) in scope; grants bound to a purpose out, left as an idea; an action with no fitting published root takes the nearest existing root with a follow-up logged, and no root is added.
    - (b) As (a), but new roots are added for the actions that lack one, which makes the epic design authority for the lexicon.

    **Class:** blocking, Scope.
    **Recommendation (high):** (a). It keeps the design authority *none*, and a follow-up puts the missing roots before the user on their own.

   **User decision (2026-12-19):** (a). It keeps the design authority *none*, and a follow-up puts the missing roots before the user on their own.

11. **How does a grant name everything inside one folder?** No root has *hold inside* as its verb sense, so the by-set form reads *what «src» puts in a folder*; a kind with a further `/ɡ/` word is a claim, not a narrower set; and *in* is a hook, which places the act and narrows no set.
    - (a) The by-set form, with the folder root's verb given the sense *hold, as a folder holds its papers*: *everything «src» holds*, files and folders alike.
    - (b) A new grammar form, a `/ɡ/` relation *inside* that narrows a noun (*every file inside «src»*), in a grammar epic of its own that story `agent-permissions-sets` waits on.
    - (c) No folder grants: exact payloads, *every K* of the situation, and *everything but X* only.

    **Class:** blocking, Language goals.
    **Recommendation (medium):** (a). It covers the common grant (*you may edit anything in src*) with taught forms and one lexicon sense; a file-only grant can come later as (b) if one is needed.

   **User decision (2026-12-19):** (a). It covers the common grant (*you may edit anything in src*) with taught forms and one lexicon sense; a file-only grant can come later as (b) if one is needed.

12. **Does a folder's hold reach nested folders?**
    - (a) Yes, any depth: the caller lists every folder a resource sits in.
    - (b) Only what sits in the folder itself.

    **Class:** blocking, Scope.
    **Recommendation (high):** (a). It is what *in src* means in English, and a grant that stopped at one level would surprise the person who said it.

   **User decision (2026-12-19):** (a). It is what *in src* means in English, and a grant that stopped at one level would surprise the person who said it.
