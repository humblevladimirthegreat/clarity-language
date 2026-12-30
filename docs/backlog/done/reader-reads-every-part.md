---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "auto"
}
---
Has one function of the reader turn everything a word holds into its details, wherever the word stands, so that no part of a sentence is dropped unseen.

**Why `xhigh`:** a part that is read in the wrong place changes what a sentence claims, and the solver then answers with no sign of it.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map, and probes each of the items again.*

**Ideas:**

- `reader-reads-every-part.md`, *The reader reads every part a word holds*:

  > **Problem.**
  >
  > The parser keeps what stands on a word as fields of its unit: the `/w/` words before it, the `/ɡ/` words beside it, a number, the `/b/` it hosts. The reader has a branch for each place a unit can stand in, and each branch picks out by hand the fields it knows of. A field that a branch does not name is lost: the sentence reads as if the word were not there, and the solver answers without it. The coverage check reports each one as `dropped`, and each would take one more line in one more branch.
  >
  > One phase (`no-silent-word-drops`, phase 1) found seven such places. The items, as they were found, each to be probed again before it is taken:
  >
  > - 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` a `/w/` word before a hook, inside a clause (`zazozon vowurol wamezem uom thagom.` leaves `wamezem`; also before a reply's hook, `zogozel vezuvel wal ar.`) and at the front of a sentence (`zazozon vowurol. wur al zalazun vowurol.` leaves `wur`). `readHook` and `edgeDetails` (`src/interpret/read.ts`) never read the hook unit's `modifiers` or the left edge's `hookModifiers`. When no page says what the word grades there, that question comes first.
  > - 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` a `/ɡ/` word on a cite, after it (`zalazun d[odoze] galam varuyol.` leaves `galam`) or before it with what it hosts (`glegol blabezul z[odoze] gamezem.` leaves `glegol` and `blabezul`). `itemTerm` (`src/interpret/read-terms.ts`) builds their details and gives them to `addDetails`, which keeps none on a quote term.
  > - 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` what an asked `har` or `hor` holds: its `/b/` (`yel har blazozon zahelan vowurol.` leaves `blazozon`) and the `/w/` words before it (`yel wer hor zayan vowurol.` leaves `wer`). The branch for a blank restrictor in `src/interpret/read.ts` (`here.ctx.blanks.has(word)`) reads the word alone.
  > - 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` a number after a join that fills a hinge's or a bar's `/b/`: `zuwen thagom blazurom blual grabal vudurul.` leaves `grabal` (the `amount` of `Hosted`, `src/parse/types.ts`; `hostedTerm` in `src/interpret/read-terms.ts`).
  > - 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` the `/ɡ/` words after a join that is some word's `/b/`, with what they host: `zodozel gonumul blar gelazem.` leaves `gelazem`, and `zerulal gebem blur gahum blugalal.` leaves `gahum` and `blugalal` (the `adjs` of `Hosted`, `src/parse/types.ts`; `hostedTerm` in `src/interpret/read-terms.ts`).
  > - 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` the `/b/` of a `/ɡ/` word right after a hook: `zodozel gragel oel grazal blazozon vowurol.` leaves `blazozon`.
  > - 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` a reply of `/w/` words alone to a question that asks which restrictor: `yel war thubom guzemel zazozon. wal.` leaves `wal` (`readWReply`, `src/interpret/read.ts`).
  >
  > **Sketch.**
  >
  > One function turns everything a unit holds into its details, whatever place the unit stands in, and each branch calls it and adds only what is special to its place. A field added to a unit's type then has one place to be read in, and the type check fails until that place names it. A place that has no meaning for a part says so by name, with a `noRow` that the solver sees, rather than dropping the part.
  >
  > So `zodozel gonumul blar gelazem.` keeps `gelazem`, and `zuwen thagom blazurom blual grabal vudurul.` keeps `grabal`, by one change to how a hosted word is read, and not by a line for each field of `Hosted`.

**Cases still open:** the seven items the idea quotes.

**Open stories it would trim:** none whole. `solver-unread-sentences-2026-12-28` reads more of what the solver drops, in other files.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or one field in one branch at a time.**
   - (a) The general change: one function per unit, called by each branch, and a type check that fails until each place names each field. About three phases.
   - (b) Case by case: seven lines in seven branches, about two phases, and the next field added to a unit's type is lost in the same way.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a).
2. **What a `/w/` word before a hook grades:** `zazozon vowurol wamezem uom thagom.`
   - (a) Nothing settled: the reader keeps it as a detail of the hook, and the solver says that it has no row for it. A learner is told that the word was not understood.
   - (b) The parser refuses it.
   - (c) A page gives it a meaning first.

   **Class:** autonomous, Following the design. **Confidence:** medium.
   **Pick:** (a). No page was found that says what a graded hook means, and (b) and (c) would settle it. The question goes to a new idea with the item's sentences, so that it is not lost.
3. **What a place does with a part it has no meaning for.**
   - (a) It names the part, with a `noRow` that the solver sees, so the sentence is not answered as if the word were not there.
   - (b) It drops the part and says so in the coverage check only, as today.

   **Class:** autonomous, Following the design. **Confidence:** high.
   **Pick:** (a). *Unknown* misleads a learner less than an answer to another sentence.

**The change.** As the idea's sketch has it. Where a page already says what the part means in that place (the `/ɡ/` words of a hosted join, a number after one), the details reach the solver as they do elsewhere.

**Files:** `src/interpret/read.ts`, `src/interpret/read-terms.ts`, `src/interpret/coverage.ts`, `src/parse/types.ts`, `docs/meta/interpreter.md`, and the tests beside them

## Dropped

- *"the reader reports as `dropped` a number after a join that fills a hinge's or a bar's `/b/`: `zuwen thagom blazurom blual grabal vudurul.` leaves `grabal`"* (the fourth item): fixed by `dd2a984b4`, which reads the count and the adjectives after a hosted list's join as SHARED. Its sentence is a test all the same, and the same loss after a join on `-r` (`zodozel gewem blar gragel.`) was the fifth item's cause and is built with it.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- Each sentence of the seven items is a test: no word of it is `dropped`, and each part is read or named by a `noRow`
- A field added to a unit's type fails the type check until each place names it
- The question of decision 2 is an idea of its own
- `npm run engine-diff -- --diff` changes only sentences in which the reader dropped a part
- `npm run sweep -- --diff` shows no right answer lost
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
