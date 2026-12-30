# One noun phrase rule for a relation word's landmark

**Status:** IDEA, 2026-12-30.

**Related:** [`src/parse/grammar/modifier-rules.ts`](../../../../src/parse/grammar/modifier-rules.ts), [`src/parse/grammar/package-rules.ts`](../../../../src/parse/grammar/package-rules.ts), [`src/parse/mark-context.ts`](../../../../src/parse/mark-context.ts), [`src/parse/gloss-structure.ts`](../../../../src/parse/gloss-structure.ts), [`src/interpret/read-terms.ts`](../../../../src/interpret/read-terms.ts).

## Problem

A noun after a hook (`al blodozel …`) is a noun phrase as in a role: `NpPackage` holds its adjectives, their join, its tag and its list. A noun after a relation word (`hewem blodozel …`) has rules of its own (`landmarkHosted`, `taggedHosted`, `joinedHosted`, and the type `Hosted`), so each thing that a noun phrase can hold was added there again, one at a time:

- the count and the adjectives after a list's join (dd2a984b4, `parser-follow-ups-2026-12-28` C1);
- a tag on an item of a list (4df5829f0, `parser-follow-ups-2026-12-28` C6);
- a tag on a lone landmark and on a list (`parser-and-writers-follow-ups-2026-12-29`, *decide that a tag right after a landmark names it*);
- adjectives closed by a `/ɡ/` join, and a hook after the tag (`parser-and-writers-follow-ups-2026-12-29` C2).

Each took a token type or a field, and an edit in the marking, the parser rule, the build, the walk, the resolver, the gloss and the reader. Between two such fixes the same words named different things after `al` and after `gorel`.

The two still differ. A tag after joined adjectives names the noun after an `/h/` word (`hewem blodozel gelazem gal bwol`), but not after a hook, where it brings in someone new, nor in a role, where it is refused. After a `/ɡ/` relation word the join of the adjectives closes that word's own row, which waits for the user's ruling (`joined-adjectives-after-a-relation-word.md`).

## The general change

The landmark of a relation word is an `NpPackage` or a list of them, built by the rules a hook's landmark uses, with one parameter for what really differs: the host letter (a `/ɡ/` host leaves the join to its own row), and that a landmark's list may stand without a role. `Hosted` keeps the host's own parts (the amount of a measure, the grounds) and holds the package. The marking then needs one token type for a tag, not four, and the walk, the resolver, the gloss and the reader call their noun phrase code once.

The risk is the LR(1) check: the token types keep a landmark's words apart from the words of the host's own row, so the first step is to try the package rule on an `/h/` host alone and read the conflicts.
