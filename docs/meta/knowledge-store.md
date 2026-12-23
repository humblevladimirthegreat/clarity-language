# Knowledge store

<!-- retie: skip -->

**Status:** `src/knowledge/`: the entry format, the types and the pack loader  
**Design authority:** none. Every reading comes from the [interpreter](interpreter.md), and every tool from its [manifest](generic-ui.md#manifests); this page says how entries are kept and teaches no form.

The knowledge store keeps facts, rules, tools, methods and policies as text under git, in Ageben. Everything else made from them is rebuilt from the text. The store has no schema language: the grammar says what each entry is.

## Entries
<a id="entries"></a>

An **entry** is one sentence or short paragraph in an entry file (`*.gloss`):

```
@ guard
z-{lion} | g-guard
= Lion is a guard.
```

- **The `@ id` line** names the entry. An id is used once in a pack.
- **The gloss line** is [morph gloss](glosses.md), so a respelled root changes no entry. A name is a `{concrete}` slot, as in [wizard content](wizard-game.md#writing-game-content). `spellGloss` (`src/knowledge/spell.ts`) spells it.
- **The `=` line** is the author's English, and optional. It never feeds the meaning.
- `#` starts a comment, and a blank line ends an entry.

**An entry is read alone**, so what it says never depends on its neighbours. A pronoun or a tag must find what it names inside its own entry.

## Types
<a id="types"></a>

`src/knowledge/entry-type.ts` reads an entry's type from `statementKind`, `standingOf` and `commitment` ([standing](interpreter.md#standing)):

| Type | Read from |
|------|-----------|
| fact | kind `fact`, with no `scoped` or `conditional` step |
| rule | kind `fact` with a `scoped` step (an open universal, a *usually* claim) or a `conditional` one (an *if* claim) |
| tool | a line of an entry file that has a binding file |
| method | an entry whose id is `<task>.how`: a result, with a sequence of acts as its cause |
| policy | kind `requirement` or `norm` |

An entry of any other kind is refused, as is a paragraph whose sentences are of two types.

**A type is not a claim that holds.** *Lion can talk*, *Lion doesn't walk* and *Lee says Lion walks* are facts too. Each entry carries its `commitment`, and its `owner` when a source or a holder has the claim. Use a bare claim as true only when the commitment is `yes`.

## Packs
<a id="packs"></a>

A **pack** is a folder, `data/packs/<name>/`. `loadPack` (`src/knowledge/pack.ts`) takes its files' texts and is browser-safe; `readPack` (`src/knowledge/read-pack.ts`) reads the folder in Node.

| File | Holds |
|------|-------|
| `pack.json` | `name`; `layer`, `core` (domain-free rules) or `domain`; `roots`, the concrete senses of the roots it gives rules for; and `closed`, whether what the pack does not say is false |
| `<file>.gloss` | entries |
| `<file>.binding.json` | the [binding file](generic-ui.md#manifests) of the entry file beside it, which makes that file a manifest: its entries are tool lines, and each tool is a function `loadManifest` returns |
| `sidecar.json` | optional, by entry id: `from`, the ids an entry was derived from, and `batch`, the import it came in |

- **One log.** A pack loads as one interpreter log, one turn for each entry, all said by `store`. So the matcher, standing and structural search take it as any other log.
- **The sidecar holds no more than that.** Whatever a sentence can say stays in the sentence, and any other field is refused.
- **Loading refuses a pack whole**, with every problem at once: a line that does not spell, parse or read, an entry with no type, a tool with no binding.
- **Nothing is deleted.** `liveEntries` gives the entries that [`inForce`](interpreter.md#in-force) says stand. `entryById` finds a withdrawn one too.
