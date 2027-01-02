---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "root-cause",
  "audit": "auto"
}
---
Has the parser build the noun after a relation word by the rules it has for a noun after a hook, and says on the page what a `/ɡ/` join closes there.

**Why `xhigh`:** a change of the parser's noun phrase rules with every reader of them, and a reading that the page then states.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `one-noun-phrase-after-a-relation-word.md`, *One noun phrase rule for a relation word's landmark*:

  > **Problem.**
  >
  > A noun after a hook (`al blodozel …`) is a noun phrase as in a role: `NpPackage` holds its adjectives, their join, its tag and its list. A noun after a relation word (`hewem blodozel …`) has rules of its own (`landmarkHosted`, `taggedHosted`, `joinedHosted`, and the type `Hosted`), so each thing that a noun phrase can hold was added there again, one at a time:
  >
  > - the count and the adjectives after a list's join (dd2a984b4, `parser-follow-ups-2026-12-28` C1);
  > - a tag on an item of a list (4df5829f0, `parser-follow-ups-2026-12-28` C6);
  > - a tag on a lone landmark and on a list (`parser-and-writers-follow-ups-2026-12-29`, *decide that a tag right after a landmark names it*);
  > - adjectives closed by a `/ɡ/` join, and a hook after the tag (`parser-and-writers-follow-ups-2026-12-29` C2).
  >
  > Each took a token type or a field, and an edit in the marking, the parser rule, the build, the walk, the resolver, the gloss and the reader. Between two such fixes the same words named different things after `al` and after `gorel`.
  >
  > The two still differ. A tag after joined adjectives names the noun after an `/h/` word (`hewem blodozel gelazem gal bwol`), but not after a hook, where it brings in someone new, nor in a role, where it is refused. After a `/ɡ/` relation word the join of the adjectives closes that word's own row, which waits for the user's ruling (`joined-adjectives-after-a-relation-word.md`).

  > **The general change.**
  >
  > The landmark of a relation word is an `NpPackage` or a list of them, built by the rules a hook's landmark uses, with one parameter for what really differs: the host letter (a `/ɡ/` host leaves the join to its own row), and that a landmark's list may stand without a role. `Hosted` keeps the host's own parts (the amount of a measure, the grounds) and holds the package. The marking then needs one token type for a tag, not four, and the walk, the resolver, the gloss and the reader call their noun phrase code once.
  >
  > The risk is the LR(1) check: the token types keep a landmark's words apart from the words of the host's own row, so the first step is to try the package rule on an `/h/` host alone and read the conflicts.
- `joined-adjectives-after-a-relation-word.md`, *Joined adjectives after a relation word's landmark*:

  > **Problem.**
  >
  > `zagayul gewem blodozel gelazem gamahum gal.` ends a row of adjectives with `gal`, and no page says what `gal` closes. The parser takes the adjectives as the dog's and leaves `gal` with a list of one, *the guard is just like a big, challenging dog*:
  >
  > `z-guard | [[g-like | [bl-dog | g-big | g-challenge]] | g-and]`
  >
  > Two pages pull apart:
  >
  > - *Complex chaining*: a plain adjective after the pair describes the noun on `bl-`. So the adjectives are the dog's, and the join right after them could close them, as it does after a hook's landmark (`al blodozel gelazem gamahum gal`).
  > - *Respectively*: with `wubam gal` at the end, every `/ɡ/` in the row belongs to the list, so the same adjective is the next item (`gewem blagayul guzemel wubam gal`: like the guard, and sleepy).
  >
  > A learner who writes `zagayul gewem blodozel gelazem gal.` for *the guard is like a dog, and big* gets something else and no error.
  >
  > `gul` makes the choice matter. `zalazun gorel blazozon guzemel gul.` now denies the whole label, *Alazun isn't the sleepy Azozon*, which is how `gorel blazozon gul` is taught.

  > **Sketch.**
  >
  > One sentence in *complex chaining* says what the join closes, with an example, and the parser and the gloss follow it. No page example has this shape today, so no example changes.

The two are one story, since the second asks what the one difference is that the general change keeps between the host letters.

