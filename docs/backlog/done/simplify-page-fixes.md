---
{
  "status": "done",
  "epic": null,
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Page errors the grammar-simplification audit found (the idea `grammar-simplification.md`, section *Page errors found*): places where a grammar page disagrees with the parser, with its owning page, or with itself. Each is a fix that brings pages and tools in line, or adds the owner's sentence where another page leaves it out ([decision classes](../../meta/procedures/conducting.md#decision-classes), *Stated by an owner* and *Pages and tools in line*: autonomous). The audit describes the pages as of 2026-12-07, so each item is checked first, with one batched `node scripts/parse.mjs` call for its forms; an item already fixed is dropped, and one that turns out to need a reading no page states is written up and skipped, not settled.

**Design authority:** none. No form or reading changes; each page is brought in line with the parser and the page that owns the rule.

## Items

The items group by pages that share no file, so the plan's one phase can run them as parallel units.

**Clause, word shape and phonology pages**

1. [proper-names § multipart names](../../grammar/intermediate/proper-names.md#multipart-names) teaches a family-first name as `golowon zalon`, which the parser rejects ("a plain /ɡ/ word … has no reading; use gl-"); `glolowon zalon vowurol.` parses. Fix the prose (about line 313) and the agent summary (about line 293).
2. [very-and-slightly](../../grammar/beginner/very-and-slightly.md) says there are five fixed degree words but omits `waburom` (*sort of*), which [label-reach](../../grammar/intermediate/label-reach.md) uses and the parser reads as a `/w/` degree word (`zazozon waburom gonumul.`). List it with the degree words, as the hedge member (the `/w/` twin of `haburom`). Check the stage: if label-reach is later than very-and-slightly, add it where the degree words are listed and make sure no forward link results.
3. The word-edge lists on [phonology § word edges](../../grammar/beginner/phonology.md), [phonotactics](../../grammar/intermediate/phonotactics.md) and [singability](../../grammar/advanced/singability.md) disagree. Keep one table of edges and permitted mid-word codas on phonotactics, each mid-word exception with its D-id (D-51, D-56, D-57, *Hooked joins*); phonology keeps the beginner subset; singability links to the table. Also bring phonotactics' line that calls `th` only a "stance seam (sake + stance vowel)" in line with the three `th` seam families of [compound-families](../../grammar/intermediate/compound-families.md).
4. [root-tails](../../grammar/beginner/root-tails.md) says twice that country names have no tail, and [place-name-roots](../../grammar/intermediate/place-name-roots.md) and proper-names § countries both teach the country spelling. Keep one statement per page and let one page own the spelling, the other linking to it.
5. `docs/grammar/cheat-sheets/consonants.md:174`: the root-tail echo gives `/w/` as *with*, against the role table at line 30 and clause's `/w/` (detail on the next word). If the row is inside generated markers, fix its data source and regenerate with `npm run cheat-sheet-blocks -- --write`.

**Reference pages**

6. [dependents](../../grammar/beginner/dependents.md) (about lines 31–37) repeats `bagayul` for the same guard (`zagayul vehohel. zazozon vezuyol bagayul.`), but [pronouns § resume](../../grammar/beginner/pronouns.md#resume-r) says a repeated `-l` word is a new one, and the parser reads `bagayul` as a new mention. Dependents comes before pronouns, so reword the example so it needs no resume (for example a second sentence that does not mention the guard again), rather than introducing `-r` early.

**Knowing pages**

7. [dated-channel § offset](../../grammar/intermediate/dated-channel.md) gives the offset sign per channel but omits DEDUCED, MAY and WANT, which all accept an offset (check with the parser). Add their rows with the sign each takes.
8. [contrary-to](../../grammar/intermediate/contrary-to.md) lists six channels after `uom` but omits DEDUCED, which parses there. Add it.

**Join pages**

9. [list-structure](../../grammar/intermediate/list-structure.md) (about line 336) says clause joins "group by position instead", though the same left grouping applies to them. Bring the sentence in line with the page's own fence-nesting rule.
10. [join-limits](../../grammar/advanced/join-limits.md) says most phrase joins "need two or more items", but [joins](../../grammar/beginner/joins.md) (the owner) says any join closes a list of one or none. Bring join-limits in line with joins and the parser.

**Speech and question pages**

11. `?` has two definitions: *unsure* on [tone-marks § showing your tone](../../grammar/intermediate/tone-marks.md) ("Raised, tentative"), and a question's rising voice on [questions § question tone](../../grammar/beginner/questions.md), which also recommends `?` though tone-marks says a mark "adds nothing when the words already say the tone". The engine reads both as one row, `tone.mark.unsure`. Tone-marks owns tone marks: define `?` once there as rising voice, open and not settled (unsure on a claim; under a question word, how asking sounds), and bring questions in line without a forward link (questions is beginner). If that needs a reading no page states, write it up and skip.
12. The Cue column in [polar-inventory § the six polar words](../../grammar/intermediate/polar-inventory.md#the-six-polar-words) glosses join cues, but the page's prose and the *Stacked vowels* decision read a polar word by its first vowel (family: `u` not, `a` add, `o` pass) and its second (target). Rewrite the Cue column to the family and target reading, and say once why the target vowel for a claim is `o` (no `aa` stack; only the six standard stacks exist).

## Not here

The universality H1 that doesn't match its file name (a page-name change, public surface), the intention stack order on want-and-decide (whether the stated order is a rule), the *Hooked joins* design note's free-hook time reading against `ul barl`, D-44, and the word-reach carry-table omissions belong to the epics `simplify-knowing.md`, `simplify-hooks-relations.md` and `scope-traits.md`.

**Definition of Done:** each item fixed or dropped with its reason in the report; `npm run -s lint:forward-links` reports nothing new; `npm run verify -- --changed` passes; `npm run build` is clean, with the style tail run over the changed sections.
