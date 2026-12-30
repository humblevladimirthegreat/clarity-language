# Three sentences the parser and their pages disagree on

**Status:** IDEA, 2026-12-30. Found by `claims-follow-ups-2026-12-29`, whose story sends every page and engine that differ to the user. Each needs one ruling: which side changes ([settling a difference](../../../meta/grammar-tables.md#settling)).

## The three
<a id="the-three"></a>

1. **A receiver right after a stage word.** `already-still-yet.md#stage-of-change` says *Nothing goes in `/b/` right after any of these four words, so a noun or a name there, such as five dogs or Alazun, isn't a sentence.* The parser refuses a `bl-` word there (`hostedJob`) and takes a plain `/b/` one: `zazozon havel balazun vowurol.` `clause.md#extra-nouns` says that a receiver can stand next to any word, so the page most likely means `bl-` alone, and its wording would change. The claim is marked `pending` in `src/grammar/residue/phase.ts`.
2. **An adjective before a topic word.** `topic.md#topic` says *A topic word takes the same adjectives as any noun.* A noun takes one before it as a `gl-` word (`glamezem zodozel vezuvel.`), and a topic word does not: `zodozel vezuvel. glamezem xodozel zalen vezuvel.` is refused by `linkerMidSentence`, whose message is about a linker. Either the parser takes it, or the page says that a topic word opens its sentence and takes its adjectives after it. The claim is marked `pending` in `src/grammar/topic.ts`.
3. **A code on the generic pronoun.** `pronouns.md#generic-pronoun` says that it *takes no number that counts or ranks*. The parser refuses a code there too (`zeyen grel vowurol.`, `genericNumber`), which neither counts nor ranks. Either the page says *takes no number*, or the parser takes a code. No claim holds the code, since the sentence is silent on it.