**Fixes so far:** the four that the first idea lists, each in the marking, the rule, the build, the walk, the resolver, the gloss and the reader. **Cases still open:** a tag after joined adjectives, and whatever a noun phrase gains next.

**Probes at the refill (2027-01-02),** with `node scripts/parse.mjs` and `node scripts/reading.mjs probe`:

| Said | Today |
|------|-------|
| `zagayul gewem blodozel gelazem gamahum gal.` | `gal` closes the relation word with its dog: `z-guard \| [[g-like \| [bl-dog \| g-big \| g-challenge]] \| g-and]` |
| `zalazun gorel blazozon guzemel gul.` | asked `zalazun gorel blazozon.`: *no* |
| `zazozon zalazun zal gewem blagayul guzemel wubam gal.` | `guzemel` is the list's next item |
| `zodozel vowurol hewem blodozel gelazem gamahum gal bwol.` | the tag names the dog |
| `zodozel vowurol al blodozel gelazem gamahum gal bwol.` | the tag brings in someone new; without `gal` (`al blodozel gelazem bwol`) it names the dog |
| `zodozel gelazem gamahum gal zwol vowurol.` | refused (`joinlessRun`); `zodozel gelazem zwol vowurol.` names the dog |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or case by case.**
   - (a) One noun phrase rule for both landmarks. About four phases, once.
   - (b) Go on as before. Each thing a noun phrase can hold took about half a phase and an edit in seven places, and until it is made the same words name different things after `al` and after `hewem`.

   **Class:** autonomous, General fix or case by case. **Confidence:** medium.
   **Pick:** (a), tried first on an `/h/` host alone. When the package rule conflicts there, the story keeps the two rules, lands decisions 2 and 3, and lists the general change under `## Dropped` with the conflicts.
2. **What a `/ɡ/` join closes after a `/ɡ/` relation word, its landmark and plain adjectives** (`gewem blodozel gelazem gamahum gal`).
   - (a) The whole row: each adjective is an item beside the relation word, *like a dog, and big*. The same adjective then reads in two ways by a word that comes later.
   - (b) The landmark's adjectives, as after a hook or an `/h/` word. `gorel blazozon guzemel gul` turns into *is Azozon, who isn't sleepy*, though `gorel blazozon gul` denies the label.
   - (c) The relation word with all that describes its landmark, as now: `gul` denies the whole label, and `gal` says *just*.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (c). A learner who has learned `gorel blazozon gul` can add an adjective to the name and still deny the label, and the page needs one sentence.
3. **A tag after joined adjectives.**
   - (a) It names the noun they describe, after a hook and in a role as after an `/h/` word.
   - (b) As now: it names the noun, brings in someone new or is refused, by what stands before the noun.

   **Class:** autonomous, Stated by an owner: `tag-pronouns.md#naming-with-a-tag` has a tag "right after the landmark and its adjectives" name it, and "a noun with its `/ɡ/` describers" is a phrase it names. **Confidence:** medium.
   **Pick:** (a). After a `/ɡ/` relation word the join closes more than the adjectives (decision 2), so a tag after it stays as now.

**The change.** The first step is the package rule on an `/h/` host, and its conflicts. *Complex chaining* gets the sentence of decision 2 with an example.

**Files:** `src/parse/grammar/modifier-rules.ts`, `src/parse/grammar/package-rules.ts`, `src/parse/mark-context.ts`, `src/parse/gloss-structure.ts`, `src/interpret/read-terms.ts`, `docs/grammar/intermediate/longer-chains.md`, `docs/grammar/intermediate/tag-pronouns.md`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- The landmark of a relation word and that of a hook go through the same rule, or `## Dropped` holds the conflicts that stopped it.
- `longer-chains.md#complex-chaining` says what a `/ɡ/` join closes after a `/ɡ/` relation word, with an example that parses so.
- Each line of the probe table that decision 3 changes is a test, and the others read as before.
- Decision 2 has its own commit and its line in `docs/backlog/agent-decisions.tsv`.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` changes only what a decision names.
- `npm run round-trip -- --check`, `npm run build` and `npm test` pass.
- `npm run verify -- --changed` passes.
