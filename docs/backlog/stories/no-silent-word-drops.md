---
{
  "epic": null,
  "after": [],
  "related": [
    "parser-gloss-follow-ups-2026-12-24"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "engine"
  ]
}
---
Makes it impossible for a word of an accepted sentence to vanish with nothing to show it: the parser checks its tree against the text, and the reader checks its readings against the tree, on every text and not only on the doc examples. It runs before the other stories that change the reader, so that each of them is built with the checks in place.

**Design authority:** none. It adds no form and changes no taught reading. A clause join right after a sentence linker or a topic word gets the reading the pages give a sentence that opens with that join (`sentence-linkers.md#sentence-linkers`), since the row `choiceJoinOpens` (`src/grammar/dependents/linkers.ts`) says it still opens the sentence there.

**The follow-up it answers:**

- 2026-12-24 (`page-parser-differences`, phase 5): **urgent:** the reader drops a word of the sentence with no error. A clause join right after a sentence linker or a topic word (`zazozon vehohel. xahom xan zazozor vowurol.`) reads as `xahom` alone, with no link and no `unread` entry for `xan`. The parser keeps the word as `joinAfterLinker` of `BodyClause` (`src/parse/types.ts`), which `enforceResult` checks and nothing else visits (`src/parse/ast-walk.ts`, `src/interpret/read.ts`). Read it as the sequence it says, or report it as unread.

## The cause

The item is one case of a general gap: nothing checks, when a text is read, that each word ended up somewhere. The reader writes an `unread` entry only where some code meets a word and can't place it, so a word in a field that no code reads leaves no trace. The check exists: `coverage` in `src/interpret/coverage.ts` finds each word with no place. Only tests call it, chiefly the sweep over the doc examples (`src/interpret/sweep.test.ts`), whose ratchet stands at zero. So a sentence shape that no page shows can lose a word and pass.

A probe on 2026-12-24 altered doc examples at random (a word added, moved or taken out, two examples joined) and read about 59,000 that the parser accepted. Many are odd sentences, so the counts say which shapes break, not how often.

| Where the word is lost | Cases | Shapes, each with a sentence |
|------------------------|-------|------------------------------|
| The parser: accepted, and not in the tree | 51 | what goes with a `/ɡ/` word on a join series, its `/b/`, `/w/` or number: `gan bluwedal`, `welazem gun zugedal gun blumudel`, `zazozon thebam gun blazurom grabal vowurol.`; and a `/w/` word before a noun join that closes an island: `zazozon { zalazun zal } wawethumam zam` |
| The reader: in the tree, with no place and no `unread` entry | 103 | see the list below |

The reader's shapes:

- a join after a linker or a topic word: `xazozon xol zazozon vowurol.`
- `/w/` words before a hook, in a clause and at the front of a sentence: `zazozon vowurol wamezem uom thagom.`, `wal ul zazozon`
- a `/ɡ/` word on a cite, before or after it, with what it hosts: `zalazun d[odoze] grobal varuyol.`, `glegol blabezul z[odoze] gamezem.`
- the `/b/` or the `/w/` words of an asked `har` or `hor`: `yel har blazozon zahelan vowurol.`, `yel wer hor zayan vowurol.`
- a number after a join that fills a hinge's or a bar's `/b/`: `zuwen thagom blazurom blual grabal vudurul.`
- the `/ɡ/` words after such a `/b/`: `thebem thahum bler gebem gahum`
- the `/b/` of a `/ɡ/` word after a hook: `zazozon dogozelx gragel oer grazal blohahal vayebel.`

For the first of the parser's shapes, `gTokens` and `hasGJoin` in `src/parse/sentence-build.ts` take every `/ɡ/` word whose family is a join marker for a bare join, a join-relation (`join-relations.md`) included, and `gTokens` drops what the word holds. Where the island shape loses its word was not traced. The reader's check can't see that loss, since the word is already out of the tree. The shared walk in `src/parse/ast-walk.ts` skips `joinAfterLinker` and `wReply` too, so an engine built on it never meets those words.

## The approach

1. **The reader** runs `coverage` at the end of `readParse` and gives each word with no place an `unread` entry on its sentence, with a reason of its own (`dropped`). The solver, the knowledge store's admission, the permission check and the round trip handle `unread` already. The sweep still counts such a word as missing, so the ratchet keeps its force.
2. **The parser** compares the sentence's word tokens with its tree, found by the shape of a word and not by a list of fields, and throws when one is missing. A lost word is a bug in the builder and not a fault of the text, so it is no parse rejection (`code-layout.md#fail-loudly`).
3. **The walk** visits every word of the tree, and a test holds it to that.

The checks come with fixes for what would trip them: the parser's shapes above, which would throw, and the join after a linker. The reader's other shapes then show as `dropped`, and each becomes a follow-up, since what the word says there can need a grammar page's answer.

## The start that exists

A session began this and stopped before it tested anything: the worktree `.claude/worktrees/reader-no-silent-drops`, branch `reader-no-silent-drops`, off `5151fa663`. The edits are **uncommitted**, so read them there with `git diff` and its new file `src/parse/tree-words.ts`. They are a starting point and not a settled design: no type check, test or build has a recorded result. The probe is that worktree's `tmp/scratch/drops.ts` (arguments: a seed, then milliseconds), with `show.mjs` to sum its output files. Three short runs of it on those edits (about 10,300 accepted sentences) found no word lost by the parser or skipped by the walk. Never remove the worktree before this story lands.

The edits cite `interpreter.md#every-word`, a section that nobody has written yet.

`parser-gloss-follow-ups-2026-12-24` fixes words lost in a gloss, and its Part 2 groups words beside `/ɡ/` joins, so it meets the same builder code. It ranks after this story.

## Outside this story

The probe also met two faults of another kind, which become follow-ups: a few words placed twice (`zodozel om blar vowurol.` holds `blar` as a list's join and as a new member), and a throw from the reader on a lone `vul` reply after a claim with two predicates (`gegobom zazozon el blohahal. vul.`).

## Definition of Done

- `readParse` gives every word with no place an `unread` entry with a reason of its own, and a test shows one for a reader shape listed above
- The coverage sweep still counts such a word as missing, and `src/interpret/coverage-ratchet.json` stays at zero
- The parser throws, naming the word, when its tree lacks a word token of a sentence it accepted, and a test shows it on a tree with a word taken out
- Both parser shapes, `gan bluwedal` with `welazem gun` and the join after an island, keep every word in the tree, each with a test
- A test holds the walk of `ast-walk.ts` to every word of the tree, over the doc examples and over a join after a linker and a reply of `/w/` words alone
- `zazozon vehohel. xahom xan zazozor vowurol.` reads both words, `xun` in the place of `xan` denies its clause, and tests hold both
- A probe of at least 50,000 accepted altered examples finds no word lost by the parser, skipped by the walk, or missing from the readings with no `unread` entry
- Each reader shape still reported as `dropped`, and both faults under *Outside this story*, are in `docs/backlog/follow-ups.md` with a sentence each
- `docs/meta/interpreter.md` says in a section of its own how words are accounted for, from the text to the readings, and names the new reason
- `npm run round-trip -- --check` passes, and `npm run engine-diff -- --diff` changes only sentences with a shape listed above
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`
